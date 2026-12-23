import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Easing, Modal, Platform, SafeAreaView, ScrollView, StatusBar,
  StyleSheet, Switch, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient as SvgGrad, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MISSIONS = ['None', 'Math', 'Shake', 'Phrase', 'QR Scan'];
const SNOOZE = [{ id: 'none', l: 'No snooze', m: 0 }, { id: 'max2', l: 'Max 2', m: 2 }, { id: 'shrink', l: '10→5→2m', m: 3 }];
const FADES = ['Off', '15s', '30s'];
const NATIVE = Platform.OS !== 'web';
const p2 = (n) => String(n).padStart(2, '0');
const toMin = (h, m, ap) => ((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + m;
const fromMin = (t) => {
  const w = ((t % 1440) + 1440) % 1440, h24 = Math.floor(w / 60);
  return `${h24 % 12 || 12}:${p2(w % 60)} ${h24 >= 12 ? 'PM' : 'AM'}`;
};

const INIT = {
  class_days: {
    name: 'Class Days',
    alarms: [
      { id: 'a1', hour: 5, min: 30, ampm: 'AM', label: 'Morning Prep', days: [0, 1, 2, 3, 4], mission: 'Math', snooze: 'shrink', fade: '30s', enabled: true },
      { id: 'a2', hour: 6, min: 45, ampm: 'AM', label: '8:00 AM Lab', days: [0, 2, 4], mission: 'Shake', snooze: 'max2', fade: '15s', enabled: true },
      { id: 'a3', hour: 1, min: 15, ampm: 'PM', label: 'Afternoon Class', days: [1, 3], mission: 'None', snooze: 'max2', fade: 'Off', enabled: false },
    ],
  },
  exam_week: {
    name: 'Exam Week',
    alarms: [
      { id: 'e1', hour: 4, min: 30, ampm: 'AM', label: 'Final Review Block', days: [0, 1, 2, 3, 4, 5], mission: 'Math', snooze: 'none', fade: '15s', enabled: true },
      { id: 'e2', hour: 6, min: 15, ampm: 'AM', label: 'Leave for Campus', days: [0, 1, 2, 3, 4], mission: 'QR Scan', snooze: 'max2', fade: '30s', enabled: true },
    ],
  },
  weekend: {
    name: 'Weekend',
    alarms: [
      { id: 'w1', hour: 8, min: 30, ampm: 'AM', label: 'Rest Day Wake-Up', days: [5, 6], mission: 'Phrase', snooze: 'max2', fade: '30s', enabled: true },
      { id: 'w2', hour: 9, min: 0, ampm: 'PM', label: 'Prep School Bag', days: [6], mission: 'None', snooze: 'none', fade: 'Off', enabled: true },
    ],
  },
};

const THEMES = {
  dark: {
    bg: ['#181012', '#100B0C', '#0A0708'], card: 'rgba(42,24,29,0.72)', track: 'rgba(0,0,0,0.38)',
    border: 'rgba(254,205,211,0.16)', text: '#FDF2F4', sub: 'rgba(244,224,228,0.72)', muted: 'rgba(226,198,204,0.42)',
    accent: '#E11D48', accent2: '#FB7185', soft: 'rgba(225,29,72,0.20)', modal: '#120B0D', input: 'rgba(254,226,230,0.08)',
  },
  light: {
    bg: ['#FBF6F7', '#F4EAEB', '#EDE0E2'], card: 'rgba(255,252,253,0.84)', track: 'rgba(56,30,36,0.08)',
    border: 'rgba(190,18,60,0.18)', text: '#1F1215', sub: 'rgba(56,30,36,0.72)', muted: 'rgba(88,52,60,0.44)',
    accent: '#BE123C', accent2: '#E11D48', soft: 'rgba(190,18,60,0.12)', modal: '#FAF4F5', input: 'rgba(255,255,255,0.85)',
  },
};

function Clock3D({ now }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      Animated.timing(anim, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
    ])).start();
  }, [anim]);

  const s = now.getSeconds(), m = now.getMinutes() + s / 60, h = (now.getHours() % 12) + m / 60;
  const rotY = anim.interpolate({ inputRange: [0, 1], outputRange: ['-10deg', '10deg'] });
  const rotX = anim.interpolate({ inputRange: [0, 1], outputRange: ['8deg', '-6deg'] });
  const ty = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -4, 0] });

  return (
    <Animated.View style={{ transform: [{ perspective: 360 }, { rotateX: rotX }, { rotateY: rotY }, { translateY: ty }] }}>
      <Svg width={82} height={82} viewBox="0 0 104 104">
        <Defs>
          <SvgGrad id="d" x1="0" y1="0" x2="0" y2="1"><Stop offset="0%" stopColor="#6B2133" /><Stop offset="100%" stopColor="#0B0406" /></SvgGrad>
          <SvgGrad id="b" x1="0" y1="0" x2="1" y2="1"><Stop offset="0%" stopColor="#7A3242" /><Stop offset="55%" stopColor="#2A1118" /><Stop offset="100%" stopColor="#4A1D28" /></SvgGrad>
          <SvgGrad id="a" x1="0" y1="0" x2="1" y2="1"><Stop offset="0%" stopColor="#FDA4AF" /><Stop offset="100%" stopColor="#9F1239" /></SvgGrad>
          <RadialGradient id="f" cx="35%" cy="28%" r="72%"><Stop offset="0%" stopColor="#2A1319" /><Stop offset="100%" stopColor="#080304" /></RadialGradient>
        </Defs>
        <Rect x="10" y="13" width="84" height="84" rx="26" fill="url(#d)" />
        <Rect x="92" y="42" width="5" height="16" rx="2.5" fill="url(#a)" />
        <Rect x="10" y="8" width="84" height="84" rx="26" fill="url(#b)" stroke="rgba(255,228,232,0.35)" strokeWidth="1.5" />
        <Circle cx="52" cy="50" r="30" fill="url(#f)" stroke="rgba(254,205,211,0.16)" strokeWidth="1" />
        <Circle cx="52" cy="50" r="24" stroke="rgba(255,255,255,0.10)" strokeWidth="3.2" fill="none" />
        <Path d="M52 26 A24 24 0 1 1 31 62" stroke="url(#a)" strokeWidth="4" strokeLinecap="round" fill="none" />
        <G rotation={h * 30} origin="52, 50"><Line x1="52" y1="53" x2="52" y2="35" stroke="#FFF1F2" strokeWidth="3.2" strokeLinecap="round" /></G>
        <G rotation={m * 6} origin="52, 50"><Line x1="52" y1="54" x2="52" y2="29" stroke="#FECDD3" strokeWidth="2.3" strokeLinecap="round" /></G>
        <G rotation={s * 6} origin="52, 50"><Line x1="52" y1="57" x2="52" y2="26" stroke="#F43F5E" strokeWidth="1.4" strokeLinecap="round" /></G>
        <Circle cx="52" cy="50" r="4" fill="#E11D48" />
        <Ellipse cx="46" cy="34" rx="20" ry="10" fill="rgba(255,255,255,0.14)" />
      </Svg>
    </Animated.View>
  );
}

