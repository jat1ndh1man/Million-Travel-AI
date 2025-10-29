"use client"

import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { View, Animated, Pressable, StyleSheet } from "react-native"
import { useEffect, useRef } from "react"

function CustomTabBar({ state, descriptors, navigation }) {
  const chatScaleAnim = useRef(new Animated.Value(1)).current
  const chatGlowAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Continuous pulse animation for chat button
    Animated.loop(
      Animated.sequence([
        Animated.timing(chatGlowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(chatGlowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ]),
    ).start()
  }, [])

  const handleChatPress = () => {
    // Scale animation on press
    Animated.sequence([
      Animated.timing(chatScaleAnim, {
        toValue: 0.92,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(chatScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start()

    const isChatRoute = state.routes[state.index].name === "index"
    if (!isChatRoute) {
      navigation.navigate("index")
    }
  }

  const glowOpacity = chatGlowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  return (
    <View style={styles.tabBarContainer}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key]
          const isFocused = state.index === index
          const isChat = route.name === "index"

          if (isChat) {
            return (
              <Animated.View
                key={route.key}
                style={[
                  styles.chatButtonWrapper,
                  {
                    transform: [{ scale: chatScaleAnim }],
                  },
                ]}
              >
                <Animated.View
                  style={[
                    styles.chatGlow,
                    {
                      opacity: glowOpacity,
                    },
                  ]}
                />
                <Pressable onPress={handleChatPress} style={[styles.chatButton, isFocused && styles.chatButtonActive]}>
                  <Ionicons name="chatbubbles" size={24} color="#fff" />
                </Pressable>
              </Animated.View>
            )
          }

          return (
            <Pressable
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
            >
              <Ionicons
                name={route.name === "explore" ? "compass" : route.name === "profile" ? "person" : "chatbubbles"}
                size={24}
                color={isFocused ? "#2563eb" : "#6b7280"}
              />
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: "Chat",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: "#000",
    borderTopColor: "rgba(255, 255, 255, 0.1)",
    borderTopWidth: 1,
    paddingBottom: 8,
  },
  tabBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 12,
    transition: "all 0.3s ease",
  },
  tabItemActive: {
    backgroundColor: "rgba(37, 99, 235, 0.1)",
  },
  chatButtonWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  chatGlow: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563eb",
    zIndex: 0,
  },
  chatButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  chatButtonActive: {
    backgroundColor: "#1d4ed8",
  },
})
