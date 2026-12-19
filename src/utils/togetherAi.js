import { processTextWithAI } from './aiClient';
import { PROVIDER_TOGETHER } from './aiProviders';

/**
 * Procesa un texto dado utilizando la API de Together AI y devuelve un JSON.
 *
 * @param {string} textToProcess - El texto que se enviará a la API para su procesamiento.
 * @returns {Promise<object | null>} Una promesa que resuelve con el objeto JSON procesado
 * o null si hay un error o no se encuentra JSON.
 */
export function processTextWithTogetherAI(textToProcess) {
  return processTextWithAI(textToProcess, PROVIDER_TOGETHER);
}
