import { useAuth } from "@/context/appContext";
import { supabase } from "@/lib/supabase";
import { syncNotificationPreference } from "@/services/matchService";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";

const OTP_EXPIRY_SECONDS = 60 * 60;

export default function ConfirmMail() {
    const router = useRouter();
    const [otp, setOtp] = useState('');
    const [isResending, setIsResending] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [messageStatus, setMessageStatus] = useState("");
    const [otpExpiresAt, setOtpExpiresAt] = useState(() => Date.now() + OTP_EXPIRY_SECONDS * 1000);
    const [otpSecondsRemaining, setOtpSecondsRemaining] = useState(OTP_EXPIRY_SECONDS);
    const { user, setUser } = useAuth()

    useEffect(() => {
        const timer = setInterval(() => {
            setOtpSecondsRemaining(Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000)));
        }, 1000);

        return () => clearInterval(timer);
    }, [otpExpiresAt]);

    const handleResend = async () => {
        if (!user?.email || isResending) return;

        setIsResending(true);
        const { data, error } = await supabase.auth.resend({
            type: "signup",
            email: user.email,
        });
        setIsResending(false);

        if (error) setStatusMessage(error.message || "Error resending email. Try again later.");
        else {
            setOtpExpiresAt(Date.now() + OTP_EXPIRY_SECONDS * 1000);
            setOtpSecondsRemaining(OTP_EXPIRY_SECONDS);
            setStatusMessage("✅ Confirmation email resent!");
            setMessageStatus('success');
        }
    };


    const submitOTP = async () => {
        if (!otp.trim()) {
            setStatusMessage("❌ Please enter the OTP");
            return;
        }

        setIsVerifying(true);
        setStatusMessage("");

        const { data, error } = await supabase.auth.verifyOtp({
            email: user?.email ?? "",
            token: otp,
            type: "email",
        });

        setIsVerifying(false);

        if (error) {
            setStatusMessage(`${error.message}`);
            setMessageStatus('error')
        } else {

            //update the user_preference table with default values
            syncNotificationPreference({
                enableReminders: true,
                reminderTime: 30
            })
            setStatusMessage("✅ Email verified successfully!");
            setMessageStatus('success')
            router.replace("/leagues");
        }

    }

    return (
        <KeyboardAvoidingView
            style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                paddingHorizontal: 24,
                backgroundColor: "#ffffff",
            }}
        >
            <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 8 }}>
                Check your inbox
            </Text>
            <Text
                style={{
                    textAlign: "center",
                    color: "#6b7280",
                    fontSize: 15,
                    lineHeight: 22,
                    marginBottom: 24,
                }}
            >
                We’ve sent a confirmation link to your email. Please verify your account
                to continue.
            </Text>
            <Text style={{ color: otpSecondsRemaining > 0 ? "#6b7280" : "#ef4444", marginBottom: 16 }}>
                {otpSecondsRemaining > 0
                    ? `Your code expires in ${Math.floor(otpSecondsRemaining / 60)}:${String(otpSecondsRemaining % 60).padStart(2, "0")}.`
                    : "Your code has expired. Resend the email to get a new code."}
            </Text>

            <TextInput
                mode='outlined'
                label="OTP"
                left={<TextInput.Icon icon='key' />}
                outlineColor="#e5e7eb"
                activeOutlineColor="#10b981"
                theme={{ colors: { background: '#ffffff' } }}
                style={{ backgroundColor: 'white', width: '100%', marginBottom: 16 }}
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter OTP..."
                keyboardType="number-pad"
                maxLength={6}
                onSubmitEditing={submitOTP}
                returnKeyType="done"
            />

            <Button
                mode="contained"
                buttonColor="#10b981"
                onPress={submitOTP}
                loading={isVerifying}
                disabled={isVerifying || !otp.trim() || otpSecondsRemaining === 0}
                style={{ width: "100%", borderRadius: 30, marginBottom: 12 }}
            >
                Verify OTP
            </Button>


            <Button
                mode="outlined"
                textColor="#10b981"
                onPress={handleResend}
                loading={isResending}
                disabled={isResending || !user?.email}
                style={{ width: "100%", borderRadius: 30, marginBottom: 12 }}
            >
                Resend Email
            </Button>

            <Button
                mode="text"
                textColor="#6b7280"
                onPress={() => router.replace("/auth/signin")}
            >
                Back to Sign In
            </Button>

            {statusMessage ? (
                <Text style={{ color: messageStatus === 'error' ? 'red' : messageStatus === 'success' ? 'green' : "#6b7280", marginTop: 16, textAlign: "center" }}>
                    {statusMessage}
                </Text>
            ) : null}
        </KeyboardAvoidingView>
    );
}

