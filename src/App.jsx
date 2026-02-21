import { useState, useEffect, useMemo, useCallback } from "react";
import { loadLogs, saveLog, clearAllLogs, loadSettings, saveSettings as dbSaveSettings } from "./lib/db";

const C = {
  forest: "#2D5F3F",
  forestDeep: "#1E3A28",
  copper: "#C47A3A",
  copperLight: "#D4944F",
  cream: "#F5F1EA",
  warmWhite: "#FEFCF8",
  sand: "#E8E1D3",
  text: "#2A2A24",
  muted: "#8B8577",
  light: "#B5AFA4",
  green: "#3A7A52",
  greenSoft: "rgba(58,122,82,0.08)",
  greenBorder: "rgba(58,122,82,0.18)",
  copperSoft: "rgba(196,122,58,0.10)",
  border: "#DDD8CC",
  white: "#FFFFFF",
};
const F = { slab: "'Alfa Slab One', serif", serif: "'Crimson Pro', Georgia, serif", sans: "'DM Sans', sans-serif" };
const ANIMAL = { steady: "🐢", interval: "🐇" };
const TYPE_LABEL = { steady: "Steady", interval: "Interval" };
const TYPE_CLR = { steady: C.forest, interval: "#8B4049" };

// ═══════════════════════════════════════
// REPP STRIPE — clean standalone band
// Even diagonal bands like a rowing tie
// ═══════════════════════════════════════


