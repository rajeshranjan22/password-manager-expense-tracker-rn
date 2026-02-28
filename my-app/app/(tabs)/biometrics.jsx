import React, { useEffect, useState } from "react";
import { Text, StyleSheet, View, Button, Alert } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";

export default function BiometricScreen() {
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleAuthenticate = async () => {
    const savedBiometrics = await LocalAuthentication.isEnrolledAsync();

    if (!savedBiometrics) {
      Alert.alert(
        "No Biometrics Found. Please set up biometrics and try again.",
      );
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Authenticate to access",
      fallbackLabel: "Use Passcode",
    });

    if (result.success) {
      setIsAuthenticated(true);
      Alert.alert("Authentication Successful!");
    } else {
      Alert.alert("Authentication Failed. Please try again.");
    }
  };

  const checkBiometricSupport = async () => {
    const supported = await LocalAuthentication.hasHardwareAsync();
    setIsBiometricSupported(supported);
  };
  useEffect(() => {
    checkBiometricSupport();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}> Biometric Authentication </Text>

      <Text style={styles.status}>
        {isBiometricSupported ? "Supported" : "Not Supported"}
      </Text>

      <Button
        title="Authenticate"
        onPress={handleAuthenticate}
        disabled={!isBiometricSupported}
      />

      {isAuthenticated && (
        <Text style={styles.success}>Authenticated Successfully!</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  status: {
    fontSize: 16,
    marginBottom: 20,
  },
  success: {
    marginTop: 20,
    fontSize: 16,
    color: "green",
  },
});
