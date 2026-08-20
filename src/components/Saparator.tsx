import { View } from "react-native"

export default function Separator() {
  return <View style={{ flex: 1, flexDirection: "row", gap: 5, justifyContent: "flex-start", marginBottom:20 }}>
    {[1, 2, 3, 4, 5, 6, 7, 8].map((_item, i) => (

      <View key={i} style={{ width: 5, height: 5, backgroundColor: "red", marginBottom: 20, }} />
    ))}
  </View>
}