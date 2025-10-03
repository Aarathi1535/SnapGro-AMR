import React, { useRef, useEffect } from "react";
import { View, Text, StyleSheet, Animated, Dimensions } from "react-native";

const { height, width } = Dimensions.get("window");

const RiderEarnings = () => {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [floatAnim]);

  return (
    <View style={styles.earningsContainer}>
      <Animated.View style={[styles.comingSoonBox, { transform: [{ translateY: floatAnim }] }]}>
        <Text style={styles.heading}>💰 Rider Earnings</Text>
        <Text style={styles.subText}>🚧 This feature is coming soon 🚀</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  earningsContainer: {
    height: height,
    width: width,
    backgroundColor: "linear-gradient(135deg, #6dd5ed, #2193b0)", // RN doesn’t support CSS gradients directly
    backgroundColor: "#2193b0", // fallback solid
    alignItems: "center",
    justifyContent: "center",
  },
  comingSoonBox: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    paddingVertical: 40,
    paddingHorizontal: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
  heading: {
    fontSize: 28,
    marginBottom: 15,
    color: "#333",
    fontWeight: "bold",
    textAlign: "center",
  },
  subText: {
    fontSize: 18,
    color: "#555",
    textAlign: "center",
  },
});

export default RiderEarnings;
