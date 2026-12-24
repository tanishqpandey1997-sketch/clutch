// Clutch UI kit: text, buttons, pills, cards, artwork, logo, toast. Built from the design-system tokens.
import React, { createContext, useContext, useRef, useState, useCallback } from "react";
import { Animated, Pressable, StyleSheet, Text, View, TextInput } from "react-native";
import { SvgXml } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, font, radius, type } from "../lib/theme";
import { ART, G, people } from "../lib/art";

/* ---------- text ---------- */
export const T = ({ style, mono, weight = "regular", size, muted, children, ...p }) => (
  <Text {...p} style={[{ fontFamily: mono ? font.mono : font[weight], color: muted ? color.muted : color.fg, ...type.bodySm }, size && { fontSize: size, lineHeight: Math.round(size * 1.3) }, style]}>{children}</Text>
);
export const H1 = ({ style, children, ...p }) => <T {...p} weight="semibold" style={[{ fontSize: 32, lineHeight: 36, letterSpacing: -0.6 }, style]}>{children}</T>;
export const H2 = ({ style, children, ...p }) => <T {...p} weight="semibold" style={[{ ...type.heading }, style]}>{children}</T>;
export const Eyebrow = ({ style, children, ...p }) => <T {...p} mono muted style={[{ ...type.caption, textTransform: "uppercase" }, style]}>{children}</T>;

/* ---------- artwork ---------- */
export const Art = ({ name, style, rounded = radius.tag }) => (
  <View style={[{ overflow: "hidden", borderRadius: rounded }, style]}>
    <SvgXml xml={(ART[name] || ART.gift)()} width="100%" height="100%" />
  </View>
);
export const Avatar = ({ who = "aarav", size = 40 }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden" }}>
    <SvgXml xml={(people[who] || people.aarav)()} width="100%" height="100%" />
  </View>
);
export const Glyph = ({ name, size = 12, tint = color.ink }) => <SvgXml xml={G[name]} width={size} height={size} color={tint} />;
export const Icon = ({ xml, size = 22, tint = color.fg }) => <SvgXml xml={xml} width={size} height={size} color={tint} />;

const MARK = (tile = color.indigo) => `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="10" fill="${tile}"/><path d="M22.6 10.4A8.2 8.2 0 1 0 22.6 21.6" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/><circle cx="17.4" cy="16" r="3.8" fill="${color.lime}"/></svg>`;
export const Mark = ({ size = 30, tile }) => <SvgXml xml={MARK(tile)} width={size} height={size} />;
export const Logo = ({ size = 30 }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} accessibilityLabel="Clutch">
    <Mark size={size} />
    <T weight="heavy" style={{ fontSize: size * 0.74, lineHeight: size, letterSpacing: -1 }}>clutch<T weight="heavy" style={{ color: color.indigo, fontSize: size * 0.74 }}>.</T></T>
  </View>
);

/* ---------- controls ---------- */
export function Button({ title, onPress, kind = "secondary", small, disabled, style, left, accessibilityLabel }) {
  const primary = kind === "primary", accent = kind === "accent";
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel || title} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, primary && s.btnPrimary, accent && s.btnAccent, disabled && { opacity: 0.4 }, pressed && { transform: [{ scale: 0.98 }], opacity: 0.85 }, style]}>
      {left}
      <T weight="medium" style={[{ fontSize: small ? 14 : 16 }, (primary || accent) && { color: color.paper }]}>{title}</T>
    </Pressable>
  );
}
export const Pill = ({ bg = color.lime, children, glyph, style }) => (
  <View style={[s.pill, { backgroundColor: bg }, style]}>
    {glyph ? <Glyph name={glyph} size={11} /> : null}
    <T mono style={{ fontSize: 11, lineHeight: 14, letterSpacing: 0.3, color: color.ink, textTransform: "uppercase" }}>{children}</T>
  </View>
);
export const Card = ({ style, children, onPress }) => onPress
  ? <Pressable onPress={onPress} style={({ pressed }) => [s.card, pressed && { opacity: 0.8 }, style]}>{children}</Pressable>
  : <View style={[s.card, style]}>{children}</View>;
export const Panel = ({ style, children }) => <View style={[s.panel, style]}>{children}</View>;
export const Chip = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }}
    style={[s.chip, active && { backgroundColor: color.fg, borderColor: color.fg }]}>
    <T style={[{ fontSize: 14 }, active && { color: color.paper }]}>{label}</T>
  </Pressable>
);
export function Field({ prefix, suffix, style, inputStyle, ...p }) {
  return (
    <View style={[s.field, style]}>
      {prefix ? <T muted>{prefix}</T> : null}
      <TextInput placeholderTextColor="#9a9a9a" style={[s.input, inputStyle]} {...p} />
      {suffix}
    </View>
  );
}
export const Label = ({ children }) => <T weight="medium" muted style={{ fontSize: 13, marginTop: 4 }}>{children}</T>;
export const Meter = ({ value, track = "rgba(0,0,0,0.12)", fill = color.ink, mark = true, height = 10 }) => (
  <View style={{ height, borderRadius: height, backgroundColor: track, marginVertical: 12 }}>
    <View style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: "100%", borderRadius: height, backgroundColor: fill }} />
    {mark ? <View style={{ position: "absolute", left: "75%", top: -6, bottom: -6, width: 2, backgroundColor: color.ink }} /> : null}
  </View>
);

/* ---------- toast with optional Undo ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [t, setT] = useState(null);
  const anim = useRef(new Animated.Value(0)).current, timer = useRef();
  const show = useCallback((msg, opts = {}) => {
    clearTimeout(timer.current);
    setT({ msg, ...opts });
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
    timer.current = setTimeout(() => Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setT(null)), opts.undo || opts.win ? 4000 : 2600);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {t ? (
        <Animated.View accessibilityLiveRegion="polite" pointerEvents="box-none"
          style={[s.toast, { bottom: insets.bottom + 92, backgroundColor: t.win ? color.lime : color.ink, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
          {t.win ? <Glyph name="spark" size={16} /> : null}
          <T style={{ flex: 1, fontSize: 14, color: t.win ? color.ink : color.paper }}>{t.msg}</T>
          {t.undo ? <Pressable hitSlop={12} onPress={() => { t.undo(); anim.setValue(0); setT(null); }}><T weight="semibold" style={{ fontSize: 14, textDecorationLine: "underline", color: t.win ? color.ink : color.paper }}>Undo</T></Pressable> : null}
        </Animated.View>
      ) : null}
    </ToastCtx.Provider>
  );
}

export const s = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: radius.button, borderWidth: 1, borderColor: color.line, paddingHorizontal: 18, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, backgroundColor: color.paper },
  btnSmall: { minHeight: 44, paddingHorizontal: 14 },
  btnPrimary: { backgroundColor: color.ink, borderColor: color.ink },
  btnAccent: { backgroundColor: color.indigo, borderColor: color.indigo },
  pill: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.button },
  card: { backgroundColor: color.paper, borderWidth: 1, borderColor: color.line, borderRadius: radius.card, padding: 16 },
  panel: { backgroundColor: color.panel, borderRadius: radius.card, padding: 16 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: radius.button, borderWidth: 1, borderColor: color.line, justifyContent: "center", alignItems: "center" },
  field: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: color.line, borderRadius: radius.button, paddingLeft: 16, paddingRight: 6, minHeight: 50, backgroundColor: color.paper },
  input: { flex: 1, minHeight: 48, fontFamily: font.regular, fontSize: 16, color: color.fg, paddingVertical: 10 },
  toast: { position: "absolute", left: 16, right: 16, borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48 },
});