// ═══════════════════════════════════════
// PLAN DATA
// ═══════════════════════════════════════
const P=[{c:[{id:"w1d1",l:"Day 1",w:"2,500m",t:"steady",g:"dist",e:12,n:"Focus on three things: technique, relaxation, and efficiency. Smooth acceleration through the drive, slow and relaxed on the recovery. This is your baseline — don't chase pace, chase form."},{id:"w1d2",l:"Day 2",w:"3 × 500m / 2min rest",t:"interval",g:"500",e:10,n:"Your first interval session. Don't get carried away thinking it's easy — you have many weeks ahead to increase intensity. Focus on learning to pace yourself across the reps."},{id:"w1d3",l:"Day 3",w:"2,500m",t:"steady",g:"dist",e:12,n:"Look back at your Day 1 pace. Aim to match it consistently throughout. Resist the temptation to go faster."}],o:[{id:"w1d4",l:"Day 4",w:"10 min",t:"steady",g:"time",e:10,n:"Already doing extras in week 1? Row at a slower pace, making each stroke more efficient."},{id:"w1d5",l:"Day 5",w:"1 × 10min",t:"steady",g:"time",e:10,n:"Five sessions in week one — you must be keen."}]},{c:[{id:"w2d1",l:"Day 1",w:"2,750m",t:"steady",g:"dist",e:13,n:"Distance increases by 250m each week. Aim to keep the same pace as last week."},{id:"w2d2",l:"Day 2",w:"2 × 750m / 2min rest",t:"interval",g:"750",e:10,n:"Intervals 50% longer, fewer reps. Match your 3×500m pace exactly."},{id:"w2d3",l:"Day 3",w:"2,750m",t:"steady",g:"dist",e:13,n:"Same as Day 1 — row as consistently as possible."}],o:[{id:"w2d4",l:"Day 4",w:"10 min",t:"steady",g:"time",e:10,n:"Same pace as your 2,750m sessions."},{id:"w2d5",l:"Day 5",w:"1–2 × 8min / 2min rest",t:"steady",g:"time",e:18,n:"Similar pace to the 10min session."}]},{c:[{id:"w3d1",l:"Day 1",w:"3,000m",t:"steady",g:"dist",e:14,n:"Fitness and technique progressing rapidly. Keep building gradually."},{id:"w3d2",l:"Day 2",w:"1 × 2,000m",t:"interval",g:"2000",e:10,n:"First longer interval. About 2 seconds faster than your 3,000m."},{id:"w3d3",l:"Day 3",w:"3,000m",t:"steady",g:"dist",e:14,n:"Same pace as your first 3,000m."}],o:[{id:"w3d4",l:"Day 4",w:"2,500m",t:"steady",g:"dist",e:12,n:"Same pace, speed up in the last 500m."},{id:"w3d5",l:"Day 5",w:"3 × 500m / 2min rest",t:"interval",g:"500",e:10,n:"1 second faster than week 1."}]},{c:[{id:"w4d1",l:"Day 1",w:"3,250m",t:"steady",g:"dist",e:15,n:"250m more, same pace. Core of your training."},{id:"w4d2",l:"Day 2",w:"2 × 1,000m / 3min rest",t:"interval",g:"1000",e:12,n:"Similar to week 1 intensity."},{id:"w4d3",l:"Day 3",w:"3,250m",t:"steady",g:"dist",e:15,n:"Consistency is key."}],o:[{id:"w4d4",l:"Day 4",w:"3,000m",t:"steady",g:"dist",e:14,n:"Same pace as 3,250m."},{id:"w4d5",l:"Day 5",w:"1 × 2,500m",t:"interval",g:"2000",e:12,n:"Aim 1 second faster."}]},{c:[{id:"w5d1",l:"Day 1",w:"3,500m",t:"steady",g:"dist",e:16,n:"You know what to do."},{id:"w5d2",l:"Day 2",w:"2 × 800m / 2min rest",t:"interval",g:"800",e:10,n:"A month in. Same pace as last week's 2×1,000m."},{id:"w5d3",l:"Day 3",w:"3,500m",t:"steady",g:"dist",e:16,n:"Consistent pacing, good technique."}],o:[{id:"w5d4",l:"Day 4",w:"10 min",t:"steady",g:"time",e:10,n:"Technique focus or 1-2 seconds faster."},{id:"w5d5",l:"Day 5",w:"1 × 10min",t:"steady",g:"time",e:10,n:"Similar pace."}]},{c:[{id:"w6d1",l:"Day 1",w:"3,750m",t:"steady",g:"dist",e:17,n:"50% further than week 1, same pace."},{id:"w6d2",l:"Day 2",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"Same pace as week 3 — can you hold it for both reps?"},{id:"w6d3",l:"Day 3",w:"3,750m",t:"steady",g:"dist",e:17,n:"Consistency, technique, efficiency."}],o:[{id:"w6d4",l:"Day 4",w:"2,500m",t:"steady",g:"dist",e:12,n:"Speed up after halfway."},{id:"w6d5",l:"Day 5",w:"3 × 500m / 2min rest",t:"interval",g:"500",e:10,n:"Should feel short after 800s."}]},{c:[{id:"w7d1",l:"Day 1",w:"4,000m",t:"steady",g:"dist",e:18,n:"If rate over 24spm, lower by 1-2."},{id:"w7d2",l:"Day 2",w:"4 × 500m / 2min rest",t:"interval",g:"500",e:12,n:"One more rep than week 1. 1-2 seconds faster."},{id:"w7d3",l:"Day 3",w:"4,000m",t:"steady",g:"dist",e:18,n:"Rate to 24spm or below."}],o:[{id:"w7d4",l:"Day 4",w:"3,000m",t:"steady",g:"dist",e:14,n:"Lower stroke rate."},{id:"w7d5",l:"Day 5",w:"2 × 1,500m / 3min rest",t:"interval",g:"1500",e:14,n:"1 second faster than 2,000m reps."}]},{c:[{id:"w8d1",l:"Day 1",w:"4,250m",t:"steady",g:"dist",e:19,n:"Technique, relaxation, efficiency."},{id:"w8d2",l:"Day 2",w:"2 × 1,500m / 3min rest",t:"interval",g:"1500",e:14,n:"Same as week 6 2,000m pace. Faster on 2nd."},{id:"w8d3",l:"Day 3",w:"4,000m",t:"steady",g:"dist",e:18,n:"Same pace then speed up final 1,000m."}],o:[{id:"w8d4",l:"Day 4",w:"12–13 min",t:"steady",g:"time",e:13,n:"24spm, constant pace."},{id:"w8d5",l:"Day 5",w:"2 × 1,000m / 3min rest",t:"interval",g:"1000",e:12,n:"Match 4×500m pace."}]},{c:[{id:"w9d1",l:"Day 1",w:"4,500m",t:"steady",g:"dist",e:20,n:"Two months in!"},{id:"w9d2",l:"Day 2",w:"2 × 800m / 2min rest",t:"interval",g:"800",e:10,n:"Aim 1 second faster than week 5."},{id:"w9d3",l:"Day 3",w:"4,000m",t:"steady",g:"dist",e:18,n:"Check technique."}],o:[{id:"w9d4",l:"Day 4",w:"4,000m",t:"steady",g:"dist",e:18,n:"Steady."},{id:"w9d5",l:"Day 5",w:"1 × 10min",t:"steady",g:"time",e:10,n:"A second faster."}]},{c:[{id:"w10d1",l:"Day 1",w:"4,750m",t:"steady",g:"dist",e:21,n:"Great progress."},{id:"w10d2",l:"Day 2",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"1 second faster than week 6."},{id:"w10d3",l:"Day 3",w:"4,000m",t:"steady",g:"dist",e:18,n:"Negative split."}],o:[{id:"w10d4",l:"Day 4",w:"4,000m",t:"steady",g:"dist",e:18,n:"Practice negative split."},{id:"w10d5",l:"Day 5",w:"4 × 500m / 2min rest",t:"interval",g:"500",e:12,n:"Look back to week 7."}]},{c:[{id:"w11d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"Double week 1 distance."},{id:"w11d2",l:"Day 2",w:"4 × 500m / 2min rest",t:"interval",g:"500",e:12,n:"Week 7 pace, faster final."},{id:"w11d3",l:"Day 3",w:"4,000m",t:"steady",g:"dist",e:18,n:"Rate restriction."}],o:[{id:"w11d4",l:"Day 4",w:"12–13 min",t:"steady",g:"time",e:13,n:"Count strokes."},{id:"w11d5",l:"Day 5",w:"2 × 1,500m / 3min rest",t:"interval",g:"1500",e:14,n:"Week 8 pace."}]},{c:[{id:"w12d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"No more increases. Improve pace."},{id:"w12d2",l:"Day 2",w:"2 × 1,500m / 3min rest",t:"interval",g:"1500",e:14,n:"Week 8 pacing."},{id:"w12d3",l:"Day 3",w:"2 × 10min / 2min rest",t:"steady",g:"time",e:22,n:"5K pace, second faster."}],o:[{id:"w12d4",l:"Day 4",w:"4,000m",t:"steady",g:"dist",e:18,n:"20-22spm."},{id:"w12d5",l:"Day 5",w:"2 × 800m / 2min rest",t:"interval",g:"800",e:10,n:"Week 9 pace."}]},{c:[{id:"w13d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"Incremental pace improvements."},{id:"w13d2",l:"Day 2",w:"2 × 1,000m / 3min rest",t:"interval",g:"1000",e:12,n:"Week 9 pace."},{id:"w13d3",l:"Day 3",w:"1 × 15min",t:"steady",g:"time",e:15,n:"Second half faster."}],o:[{id:"w13d4",l:"Day 4",w:"4,000m",t:"steady",g:"dist",e:18,n:"Technique."},{id:"w13d5",l:"Day 5",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"Same as last week's 1,500m."}]},{c:[{id:"w14d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"Faster you row, quicker you finish!"},{id:"w14d2",l:"Day 2",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"Week 12 1,500m pace."},{id:"w14d3",l:"Day 3",w:"2 × 8min / 2min rest",t:"steady",g:"time",e:18,n:"Build on second piece."}],o:[{id:"w14d4",l:"Day 4",w:"15 min",t:"steady",g:"time",e:15,n:"Low rate."},{id:"w14d5",l:"Day 5",w:"4 × 500m / 2min rest",t:"interval",g:"500",e:12,n:"Week 11 pace."}]},{c:[{id:"w15d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"PB time. Speed up last 1,000m."},{id:"w15d2",l:"Day 2",w:"3 × 750m / 2min rest",t:"interval",g:"750",e:11,n:"Faster on the final."},{id:"w15d3",l:"Day 3",w:"2 × 10min / 2min rest",t:"steady",g:"time",e:22,n:"Faster on the final."}],o:[{id:"w15d4",l:"Day 4",w:"4,000m",t:"steady",g:"dist",e:18,n:"22spm."},{id:"w15d5",l:"Day 5",w:"2 × 1,500m / 3min rest",t:"interval",g:"1500",e:14,n:"Save fast rep for next week."}]},{c:[{id:"w16d1",l:"Day 1",w:"5,250m",t:"steady",g:"dist",e:23,n:"Over distance builds capability."},{id:"w16d2",l:"Day 2",w:"3 × 1,500m / 3min rest",t:"interval",g:"1500",e:17,n:"Weeks 13-14 pace."},{id:"w16d3",l:"Day 3",w:"15 min",t:"steady",g:"time",e:15,n:"Week 15 5K pace."}],o:[{id:"w16d4",l:"Day 4",w:"5,000m",t:"steady",g:"dist",e:22,n:"22spm max."},{id:"w16d5",l:"Day 5",w:"2 × 1,000m / 3min rest",t:"interval",g:"1000",e:12,n:"Week 13 pace."}]},{c:[{id:"w17d1",l:"Day 1",w:"5,250m",t:"steady",g:"dist",e:23,n:"Match last week."},{id:"w17d2",l:"Day 2",w:"4 × 500m / 2min rest",t:"interval",g:"500",e:12,n:"Week 11 pace."},{id:"w17d3",l:"Day 3",w:"1 × 15min",t:"steady",g:"time",e:15,n:"Week 15 pace."}],o:[{id:"w17d4",l:"Day 4",w:"15 min",t:"steady",g:"time",e:15,n:"22spm."},{id:"w17d5",l:"Day 5",w:"2 × 8min / 2min rest",t:"steady",g:"time",e:18,n:"Week 14 pace."}]},{c:[{id:"w18d1",l:"Day 1",w:"5,500m",t:"steady",g:"dist",e:24,n:"Same pace as 5,250m."},{id:"w18d2",l:"Day 2",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"Week 14 pace."},{id:"w18d3",l:"Day 3",w:"15 min",t:"steady",g:"time",e:15,n:"Speed up after 10 min."}],o:[{id:"w18d4",l:"Day 4",w:"5,000m",t:"steady",g:"dist",e:22,n:"20spm first half."},{id:"w18d5",l:"Day 5",w:"2 × 1,000m / 3min rest",t:"interval",g:"1000",e:12,n:"Week 16 pace."}]},{c:[{id:"w19d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"Beat week 15 PB?"},{id:"w19d2",l:"Day 2",w:"3 × 800m / 2min rest",t:"interval",g:"800",e:12,n:"Push the last rep."},{id:"w19d3",l:"Day 3",w:"2 × 10min / 2min rest",t:"steady",g:"time",e:22,n:"Steady with rests."}],o:[{id:"w19d4",l:"Day 4",w:"15 min",t:"steady",g:"time",e:15,n:"Technique only."},{id:"w19d5",l:"Day 5",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"Match last week."}]},{c:[{id:"w20d1",l:"Day 1",w:"6,000m",t:"steady",g:"dist",e:27,n:"Furthest yet. Negative split."},{id:"w20d2",l:"Day 2",w:"3 × 1,500m / 3min rest",t:"interval",g:"1500",e:17,n:"Faster on last rep."},{id:"w20d3",l:"Day 3",w:"15 min",t:"steady",g:"time",e:15,n:"Best-ever 5K pace."}],o:[{id:"w20d4",l:"Day 4",w:"5,000m",t:"steady",g:"dist",e:22,n:"Technique."},{id:"w20d5",l:"Day 5",w:"4 × 500m / 2min rest",t:"interval",g:"500",e:12,n:"2K pace indicator."}]},{c:[{id:"w21d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"Build to PB pace by halfway."},{id:"w21d2",l:"Day 2",w:"2 × 1,000m / 3min rest",t:"interval",g:"1000",e:12,n:"Compare paces across groups."},{id:"w21d3",l:"Day 3",w:"2 × 8min / 2min rest",t:"steady",g:"time",e:18,n:"15min pace."}],o:[{id:"w21d4",l:"Day 4",w:"6,000m",t:"steady",g:"dist",e:27,n:"20spm."},{id:"w21d5",l:"Day 5",w:"3 × 1,500m / 3min rest",t:"interval",g:"1500",e:17,n:"Match last week."}]},{c:[{id:"w22d1",l:"Day 1",w:"6,000m",t:"steady",g:"dist",e:27,n:"Couple seconds slower than 5K."},{id:"w22d2",l:"Day 2",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"Last rep faster."},{id:"w22d3",l:"Day 3",w:"15 min",t:"steady",g:"time",e:15,n:"Strict 20spm."}],o:[{id:"w22d4",l:"Day 4",w:"2 × 10min / 2min rest",t:"steady",g:"time",e:22,n:"Rate restrict."},{id:"w22d5",l:"Day 5",w:"3 × 800m / 2min rest",t:"interval",g:"800",e:12,n:"Show the erg who's boss!"}]},{c:[{id:"w23d1",l:"Day 1",w:"5,000m",t:"steady",g:"dist",e:22,n:"New PB."},{id:"w23d2",l:"Day 2",w:"4 × 500m / 2min rest",t:"interval",g:"500",e:12,n:"You know the drill."},{id:"w23d3",l:"Day 3",w:"1 × 15min",t:"steady",g:"time",e:15,n:"Beat yourself on the second half."}],o:[{id:"w23d4",l:"Day 4",w:"5,000m",t:"steady",g:"dist",e:22,n:"Take it easy."},{id:"w23d5",l:"Day 5",w:"2 × 2,000m / 4min rest",t:"interval",g:"2000",e:20,n:"Match or beat."}]},{c:[{id:"w24d1",l:"Day 1",w:"6,000m",t:"steady",g:"dist",e:27,n:"Save energy for intervals."},{id:"w24d2",l:"Day 2",w:"3 × 1,500m / 3min rest",t:"interval",g:"1500",e:17,n:"Final week — finish with a PB."},{id:"w24d3",l:"Day 3",w:"15 min",t:"steady",g:"time",e:15,n:"You're experienced. Use your judgement."}],o:[{id:"w24d4",l:"Day 4",w:"1 × 15min",t:"steady",g:"time",e:15,n:"Second half faster."},{id:"w24d5",l:"Day 5",w:"2 × 1,000m / 3min rest",t:"interval",g:"1000",e:12,n:"Your final session. Look back to week 1."}]}];

// ═══════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════

function LogModal({ s, log, onSave, onClose }) {
  const today = new Date().toISOString().split("T")[0];
  const [date, sD] = useState(log?.date || today);
  const [pace, sP] = useState(log?.pace || "");
  const [time, sT] = useState(log?.time || "");
  const [spm, sS] = useState(log?.spm || "");
  const [notes, sN] = useState(log?.notes || "");
  const inp = { width: "100%", padding: "10px 12px", borderRadius: 6, border: `1px solid ${C.border}`, fontFamily: F.serif, fontSize: 16, color: C.text, background: C.warmWhite, outline: "none", boxSizing: "border-box" };
  const lb = { fontFamily: F.sans, fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.muted, marginBottom: 4, display: "block" };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(30,58,40,0.4)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.warmWhite, borderRadius: 12, width: 400, boxShadow: "0 24px 80px rgba(30,58,40,0.25)", overflow: "hidden" }}>
        <div style={{ background: TYPE_CLR[s.t], padding: "16px 24px", color: C.white }}>
          <div style={{ fontFamily: F.sans, fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.6 }}>{log ? "Edit Log" : "Log Session"}</div>
          <div style={{ fontFamily: F.slab, fontSize: 22, marginTop: 4 }}>{s.w}</div>
        </div>
        <div style={{ padding: "16px 24px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
          <button style={{ width: "100%", padding: "10px", borderRadius: 6, border: `1px dashed ${C.border}`, background: "transparent", fontFamily: F.sans, fontSize: 12, color: C.muted, cursor: "pointer" }}>🔗 Pull from Strava</button>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.light, fontSize: 10, fontFamily: F.sans }}><div style={{ flex: 1, height: 1, background: C.border }} /><span style={{ letterSpacing: "0.08em", textTransform: "uppercase" }}>or manually</span><div style={{ flex: 1, height: 1, background: C.border }} /></div>
          <div><label style={lb}>Date</label><input type="date" style={inp} value={date} onChange={e => sD(e.target.value)} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div><label style={lb}>Pace /500m</label><input style={inp} placeholder="2:15.0" value={pace} onChange={e => sP(e.target.value)} /></div>
            <div><label style={lb}>Total Time</label><input style={inp} placeholder="12:30" value={time} onChange={e => sT(e.target.value)} /></div>
          </div>
          <div><label style={lb}>Stroke Rate</label><input style={inp} placeholder="22 spm" value={spm} onChange={e => sS(e.target.value)} /></div>
          <div><label style={lb}>Notes</label><textarea style={{ ...inp, minHeight: 48, resize: "vertical" }} placeholder="How did it feel?" value={notes} onChange={e => sN(e.target.value)} /></div>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button onClick={onClose} style={{ flex: 1, padding: "11px", borderRadius: 6, border: `1px solid ${C.border}`, background: "transparent", fontFamily: F.sans, fontSize: 13, fontWeight: 500, color: C.muted, cursor: "pointer" }}>Cancel</button>
            <button onClick={() => { onSave({ sessionId: s.id, date, pace, time, spm, notes, completedAt: new Date().toISOString() }); onClose(); }} style={{ flex: 2, padding: "11px", borderRadius: 6, border: "none", background: C.forest, fontFamily: F.sans, fontSize: 13, fontWeight: 600, color: C.white, cursor: "pointer" }}>{log ? "Update" : "Save"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// THIS WEEK SCREEN
// ═══════════════════════════════════════
function ThisWeek({ wk, logs, onLog }) {
  const week = P[wk];
  const all = [...week.c.map(s => ({ ...s, opt: false })), ...week.o.map(s => ({ ...s, opt: true }))];
  const nextId = useMemo(() => all.find(s => !logs[s.id])?.id || null, [all, logs]);
  const [sel, setSel] = useState(nextId || all[0]?.id);
  const [modal, setModal] = useState(false);
  useEffect(() => { setSel(nextId || all[0]?.id) }, [wk]);

  const active = all.find(s => s.id === sel) || all[0];
  const activeLog = logs[active?.id];
  const targetPace = useMemo(() => {
    if (!active) return null;
    for (let w = wk - 1; w >= 0; w--) for (const s of [...P[w].c, ...P[w].o]) if (s.g === active.g && logs[s.id]?.pace) return logs[s.id].pace;
    return null;
  }, [active, wk, logs]);
  const done = all.filter(s => logs[s.id]).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* WEEK BANNER — clean, text only, no background noise */}
      <div style={{ background: C.forestDeep, padding: "28px 32px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: F.slab, fontSize: 48, color: C.white, lineHeight: 1 }}>WEEK {wk + 1}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: F.slab, fontSize: 36, color: C.copper, lineHeight: 1 }}>{done}/{all.length}</div>
            <div style={{ fontFamily: F.sans, fontSize: 10, color: "rgba(255,255,255,0.45)", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 4 }}>Logged</div>
          </div>
        </div>
      </div>

      {/* TWO COLUMNS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", flex: 1, overflow: "hidden" }}>
        {/* LEFT */}
        <div style={{ overflowY: "auto", background: C.cream }}>
          {all.map((s, i) => {
            const logged = !!logs[s.id], isNext = s.id === nextId && !logged, isSel = s.id === sel;
            const firstOpt = s.opt && (i === 0 || !all[i - 1].opt);
            return (
              <div key={s.id}>
                {firstOpt && <div style={{ padding: "14px 24px 6px", fontFamily: F.sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: C.light, borderTop: `1px solid ${C.border}` }}>Optional</div>}
                <div onClick={() => setSel(s.id)} style={{
                  padding: "14px 20px 14px 16px",
                  borderLeft: isSel ? `4px solid ${TYPE_CLR[s.t]}` : "4px solid transparent",
                  background: isSel ? C.warmWhite : logged ? C.greenSoft : isNext ? C.copperSoft : "transparent",
                  cursor: "pointer", transition: "all 0.1s",
                  opacity: s.opt && !logged && !isNext ? 0.45 : 1,
                  display: "flex", alignItems: "center", gap: 12,
                }}>
                  <div style={{ width: 22, flexShrink: 0, display: "flex", justifyContent: "center" }}>
                    {logged ? (
                      <div style={{ width: 20, height: 20, borderRadius: 4, background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L10 3.5" stroke={C.white} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </div>
                    ) : isNext ? (
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: C.copper, boxShadow: `0 0 0 3px ${C.copperSoft}` }} />
                    ) : (
                      <div style={{ width: 12, height: 12, borderRadius: 3, border: `2px solid ${C.border}` }} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontFamily: F.sans, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: logged ? C.green : isNext ? C.copper : C.light }}>{s.l}</span>
                      {isNext && <span style={{ fontFamily: F.sans, fontSize: 8, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: C.white, background: C.copper, padding: "2px 6px", borderRadius: 3 }}>NEXT</span>}
                    </div>
                    <div style={{ fontFamily: F.slab, fontSize: 17, color: logged ? C.green : C.text, marginTop: 2, lineHeight: 1.2 }}>{s.w}</div>
                    {logged && logs[s.id]?.pace && <div style={{ fontFamily: F.sans, fontSize: 11, color: C.green, marginTop: 3 }}>{logs[s.id].date ? new Date(logs[s.id].date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " · " : ""}{logs[s.id].pace}/500m{logs[s.id].time ? ` · ${logs[s.id].time}` : ""}</div>}
                  </div>
                  <span style={{ fontSize: 18, flexShrink: 0, opacity: logged ? 0.4 : 0.8 }}>{ANIMAL[s.t]}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT */}
        <div style={{ overflowY: "auto", background: C.warmWhite }}>
          {active && (
            <>
              <div style={{ background: TYPE_CLR[active.t], padding: "18px 28px", color: C.white }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontFamily: F.sans, fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.6, marginBottom: 4 }}>{active.l} · {TYPE_LABEL[active.t]}</div>
                    <div style={{ fontFamily: F.slab, fontSize: 34, lineHeight: 1 }}>{active.w}</div>
                  </div>
                  <span style={{ fontSize: 32 }}>{ANIMAL[active.t]}</span>
                </div>
              </div>
              <div style={{ padding: "24px 28px" }}>
                <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
                  <div>
                    <div style={{ fontFamily: F.sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.muted, marginBottom: 4 }}>Target Pace</div>
                    <div style={{ fontFamily: F.slab, fontSize: 24, color: C.text }}>{targetPace || "—"}<span style={{ fontFamily: F.sans, fontSize: 11, color: C.muted, marginLeft: 4 }}>/500m</span></div>
                  </div>
                  <div>
                    <div style={{ fontFamily: F.sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.muted, marginBottom: 4 }}>Est. Time</div>
                    <div style={{ fontFamily: F.slab, fontSize: 24, color: C.text }}>~{active.e}<span style={{ fontFamily: F.sans, fontSize: 11, color: C.muted, marginLeft: 4 }}>min</span></div>
                  </div>
                </div>
                <div style={{ padding: "20px 24px", borderRadius: 8, background: C.cream, borderLeft: `3px solid ${TYPE_CLR[active.t]}`, marginBottom: 24 }}>
                  <div style={{ fontFamily: F.sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.muted, marginBottom: 8 }}>Coach's Notes</div>
                  <p style={{ fontFamily: F.serif, fontSize: 17, fontStyle: "italic", color: C.text, lineHeight: 1.75, margin: 0 }}>{active.n}</p>
                </div>
                {activeLog && (
                  <div style={{ padding: "14px 18px", borderRadius: 8, background: C.greenSoft, border: `1px solid ${C.greenBorder}`, marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ fontFamily: F.sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.green }}>Logged</div>
                      {activeLog.date && <div style={{ fontFamily: F.sans, fontSize: 11, color: C.green }}>{new Date(activeLog.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>}
                    </div>
                    <div style={{ display: "flex", gap: 20 }}>
                      {activeLog.pace && <div><div style={{ fontFamily: F.slab, fontSize: 20, color: C.green }}>{activeLog.pace}</div><div style={{ fontFamily: F.sans, fontSize: 10, color: C.muted }}>/500m</div></div>}
                      {activeLog.time && <div><div style={{ fontFamily: F.slab, fontSize: 20, color: C.green }}>{activeLog.time}</div><div style={{ fontFamily: F.sans, fontSize: 10, color: C.muted }}>time</div></div>}
                      {activeLog.spm && <div><div style={{ fontFamily: F.slab, fontSize: 20, color: C.green }}>{activeLog.spm}</div><div style={{ fontFamily: F.sans, fontSize: 10, color: C.muted }}>spm</div></div>}
                    </div>
                    {activeLog.notes && <p style={{ fontFamily: F.serif, fontSize: 13, color: C.text, marginTop: 8, marginBottom: 0, fontStyle: "italic" }}>{activeLog.notes}</p>}
                  </div>
                )}
                <button onClick={() => setModal(true)} style={{ width: "100%", padding: "14px", borderRadius: 8, border: activeLog ? `1px solid ${C.border}` : "none", background: activeLog ? "transparent" : C.forest, fontFamily: F.slab, fontSize: 15, color: activeLog ? C.forest : C.white, cursor: "pointer" }}>
                  {activeLog ? "Edit Log" : "LOG SESSION"}
                </button>
              </div>
              {modal && <LogModal s={active} log={activeLog} onSave={onLog} onClose={() => setModal(false)} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// PLACEHOLDERS + TABS
// ═══════════════════════════════════════
// ═══════════════════════════════════════
// PROGRAMME VIEW — GitHub-style heatmap
// ═══════════════════════════════════════

function Programme({ wk, logs, onWeekClick }) {
  const [hover, setHover] = useState(null);

  // Build grid data: for each week, all sessions
  const grid = useMemo(() => {
    return P.map((week, wi) => {
      const all = [...week.c.map(s => ({ ...s, opt: false })), ...week.o.map(s => ({ ...s, opt: true }))];
      return all.map(s => {
        const log = logs[s.id];
        return { ...s, log, weekIdx: wi };
      });
    });
  }, [logs]);

  // Compute pace ranges per type for color scaling
  const paceRanges = useMemo(() => {
    const byType = { steady: [], interval: [] };
    grid.flat().forEach(s => {
      if (s.log?.pace) {
        const parts = s.log.pace.split(":");
        const secs = parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
        byType[s.t].push(secs);
      }
    });
    const range = (arr) => {
      if (arr.length < 2) return { min: 120, max: 160 };
      return { min: Math.min(...arr), max: Math.max(...arr) };
    };
    return { steady: range(byType.steady), interval: range(byType.interval) };
  }, [grid]);

  // Convert pace string to seconds
  const paceToSecs = (p) => {
    if (!p) return null;
    const parts = p.split(":");
    return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
  };

  // Get color intensity: 0 (slowest) to 1 (fastest)
  const getIntensity = (s) => {
    if (!s.log?.pace) return null;
    const secs = paceToSecs(s.log.pace);
    const r = paceRanges[s.t];
    if (r.max === r.min) return 0.7;
    // Faster = lower seconds = higher intensity
    return Math.max(0.15, Math.min(1, (r.max - secs) / (r.max - r.min)));
  };

  // Color for cell based on type and intensity
  const getCellColor = (s) => {
    const intensity = getIntensity(s);
    if (intensity === null) return null;
    if (s.t === "steady") {
      // Forest green spectrum: light sage → deep forest
      const r = Math.round(120 - intensity * 75);
      const g = Math.round(180 - intensity * 55);
      const b = Math.round(120 - intensity * 55);
      return `rgb(${r},${g},${b})`;
    } else {
      // Burgundy spectrum: light rose → deep burgundy
      const r = Math.round(200 - intensity * 60);
      const g = Math.round(130 - intensity * 65);
      const b = Math.round(130 - intensity * 55);
      return `rgb(${r},${g},${b})`;
    }
  };

  // Max rows (most sessions in a week)
  const maxRows = 5;

  // Stats
  const totalLogged = grid.flat().filter(s => s.log).length;
  const totalSessions = grid.flat().length;

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.cream }}>
      {/* Header */}
      <div style={{ padding: "20px 28px 0", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: F.slab, fontSize: 28, color: C.text, lineHeight: 1 }}>PROGRAMME</div>
            <div style={{ fontFamily: F.serif, fontSize: 14, color: C.muted, fontStyle: "italic", marginTop: 4 }}>24 weeks · {totalLogged} of {totalSessions} sessions logged</div>
          </div>
          {/* Legend */}
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>🐢</span>
              <div style={{ display: "flex", gap: 2 }}>
                {[0.15, 0.4, 0.65, 0.9].map((int, i) => (
                  <div key={i} style={{
                    width: 12, height: 12, borderRadius: 2,
                    background: `rgb(${Math.round(120 - int * 75)},${Math.round(180 - int * 55)},${Math.round(120 - int * 55)})`,
                  }} />
                ))}
              </div>
              <span style={{ fontFamily: F.sans, fontSize: 9, color: C.muted }}>faster →</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>🐇</span>
              <div style={{ display: "flex", gap: 2 }}>
                {[0.15, 0.4, 0.65, 0.9].map((int, i) => (
                  <div key={i} style={{
                    width: 12, height: 12, borderRadius: 2,
                    background: `rgb(${Math.round(200 - int * 60)},${Math.round(130 - int * 65)},${Math.round(130 - int * 55)})`,
                  }} />
                ))}
              </div>
              <span style={{ fontFamily: F.sans, fontSize: 9, color: C.muted }}>faster →</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 12, height: 12, borderRadius: 2, background: C.border }} />
              <span style={{ fontFamily: F.sans, fontSize: 9, color: C.muted }}>not logged</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowX: "auto", overflowY: "auto", padding: "0 28px 20px" }}>
        <div style={{ minWidth: 700 }}>
          {/* Week number header */}
          <div style={{ display: "flex", gap: 3, marginBottom: 6, paddingLeft: 52 }}>
            {grid.map((_, wi) => (
              <div key={wi} style={{
                flex: 1, textAlign: "center",
                fontFamily: F.sans, fontSize: 9, fontWeight: wi === wk ? 800 : 600,
                color: wi === wk ? C.copper : C.light,
                letterSpacing: "0.02em",
              }}>
                {wi + 1}
              </div>
            ))}
          </div>

          {/* Rows: Day 1–5 */}
          {Array.from({ length: maxRows }, (_, row) => (
            <div key={row} style={{ display: "flex", gap: 3, marginBottom: 3 }}>
              {/* Row label */}
              <div style={{
                width: 48, flexShrink: 0, display: "flex", alignItems: "center",
                fontFamily: F.sans, fontSize: 9, fontWeight: 600, color: C.muted,
                letterSpacing: "0.04em",
              }}>
                {row < 3 ? `Day ${row + 1}` : row < 5 ? <span style={{ color: C.light }}>Opt {row - 2}</span> : ""}
              </div>

              {/* Cells */}
              {grid.map((weekSessions, wi) => {
                const s = weekSessions[row];
                if (!s) {
                  return <div key={wi} style={{ flex: 1, aspectRatio: "1.4", borderRadius: 3 }} />;
                }

                const cellColor = getCellColor(s);
                const isLogged = !!s.log;
                const isCurrent = wi === wk;
                const hKey = `${wi}-${row}`;
                const isHovered = hover === hKey;

                return (
                  <div
                    key={wi}
                    onMouseEnter={() => setHover(hKey)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => onWeekClick(wi)}
                    style={{
                      flex: 1, aspectRatio: "1.4", borderRadius: 3,
                      background: cellColor || (s.opt ? "transparent" : C.border),
                      border: isCurrent && !isLogged
                        ? `2px solid ${C.copper}`
                        : s.opt && !isLogged
                        ? `1px dashed ${C.border}`
                        : "1px solid transparent",
                      opacity: isLogged ? 1 : s.opt ? 0.35 : wi > wk + 4 ? 0.3 : 0.5,
                      cursor: "pointer",
                      transition: "transform 0.1s, box-shadow 0.1s",
                      transform: isHovered ? "scale(1.15)" : "scale(1)",
                      boxShadow: isHovered ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
                      position: "relative",
                      zIndex: isHovered ? 10 : 1,
                    }}
                  />
                );
              })}
            </div>
          ))}

        </div>
      </div>

      {/* Hover tooltip */}
      {hover && (() => {
        const [wi, ri] = hover.split("-").map(Number);
        const s = grid[wi]?.[ri];
        if (!s) return null;
        return (
          <div style={{
            position: "fixed", bottom: 80, left: "50%", transform: "translateX(-50%)",
            background: C.warmWhite, borderRadius: 8, padding: "12px 18px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)", border: `1px solid ${C.border}`,
            display: "flex", alignItems: "center", gap: 14, zIndex: 20,
          }}>
            <span style={{ fontSize: 20 }}>{ANIMAL[s.t]}</span>
            <div>
              <div style={{ fontFamily: F.sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.muted }}>
                Week {wi + 1} · {s.l}{s.opt ? " (optional)" : ""}
              </div>
              <div style={{ fontFamily: F.slab, fontSize: 16, color: C.text, marginTop: 2 }}>{s.w}</div>
            </div>
            {s.log?.pace ? (
              <div style={{ borderLeft: `1px solid ${C.border}`, paddingLeft: 14 }}>
                <div style={{ fontFamily: F.slab, fontSize: 18, color: TYPE_CLR[s.t] }}>{s.log.pace}</div>
                <div style={{ fontFamily: F.sans, fontSize: 9, color: C.muted }}>/500m</div>
              </div>
            ) : (
              <div style={{ fontFamily: F.serif, fontSize: 13, color: C.light, fontStyle: "italic", borderLeft: `1px solid ${C.border}`, paddingLeft: 14 }}>
                Not logged
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}

// ═══════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════

function Settings({ logs, onReset }) {
  const [baselinePace, setBaselinePace] = useState("");
  const [stravaConnected, setStravaConnected] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saved, setSaved] = useState(false);

  // Load settings
  useEffect(() => {
    (async () => {
      try {
        const s = await loadSettings();
        setBaselinePace(s.baselinePace || "");
        setStravaConnected(s.stravaConnected || false);
      } catch (e) {}
    })();
  }, []);

  const saveSettingsLocal = async (updates) => {
    const current = { baselinePace, stravaConnected, ...updates };
    try { await dbSaveSettings(current); } catch (e) {}
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const totalLogged = Object.keys(logs).length;

  const sectionStyle = {
    background: C.warmWhite, borderRadius: 8, padding: "20px 24px",
    border: `1px solid ${C.border}`, marginBottom: 16,
  };
  const labelStyle = {
    fontFamily: F.sans, fontSize: 10, fontWeight: 700,
    letterSpacing: "0.1em", textTransform: "uppercase", color: C.muted,
    marginBottom: 8, display: "block",
  };

  return (
    <div style={{ height: "100%", overflowY: "auto", background: C.cream }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "28px 28px 60px" }}>
        <div style={{ fontFamily: F.slab, fontSize: 28, color: C.text, marginBottom: 4 }}>SETTINGS</div>
        <div style={{ fontFamily: F.serif, fontSize: 14, color: C.muted, fontStyle: "italic", marginBottom: 24 }}>
          Configure your training setup
        </div>

        {/* Strava */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Strava</label>
          {stravaConnected ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.green }} />
                <span style={{ fontFamily: F.serif, fontSize: 15, color: C.green, fontWeight: 600 }}>Connected</span>
              </div>
              <button onClick={() => { setStravaConnected(false); saveSettingsLocal({ stravaConnected: false }); }} style={{
                padding: "6px 14px", borderRadius: 6, border: `1px solid ${C.border}`,
                background: "transparent", fontFamily: F.sans, fontSize: 12, fontWeight: 500,
                color: C.muted, cursor: "pointer",
              }}>
                Disconnect
              </button>
            </div>
          ) : (
            <button onClick={() => { setStravaConnected(true); saveSettingsLocal({ stravaConnected: true }); }} style={{
              width: "100%", padding: "12px", borderRadius: 6,
              border: "none", background: "#FC4C02", color: C.white,
              fontFamily: F.sans, fontSize: 13, fontWeight: 600,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              ⚡ Connect Strava
            </button>
          )}
          <p style={{ fontFamily: F.serif, fontSize: 13, color: C.light, marginTop: 10, marginBottom: 0, fontStyle: "italic" }}>
            Pull workout data directly from your Strava activities when logging sessions.
          </p>
        </div>

        {/* Baseline pace */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Baseline Pace</label>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              value={baselinePace}
              onChange={e => setBaselinePace(e.target.value)}
              placeholder="2:20.0"
              style={{
                flex: 1, padding: "10px 12px", borderRadius: 6,
                border: `1px solid ${C.border}`, fontFamily: F.serif,
                fontSize: 18, color: C.text, background: C.cream,
                outline: "none", boxSizing: "border-box",
              }}
            />
            <span style={{ fontFamily: F.sans, fontSize: 12, color: C.muted }}>/500m</span>
            <button onClick={() => saveSettingsLocal({ baselinePace })} style={{
              padding: "10px 18px", borderRadius: 6, border: "none",
              background: C.forest, fontFamily: F.sans, fontSize: 12,
              fontWeight: 600, color: C.white, cursor: "pointer",
            }}>
              Save
            </button>
          </div>
          <p style={{ fontFamily: F.serif, fontSize: 13, color: C.light, marginTop: 10, marginBottom: 0, fontStyle: "italic" }}>
            Used as a target pace before you've logged enough sessions for smart pacing to kick in.
          </p>
        </div>

        {/* Reset */}
        <div style={{ ...sectionStyle, borderColor: confirmReset ? "#D4564E" : C.border }}>
          <label style={labelStyle}>Data</label>
          <div style={{ fontFamily: F.serif, fontSize: 14, color: C.text, marginBottom: 12 }}>
            {totalLogged} session{totalLogged !== 1 ? "s" : ""} logged
          </div>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} style={{
              padding: "10px 18px", borderRadius: 6,
              border: `1px solid ${C.border}`, background: "transparent",
              fontFamily: F.sans, fontSize: 12, fontWeight: 500,
              color: C.muted, cursor: "pointer",
            }}>
              Reset All Data
            </button>
          ) : (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontFamily: F.serif, fontSize: 13, color: "#D4564E", flex: 1 }}>
                This will clear all logged sessions. Are you sure?
              </span>
              <button onClick={() => setConfirmReset(false)} style={{
                padding: "8px 14px", borderRadius: 6, border: `1px solid ${C.border}`,
                background: "transparent", fontFamily: F.sans, fontSize: 12,
                fontWeight: 500, color: C.muted, cursor: "pointer",
              }}>
                Cancel
              </button>
              <button onClick={() => { onReset(); setConfirmReset(false); }} style={{
                padding: "8px 14px", borderRadius: 6, border: "none",
                background: "#D4564E", fontFamily: F.sans, fontSize: 12,
                fontWeight: 600, color: C.white, cursor: "pointer",
              }}>
                Confirm Reset
              </button>
            </div>
          )}
        </div>

        {/* Save confirmation toast */}
        {saved && (
          <div style={{
            position: "fixed", bottom: 80, left: "50%", transform: "translateX(-50%)",
            background: C.forestDeep, color: C.white, padding: "10px 24px",
            borderRadius: 8, fontFamily: F.sans, fontSize: 13, fontWeight: 600,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          }}>
            ✓ Saved
          </div>
        )}
      </div>
    </div>
  );
}

function PH({ title, sub }) { return <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, background: C.cream }}><div style={{ fontFamily: F.slab, fontSize: 32, color: C.forest, opacity: 0.2 }}>{title}</div><p style={{ fontFamily: F.serif, fontSize: 15, color: C.light, textAlign: "center", maxWidth: 320, margin: "8px 0 0" }}>{sub}</p></div> }

function I1({ c }) { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="2" stroke={c} strokeWidth="1.7" /><line x1="3" y1="9" x2="21" y2="9" stroke={c} strokeWidth="1.5" /><line x1="8" y1="4" x2="8" y2="2" stroke={c} strokeWidth="1.7" strokeLinecap="round" /><line x1="16" y1="4" x2="16" y2="2" stroke={c} strokeWidth="1.7" strokeLinecap="round" /></svg> }
function I2({ c }) { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h10" stroke={c} strokeWidth="1.7" strokeLinecap="round" /></svg> }
function I3({ c }) { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 19V5a2 2 0 012-2h12a2 2 0 012 2v14" stroke={c} strokeWidth="1.7" /><path d="M4 19h16" stroke={c} strokeWidth="1.7" strokeLinecap="round" /><line x1="8" y1="7" x2="16" y2="7" stroke={c} strokeWidth="1.5" strokeLinecap="round" /><line x1="8" y1="11" x2="14" y2="11" stroke={c} strokeWidth="1.5" strokeLinecap="round" /></svg> }
function I4({ c }) { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={c} strokeWidth="1.7" /><path d="M12 1v2m0 18v2m11-11h-2M3 12H1m17.07-7.07l-1.41 1.41M6.34 17.66l-1.41 1.41m14.14 0l-1.41-1.41M6.34 6.34L4.93 4.93" stroke={c} strokeWidth="1.5" strokeLinecap="round" /></svg> }

const TABS = [{ id: "week", label: "This Week", Ic: I1 }, { id: "plan", label: "Programme", Ic: I2 }, { id: "settings", label: "Settings", Ic: I4 }];

// ═══════════════════════════════════════
// APP
// ═══════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState("week");
  const [wk, setWk] = useState(0);
  const [logs, setLogs] = useState({});
  const [rdy, setRdy] = useState(false);
  useEffect(() => { setRdy(true) }, []);
  useEffect(() => { (async () => { try { const l = await loadLogs(); setLogs(l) } catch (e) { } })() }, []);
  const onLog = useCallback(async (log) => { const u = { ...logs, [log.sessionId]: log }; setLogs(u); try { await saveLog(log) } catch (e) { } }, [logs]);

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: C.cream, opacity: rdy ? 1 : 0, transition: "opacity 0.3s" }}>

      {/* HEADER */}
      <div style={{ background: C.forest, padding: "10px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, zIndex: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: F.slab, fontSize: 18, color: C.white }}>THE PETE PLAN</div>
          <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.2)" }} />
          <div style={{ fontFamily: F.sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>Beginner · Wimpy</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2, background: "rgba(0,0,0,0.15)", borderRadius: 6, padding: "2px 4px" }}>
            <button onClick={() => setWk(Math.max(0, wk - 1))} disabled={wk === 0} style={{ background: "none", border: "none", fontFamily: F.sans, fontSize: 18, color: wk > 0 ? C.white : "rgba(255,255,255,0.3)", cursor: wk > 0 ? "pointer" : "default", padding: "2px 8px" }}>‹</button>
            <span style={{ fontFamily: F.slab, fontSize: 12, color: C.white, minWidth: 56, textAlign: "center" }}>WK {wk + 1} / 24</span>
            <button onClick={() => setWk(Math.min(23, wk + 1))} disabled={wk === 23} style={{ background: "none", border: "none", fontFamily: F.sans, fontSize: 18, color: wk < 23 ? C.white : "rgba(255,255,255,0.3)", cursor: wk < 23 ? "pointer" : "default", padding: "2px 8px" }}>›</button>
          </div>
        </div>
      </div>

      {/* SCREEN */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        {tab === "week" && <ThisWeek wk={wk} logs={logs} onLog={onLog} />}
        {tab === "plan" && <Programme wk={wk} logs={logs} onWeekClick={(w) => { setWk(w); setTab("week"); }} />}
        {tab === "settings" && <Settings logs={logs} onReset={async () => { setLogs({}); try { await clearAllLogs(); } catch(e){} }} />}
      </div>

      {/* TAB BAR */}
      <div style={{ display: "flex", borderTop: `1px solid ${C.border}`, background: C.warmWhite, flexShrink: 0, zIndex: 2, paddingBottom: "env(safe-area-inset-bottom,0px)" }}>
        {TABS.map(t => {
          const a = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "10px 0 8px", background: "none", border: "none", cursor: "pointer" }}>
              <t.Ic c={a ? C.forest : C.light} />
              <span style={{ fontFamily: F.sans, fontSize: 9, fontWeight: a ? 700 : 500, letterSpacing: "0.06em", textTransform: "uppercase", color: a ? C.forest : C.light }}>{t.label}</span>
              {a && <div style={{ width: 16, height: 2, borderRadius: 1, background: C.copper, marginTop: 1 }} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
