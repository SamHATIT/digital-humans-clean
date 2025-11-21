/**
 * Agent ID Mapping between Gemini V2 and our system
 * 
 * Gemini uses friendly names ('sophie', 'olivia')
 * Our system uses role-based IDs ('pm', 'ba')
 */

export const GEMINI_TO_OUR_IDS: Record<string, string> = {
  'sophie': 'pm',
  'olivia': 'ba',
  'marcus': 'architect',
  'diego': 'apex',
  'zara': 'lwc',
  'raj': 'admin',
  'elena': 'qa',
  'jordan': 'devops',
  'aisha': 'data',
  'lucas': 'trainer'
};

export const OUR_TO_GEMINI_IDS: Record<string, string> = {
  'pm': 'sophie',
  'ba': 'olivia',
  'architect': 'marcus',
  'apex': 'diego',
  'lwc': 'zara',
  'admin': 'raj',
  'qa': 'elena',
  'devops': 'jordan',
  'data': 'aisha',
  'trainer': 'lucas'
};

/**
 * Convert Gemini agent ID to our system ID
 */
export function geminiToOurId(geminiId: string): string {
  return GEMINI_TO_OUR_IDS[geminiId] || geminiId;
}

/**
 * Convert our system ID to Gemini agent ID
 */
export function ourToGeminiId(ourId: string): string {
  return OUR_TO_GEMINI_IDS[ourId] || ourId;
}

/**
 * Convert array of Gemini IDs to our IDs
 */
export function geminiToOurIds(geminiIds: string[]): string[] {
  return geminiIds.map(id => geminiToOurId(id));
}

/**
 * Convert array of our IDs to Gemini IDs
 */
export function ourToGeminiIds(ourIds: string[]): string[] {
  return ourIds.map(id => ourToGeminiId(id));
}
