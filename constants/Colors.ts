// constants/Colors.ts
export const Colors = {
  light: {
    text: '#000',
    background: '#fff',
    tint: '#2563eb',
    tabIconDefault: '#ccc',
    tabIconSelected: '#2563eb',
  },
  dark: {
    text: '#fff',
    background: '#000',
    tint: '#60a5fa',
    tabIconDefault: '#6b7280',
    tabIconSelected: '#60a5fa',
    card: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.1)',
    primary: '#2563eb',
    secondary: '#60a5fa',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    gray: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    },
  },
};

// constants/Sizes.ts
export const Sizes = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
  },
  fontSize: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  iconSize: {
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
  },
};

// constants/Api.ts
export const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
};

// constants/Destinations.ts
export const POPULAR_CITIES = [
  'Tokyo',
  'Paris',
  'New York',
  'Barcelona',
  'Dubai',
  'London',
  'Rome',
  'Bangkok',
  'Singapore',
  'Amsterdam',
];

export const TRAVEL_CATEGORIES = [
  { id: 'all', name: 'All', icon: 'grid' },
  { id: 'beach', name: 'Beach', icon: 'sunny' },
  { id: 'city', name: 'City', icon: 'business' },
  { id: 'mountain', name: 'Mountain', icon: 'mountain' },
  { id: 'cultural', name: 'Cultural', icon: 'color-palette' },
  { id: 'adventure', name: 'Adventure', icon: 'trail-sign' },
  { id: 'food', name: 'Food', icon: 'restaurant' },
  { id: 'luxury', name: 'Luxury', icon: 'diamond' },
];

export const BUDGET_RANGES = [
  { id: 'budget', label: 'Budget', range: '$50-100/day' },
  { id: 'moderate', label: 'Moderate', range: '$100-200/day' },
  { id: 'luxury', label: 'Luxury', range: '$200+/day' },
];

export const TRIP_DURATIONS = [
  { id: 'weekend', label: 'Weekend', days: 2 },
  { id: 'short', label: 'Short Trip', days: 5 },
  { id: 'week', label: 'One Week', days: 7 },
  { id: 'long', label: 'Long Stay', days: 14 },
];

// constants/Messages.ts
export const WELCOME_MESSAGE = `Hello! I'm Milione, your AI travel companion. 🌍

**What I can do for you:**

✨ **Quick Itinerary**: Just type a city name (e.g., "Tokyo", "Paris") and I'll instantly create a detailed travel plan with real hotels from our database via MCP!

💬 **Travel Chat**: Ask me anything about travel - tips, recommendations, advice, or general questions.

🏨 **Smart Hotel Search**: Ask about hotels in any city and I'll fetch real options from our database using MCP tools!

To get started:
• Type a destination name for an instant itinerary
• Ask "Show me hotels in [city]" for accommodation
• Ask any travel-related question

What would you like to explore today?`;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: "I'm having trouble connecting. Please check your internet connection.",
  API_ERROR: "Something went wrong. Please try again.",
  TIMEOUT_ERROR: "The request took too long. Please try again.",
  NO_HOTELS: "No hotels found in our database for this city.",
  NO_FLIGHTS: "No flights found for your search.",
};

// constants/Animations.ts
export const ANIMATIONS = {
  DURATION: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  EASING: {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
};