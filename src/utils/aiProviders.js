import { TOGETHER_AI_API_KEY, GROQ_API_KEY } from '@env';
import { KEY_TOGETHER_AI_MODEL, KEY_GROQ_MODEL } from '../configurations/configurationsDatabase';

export const PROVIDER_TOGETHER = 'together';
export const PROVIDER_GROQ = 'groq';

export const AI_PROVIDERS = {
  [PROVIDER_TOGETHER]: {
    label: 'Together AI',
    url: 'https://api.together.xyz/v1/chat/completions',
    apiKey: TOGETHER_AI_API_KEY,
    modelKey: KEY_TOGETHER_AI_MODEL,
    jsonMode: false,
  },
  [PROVIDER_GROQ]: {
    label: 'Groq',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    apiKey: GROQ_API_KEY,
    modelKey: KEY_GROQ_MODEL,
    // Groq exige que la palabra "json" aparezca en el prompt cuando se usa response_format
    jsonMode: true,
  },
};
