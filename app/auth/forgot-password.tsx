// app/auth/forgot-password.tsx
import { supabase } from "@/lib/supabase";
import * as Linking from "expo-linking";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;

    const timer = setInterval(() => {
      setCooldownSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const handleResetPassword = async () => {
    if (cooldownSeconds > 0) return;

    if (!email.trim()) {
      setMessage("❌ Please enter your email");
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: Linking.createURL("auth/reset-password"),
      });

      if (error) {
        const secondsMatch = error.message.match(/(\d+)\s*seconds?/i);
        if (secondsMatch) {
          setCooldownSeconds(Number(secondsMatch[1]));
          setMessage("");
        } else {
          setMessage(`❌ ${error.message}`);
        }
      } else {
        setMessage("✅ Password reset link sent! Check your email.");
        setCooldownSeconds(60);
      }
    } catch (error) {
      setMessage(`❌ ${error instanceof Error ? error.message : "Could not send the reset email. Please try again."}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 40,
            paddingBottom: 40,
            justifyContent: "center",
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              paddingHorizontal: 24,
              backgroundColor: "#ffffff",
              alignContent: "center",
            }}
          >
            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              Reset Password
            </Text>
            <Text
              style={{
                color: "#6b7280",
                fontSize: 15,
                marginBottom: 35,
                textAlign: "center",
              }}
            >
              Enter your account email and we will send a password reset link.
            </Text>

            <TextInput
              mode="outlined"
              label="Email"
              left={<TextInput.Icon icon="email" />}
              outlineColor="#e5e7eb"
              activeOutlineColor="#10b981"
              theme={{ colors: { background: "#ffffff" } }}
              style={{ backgroundColor: "white", marginBottom: 16 }}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              onSubmitEditing={handleResetPassword}
              returnKeyType="send"
              // onBlur={() => Keyboard.dismiss()}
            />

            <Button
              mode="contained"
              buttonColor="#10b981"
              onPress={handleResetPassword}
              loading={isLoading}
              disabled={isLoading || cooldownSeconds > 0}
              style={{ borderRadius: 30, marginBottom: 12 }}
            >
              {cooldownSeconds > 0
                ? `Send Again in ${cooldownSeconds}s`
                : "Send Reset Link"}
            </Button>

            <Button
              mode="text"
              textColor="#6b7280"
              onPress={() => router.replace("/auth/signin")}
            >
              Back to Sign In
            </Button>

            {message ? (
              <Text
                style={{
                  color: message.includes("✅") ? "#10b981" : "#ef4444",
                  marginTop: 16,
                  textAlign: "center",
                }}
              >
                {message}
              </Text>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
