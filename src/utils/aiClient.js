import { getExpenses } from '../configurations/expenses/expensesDatabase';
import { getConfiguration, KEY_GROQ_ENABLED } from '../configurations/configurationsDatabase';
import { AI_PROVIDERS, PROVIDER_GROQ, PROVIDER_TOGETHER } from './aiProviders';

function buildPrompt(categories, textToProcess) {
  return [
    'Crea un json del tipo {category,detail,amount}.',
    `Las categorias para el campo category deben ser: ${categories}.`,
    'Si no estás seguro de los datos del json, mándalos como null.',
    'Si hay una cadena del tipo 20 con 50, con significa separador de decimales.',
    'Siempre retorna un solo elemento, no un array.',
    'Si yo digo 2050, en realidad es 20.50.',
    'El campo category solo debe tener una categoria del listado de categorias, tal cual sin agregar nada más.',
    `El texto que quiero que proceses es: ${textToProcess}`,
  ].join(' ');
}

/**
 * Extrae el primer objeto JSON válido de la respuesta del modelo.
 * Soporta: JSON crudo, bloque ```json ... ``` y texto con un {...} embebido.
 * Ignora bloques <think>...</think> de modelos de razonamiento.
 */
function extractJson(rawContent) {
  if (!rawContent) {
    return null;
  }
  const content = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  const candidates = [];
  const markdownMatch = content.match(/```(?:json)?([\s\S]*?)```/i);
  if (markdownMatch) {
    candidates.push(markdownMatch[1].trim());
  }
  candidates.push(content);
  const objectMatch = content.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    candidates.push(objectMatch[0].trim());
  }

  for (const jsonText of candidates) {
    try {
      return JSON.parse(jsonText);
    } catch (_) {
      // probar siguiente candidato
    }
  }
  return null;
}

function parseAmount(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  const digits = String(value).replace(/[^\d.,-]/g, '');
  const cleaned = digits.includes('.') ? digits.replace(/,/g, '') : digits.replace(',', '.');
  const amount = parseFloat(cleaned);
  return Number.isFinite(amount) ? amount : null;
}

/**
 * Lleva la respuesta de cualquier proveedor al formato {category, detail, amount}.
 * Cubre arrays, objetos envueltos (ej. {"expense": {...}}) y claves con distinta capitalización.
 */
function normalizeExpense(json) {
  let obj = Array.isArray(json) ? json[0] : json;
  if (!obj || typeof obj !== 'object') {
    return null;
  }

  const hasExpenseKeys = o =>
    Object.keys(o).some(k => ['category', 'detail', 'amount'].includes(k.toLowerCase()));
  if (!hasExpenseKeys(obj)) {
    const nested = Object.values(obj).find(v => v && typeof v === 'object' && !Array.isArray(v));
    if (!nested) {
      return null;
    }
    obj = nested;
  }

  const lowerKeys = Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.toLowerCase(), v]));
  return {
    category: lowerKeys.category ?? null,
    detail: lowerKeys.detail ?? null,
    amount: parseAmount(lowerKeys.amount),
  };
}

async function resolveProvider(providerId) {
  if (providerId) {
    return AI_PROVIDERS[providerId];
  }
  const groqEnabled = (await getConfiguration(KEY_GROQ_ENABLED)) === 'true';
  return AI_PROVIDERS[groqEnabled ? PROVIDER_GROQ : PROVIDER_TOGETHER];
}

/**
 * Procesa un texto con el proveedor de IA activo (Groq si está habilitado en
 * configuración, Together AI en caso contrario) y devuelve {category, detail, amount}.
 *
 * @param {string} textToProcess - El texto que se enviará a la API para su procesamiento.
 * @param {string} [providerId] - Fuerza un proveedor concreto (PROVIDER_TOGETHER | PROVIDER_GROQ).
 * @returns {Promise<object | null>} El gasto normalizado o null si hay un error o no se encuentra JSON.
 */
export async function processTextWithAI(textToProcess, providerId) {
  const provider = await resolveProvider(providerId);
  const model = await getConfiguration(provider.modelKey);
  if (!model) {
    console.error(`Modelo de ${provider.label} no configurado. Configúralo en la pantalla de Configuraciones.`);
    return null;
  }
  console.log(`Using provider: ${provider.label}, model: ${model}`);

  const expensesCategories = await getExpenses();
  const categories = expensesCategories.map(i => i.name).join(', ');
  const content = buildPrompt(categories, textToProcess);
  console.log('Content to send:', content);

  try {
    if (!provider.apiKey) {
      throw new Error(`API key de ${provider.label} no configurada en .env`);
    }

    const res = await fetch(provider.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content }],
        ...(provider.jsonMode && { response_format: { type: 'json_object' } }),
      }),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      // Con JSON mode, Groq responde 400 (json_validate_failed) e incluye lo generado en failed_generation
      const failedGeneration = data?.error?.failed_generation;
      const recovered = normalizeExpense(extractJson(failedGeneration));
      if (recovered) {
        console.warn(`⚠️ ${provider.label} JSON validation failed, recovered:`, recovered);
        return recovered;
      }
      throw new Error(`HTTP error! status: ${res.status}, details: ${JSON.stringify(data)}`);
    }

    const message = data?.choices?.[0]?.message;
    const expense = normalizeExpense(extractJson(message?.content));
    if (!expense) {
      console.warn(`⚠️ No JSON found in the ${provider.label} response.`, data?.choices?.[0]);
      return null;
    }

    console.log('✅ JSON extracted:', expense);
    return expense;
  } catch (error) {
    console.error(`Error in processTextWithAI (${provider.label}):`, error);
    return null;
  }
}
