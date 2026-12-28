import { policyStyles as styles } from "@/constants/policyStyles";
import { Stack } from "expo-router";
import { ScrollView, View } from "react-native";
import { Text } from "react-native-paper";

const sections = [
  ["Your account", "FC Pulse uses your username and email address to create and manage your account. Supabase handles authentication and stores account information."],
  ["Matches and reminders", "We save the leagues and teams you follow, the matches you set reminders for, and your notification preferences so we can show your fixtures and send the alerts you choose."],
  ["Push notifications", "When you enable notifications, we store an Expo push token linked to your account. We use Expo to deliver match alerts to your device. You can turn notifications off in your device settings."],
  ["Your choices", "You can update your preferences in the app or choose Delete account on your profile. For privacy questions or help with your data, email alloolorunfemi@gmail.com."],
];

export default function PrivacyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Privacy Policy", headerBackButtonDisplayMode: "minimal" }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title} variant="headlineMedium">Privacy Policy</Text>
        <Text style={styles.updated}>Last updated: December 28, 2026</Text>
        {sections.map(([heading, body]) => (
          <View key={heading} style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>{heading}</Text>
            <Text style={styles.body}>{body}</Text>
          </View>
        ))}
      </ScrollView>
    </>
  );
}
