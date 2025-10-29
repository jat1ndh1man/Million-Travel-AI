// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   KeyboardAvoidingView,
//   Platform,
//   ActivityIndicator,
//   Dimensions,
//   SafeAreaView,
//   StatusBar,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import { useAuth } from '../../contexts/AuthContext';

// const { width } = Dimensions.get('window');

// interface Message {
//   id: string;
//   role: 'user' | 'assistant';
//   content: string;
//   timestamp: Date;
//   isStreaming?: boolean;
//   type?: 'chat' | 'itinerary';
//   hotelData?: any[];
// }

// const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

// export default function ChatScreen() {
//   const router = useRouter();
//   const { session } = useAuth();
//   const [messages, setMessages] = useState<Message[]>([
//     {
//       id: '1',
//       role: 'assistant',
//       content: `Hello${session?.user?.email ? ` ${session.user.email.split('@')[0]}` : ''}! I'm Millione, your AI travel companion. 🌍\n\n**What I can do:**\n\n✨ Quick Itinerary: Type a city name\n💬 Travel Chat: Ask me anything\n🏨 Hotel Search: Find accommodations\n\nWhat would you like to explore today?`,
//       timestamp: new Date(),
//       type: 'chat',
//     },
//   ]);

//   const [input, setInput] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [suggestions, setSuggestions] = useState([
//     'Tokyo',
//     'Show me hotels in Mohali',
//     'Best budget destinations',
//     'Travel tips for Europe',
//   ]);

//   const scrollViewRef = useRef<ScrollView>(null);

