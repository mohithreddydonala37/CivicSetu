import { GoogleGenerativeAI } from '@google/generative-ai';

interface ClassificationResponse {
  category: string;
  severity: string;
  description: string;
}

// Mock fallback data - returned if all API keys fail
const MOCK_DATA: ClassificationResponse[] = [
  {
    category: 'streetlight',
    severity: 'medium',
    description: 'Broken streetlight pole detected',
  },
  {
    category: 'drainage',
    severity: 'high',
    description: 'Blocked drain causing waterlogging',
  },
  {
    category: 'road_damage',
    severity: 'high',
    description: 'Large pothole on road surface',
  },
  {
    category: 'dumping',
    severity: 'medium',
    description: 'Illegal waste dumping observed',
  },
  {
    category: 'unsafe_area',
    severity: 'high',
    description: 'Poorly lit area with safety concerns',
  },
  {
    category: 'encroachment',
    severity: 'low',
    description: 'Footpath encroachment by vendor stall',
  },
];

/**
 * Get a random mock response
 */
function getRandomMock(): ClassificationResponse {
  return MOCK_DATA[Math.floor(Math.random() * MOCK_DATA.length)];
}

/**
 * Parse and validate a JSON response from Gemini
 */
function parseAndValidateResponse(responseText: string): ClassificationResponse | null {
  try {
    if (!responseText || responseText.trim().length === 0) {
      return null;
    }

    // Remove markdown code block wrappers if present
    let jsonString = responseText.trim();
    if (jsonString.startsWith('```json')) {
      jsonString = jsonString.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    } else if (jsonString.startsWith('```')) {
      jsonString = jsonString.replace(/^```\n?/, '').replace(/\n?```$/, '');
    }

    // Parse JSON
    const parsed = JSON.parse(jsonString);

    // Validate required fields
    if (!parsed.category || !parsed.severity || !parsed.description) {
      return null;
    }

    // Validate category is one of the valid ones
    const validCategories = ['streetlight', 'drainage', 'road_damage', 'encroachment', 'unsafe_area', 'dumping'];
    if (!validCategories.includes(parsed.category)) {
      return null;
    }

    // Validate severity is valid
    const validSeverities = ['low', 'medium', 'high'];
    if (!validSeverities.includes(parsed.severity)) {
      return null;
    }

    // Return validated response
    return {
      category: parsed.category,
      severity: parsed.severity,
      description: String(parsed.description).trim(),
    };
  } catch (error) {
    // Parse/validation error - return null to indicate failure
    return null;
  }
}

/**
 * Try classification with a single API key
 * Returns the classification if successful, null if it fails
 */
async function tryKeyClassification(
  base64Image: string,
  apiKey: string,
  keyIndex: number
): Promise<ClassificationResponse | null> {
  try {
    console.log(`[Gemini] Trying key ${keyIndex}...`);

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are a civic infrastructure expert. Analyze this image of a civic issue and classify it.

Respond with ONLY a valid JSON object (no markdown, no explanation, just pure JSON) with exactly these fields:
{
  "category": "<one of: streetlight, drainage, road_damage, encroachment, unsafe_area, dumping>",
  "severity": "<one of: low, medium, high>",
  "description": "<one sentence describing the issue>"
}`;

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Image,
          mimeType: 'image/jpeg',
        },
      },
      prompt,
    ]);

    const responseText = result.response.text();
    const validated = parseAndValidateResponse(responseText);

    if (validated) {
      console.log(`[Gemini] ✓ Key ${keyIndex} succeeded!`);
      return validated;
    } else {
      console.log(`[Gemini] Key ${keyIndex} returned invalid response`);
      return null;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.log(`[Gemini] Key ${keyIndex} failed: ${errorMessage}`);
    return null;
  }
}

/**
 * Classify a civic infrastructure issue from a base64-encoded image
 * Tries up to 4 API keys with automatic fallback to mock data
 * ALWAYS returns a valid classification - never throws an error
 */
export async function classifyIssue(base64Image: string): Promise<ClassificationResponse> {
  // Validate input
  if (!base64Image || typeof base64Image !== 'string') {
    console.error('Invalid base64Image input');
    return getRandomMock();
  }

  console.log('[Gemini] Starting classification attempts with available keys...');

  // Try each of the 4 API keys in order
  for (let i = 1; i <= 4; i++) {
    const apiKey = import.meta.env[`VITE_GEMINI_KEY_${i}`];

    // Skip if this key is not configured
    if (!apiKey || apiKey.trim().length === 0) {
      console.log(`[Gemini] Key ${i} not configured, skipping`);
      continue;
    }

    // Try this key - wrapped in try-catch to guarantee we don't throw
    try {
      const result = await tryKeyClassification(base64Image, apiKey, i);
      if (result) {
        return result; // Success! Return the classification
      }
    } catch (error) {
      // Should not reach here due to inner try-catch in tryKeyClassification, but just in case
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`[Gemini] Unexpected error with key ${i}: ${errorMessage}`);
    }
  }

  // All keys failed - return graceful mock fallback
  console.log('[Gemini] All keys exhausted - using mock fallback');
  return getRandomMock();
}
