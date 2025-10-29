// hooks/useChat.ts
import { useState, useCallback } from 'react';
import {
  sendChatMessage,
  requestItinerary,
  parseStreamingResponse,
  isLocationQuery,
  extractDestination,
  Message as APIMessage,
} from '../utils/api';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  type?: 'chat' | 'itinerary';
  itineraryData?: any;
  hotelData?: any[];
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello! I'm Milione, your AI travel companion. 🌍

**What I can do:**

✨ Quick Itinerary: Type a city name
💬 Travel Chat: Ask me anything
🏨 Hotel Search: Find accommodations

What would you like to explore today?`,
      timestamp: new Date(),
      type: 'chat',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([
    'Tokyo',
    'Show me hotels in Mohali',
    'Best budget destinations',
    'Travel tips for Europe',
  ]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      // Add user message
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content,
        timestamp: new Date(),
        type: 'chat',
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        // Check if it's a location query for itinerary
        if (isLocationQuery(content)) {
          const destination = extractDestination(content);
          await handleItineraryRequest(destination);
        } else {
          await handleChatRequest([...messages, userMessage]);
        }
      } catch (error) {
        console.error('Send message error:', error);
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I'm having trouble responding. Please try again.",
          timestamp: new Date(),
          type: 'chat',
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading]
  );

  const handleChatRequest = async (conversationMessages: Message[]) => {
    const messageId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: messageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      type: 'chat',
      isStreaming: true,
      hotelData: [],
    };

    setMessages((prev) => [...prev, assistantMessage]);

    const apiMessages: APIMessage[] = conversationMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const reader = await sendChatMessage(apiMessages);

    await parseStreamingResponse(
      reader,
      (content) => {
        // On chunk
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? { ...m, content: (m.content || '') + content }
              : m
          )
        );
      },
      (data) => {
        // On complete
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  content: data.message,
                  isStreaming: false,
                  hotelData: data.hotelData || [],
                }
              : m
          )
        );

        if (data.metadata?.suggestions) {
          setSuggestions(data.metadata.suggestions);
        }
      },
      (error) => {
        // On error
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  content: `Error: ${error}`,
                  isStreaming: false,
                }
              : m
          )
        );
      }
    );
  };

  const handleItineraryRequest = async (destination: string) => {
    const loadingMessageId = (Date.now() + 1).toString();
    const loadingMessage: Message = {
      id: loadingMessageId,
      role: 'assistant',
      content: `Creating your personalized itinerary for ${destination}... ✨`,
      timestamp: new Date(),
      type: 'itinerary',
      itineraryData: null,
      isStreaming: true,
    };

    setMessages((prev) => [...prev, loadingMessage]);

    const reader = await requestItinerary(destination);
    let fullContent = '';

    await parseStreamingResponse(
      reader,
      (content) => {
        // On chunk - accumulate content
        fullContent += content;
      },
      (data) => {
        // On complete
        try {
          // Parse the accumulated content as JSON for itinerary
          const itinerary = JSON.parse(fullContent);

          setMessages((prev) =>
            prev.map((m) =>
              m.id === loadingMessageId
                ? {
                    ...m,
                    content: `Here's your personalized itinerary for ${destination}! 🎉`,
                    itineraryData: itinerary,
                    isStreaming: false,
                  }
                : m
            )
          );

          setSuggestions([
            'Tell me more about local cuisine',
            `Show me hotels in ${destination}`,
            'Suggest budget accommodation',
            'What about nightlife options?',
          ]);
        } catch (parseError) {
          console.error('Failed to parse itinerary:', parseError);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === loadingMessageId
                ? {
                    ...m,
                    content: 'Failed to generate itinerary. Please try again.',
                    isStreaming: false,
                  }
                : m
            )
          );
        }
      },
      (error) => {
        // On error
        setMessages((prev) =>
          prev.map((m) =>
            m.id === loadingMessageId
              ? {
                  ...m,
                  content: `Error: ${error}`,
                  isStreaming: false,
                }
              : m
          )
        );
      }
    );
  };

  const clearMessages = useCallback(() => {
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: `Hello! I'm Milione, your AI travel companion. 🌍

**What I can do:**

✨ Quick Itinerary: Type a city name
💬 Travel Chat: Ask me anything
🏨 Hotel Search: Find accommodations

What would you like to explore today?`,
        timestamp: new Date(),
        type: 'chat',
      },
    ]);
    setSuggestions([
      'Tokyo',
      'Show me hotels in Mohali',
      'Best budget destinations',
      'Travel tips for Europe',
    ]);
  }, []);

  return {
    messages,
    isLoading,
    suggestions,
    sendMessage,
    clearMessages,
  };
}