//   const scrollToBottom = useCallback(() => {
//     scrollViewRef.current?.scrollToEnd({ animated: true });
//   }, []);

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const handleSend = async () => {
//     if (!input.trim() || isLoading) return;

//     const userMessage: Message = {
//       id: Date.now().toString(),
//       role: 'user',
//       content: input,
//       timestamp: new Date(),
//       type: 'chat',
//     };

//     setMessages((prev) => [...prev, userMessage]);
//     const currentInput = input;
//     setInput('');
//     setIsLoading(true);

//     try {
//       const response = await fetch(`${API_BASE_URL}/api/chat`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           messages: [...messages, userMessage].map((m) => ({
//             role: m.role,
//             content: m.content,
//           })),
//           userId: session?.user?.id || 'mobile-user',
//           sessionId: Date.now(),
//         }),
//       });

//       if (!response.ok) throw new Error('Failed to get response');

//       const reader = response.body?.getReader();
//       const decoder = new TextDecoder();

//       if (!reader) throw new Error('No reader available');

//       const messageId = (Date.now() + 1).toString();
//       const assistantMessage: Message = {
//         id: messageId,
//         role: 'assistant',
//         content: '',
//         timestamp: new Date(),
//         type: 'chat',
//         isStreaming: true,
//         hotelData: [],
//       };

//       setMessages((prev) => [...prev, assistantMessage]);

//       let fullContent = '';
//       let hotelData: any[] = [];

//       while (true) {
//         const { done, value } = await reader.read();
//         if (done) break;

//         const chunk = decoder.decode(value);
//         const lines = chunk.split('\n');

//         for (const line of lines) {
//           if (line.startsWith('data: ')) {
//             try {
//               const data = JSON.parse(line.slice(6));

//               if (data.type === 'chunk') {
//                 fullContent += data.content;
//                 setMessages((prev) =>
//                   prev.map((m) =>
//                     m.id === messageId ? { ...m, content: fullContent } : m
//                   )
//                 );
//               } else if (data.type === 'complete') {
//                 hotelData = data.hotelData || [];
//                 setMessages((prev) =>
//                   prev.map((m) =>
//                     m.id === messageId
//                       ? {
//                           ...m,
//                           content: data.message || fullContent,
//                           isStreaming: false,
//                           hotelData: hotelData,
//                         }
//                       : m
//                   )
//                 );

//                 if (data.metadata?.suggestions) {
//                   setSuggestions(data.metadata.suggestions);
//                 }
//               }
//             } catch (e) {
//               console.error('Parse error:', e);
//             }
//           }
//         }
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       const errorMessage: Message = {
//         id: (Date.now() + 1).toString(),
//         role: 'assistant',
//         content: "I'm having trouble connecting. Please check your connection.",
//         timestamp: new Date(),
//         type: 'chat',
//       };
//       setMessages((prev) => [...prev, errorMessage]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleHotelPress = (hotel: any) => {
//     if (hotel.id) {
//       router.push(`/hotel-details/${hotel.id}`);
//     }
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="light-content" />
      
//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.logoContainer}>
//           <View style={styles.logo}>
//             <Ionicons name="compass" size={28} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Millione</Text>
//             <Text style={styles.headerSubtitle}>AI Travel Companion</Text>
//           </View>
//         </View>
//       </View>

//       {/* Messages */}
//       <KeyboardAvoidingView
//         style={styles.flex}
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         keyboardVerticalOffset={90}
//       >
//         <ScrollView
//           ref={scrollViewRef}
//           style={styles.messagesContainer}
//           contentContainerStyle={styles.messagesContent}
//           showsVerticalScrollIndicator={false}
//         >
//           {messages.map((message) => (
//             <View
//               key={message.id}
//               style={[
//                 styles.messageWrapper,
//                 message.role === 'user' && styles.userMessageWrapper,
//               ]}
//             >
//               {message.role === 'assistant' && (
//                 <View style={styles.avatar}>
//                   <Ionicons name="compass" size={16} color="#fff" />
//                 </View>
//               )}

//               <View
//                 style={[
//                   styles.messageBubble,
//                   message.role === 'user' ? styles.userBubble : styles.assistantBubble,
//                 ]}
//               >
//                 <Text
//                   style={[
//                     styles.messageText,
//                     message.role === 'user' ? styles.userText : styles.assistantText,
//                   ]}
//                 >
//                   {message.content}
//                 </Text>
//                 <Text style={styles.timestamp}>
//                   {message.timestamp.toLocaleTimeString([], {
//                     hour: '2-digit',
//                     minute: '2-digit',
//                   })}
//                 </Text>
//               </View>

//               {/* Hotels */}
//               {message.hotelData && message.hotelData.length > 0 && (
//                 <View style={styles.hotelsContainer}>
//                   <Text style={styles.hotelsTitle}>
//                     Available Hotels ({message.hotelData.length})
//                   </Text>
//                   {message.hotelData.map((hotel, index) => (
//                     <TouchableOpacity
//                       key={hotel.id || index}
//                       style={styles.hotelCard}
//                       onPress={() => handleHotelPress(hotel)}
//                     >
//                       <View style={styles.hotelInfo}>
//                         <Text style={styles.hotelName} numberOfLines={2}>
//                           {hotel.name}
//                         </Text>
//                         <Text style={styles.hotelLocation}>
//                           {hotel.type || 'Hotel'} • {hotel.location || 'City'}
//                         </Text>
//                         {hotel.rating && (
//                           <View style={styles.ratingContainer}>
//                             <Ionicons name="star" size={12} color="#facc15" />
//                             <Text style={styles.ratingText}>{hotel.rating}</Text>
//                           </View>
//                         )}
//                       </View>
//                       <View style={styles.hotelPrice}>
//                         <Text style={styles.priceText}>
//                           {hotel.pricePerNight || hotel.price_per_night || 'Contact'}
//                         </Text>
//                         <Text style={styles.perNightText}>per night</Text>
//                       </View>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}
//             </View>
//           ))}

//           {isLoading && (
//             <View style={styles.loadingContainer}>
//               <ActivityIndicator size="small" color="#60a5fa" />
//               <Text style={styles.loadingText}>Thinking...</Text>
//             </View>
//           )}
//         </ScrollView>

//         {/* Suggestions */}
//         <ScrollView
//           horizontal
//           showsHorizontalScrollIndicator={false}
//           style={styles.suggestionsContainer}
//           contentContainerStyle={styles.suggestionsContent}
//         >
//           {suggestions.map((suggestion, index) => (
//             <TouchableOpacity
//               key={`${suggestion}-${index}`}
//               style={styles.suggestionChip}
//               onPress={() => setInput(suggestion)}
//             >
//               <Ionicons
//                 name={
//                   suggestion.toLowerCase().includes('hotel')
//                     ? 'business'
//                     : 'sparkles'
//                 }
//                 size={14}
//                 color="#60a5fa"
//               />
//               <Text style={styles.suggestionText} numberOfLines={1}>
//                 {suggestion}
//               </Text>
//             </TouchableOpacity>
//           ))}
//         </ScrollView>

//         {/* Input */}
//         <View style={styles.inputContainer}>
//           <TextInput
//             style={styles.input}
//             placeholder="Ask about travel..."
//             placeholderTextColor="#6b7280"
//             value={input}
//             onChangeText={setInput}
//             multiline
//             maxLength={500}
//             editable={!isLoading}
//           />
//           <TouchableOpacity
//             style={[
//               styles.sendButton,
//               (!input.trim() || isLoading) && styles.sendButtonDisabled,
//             ]}
//             onPress={handleSend}
//             disabled={!input.trim() || isLoading}
//           >
//             {isLoading ? (
//               <ActivityIndicator size="small" color="#fff" />
//             ) : (
//               <Ionicons name="send" size={20} color="#fff" />
//             )}
//           </TouchableOpacity>
//         </View>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#000',
//   },
//   flex: {
//     flex: 1,
//   },
//   header: {
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     borderBottomWidth: 1,
//     borderBottomColor: 'rgba(255, 255, 255, 0.1)',
//     padding: 16,
//   },
//   logoContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   logo: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: '#2563eb',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     color: '#fff',
//   },
//   headerSubtitle: {
//     fontSize: 12,
//     color: '#9ca3af',
//   },
//   messagesContainer: {
//     flex: 1,
//   },
//   messagesContent: {
//     padding: 16,
//   },
//   messageWrapper: {
//     marginBottom: 16,
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//   },
//   userMessageWrapper: {
//     justifyContent: 'flex-end',
//   },
//   avatar: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: '#2563eb',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: 8,
//   },
//   messageBubble: {
//     maxWidth: width * 0.75,
//     borderRadius: 16,
//     padding: 12,
//   },
//   userBubble: {
//     backgroundColor: '#2563eb',
//   },
//   assistantBubble: {
//     backgroundColor: 'rgba(255, 255, 255, 0.05)',
//     borderWidth: 1,
//     borderColor: 'rgba(255, 255, 255, 0.1)',
//   },
//   messageText: {
//     fontSize: 15,
//     lineHeight: 22,
//   },
//   userText: {
//     color: '#fff',
//   },
//   assistantText: {
//     color: '#e5e7eb',
//   },
//   timestamp: {
//     fontSize: 11,
//     color: 'rgba(255, 255, 255, 0.5)',
//     marginTop: 6,
//   },
//   loadingContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 12,
//   },
//   loadingText: {
//     color: '#60a5fa',
//     marginLeft: 8,
//   },
//   hotelsContainer: {
//     marginTop: 12,
//     padding: 12,
//     backgroundColor: 'rgba(255, 255, 255, 0.05)',
//     borderRadius: 12,
//     width: width - 32,
//   },
//   hotelsTitle: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
//     marginBottom: 12,
//   },
//   hotelCard: {
//     backgroundColor: 'rgba(255, 255, 255, 0.05)',
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 8,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   hotelInfo: {
//     flex: 1,
//     marginRight: 12,
//   },
//   hotelName: {
//     color: '#fff',
//     fontSize: 15,
//     fontWeight: '600',
//     marginBottom: 4,
//   },
//   hotelLocation: {
//     color: '#9ca3af',
//     fontSize: 13,
//   },
//   ratingContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginTop: 4,
//   },
//   ratingText: {
//     color: '#facc15',
//     fontSize: 13,
//     marginLeft: 4,
//   },
//   hotelPrice: {
//     alignItems: 'flex-end',
//   },
//   priceText: {
//     color: '#60a5fa',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   perNightText: {
//     color: '#6b7280',
//     fontSize: 11,
//   },
//   suggestionsContainer: {
//     maxHeight: 50,
//     borderTopWidth: 1,
//     borderTopColor: 'rgba(255, 255, 255, 0.1)',
//   },
//   suggestionsContent: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//   },
//   suggestionChip: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255, 255, 255, 0.05)',
//     borderRadius: 20,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     marginRight: 8,
//   },
//   suggestionText: {
//     color: '#e5e7eb',
//     fontSize: 13,
//     marginLeft: 6,
//   },
//   inputContainer: {
//     flexDirection: 'row',
//     alignItems: 'flex-end',
//     padding: 16,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     borderTopWidth: 1,
//     borderTopColor: 'rgba(255, 255, 255, 0.1)',
//   },
//   input: {
//     flex: 1,
//     backgroundColor: 'rgba(255, 255, 255, 0.05)',
//     borderWidth: 2,
//     borderColor: 'rgba(255, 255, 255, 0.1)',
//     borderRadius: 20,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     color: '#fff',
//     fontSize: 15,
//     maxHeight: 100,
//     marginRight: 8,
//   },
//   sendButton: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: '#2563eb',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   sendButtonDisabled: {
//     opacity: 0.5,
//   },
// });

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  type?: 'chat' | 'itinerary';
  hotelData?: any[];
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function ChatScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello${session?.user?.email ? ` ${session.user.email.split('@')[0]}` : ''}! I'm Millione, your AI travel companion. 🌍\n\n**What I can do:**\n\n✨ Quick Itinerary: Type a city name\n💬 Travel Chat: Ask me anything\n🏨 Hotel Search: Find accommodations\n\nWhat would you like to explore today?`,
      timestamp: new Date(),
      type: 'chat',
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([
    'Tokyo',
    'Show me hotels in Mohali',
    'Best budget destinations',
    'Travel tips for Europe',
  ]);

  const scrollViewRef = useRef<ScrollView>(null);

  const scrollToBottom = useCallback(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
      type: 'chat',
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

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

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          userId: session?.user?.id || 'mobile-user',
          sessionId: Date.now(),
        }),
      });

      if (!response.ok) throw new Error('Failed to get response');

      // Try to get the response body as text first to determine format
      const responseText = await response.text();
      
      // Check if it's streaming format (starts with "data:")
      const isStreamingFormat = responseText.trim().startsWith('data:');

      if (isStreamingFormat) {
        // Parse streaming response
        const lines = responseText.split('\n');
        let fullContent = '';
        let hotelData: any[] = [];

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'chunk') {
                fullContent += data.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === messageId ? { ...m, content: fullContent } : m
                  )
                );
              } else if (data.type === 'complete') {
                hotelData = data.hotelData || [];
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === messageId
                      ? {
                          ...m,
                          content: data.message || fullContent,
                          isStreaming: false,
                          hotelData: hotelData,
                        }
                      : m
                  )
                );

                if (data.metadata?.suggestions) {
                  setSuggestions(data.metadata.suggestions);
                }
              }
            } catch (e) {
              console.error('Parse error:', e);
            }
          }
        }

        // If we didn't get a complete message, mark as done
        if (!hotelData.length && fullContent) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId
                ? { ...m, isStreaming: false }
                : m
            )
          );
        }
      } else {
        // Parse as regular JSON
        try {
          const data = JSON.parse(responseText);
          
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId
                ? {
                    ...m,
                    content: data.message || data.content || responseText,
                    isStreaming: false,
                    hotelData: data.hotelData || [],
                  }
                : m
            )
          );

          if (data.metadata?.suggestions) {
            setSuggestions(data.metadata.suggestions);
          }
        } catch (jsonError) {
          // If JSON parsing fails, treat as plain text
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId
                ? {
                    ...m,
                    content: responseText,
                    isStreaming: false,
                  }
                : m
            )
          );
        }
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting. Please check your connection and try again.",
        timestamp: new Date(),
        type: 'chat',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHotelPress = (hotel: any) => {
    if (hotel.id) {
      router.push(`/hotel-details/${hotel.id}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Ionicons name="compass" size={28} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Millione</Text>
            <Text style={styles.headerSubtitle}>AI Travel Companion</Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageWrapper,
                message.role === 'user' && styles.userMessageWrapper,
              ]}
            >
              {message.role === 'assistant' && (
                <View style={styles.avatar}>
                  <Ionicons name="compass" size={16} color="#fff" />
                </View>
              )}

              <View
                style={[
                  styles.messageBubble,
                  message.role === 'user' ? styles.userBubble : styles.assistantBubble,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    message.role === 'user' ? styles.userText : styles.assistantText,
                  ]}
                >
                  {message.content}
                </Text>
                <Text style={styles.timestamp}>
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>

              {/* Hotels */}
              {message.hotelData && message.hotelData.length > 0 && (
                <View style={styles.hotelsContainer}>
                  <Text style={styles.hotelsTitle}>
                    Available Hotels ({message.hotelData.length})
                  </Text>
                  {message.hotelData.map((hotel, index) => (
                    <TouchableOpacity
                      key={hotel.id || index}
                      style={styles.hotelCard}
                      onPress={() => handleHotelPress(hotel)}
                    >
                      <View style={styles.hotelInfo}>
                        <Text style={styles.hotelName} numberOfLines={2}>
                          {hotel.name}
                        </Text>
                        <Text style={styles.hotelLocation}>
                          {hotel.type || 'Hotel'} • {hotel.location || 'City'}
                        </Text>
                        {hotel.rating && (
                          <View style={styles.ratingContainer}>
                            <Ionicons name="star" size={12} color="#facc15" />
                            <Text style={styles.ratingText}>{hotel.rating}</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.hotelPrice}>
                        <Text style={styles.priceText}>
                          {hotel.pricePerNight || hotel.price_per_night || 'Contact'}
                        </Text>
                        <Text style={styles.perNightText}>per night</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ))}

          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#60a5fa" />
              <Text style={styles.loadingText}>Thinking...</Text>
            </View>
          )}
        </ScrollView>

        {/* Suggestions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.suggestionsContainer}
          contentContainerStyle={styles.suggestionsContent}
        >
          {suggestions.map((suggestion, index) => (
            <TouchableOpacity
              key={`${suggestion}-${index}`}
              style={styles.suggestionChip}
              onPress={() => setInput(suggestion)}
            >
              <Ionicons
                name={
                  suggestion.toLowerCase().includes('hotel')
                    ? 'business'
                    : 'sparkles'
                }
                size={14}
                color="#60a5fa"
              />
              <Text style={styles.suggestionText} numberOfLines={1}>
                {suggestion}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask about travel..."
            placeholderTextColor="#6b7280"
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            editable={!isLoading}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!input.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    padding: 16,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageWrapper: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  userMessageWrapper: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: width * 0.75,
    borderRadius: 16,
    padding: 12,
  },
  userBubble: {
    backgroundColor: '#2563eb',
  },
  assistantBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#fff',
  },
  assistantText: {
    color: '#e5e7eb',
  },
  timestamp: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: 6,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  loadingText: {
    color: '#60a5fa',
    marginLeft: 8,
  },
  hotelsContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    width: width - 32,
  },
  hotelsTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  hotelCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hotelInfo: {
    flex: 1,
    marginRight: 12,
  },
  hotelName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  hotelLocation: {
    color: '#9ca3af',
    fontSize: 13,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    color: '#facc15',
    fontSize: 13,
    marginLeft: 4,
  },
  hotelPrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    color: '#60a5fa',
    fontSize: 16,
    fontWeight: 'bold',
  },
  perNightText: {
    color: '#6b7280',
    fontSize: 11,
  },
  suggestionsContainer: {
    maxHeight: 50,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  suggestionsContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  suggestionText: {
    color: '#e5e7eb',
    fontSize: 13,
    marginLeft: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 15,
    maxHeight: 100,
    marginRight: 8,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});