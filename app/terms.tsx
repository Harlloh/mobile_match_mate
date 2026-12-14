import { appName } from "@/lib/utils";
import { Stack, useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

function TermsScreen() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: "Terms of Service",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title} variant="headlineMedium">
          Terms of Service
        </Text>
        <Text style={styles.updated}>Last updated: December 14, 2026</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Acceptance of these terms</Text>
          <Text style={styles.body}>
            By creating an account or using {appName}, you agree to these Terms
            of Service and to use the app in compliance with applicable laws.
            If you do not agree, do not use {appName}.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Use of the app</Text>
          <Text style={styles.body}>
            {appName} helps users follow football matches, leagues, teams,
            favourites, and match reminders. You are responsible for activity
            performed under your account and for maintaining the security of
            your sign-in details.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Acceptable use</Text>
          <Text style={styles.body}>
            You may not misuse the app, attempt to gain unauthorized access,
            interfere with other users or services, reverse engineer protected
            systems, or use automated means that materially impair the service.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Accounts and termination</Text>
          <Text style={styles.body}>
            You may stop using {appName} at any time. We may suspend or terminate
            access if we reasonably believe your use violates these terms,
            creates risk or harm, or is unlawful. Where possible, we will provide
            notice and a way to request account deletion.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Notifications and reminders</Text>
          <Text style={styles.body}>
            Match reminders are provided as a convenience. Delivery depends on
            your device settings, network availability, and operating system
            services. Match dates, times, scores, and other information may
            change or be delayed.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Third-party services</Text>
          <Text style={styles.body}>
            The app may use third-party providers for authentication, hosting,
            football data, and notifications. Those services are subject to
            their own terms and availability, and we do not control their content
            or operation.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Availability and changes</Text>
          <Text style={styles.body}>
            We may update, suspend, or discontinue features as the app evolves.
            We may revise these terms and will update the date above when changes
            are made. Continued use after changes means you accept the revised
            terms.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Disclaimer</Text>
          <Text style={styles.body}>
            The app is provided on an as-is and as-available basis. To the extent
            permitted by law, we disclaim warranties of merchantability, fitness
            for a particular purpose, and uninterrupted or error-free operation.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Limitation of liability</Text>
          <Text style={styles.body}>
            To the maximum extent permitted by law, {appName} and its operators
            will not be liable for indirect, incidental, special, consequential,
            or punitive damages arising from or related to your use of the app.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. Contact</Text>
          <Text style={styles.body}>
            For questions about these Terms of Service, contact
            {" "}alloolorunfemi@gmail.com.
          </Text>
        </View>

        <Text
          style={styles.backLink}
          onPress={() => router.back()}
        >
          Back
        </Text>
      </ScrollView>
    </>
  );
}

export default TermsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 50,
  },
  title: {
    color: "#111827",
    fontWeight: "700",
  },
  updated: {
    color: "#6b7280",
    fontSize: 13,
    marginTop: 6,
  },
  section: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 16,
    marginTop: 16,
  },
  sectionTitle: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  body: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 22,
  },
  backLink: {
    color: "#10b981",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 24,
  },
});