export default function App() {
  const [profiles, setProfiles] = useState(INIT);
  const [profKey, setProfKey] = useState('class_days');
  const [dark, setDark] = useState(true);
  const [streak, setStreak] = useState(5);
  const [now, setNow] = useState(() => new Date());
  const [draft, setDraft] = useState(null);
  const [ring, setRing] = useState(null);
  const [ans, setAns] = useState('');
  const [err, setErr] = useState('');
  const ringAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ring || ring.done) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(ringAnim, { toValue: 1, duration: 220, useNativeDriver: NATIVE }),
      Animated.timing(ringAnim, { toValue: -1, duration: 220, useNativeDriver: NATIVE }),
      Animated.timing(ringAnim, { toValue: 0, duration: 220, useNativeDriver: NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [ring, ringAnim]);

  const T = dark ? THEMES.dark : THEMES.light;
  const prof = profiles[profKey];
  const activeCount = prof.alarms.filter((a) => a.enabled).length;

  const next = useMemo(() => {
    const nowM = now.getHours() * 60 + now.getMinutes();
    return prof.alarms.filter((a) => a.enabled).reduce((best, a) => {
      let diff = toMin(a.hour, a.min, a.ampm) - nowM;
      if (diff <= 0) diff += 1440;
      return !best || diff < best.diff ? { alarm: a, diff } : best;
    }, null);
  }, [prof, now]);

  const updateAlarms = (fn) => setProfiles((p) => ({ ...p, [profKey]: { ...p[profKey], alarms: fn(p[profKey].alarms) } }));

  const openEdit = (a) => setDraft(a ? { ...a, days: [...a.days], isNew: false } : {
    id: `n_${Date.now()}`, hour: 6, min: 30, ampm: 'AM', label: 'Morning Class',
    days: [0, 1, 2, 3, 4], mission: 'Math', snooze: 'max2', fade: '15s', enabled: true, isNew: true,
  });

  const saveDraft = () => {
    const item = { ...draft, label: draft.label.trim() || 'Alarm' };
    delete item.isNew;
    updateAlarms((list) => (draft.isNew ? [item, ...list] : list.map((x) => (x.id === item.id ? item : x))));
    setDraft(null);
  };

  const startRing = () => {
    const target = next?.alarm || prof.alarms[0];
    if (!target) return;
    const sOpt = SNOOZE.find((x) => x.id === target.snooze) || SNOOZE[1];
    const a = Math.floor(Math.random() * 14) + 7, b = Math.floor(Math.random() * 9) + 4;
    setAns(''); setErr('');
    setRing({ alarm: target, left: sOpt.m, a, b, shakes: 0, done: false });
  };

  const completeMission = () => { setStreak((s) => s + 1); setRing((r) => ({ ...r, done: true })); };
  const snoozeMins = ring?.alarm.snooze === 'shrink' ? (ring.left === 3 ? 10 : ring.left === 2 ? 5 : 2) : 10;
  const bellRot = ringAnim.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] });

  return (
    <LinearGradient colors={T.bg} style={st.flex}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      {/* Layered Crimson Silk Glow + Subtle Watch Rings */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={[st.orb, { top: -70, right: -60, width: 260, height: 260, backgroundColor: dark ? 'rgba(225,29,72,0.22)' : 'rgba(244,63,94,0.14)' }]} />
        <View style={[st.orb, { top: 240, left: -90, width: 230, height: 230, backgroundColor: dark ? 'rgba(159,18,57,0.18)' : 'rgba(225,29,72,0.10)' }]} />
        <View style={[st.orb, { bottom: -50, right: -50, width: 250, height: 250, backgroundColor: dark ? 'rgba(244,63,94,0.16)' : 'rgba(190,18,60,0.09)' }]} />
        <Svg width="100%" height={360} viewBox="0 0 400 360" style={{ position: 'absolute', top: -10, opacity: 0.16 }}>
          <Circle cx="200" cy="180" r="105" stroke="#FB7185" strokeWidth="1" strokeDasharray="4 8" fill="none" />
          <Circle cx="200" cy="180" r="158" stroke="#E11D48" strokeWidth="1" fill="none" />
        </Svg>
      </View>

      <SafeAreaView style={st.flex}>
        <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={st.rowBetween}>
            <View>
              <View style={st.row}>
                <View style={[st.brandDot, { backgroundColor: T.accent }]} />
                <Text style={[st.title, { color: T.text }]}>Krono</Text>
              </View>
              <Text style={[st.sub, { color: T.sub }]}>{prof.name} · {activeCount} active</Text>
            </View>
            <View style={st.row}>
              <TouchableOpacity onPress={() => setDark(!dark)} style={[st.iconBtn, { backgroundColor: T.card, borderColor: T.border }]}>
                <Feather name={dark ? 'sun' : 'moon'} size={16} color={T.text} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openEdit(null)} style={[st.newBtn, { backgroundColor: T.accent }]}>
                <Feather name="plus" size={15} color="#FFF" />
                <Text style={st.newTxt}>New</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Schedule Profiles */}
          <View style={[st.track, { backgroundColor: T.track, borderColor: T.border }]}>
            {Object.keys(profiles).map((k) => {
              const on = k === profKey;
              return (
                <TouchableOpacity key={k} onPress={() => setProfKey(k)}
                  style={[st.pill, on && { backgroundColor: T.card, borderColor: T.accent2, borderWidth: 1 }]}>
                  <Text style={[st.pillTxt, { color: on ? T.text : T.sub }]}>{profiles[k].name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Hero Countdown Card with 3D Animated Clock */}
          <View style={[st.card, { backgroundColor: T.card, borderColor: T.border }]}>
            <View style={[st.row, { gap: 14 }]}>
              <Clock3D now={now} />
              <View style={st.flex}>
                <View style={st.row}>
                  <Feather name="zap" size={12} color={T.accent} />
                  <Text style={[st.kicker, { color: T.accent }]}>NEXT WAKE-UP</Text>
                </View>
                <Text style={[st.countdown, { color: T.text }]}>
                  {next ? `Rings in ${Math.floor(next.diff / 60)}h ${next.diff % 60}m` : 'No active alarms'}
                </Text>
                <Text numberOfLines={1} style={[st.sub, { color: T.sub }]}>
                  {next ? `${p2(next.alarm.hour)}:${p2(next.alarm.min)} ${next.alarm.ampm} · ${next.alarm.label}` : 'Enable an alarm or switch profile'}
                </Text>
              </View>
            </View>
            <View style={[st.cardFoot, { borderTopColor: T.border }]}>
              <View style={st.row}>
                <View style={[st.checkBox, { backgroundColor: T.soft }]}><Feather name="check" size={12} color={T.accent} /></View>
                <Text style={[st.streakTxt, { color: T.text }]}>{streak} mornings on time</Text>
              </View>
              <TouchableOpacity onPress={startRing} style={[st.testBtn, { backgroundColor: T.soft, borderColor: T.accent2 }]}>
                <Feather name="play" size={11} color={T.text} />
                <Text style={[st.testTxt, { color: T.text }]}>Test Ring</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Scheduled Alarms List */}
          <View style={[st.rowBetween, { marginBottom: 10 }]}>
            <Text style={[st.secTitle, { color: T.sub }]}>SCHEDULED ALARMS</Text>
            <Text style={[st.secMeta, { color: T.muted }]}>Tap time to edit</Text>
          </View>

          {prof.alarms.map((a) => {
            const sLab = (SNOOZE.find((x) => x.id === a.snooze) || SNOOZE[1]).l;
            return (
              <View key={a.id} style={[st.card, { backgroundColor: T.card, borderColor: T.border, opacity: a.enabled ? 1 : 0.54 }]}>
                <View style={st.rowBetween}>
                  <TouchableOpacity onPress={() => openEdit(a)} style={st.flex}>
                    <View style={st.rowBase}>
                      <Text style={[st.timeTxt, { color: T.text }]}>{p2(a.hour)}:{p2(a.min)}</Text>
                      <Text style={[st.ampmTxt, { color: T.accent }]}>{a.ampm}</Text>
                    </View>
                    <Text style={[st.labelTxt, { color: T.sub }]}>{a.label}</Text>
                  </TouchableOpacity>
                  <Switch value={a.enabled} onValueChange={() => updateAlarms((l) => l.map((x) => (x.id === a.id ? { ...x, enabled: !x.enabled } : x)))}
                    trackColor={{ false: T.input, true: T.accent }} thumbColor="#FFF" />
                </View>
                <View style={[st.cardFoot, { borderTopColor: T.border, flexWrap: 'wrap', gap: 6 }]}>
                  <View style={[st.row, { gap: 4 }]}>
                    {DAYS.map((d, i) => {
                      const on = a.days.includes(i);
                      return (
                        <View key={i} style={[st.dayDot, on && { backgroundColor: T.soft }]}>
                          <Text style={[st.dayTxt, { color: on ? T.accent : T.muted }]}>{d}</Text>
                        </View>
                      );
                    })}
                  </View>
                  <View style={[st.row, { gap: 5 }]}>
                    {[a.mission, sLab, a.fade !== 'Off' ? `Fade ${a.fade}` : null].filter(Boolean).map((tag) => (
                      <View key={tag} style={[st.tag, { backgroundColor: T.input, borderColor: T.border }]}>
                        <Text style={[st.tagTxt, { color: T.sub }]}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </SafeAreaView>

      {/* Add / Edit Modal */}
      <Modal visible={!!draft} animationType="slide" transparent>
        {draft && (
          <SafeAreaView style={[st.flex, { backgroundColor: T.modal }]}>
            <ScrollView contentContainerStyle={st.scroll}>
              <View style={[st.rowBetween, { marginBottom: 16 }]}>
                <TouchableOpacity onPress={() => setDraft(null)}><Text style={[st.navBtn, { color: T.sub }]}>Cancel</Text></TouchableOpacity>
                <Text style={[st.modalTitle, { color: T.text }]}>{draft.isNew ? 'New Alarm' : 'Edit Alarm'}</Text>
                <TouchableOpacity onPress={saveDraft}><Text style={[st.navBtn, { color: T.accent }]}>Save</Text></TouchableOpacity>
              </View>

              <View style={[st.card, st.pickerRow, { backgroundColor: T.card, borderColor: T.border }]}>
                <View style={st.col}>
                  <TouchableOpacity style={[st.step, { borderColor: T.border }]} onPress={() => setDraft((d) => ({ ...d, hour: d.hour === 12 ? 1 : d.hour + 1 }))}><Feather name="chevron-up" size={16} color={T.text} /></TouchableOpacity>
                  <Text style={[st.pickNum, { color: T.text }]}>{p2(draft.hour)}</Text>
                  <TouchableOpacity style={[st.step, { borderColor: T.border }]} onPress={() => setDraft((d) => ({ ...d, hour: d.hour === 1 ? 12 : d.hour - 1 }))}><Feather name="chevron-down" size={16} color={T.text} /></TouchableOpacity>
                </View>
                <Text style={[st.pickNum, { color: T.text }]}>:</Text>
                <View style={st.col}>
                  <TouchableOpacity style={[st.step, { borderColor: T.border }]} onPress={() => setDraft((d) => ({ ...d, min: (d.min + 5) % 60 }))}><Feather name="chevron-up" size={16} color={T.text} /></TouchableOpacity>
                  <Text style={[st.pickNum, { color: T.text }]}>{p2(draft.min)}</Text>
                  <TouchableOpacity style={[st.step, { borderColor: T.border }]} onPress={() => setDraft((d) => ({ ...d, min: (d.min + 55) % 60 }))}><Feather name="chevron-down" size={16} color={T.text} /></TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => setDraft((d) => ({ ...d, ampm: d.ampm === 'AM' ? 'PM' : 'AM' }))}
                  style={[st.opt, { backgroundColor: T.soft, borderColor: T.accent2, paddingVertical: 10, paddingHorizontal: 14 }]}>
                  <Text style={[st.optTxt, { color: T.text }]}>{draft.ampm}</Text>
                </TouchableOpacity>
              </View>

              <View style={[st.card, { backgroundColor: T.card, borderColor: T.border }]}>
                <Text style={[st.kicker, { color: T.accent, marginBottom: 8 }]}>SLEEP-CYCLE BEDTIMES (90-MIN)</Text>
                <View style={st.wrapRow}>
                  {[540, 450, 360].map((dur) => (
                    <View key={dur} style={[st.tag, { backgroundColor: T.input, borderColor: T.border }]}>
                      <Text style={[st.optTxt, { color: T.text }]}>{fromMin(toMin(draft.hour, draft.min, draft.ampm) - dur)} ({dur / 60}h)</Text>
                    </View>
                  ))}
                </View>
              </View>

              <Text style={[st.fLab, { color: T.sub }]}>LABEL</Text>
              <TextInput value={draft.label} onChangeText={(v) => setDraft((d) => ({ ...d, label: v }))}
                placeholder="e.g., 8:00 AM Lab" placeholderTextColor={T.muted}
                style={[st.input, { color: T.text, backgroundColor: T.input, borderColor: T.border }]} />

              <Text style={[st.fLab, { color: T.sub }]}>REPEAT DAYS</Text>
              <View style={st.wrapRow}>
                {DAYS.map((d, i) => {
                  const on = draft.days.includes(i);
                  return (
                    <TouchableOpacity key={i} onPress={() => setDraft((x) => ({ ...x, days: on ? x.days.filter((v) => v !== i) : [...x.days, i].sort() }))}
                      style={[st.opt, { backgroundColor: on ? T.soft : T.input, borderColor: on ? T.accent2 : T.border }]}>
                      <Text style={[st.optTxt, { color: on ? T.text : T.sub }]}>{d}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {[
                ['WAKE-UP MISSION', MISSIONS, 'mission'],
                ['SNOOZE CAP', SNOOZE, 'snooze'],
                ['GENTLE FADE-IN', FADES, 'fade'],
              ].map(([title, opts, field]) => (
                <View key={field}>
                  <Text style={[st.fLab, { color: T.sub }]}>{title}</Text>
                  <View style={st.wrapRow}>
                    {opts.map((o) => {
                      const val = typeof o === 'string' ? o : o.id, lab = typeof o === 'string' ? o : o.l, on = draft[field] === val;
                      return (
                        <TouchableOpacity key={val} onPress={() => setDraft((x) => ({ ...x, [field]: val }))}
                          style={[st.opt, { backgroundColor: on ? T.soft : T.input, borderColor: on ? T.accent2 : T.border }]}>
                          <Text style={[st.optTxt, { color: on ? T.text : T.sub }]}>{lab}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))}

              {!draft.isNew && (
                <TouchableOpacity onPress={() => { updateAlarms((l) => l.filter((x) => x.id !== draft.id)); setDraft(null); }}
                  style={[st.delBtn, { borderColor: T.accent, backgroundColor: T.soft }]}>
                  <Text style={[st.optTxt, { color: T.accent }]}>Delete Alarm</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      {/* Ringing & Wake-Up Mission Modal */}
      <Modal visible={!!ring} animationType="fade" transparent>
        {ring && (
          <SafeAreaView style={[st.flex, { backgroundColor: T.modal, padding: 20 }]}>
            <View style={st.rowBetween}>
              <Text style={[st.modalTitle, { color: T.text }]}>{ring.done ? 'Morning Cleared' : 'Alarm Active'}</Text>
              <TouchableOpacity onPress={() => setRing(null)}><Text style={[st.navBtn, { color: T.sub }]}>Close</Text></TouchableOpacity>
            </View>

            {!ring.done ? (
              <View style={st.center}>
                <Animated.View style={{ transform: [{ rotate: bellRot }], marginBottom: 12 }}>
                  <LinearGradient colors={[T.accent2, T.accent]} style={st.ringBadge}>
                    <Feather name="bell" size={32} color="#FFF1F2" />
                  </LinearGradient>
                </Animated.View>
                <Text style={[st.ringTime, { color: T.text }]}>{p2(ring.alarm.hour)}:{p2(ring.alarm.min)} {ring.alarm.ampm}</Text>
                <Text style={[st.sub, { color: T.sub, marginBottom: 16 }]}>{ring.alarm.label} · Fade-in {ring.alarm.fade}</Text>

                <View style={[st.card, { width: '100%', backgroundColor: T.card, borderColor: T.border }]}>
                  {ring.alarm.mission === 'Math' ? (
                    <>
                      <Text style={[st.kicker, { color: T.accent, textAlign: 'center' }]}>MATH MISSION · SOLVE TO DISMISS</Text>
                      <Text style={[st.mathQ, { color: T.text }]}>{ring.a} + {ring.b} = ?</Text>
                      <View style={[st.row, { gap: 8 }]}>
                        <TextInput value={ans} onChangeText={setAns} keyboardType="numeric" placeholder="Answer" placeholderTextColor={T.muted}
                          style={[st.input, st.flex, { marginBottom: 0, color: T.text, backgroundColor: T.input, borderColor: T.border }]} />
                        <TouchableOpacity onPress={() => (parseInt(ans, 10) === ring.a + ring.b ? completeMission() : setErr('Incorrect — try again.'))}
                          style={[st.primBtn, { backgroundColor: T.accent }]}><Text style={st.newTxt}>Unlock</Text></TouchableOpacity>
                      </View>
                      {!!err && <Text style={[st.errTxt, { color: T.accent2 }]}>{err}</Text>}
                    </>
                  ) : ring.alarm.mission === 'Shake' ? (
                    <>
                      <Text style={[st.kicker, { color: T.accent, textAlign: 'center' }]}>SHAKE MISSION · 10 SHAKES</Text>
                      <Text style={[st.mathQ, { color: T.text }]}>{ring.shakes} / 10</Text>
                      <View style={[st.barTrack, { backgroundColor: T.input }]}><View style={[st.barFill, { width: `${(ring.shakes / 10) * 100}%`, backgroundColor: T.accent }]} /></View>
                      <TouchableOpacity onPress={() => { const n = ring.shakes + 2; setRing((r) => ({ ...r, shakes: n })); if (n >= 10) completeMission(); }}
                        style={[st.primBtn, { backgroundColor: T.accent }]}><Text style={st.newTxt}>Simulate Shake</Text></TouchableOpacity>
                    </>
                  ) : ring.alarm.mission === 'Phrase' ? (
                    <>
                      <Text style={[st.kicker, { color: T.accent, textAlign: 'center' }]}>TYPE EXACTLY: I AM AWAKE</Text>
                      <View style={[st.row, { gap: 8, marginTop: 10 }]}>
                        <TextInput value={ans} onChangeText={setAns} placeholder="Type phrase..." placeholderTextColor={T.muted}
                          style={[st.input, st.flex, { marginBottom: 0, color: T.text, backgroundColor: T.input, borderColor: T.border }]} />
                        <TouchableOpacity onPress={() => (ans.trim().toUpperCase() === 'I AM AWAKE' ? completeMission() : setErr('Type "I AM AWAKE".'))}
                          style={[st.primBtn, { backgroundColor: T.accent }]}><Text style={st.newTxt}>Unlock</Text></TouchableOpacity>
                      </View>
                      {!!err && <Text style={[st.errTxt, { color: T.accent2 }]}>{err}</Text>}
                    </>
                  ) : (
                    <>
                      <Text style={[st.kicker, { color: T.accent, textAlign: 'center', marginBottom: 10 }]}>
                        {ring.alarm.mission === 'QR Scan' ? 'QR MISSION · SCAN BATHROOM TAG' : 'QUICK DISMISS'}
                      </Text>
                      <TouchableOpacity onPress={completeMission} style={[st.primBtn, { backgroundColor: T.accent }]}>
                        <Text style={st.newTxt}>{ring.alarm.mission === 'QR Scan' ? 'Simulate QR Scan' : 'Dismiss Alarm'}</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>

                <TouchableOpacity disabled={ring.left <= 0} onPress={() => setRing((r) => ({ ...r, left: r.left - 1 }))}
                  style={[st.snoozeBtn, { borderColor: T.border, backgroundColor: T.input, opacity: ring.left <= 0 ? 0.45 : 1 }]}>
                  <Text style={[st.optTxt, { color: T.text }]}>
                    {ring.left <= 0 ? 'Snooze cap reached — complete mission' : `Snooze (${snoozeMins} min · ${ring.left} left)`}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={st.center}>
                <View style={[st.doneBadge, { backgroundColor: 'rgba(34,197,94,0.16)' }]}><Feather name="check" size={32} color="#22C55E" /></View>
                <Text style={[st.modalTitle, { color: T.text, fontSize: 22, marginTop: 10 }]}>Morning Cleared</Text>
                <Text style={[st.sub, { color: T.sub, marginBottom: 16 }]}>{streak} mornings on time</Text>
                <View style={[st.card, { width: '100%', backgroundColor: T.card, borderColor: T.border }]}>
                  {[['Profile', prof.name], ['First Task', ring.alarm.label], ['Morning Weather', '28° · Partly Cloudy']].map(([k, v]) => (
                    <View key={k} style={[st.rowBetween, { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: T.border }]}>
                      <Text style={{ color: T.sub, fontSize: 13 }}>{k}</Text>
                      <Text style={{ color: T.text, fontSize: 13, fontWeight: '700' }}>{v}</Text>
                    </View>
                  ))}
                </View>
                <TouchableOpacity onPress={() => setRing(null)} style={[st.primBtn, { width: '100%', backgroundColor: T.accent, marginTop: 12 }]}>
                  <Text style={st.newTxt}>Done</Text>
                </TouchableOpacity>
              </View>
            )}
          </SafeAreaView>
        )}
      </Modal>
    </LinearGradient>
  );
}

const st = StyleSheet.create({
  flex: { flex: 1 }, scroll: { padding: 18, paddingBottom: 32 },
  orb: { position: 'absolute', borderRadius: 999 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  rowBase: { flexDirection: 'row', alignItems: 'baseline', gap: 5 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  col: { alignItems: 'center', gap: 6 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  brandDot: { width: 9, height: 9, borderRadius: 3 },
  title: { fontSize: 21, fontWeight: '800', letterSpacing: -0.5 },
  sub: { fontSize: 12.5, marginTop: 2 },
  iconBtn: { width: 36, height: 36, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  newBtn: { height: 36, paddingHorizontal: 12, borderRadius: 11, flexDirection: 'row', alignItems: 'center', gap: 4 },
  newTxt: { color: '#FFF', fontSize: 13, fontWeight: '700', textAlign: 'center' },
  track: { flexDirection: 'row', padding: 4, borderRadius: 14, borderWidth: 1, marginVertical: 14, gap: 4 },
  pill: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  pillTxt: { fontSize: 12, fontWeight: '700' },
  card: { borderRadius: 20, borderWidth: 1, padding: 15, marginBottom: 12 },
  kicker: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.7 },
  countdown: { fontSize: 21, fontWeight: '800', marginVertical: 3, fontVariant: ['tabular-nums'] },
  cardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11, paddingTop: 10, borderTopWidth: 1 },
  checkBox: { width: 22, height: 22, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  streakTxt: { fontSize: 12, fontWeight: '700' },
  testBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: 11, borderRadius: 10, borderWidth: 1 },
  testTxt: { fontSize: 11.5, fontWeight: '700' },
  secTitle: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.8 },
  secMeta: { fontSize: 11.5 },
  timeTxt: { fontSize: 28, fontWeight: '700', fontVariant: ['tabular-nums'] },
  ampmTxt: { fontSize: 12, fontWeight: '800' },
  labelTxt: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  dayDot: { width: 20, height: 20, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  dayTxt: { fontSize: 10, fontWeight: '800' },
  tag: { paddingVertical: 3, paddingHorizontal: 7, borderRadius: 7, borderWidth: 1 },
  tagTxt: { fontSize: 10.5, fontWeight: '700' },
  modalTitle: { fontSize: 16, fontWeight: '800' },
  navBtn: { fontSize: 14, fontWeight: '700' },
  pickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  step: { width: 36, height: 28, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pickNum: { fontSize: 30, fontWeight: '700', fontVariant: ['tabular-nums'] },
  fLab: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginBottom: 6, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, marginBottom: 12 },
  opt: { paddingVertical: 7, paddingHorizontal: 11, borderRadius: 10, borderWidth: 1 },
  optTxt: { fontSize: 12, fontWeight: '700' },
  delBtn: { padding: 12, borderRadius: 12, borderWidth: 1, alignItems: 'center', marginTop: 6 },
  ringBadge: { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  ringTime: { fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  mathQ: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginVertical: 10 },
  primBtn: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  errTxt: { fontSize: 12, textAlign: 'center', marginTop: 8, fontWeight: '600' },
  barTrack: { height: 10, borderRadius: 6, overflow: 'hidden', marginBottom: 12 },
  barFill: { height: '100%', borderRadius: 6 },
  snoozeBtn: { width: '100%', padding: 13, borderRadius: 14, borderWidth: 1, alignItems: 'center', marginTop: 6 },
  doneBadge: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});