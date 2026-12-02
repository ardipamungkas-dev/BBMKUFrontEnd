// LoadingOverlay.tsx (Pastikan file Anda seperti ini)
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

interface LoadingOverlayProps {
  message: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <View style={styles.overlay}>
      <ActivityIndicator size="large" color="#FFFFFF" />
      {/* PASTIKAN 'message' DIBUNGKUS DENGAN <Text> */}
      <Text style={styles.text}>{message}</Text> 
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    // ... (styling tetap sama)
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.85)', 
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999, 
  },
  text: {
    marginTop: 15,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

export default LoadingOverlay;