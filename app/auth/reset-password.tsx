import { supabase } from "@/lib/supabase";
import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";

export default function ResetPassword() {
    const router = useRouter();
    const routeParams = useLocalSearchParams<{
        code?: string | string[];
        access_token?: string | string[];
        refresh_token?: string | string[];
        token_hash?: string | string[];
        error?: string | string[];
        error_description?: string | string[];
    }>();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [isProcessingLink, setIsProcessingLink] = useState(true);
    const [isRecoverySessionReady, setIsRecoverySessionReady] = useState(false);
    const lastHandledCredentialsRef = useRef<string | null>(null);
    const isMountedRef = useRef(true);
    const routeCode = Array.isArray(routeParams.code) ? routeParams.code[0] : routeParams.code;
    const routeAccessToken = Array.isArray(routeParams.access_token) ? routeParams.access_token[0] : routeParams.access_token;
    const routeRefreshToken = Array.isArray(routeParams.refresh_token) ? routeParams.refresh_token[0] : routeParams.refresh_token;
    const routeTokenHash = Array.isArray(routeParams.token_hash) ? routeParams.token_hash[0] : routeParams.token_hash;
    const routeError = Array.isArray(routeParams.error) ? routeParams.error[0] : routeParams.error;
    const routeErrorDescription = Array.isArray(routeParams.error_description)
        ? routeParams.error_description[0]
        : routeParams.error_description;

    const handleUpdatePassword = async () => {
        if (!isRecoverySessionReady) {
            setMessage("❌ Open the password reset link from your email first.");
            return;
        }

        if (!newPassword || !confirmPassword) {
            setMessage("❌ Please fill in all fields");
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage("❌ Passwords don't match");
            return;
        }

        if (newPassword.length < 6) {
            setMessage("❌ Password must be at least 6 characters");
            return;
        }

        setIsLoading(true);
        setMessage('');

        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (error) {
                setMessage(`❌ ${error.message}`);
            } else {
                setMessage("✅ Password updated successfully!");
                setTimeout(() => {
                    router.replace("/");
                }, 2000);
            }
        } catch (error) {
            setMessage(`❌ ${error instanceof Error ? error.message : "Could not update your password. Please try again."}`);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        isMountedRef.current = true;

        const handleRecoveryUrl = async (url: string) => {
            let params: URLSearchParams;
            try {
                const parsedUrl = new URL(url);
                params = new URLSearchParams(parsedUrl.search);
                const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ""));
                hashParams.forEach((value, key) => {
                    if (!params.has(key)) params.set(key, value);
                });
            } catch (error) {
                console.error("Could not parse password reset link:", error);
                if (isMountedRef.current) {
                    setMessage("❌ Could not read the reset link. Please request a new one.");
                    setIsProcessingLink(false);
                }
                return;
            }

            const code = params.get("code");
            const accessToken = params.get("access_token");
            const refreshToken = params.get("refresh_token");
            const tokenHash = params.get("token_hash");
            const linkError = params.get("error_description") || params.get("error");

            if (!code && !(accessToken && refreshToken) && !tokenHash && !linkError) {
                if (isMountedRef.current) {
                    setMessage("Open the password reset link from your email to continue.");
                    setIsProcessingLink(false);
                }
                return;
            }

            const credentialKey = [code, accessToken, refreshToken, tokenHash, linkError].join("|");
            if (lastHandledCredentialsRef.current === credentialKey) return;
            lastHandledCredentialsRef.current = credentialKey;
            setIsProcessingLink(true);
            setIsRecoverySessionReady(false);
            setMessage("");

            try {
                if (linkError) {
                    throw new Error(linkError);
                }

                let error: Error | null = null;
                if (code) {
                    ({ error } = await supabase.auth.exchangeCodeForSession(code));
                } else if (accessToken && refreshToken) {
                    ({ error } = await supabase.auth.setSession({
                        access_token: accessToken,
                        refresh_token: refreshToken,
                    }));
                } else if (tokenHash) {
                    ({ error } = await supabase.auth.verifyOtp({
                        token_hash: tokenHash,
                        type: "recovery",
                    }));
                }

                if (error) throw error;
                if (isMountedRef.current) {
                    setIsRecoverySessionReady(true);
                    setMessage("✅ Reset link verified. Choose a new password.");
                }
            } catch (error) {
                if (isMountedRef.current) {
                    setMessage(`❌ ${error instanceof Error ? error.message : "This reset link is invalid or has expired."}`);
                }
            } finally {
                if (isMountedRef.current) setIsProcessingLink(false);
            }
        };

        const subscription = Linking.addEventListener("url", ({ url }) => {
            void handleRecoveryUrl(url);
        });

        const routeQuery = new URLSearchParams();
        if (routeCode) routeQuery.set("code", routeCode);
        if (routeAccessToken) routeQuery.set("access_token", routeAccessToken);
        if (routeRefreshToken) routeQuery.set("refresh_token", routeRefreshToken);
        if (routeTokenHash) routeQuery.set("token_hash", routeTokenHash);
        if (routeError) routeQuery.set("error", routeError);
        if (routeErrorDescription) routeQuery.set("error_description", routeErrorDescription);
        if (routeQuery.toString()) {
            void handleRecoveryUrl(`fcpulse://auth/reset-password?${routeQuery.toString()}`);
        }

        Linking.getInitialURL()
            .then((url) => {
                if (url) return handleRecoveryUrl(url);
                if (isMountedRef.current) {
                    setMessage("Open the password reset link from your email to continue.");
                    setIsProcessingLink(false);
                }
            })
            .catch((error) => {
                console.error("Could not get the initial password reset link:", error);
                if (isMountedRef.current) {
                    setMessage("❌ Could not open the reset link. Please try again from your email.");
                    setIsProcessingLink(false);
                }
            });

        return () => {
            isMountedRef.current = false;
            subscription.remove();
        };
    }, [
        routeAccessToken,
        routeCode,
        routeError,
        routeErrorDescription,
        routeRefreshToken,
        routeTokenHash,
    ]);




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
                        justifyContent: 'center',
                    }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={{
                        flex: 1,
                        justifyContent: "center",
                        paddingHorizontal: 24,
                        backgroundColor: "#ffffff",
                    }}>
                        <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 8, textAlign: 'center' }}>
                            Set New Password 🔑
                        </Text>
                        <Text style={{ color: "#6b7280", textAlign: "center", marginBottom: 20 }}>
                            {isProcessingLink
                                ? "Verifying your secure reset link..."
                                : isRecoverySessionReady
                                    ? "Choose a new password for your account."
                                    : "Open the latest password reset email to continue."}
                        </Text>

                        <TextInput
                            mode='outlined'
                            label="New Password"
                            left={<TextInput.Icon icon='lock' />}
                            right={<TextInput.Icon
                                icon={showPassword ? 'eye-off' : 'eye'}
                                onPress={() => setShowPassword(!showPassword)}
                            />}
                            outlineColor="#e5e7eb"
                            activeOutlineColor="#10b981"
                            theme={{ colors: { background: '#ffffff' } }}
                            style={{ backgroundColor: 'white', marginBottom: 16 }}
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry={!showPassword}
                        />

                        <TextInput
                            mode='outlined'
                            label="Confirm Password"
                            left={<TextInput.Icon icon='lock-check' />}
                            outlineColor="#e5e7eb"
                            activeOutlineColor="#10b981"
                            theme={{ colors: { background: '#ffffff' } }}
                            style={{ backgroundColor: 'white', marginBottom: 16 }}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry={!showPassword}
                            onSubmitEditing={handleUpdatePassword}
                            returnKeyType="done"
                        />

                        <Button
                            mode="contained"
                            buttonColor="#10b981"
                            onPress={handleUpdatePassword}
                            loading={isLoading}
                            disabled={isLoading || isProcessingLink || !isRecoverySessionReady}
                            style={{ borderRadius: 30 }}
                        >
                            Update Password
                        </Button>

                        {message ? (
                            <Text style={{
                                color: message.includes('✅') ? "#10b981" : "#ef4444",
                                marginTop: 16,
                                textAlign: "center"
                            }}>
                                {message}
                            </Text>
                        ) : null}

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </>
    );
}
