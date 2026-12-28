import { StyleSheet } from "react-native";

export const policyStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7faf8",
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
    fontSize: 16,
    lineHeight: 25,
  },
  backLink: {
    color: "#08664a",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 24,
  },
});
