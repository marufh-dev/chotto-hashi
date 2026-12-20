import { ScrollView, Text, View } from "react-native";
import { TEMPLATES } from "@chotto/core";
// Expo shell reusing the shared core. Website quality wins; expand after web launch.
export default function Home() {
  return (
    <ScrollView style={{ backgroundColor: "#fff8ec", padding: 20 }}>
      <Text style={{ fontSize: 40, fontWeight: "800" }}>ছোট্ট হাসি</Text>
      <Text style={{ fontSize: 17, marginBottom: 18 }}>সব উপহার ফ্রি।</Text>
      {TEMPLATES.map(t => (
        <View key={t.slug} style={{ backgroundColor: "#fff", borderWidth: 2, borderRadius: 18, padding: 16, marginBottom: 12 }}>
          <Text style={{ fontSize: 22, fontWeight: "700" }}>{t.bn.name}</Text>
          <Text>{t.bn.tagline}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
