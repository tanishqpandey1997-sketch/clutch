import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Art, Card, Chip, Panel, Pill, T } from "../../components/ui";
import { Screen, useNow } from "../../components/Screen";
import { useClutch } from "../../lib/store";
import { inr, left, stats } from "../../lib/logic";
import { color } from "../../lib/theme";

export default function Hold() {
  const { d, store } = useClutch();
  const [filter, setFilter] = useState("waiting");
  useNow(30000);
  const st = stats(d, store.uid());
  const list = d.items.filter(i => (filter === "waiting" ? !i.state : !!i.state));
  return (
    <Screen title="On hold" right={<Pill bg={color.lime}>{`${st.open.length} waiting`}</Pill>}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Chip label="Waiting" active={filter === "waiting"} onPress={() => setFilter("waiting")} />
        <Chip label="Decided" active={filter === "decided"} onPress={() => setFilter("decided")} />
      </View>
      {list.length ? list.map(i => {
        const over = !i.state && i.ends <= Date.now();
        return (
          <Card key={i.id} onPress={() => router.push(`/item/${i.id}`)} style={{ flexDirection: "row", gap: 14, alignItems: "center", opacity: i.state ? 0.55 : 1 }}>
            <Art name={i.art} style={{ width: 72, height: 72 }} />
            <View style={{ flex: 1 }}>
              <T weight="medium" numberOfLines={1}>{i.name}</T>
              <T muted numberOfLines={1} style={{ fontSize: 13 }}>{i.shop || " "}</T>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                <T weight="semibold">{inr(i.price)}</T>
                {i.state
                  ? <Pill bg={i.state === "skip" ? color.lime : color.blush} glyph={i.state === "skip" ? "check" : null}>{i.state === "skip" ? "W" : "Copped"}</Pill>
                  : <Pill bg={over ? color.blush : color.aqua}>{over ? "Make the call" : left(i.ends - Date.now())}</Pill>}
              </View>
            </View>
          </Card>
        );
      }) : (
        <Panel><T muted style={{ textAlign: "center" }}>{filter === "waiting" ? "Nothing waiting. Main character move: tap + before you cop." : "Your Ws and Ls will show up here."}</T></Panel>
      )}
    </Screen>
  );
}
