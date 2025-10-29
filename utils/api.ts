// utils/api.ts
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.10:3002';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  message: string;
  metadata?: any;
  hotelData?: any[];
  flightData?: any[];
}

/**
 * Send a chat message to the API
 */
export async function sendChatMessage(
  messages: Message[],
  userId: string = 'mobile-user'
) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, userId, sessionId: Date.now() }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // ✅ Instead of using .body.getReader(), just return the parsed JSON
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Chat API Error:', error);
    throw error;
  }
}


/**
 * Request an itinerary for a destination
 */
export async function requestItinerary(
  destination: string,
  travelers: string = '2',
  duration: string = '5',
  budget: string = 'moderate'
): Promise<ReadableStreamDefaultReader<Uint8Array>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/itinerary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        destination,
        travelers,
        duration,
        budget,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No reader available');
    }

    return reader;
  } catch (error) {
    console.error('Itinerary API Error:', error);
    throw error;
  }
}

/**
 * Fetch hotels from MCP
 */
export async function getHotels(city: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tool: 'getHotels',
        input: { city },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error('Get Hotels Error:', error);
    throw error;
  }
}

/**
 * Fetch flights from MCP
 */
export async function getFlights(
  source: string,
  destination: string,
  date: string
) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tool: 'getFlights',
        input: { source, destination, date },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error('Get Flights Error:', error);
    throw error;
  }
}

/**
 * Create a booking
 */
export async function createBooking(
  userId: string,
  hotelId: string,
  checkin: string,
  checkout: string
) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tool: 'createBooking',
        input: {
          user_id: userId,
          hotel_id: hotelId,
          checkin,
          checkout,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result.data || null;
  } catch (error) {
    console.error('Create Booking Error:', error);
    throw error;
  }
}

/**
 * Parse streaming response from the API
 */
export async function parseStreamingResponse(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onChunk: (content: string) => void,
  onComplete: (data: ChatResponse) => void,
  onError: (error: string) => void
) {
  const decoder = new TextDecoder();
  let fullContent = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));

            if (data.type === 'chunk') {
              fullContent += data.content;
              onChunk(data.content);
            } else if (data.type === 'complete') {
              onComplete({
                message: data.message || fullContent,
                metadata: data.metadata,
                hotelData: data.hotelData,
                flightData: data.flightData,
              });
            } else if (data.type === 'error') {
              onError(data.error);
            }
          } catch (e) {
            console.error('Parse error:', e);
          }
        }
      }
    }
  } catch (error) {
    console.error('Stream parsing error:', error);
    onError(error instanceof Error ? error.message : 'Unknown error');
  }
}

/**
 * Check if query is a location query
 */
export function isLocationQuery(query: string): boolean {
  const trimmedQuery = query.trim();
  const words = trimmedQuery.split(' ');

  if (words.length <= 3 && !/\?/.test(trimmedQuery)) {
    const questionWords = ['how', 'what', 'when', 'where', 'why', 'who'];
    const firstWord = words[0].toLowerCase();

    if (!questionWords.includes(firstWord)) {
      return true;
    }
  }

  const itineraryKeywords = /^(plan|itinerary for|visit|trip to|travel to|going to|create.*itinerary|make.*plan)/i;
  return itineraryKeywords.test(trimmedQuery);
}

/**
 * Extract destination from query
 */
export function extractDestination(query: string): string {
  const trimmedQuery = query.trim();
  const match = trimmedQuery.match(
    /^(?:plan|itinerary for|visit|trip to|travel to|going to)\s+(.+)/i
  );
  if (match) {
    return match[1];
  }
  return trimmedQuery;
}