// Entry: send each person to the right place (intro, sign-in, setup or the app).
import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useClutch, SEEN_INTRO } from "../lib/store";

export default function Index() {
  const { d, mode } = useClutch();
  const [seen, setSeen] = useState(null);
  useEffect(() => { AsyncStorage.getItem(SEEN_INTRO).then(v => setSeen(!!v)).catch(() => setSeen(false)); }, []);
  if (!d.ready || seen === null) return null;
  if (mode === "demo") return <Redirect href="/home" />;
  if (!d.user) return <Redirect href={seen ? "/auth" : "/onboarding"} />;
  if (!d.profile) return <Redirect href="/setup" />;
  return <Redirect href="/home" />;
}
