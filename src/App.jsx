import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play, Pause, RotateCcw, Flag, Maximize2, Minimize2,
  Sun, Moon, ImagePlus, CloudRain, Waves, AudioLines,
  Timer as TimerIcon, Hourglass, AlarmClock, Clock, BellOff,
  Settings, X, ChevronDown, Check, Repeat, Volume2, VolumeX,
} from "lucide-react";

/* ═══════════════════════════════════════════════
   STORAGE — wrapped so a blocked/full store can
   never crash the page. Falls back to memory.
   ═══════════════════════════════════════════════ */
function useStored(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const s = window.localStorage.getItem(`ofc:${key}`);
      return s === null ? initial : JSON.parse(s);
    } catch { return initial; }
  });
  useEffect(() => {
    try { window.localStorage.setItem(`ofc:${key}`, JSON.stringify(v)); }
    catch { /* private mode, quota, or sandbox — app still works */ }
  }, [key, v]);
  return [v, setV];
}

/* ═══════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════ */

const QUOTES = {
  freelancer: [
    "One focused hour beats a distracted afternoon.",
    "Ship it, then improve it.",
    "Every minute logged is a minute earned.",
    "No boss is watching. You're the boss now.",
    "Done is a deliverable. Perfect is a delay.",
    "The client is waiting. So is your future self.",
    "Rates rise when the work goes deep.",
    "Deep work now, freedom later.",
    "Reputation is built one delivered project at a time.",
    "Start the timer. Momentum does the rest.",
    "Charge for the years, not the hours.",
    "The invoice follows the effort.",
    "Say no to the wrong client. Say yes to the work.",
    "Nobody hires the freelancer who almost finished.",
    "Your calendar is your business plan.",
    "Quiet mornings build loud portfolios.",
    "The revision is the craft.",
    "Freedom is scheduled, not stumbled into.",
    "Finish the thing you keep opening and closing.",
    "Well done is better than well said.",
    "Diligence is the mother of good fortune.",
    "Little strokes fell great oaks.",
    "Lost time is never found again.",
    "By failing to prepare, you prepare to fail.",
  ],
  student: [
    "The exam won't ask if you felt like it.",
    "Understand it once, remember it forever.",
    "Small sessions stack into big grades.",
    "The page you avoid is the one on the test.",
    "Focus is a skill. You're practicing it right now.",
    "Future you is sitting this exam. Help them out.",
    "One chapter down is one chapter closer.",
    "Cramming ends. Understanding stays.",
    "The quiet hour is where marks are made.",
    "You don't need motivation. You need momentum. Begin.",
    "Reread nothing. Recall everything.",
    "Difficulty is the feeling of learning.",
    "The syllabus is finite. Your time is not.",
    "Confusion is the first step, not the last.",
    "Study the topic you're scared of first.",
    "Notes you never revisit are decoration.",
    "Consistency outscores intensity.",
    "Ask the question. Everyone else is wondering too.",
    "Sleep is part of the study plan.",
    "A journey of a thousand miles begins with one step.",
    "Knowledge is a treasure, practice is the key to it.",
    "The roots of education are bitter, but the fruit is sweet.",
    "Learning never exhausts the mind.",
    "He who opens a school door closes a prison.",
  ],
};

const ACCENTS = [
  { id: "teal",   label: "Teal",   c: "#5FB8A3", ink: "#08090A" },
  { id: "amber",  label: "Amber",  c: "#E8A85C", ink: "#0F0C08" },
  { id: "orange", label: "Orange", c: "#E8794A", ink: "#0F0A07" },
  { id: "silver", label: "Silver", c: "#B7BDC4", ink: "#0B0C0E" },
  { id: "white",  label: "White",  c: "#F2F4F6", ink: "#0B0C0E" },
  { id: "violet", label: "Violet", c: "#9B8CE0", ink: "#0A0812" },
  { id: "rose",   label: "Rose",   c: "#D97A8E", ink: "#100709" },
];

const SCENES = [
  { id: "matte",    label: "Matte black", swatch: "radial-gradient(120% 90% at 50% 0%,#17171A,#0B0B0C 60%,#070708)", css: null },
  { id: "graphite", label: "Graphite",    swatch: "linear-gradient(165deg,#14161A,#1E2228 60%,#0D0F12)", css: "linear-gradient(165deg,#14161A,#1E2228 60%,#0D0F12)" },
  { id: "midnight", label: "Midnight",    swatch: "linear-gradient(175deg,#060B18,#101B33 55%,#1D2C4A)", css: "radial-gradient(1px 1px at 20% 30%,#fff9,transparent),radial-gradient(1px 1px at 70% 18%,#fff7,transparent),radial-gradient(1px 1px at 45% 62%,#fff6,transparent),radial-gradient(1px 1px at 85% 74%,#fff8,transparent),linear-gradient(175deg,#060B18,#101B33 55%,#1D2C4A)" },
  { id: "dusk",     label: "Dusk",        swatch: "linear-gradient(170deg,#1B2A4A,#4B3A63 45%,#B46B62 80%,#E0A46B)", css: "linear-gradient(170deg,#1B2A4A,#4B3A63 45%,#B46B62 80%,#E0A46B)" },
  { id: "forest",   label: "Forest",      swatch: "linear-gradient(170deg,#0B211A,#17402E 50%,#35624A)", css: "linear-gradient(170deg,#0B211A,#17402E 50%,#35624A)" },
  { id: "ocean",    label: "Ocean",       swatch: "linear-gradient(180deg,#04202F,#0A4C63 55%,#2E8C97)", css: "linear-gradient(180deg,#04202F,#0A4C63 55%,#2E8C97)" },
  { id: "sand",     label: "Sand",        swatch: "linear-gradient(170deg,#F0E2CC,#DFBC93 55%,#B4874F)", css: "linear-gradient(170deg,#F0E2CC,#DFBC93 55%,#B4874F)" },
];

const AMBIENCE = [
  { id: "rain",  label: "Rain",       Icon: CloudRain },
  { id: "deep",  label: "Deep noise", Icon: Waves },
  { id: "drone", label: "Warm drone", Icon: AudioLines },
];

const TABS = [
  { id: "pomodoro",  label: "Pomodoro",  Icon: Repeat },
  { id: "stopwatch", label: "Stopwatch", Icon: TimerIcon },
  { id: "timer",     label: "Timer",     Icon: Hourglass },
  { id: "alarm",     label: "Alarm",     Icon: AlarmClock },
  { id: "clock",     label: "Clock",     Icon: Clock },
];

/* Landing pages. Same tool, different heading — this is how you rank for
   more than one keyword. One page cannot rank for ten phrases. */
const PAGES = {
  "/": {
    tab: null,
    title: "Online Focus Clock — Timer, Stopwatch & Alarm for Study and Work",
    h1: "A quieter way to time your work",
    intro: "A free flip-clock timer, stopwatch and alarm built for people who need to concentrate. No account, no clutter, no countdown screaming at you from a bright red screen.",
  },
  "/pomodoro-timer": {
    tab: "pomodoro",
    title: "Pomodoro Timer — Free Online 25/5 Focus Timer",
    h1: "Pomodoro timer",
    intro: "Twenty-five minutes of work, five minutes of rest, repeated. The cycle advances on its own, so you never have to look at the clock to know what comes next.",
  },
  "/25-minute-timer": {
    tab: "timer",
    minutes: 25,
    title: "25 Minute Timer — Free Online Countdown",
    h1: "25 minute timer",
    intro: "A twenty-five minute countdown, already set. Press play, or press the space bar. It keeps correct time even if you switch tabs.",
  },
  "/50-minute-timer": {
    tab: "timer",
    minutes: 50,
    title: "50 Minute Timer — Free Online Countdown",
    h1: "50 minute timer",
    intro: "Fifty minutes suits writing, coding and long-form reading better than twenty-five. The countdown is set and waiting.",
  },
  "/online-stopwatch": {
    tab: "stopwatch",
    title: "Online Stopwatch — Free, With Laps and Full Screen",
    h1: "Online stopwatch",
    intro: "Counts up, records laps, and reads clearly from across a room in full-screen mode. Nothing to install.",
  },
};

const FAQS = [
  { q: "Is Online Focus Clock free?",
    a: "Yes. Every feature is free, with no account and no sign-up. The site is supported by advertising." },
  { q: "Why 25 minutes?",
    a: "Twenty-five minutes is the length of a Pomodoro, a technique developed by Francesco Cirillo in the late 1980s. It is short enough that starting feels easy, and long enough to get past the first minutes of resistance. It is a starting point, not a rule. Writers and programmers often prefer fifty minutes; revision often works better in shorter bursts." },
  { q: "Does the timer keep running if I switch tabs?",
    a: "Yes. The clock is calculated from real timestamps rather than a counter that ticks, so switching tabs, minimising the window or letting the screen sleep will not make it lose time." },
  { q: "Where do the background sounds come from?",
    a: "They are generated live in your browser using the Web Audio API. No files are downloaded and no music is streamed, so they never loop audibly and use almost no data." },
  { q: "Can I turn the ticking off?",
    a: "Ticking is off by default. Some people find a steady tick anchors their attention; others find it makes them anxious. Turn it on in settings if it helps you, and leave it off if it does not." },
  { q: "Can I use my own background photo?",
    a: "Yes. The photo never leaves your computer — it is not uploaded anywhere. A soft veil is placed over it automatically so the digits stay readable." },
  { q: "Do you store any of my data?",
    a: "Your settings and your daily focus total are saved in your own browser. Nothing is sent to us. Advertising partners may set their own cookies; see the privacy policy." },
  { q: "What are the keyboard shortcuts?",
    a: "Press the space bar to start or pause. Press Escape to leave full-screen mode." },
];

const pad = (n) => String(n).padStart(2, "0");
const todayKey = () => new Date().toISOString().slice(0, 10);

function shuffled(len) {
  const a = Array.from({ length: len }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const fmt = (ms, secs = true) => {
  const t = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  return secs ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}`;
};

const humanMins = (s) => {
  const m = Math.floor(s / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

/* ═══════════════════════════════════════════════
   FLIP DIGIT — the glyph is never cut in half.
   Two full faces; the old rotates out, the new in.

   The effect depends on `char` ONLY. If `cur` were a dependency,
   setCur would re-run the effect, and its cleanup would cancel the
   timeout that clears `prev` — leaving the incoming face frozen
   edge-on at rotateX(90deg). That is what made the clock look stuck.
   ═══════════════════════════════════════════════ */
const FlipDigit = React.memo(function FlipDigit({ char }) {
  const [cur, setCur] = useState(char);
  const [prev, setPrev] = useState(null);
  const [turn, setTurn] = useState(0);
  const t = useRef(null);

  useEffect(() => {
    setCur((c) => {
      if (c === char) return c;
      setPrev(c);
      setTurn((n) => n + 1);
      clearTimeout(t.current);
      t.current = setTimeout(() => setPrev(null), 430);
      return char;
    });
  }, [char]);

  useEffect(() => () => clearTimeout(t.current), []);

  return (
    <div className="fd">
      {prev !== null && <div className="fd-face out" key={`o${turn}`}>{prev}</div>}
      <div className={`fd-face ${prev !== null ? "in" : ""}`} key={`i${turn}`}>{cur}</div>
      <div className="fd-line" />
    </div>
  );
});

const FlipTime = ({ text }) => (
  <div className="ft">
    {text.split("").map((c, i) =>
      c === ":" ? <div className="ft-sep" key={i}>:</div> : <FlipDigit key={i} char={c} />
    )}
  </div>
);

/* ═══════════════════════════════════════════════
   SMALL PIECES
   ═══════════════════════════════════════════════ */

function AdSlot({ size, note }) {
  /* Once AdSense approves you, replace the inner markup with your <ins> tag. */
  return (
    <div className="ad" aria-hidden="true">
      <span>Advertisement</span>
      <em>{size}</em>
      {note && <small>{note}</small>}
    </div>
  );
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq ${open ? "open" : ""}`}>
      <button className="faq-q" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>{q}</span><ChevronDown size={17} strokeWidth={1.75} />
      </button>
      {open && <div className="faq-a">{a}</div>}
    </div>
  );
}

function CookieBar({ onChoose }) {
  return (
    <div className="cookie" role="dialog" aria-label="Cookie consent">
      <p>
        We use cookies to measure traffic and to serve advertising, which keeps this
        site free. Your settings are stored only in your browser.
      </p>
      <div className="cookie-b">
        <button className="btn ghost" onClick={() => onChoose("essential")}>Essential only</button>
        <button className="btn solid" onClick={() => onChoose("all")}>Accept all</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   APP
   ═══════════════════════════════════════════════ */

export default function App() {
  /* ── routing (History API; needs the vercel.json rewrite) ── */
  const [path, setPath] = useState(() => {
    try { return window.location.pathname; } catch { return "/"; }
  });
  useEffect(() => {
    const on = () => setPath(window.location.pathname);
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);
  const go = (p) => (e) => {
    e.preventDefault();
    try { window.history.pushState({}, "", p); } catch { /* sandbox */ }
    setPath(p);
    window.scrollTo(0, 0);
  };
  const page = PAGES[path] || null;
  const isDoc = ["/about", "/privacy", "/contact"].includes(path);

  /* ── persisted preferences ── */
  const [theme, setTheme] = useStored("theme", "night");
  const [accent, setAccent] = useStored("accent", "teal");
  const [audience, setAudience] = useStored("audience", "freelancer");
  const [showSeconds, setShowSeconds] = useStored("seconds", true);
  const [scene, setScene] = useStored("scene", "matte");
  const [ticking, setTicking] = useStored("ticking", false);
  const [vol, setVol] = useStored("vol", 0.4);
  const [consent, setConsent] = useStored("consent", null);
  const [focusLog, setFocusLog] = useStored("focusLog", { d: todayKey(), s: 0 });

  /* ── session state ── */
  const [tab, setTab] = useState(page?.tab || "pomodoro");
  const [upload, setUpload] = useState(null);
  const [isFull, setIsFull] = useState(false);
  const [panel, setPanel] = useState(false);
  const [sound, setSound] = useState(null);

  const [swRunning, setSwRunning] = useState(false);
  const [swElapsed, setSwElapsed] = useState(0);
  const [laps, setLaps] = useState([]);
  const swStart = useRef(0);

  const [tMin, setTMin] = useState(page?.minutes || 25);
  const [tLeft, setTLeft] = useState((page?.minutes || 25) * 60000);
  const [tRunning, setTRunning] = useState(false);
  const tEnd = useRef(0);

  const [workMin, setWorkMin] = useStored("workMin", 25);
  const [breakMin, setBreakMin] = useStored("breakMin", 5);
  const [phase, setPhase] = useState("work");
  const [pLeft, setPLeft] = useState(25 * 60000);
  const [pRunning, setPRunning] = useState(false);
  const [rounds, setRounds] = useState(0);
  const pEnd = useRef(0);

  const [alarmAt, setAlarmAt] = useState("");
  const [alarmOn, setAlarmOn] = useState(false);
  const [alarmFired, setAlarmFired] = useState(false);
  const alarmTs = useRef(0);

  const [now, setNow] = useState(new Date());

  const bag = useRef(shuffled(QUOTES.freelancer.length));
  const bagPos = useRef(0);
  const [quote, setQuote] = useState(QUOTES.freelancer[bag.current[0]]);
  const [fade, setFade] = useState(0);

  const A = useRef({ ctx: null, gain: null, nodes: [] });
  const stageRef = useRef(null);
  const fileRef = useRef(null);
  const tickRef = useRef(null);

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const running = swRunning || tRunning || (pRunning && phase === "work");

  /* ═══ AUDIO ═══
     The context must be created inside a user gesture. prime() is called by
     every Start button, so the end-of-timer beep is never blocked. */
  const ctxNow = useCallback(() => {
    const a = A.current;
    if (!a.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      a.ctx = new AC();
      a.gain = a.ctx.createGain();
      a.gain.gain.value = 0;
      a.gain.connect(a.ctx.destination);
    }
    if (a.ctx.state === "suspended") a.ctx.resume();
    return a;
  }, []);

  const prime = () => { try { ctxNow(); } catch { /* no audio */ } };

  function noiseBuffer(ctx, brown) {
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else d[i] = w * 0.6;
    }
    return buf;
  }

  function killNodes() {
    const a = A.current;
    a.nodes.forEach((n) => {
      try { n.stop?.(0); } catch { /* not a source */ }
      try { n.disconnect(); } catch { /* already gone */ }
    });
    a.nodes = [];
  }

  /* a soft wooden tick, not a click */
  const tick = useCallback(() => {
    try {
      const a = ctxNow(); if (!a) return;
      const t = a.ctx.currentTime;
      const o = a.ctx.createOscillator();
      const g = a.ctx.createGain();
      const f = a.ctx.createBiquadFilter();
      o.type = "triangle";
      o.frequency.setValueAtTime(1800, t);
      o.frequency.exponentialRampToValueAtTime(600, t + 0.03);
      f.type = "lowpass"; f.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(f); f.connect(g); g.connect(a.ctx.destination);
      o.start(t); o.stop(t + 0.08);
    } catch { /* audio unavailable */ }
  }, [ctxNow]);

  /* three rising notes — unmistakable, not startling */
  const beep = useCallback(() => {
    try {
      const a = ctxNow(); if (!a) return;
      const t = a.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = a.ctx.createOscillator();
        const g = a.ctx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        const at = t + i * 0.16;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.32, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
        o.connect(g); g.connect(a.ctx.destination);
        o.start(at); o.stop(at + 1.2);
      });
    } catch { /* audio unavailable */ }
  }, [ctxNow]);

  function toggleSound(id) {
    const a = ctxNow(); if (!a) return;
    const t = a.ctx.currentTime;
    if (sound === id) {
      a.gain.gain.cancelScheduledValues(t);
      a.gain.gain.setValueAtTime(Math.max(a.gain.gain.value, 0.0001), t);
      a.gain.gain.linearRampToValueAtTime(0, t + 0.4);
      setTimeout(killNodes, 450);
      setSound(null);
      return;
    }
    killNodes();
    if (id === "rain" || id === "deep") {
      const src = a.ctx.createBufferSource();
      src.buffer = noiseBuffer(a.ctx, id === "deep");
      src.loop = true;
      const f = a.ctx.createBiquadFilter();
      f.type = "lowpass"; f.frequency.value = id === "deep" ? 400 : 1400; f.Q.value = 0.6;
      src.connect(f); f.connect(a.gain); src.start();
      a.nodes = [src, f];
    } else {
      [110, 164.81, 220, 329.63].forEach((fr, i) => {
        const o = a.ctx.createOscillator();
        const g = a.ctx.createGain();
        o.type = "sine";
        o.frequency.value = fr + (i % 2 ? 0.5 : -0.5);
        g.gain.value = 0.16 / (i + 1);
        o.connect(g); g.connect(a.gain); o.start();
        a.nodes.push(o, g);
      });
    }
    a.gain.gain.cancelScheduledValues(t);
    a.gain.gain.setValueAtTime(0.0001, t);
    a.gain.gain.linearRampToValueAtTime(vol, t + 0.8);
    setSound(id);
  }

  useEffect(() => { const a = A.current; if (a.gain && sound) a.gain.gain.value = vol; }, [vol, sound]);
  useEffect(() => () => killNodes(), []);

  /* ticking, once a second, only while something is running */
  useEffect(() => {
    if (!ticking || !running) return;
    tickRef.current = setInterval(tick, 1000);
    return () => clearInterval(tickRef.current);
  }, [ticking, running, tick]);

  /* ═══ focus log: seconds worked today ═══ */
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setFocusLog((f) => (f.d === todayKey() ? { ...f, s: f.s + 5 } : { d: todayKey(), s: 5 }));
    }, 5000);
    return () => clearInterval(id);
  }, [running, setFocusLog]);

  /* ═══ quotes ═══ */
  const nextQuote = useCallback(() => {
    const list = QUOTES[audience];
    bagPos.current += 1;
    if (bagPos.current >= bag.current.length) {
      bag.current = shuffled(list.length);
      bagPos.current = 0;
    }
    setQuote(list[bag.current[bagPos.current]]);
    setFade((f) => f + 1);
  }, [audience]);

  useEffect(() => {
    bag.current = shuffled(QUOTES[audience].length);
    bagPos.current = 0;
    setQuote(QUOTES[audience][bag.current[0]]);
    setFade((f) => f + 1);
  }, [audience]);

  useEffect(() => {
    const id = setInterval(nextQuote, 20000);
    return () => clearInterval(id);
  }, [nextQuote]);

  /* ═══ stopwatch ═══
     Re-render only when the visible second changes. Pause and Lap read the
     exact time from the start timestamp, so nothing is lost to the throttle. */
  useEffect(() => {
    if (!swRunning) return;
    swStart.current = Date.now() - swElapsed;
    const id = setInterval(() => {
      const e = Date.now() - swStart.current;
      setSwElapsed((p) => (Math.floor(p / 1000) === Math.floor(e / 1000) ? p : e));
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swRunning]);

  const swNow = () => (swRunning ? Date.now() - swStart.current : swElapsed);

  const toggleStopwatch = () => {
    prime();
    if (swRunning) { setSwElapsed(Date.now() - swStart.current); setSwRunning(false); }
    else setSwRunning(true);
  };

  /* ═══ timer ═══ */
  useEffect(() => {
    if (!tRunning) return;
    tEnd.current = Date.now() + tLeft;
    const id = setInterval(() => {
      const left = tEnd.current - Date.now();
      if (left <= 0) { setTLeft(0); setTRunning(false); beep(); return; }
      setTLeft((p) => (Math.ceil(p / 1000) === Math.ceil(left / 1000) ? p : left));
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tRunning]);

  const toggleTimer = () => {
    prime();
    if (tRunning) { setTLeft(Math.max(0, tEnd.current - Date.now())); setTRunning(false); }
    else { if (tLeft === 0) setTLeft(tMin * 60000); setTRunning(true); }
  };

  /* ═══ pomodoro: auto-advances between work and rest ═══ */
  useEffect(() => {
    if (!pRunning) return;
    pEnd.current = Date.now() + pLeft;
    const id = setInterval(() => {
      const left = pEnd.current - Date.now();
      if (left <= 0) {
        beep();
        const nextPhase = phase === "work" ? "break" : "work";
        if (phase === "work") setRounds((r) => r + 1);
        setPhase(nextPhase);
        const nextMs = (nextPhase === "work" ? workMin : breakMin) * 60000;
        setPLeft(nextMs);
        pEnd.current = Date.now() + nextMs;
        return;
      }
      setPLeft((p) => (Math.ceil(p / 1000) === Math.ceil(left / 1000) ? p : left));
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pRunning, phase, workMin, breakMin]);

  const togglePomodoro = () => {
    prime();
    if (pRunning) { setPLeft(Math.max(0, pEnd.current - Date.now())); setPRunning(false); }
    else setPRunning(true);
  };

  useEffect(() => {
    if (!pRunning) setPLeft((phase === "work" ? workMin : breakMin) * 60000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workMin, breakMin]);

  /* ═══ clock + alarm (timestamp-based, so a throttled tab can't miss it) ═══ */
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      if (alarmOn && !alarmFired && alarmTs.current && Date.now() >= alarmTs.current) {
        setAlarmFired(true);
        beep();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [alarmOn, alarmFired, beep]);

  function armAlarm() {
    prime();
    if (alarmOn) { setAlarmOn(false); setAlarmFired(false); return; }
    if (!alarmAt) return;
    const [h, m] = alarmAt.split(":").map(Number);
    const t = new Date();
    t.setHours(h, m, 0, 0);
    if (t.getTime() <= Date.now()) t.setDate(t.getDate() + 1); // tomorrow
    alarmTs.current = t.getTime();
    setAlarmFired(false);
    setAlarmOn(true);
  }

  /* ═══ fullscreen + keys ═══ */
  useEffect(() => {
    const h = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && panel) setPanel(false);
      if (e.code !== "Space") return;
      const t = e.target.tagName;
      if (t === "INPUT" || t === "BUTTON" || t === "TEXTAREA") return;
      e.preventDefault();
      if (tab === "stopwatch") toggleStopwatch();
      else if (tab === "timer") toggleTimer();
      else if (tab === "pomodoro") togglePomodoro();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, tMin, panel, swRunning, tRunning, pRunning]);

  /* ═══ tab title countdown — keeps the site present while they're away ═══ */
  useEffect(() => {
    const base = (PAGES[path] || PAGES["/"]).title;
    let t = base;
    if (pRunning) t = `${fmt(pLeft)} · ${phase === "work" ? "Focus" : "Break"}`;
    else if (tRunning) t = `${fmt(tLeft)} · Timer`;
    else if (swRunning) t = `${fmt(swElapsed)} · Stopwatch`;
    document.title = t;
  }, [path, pRunning, pLeft, phase, tRunning, tLeft, swRunning, swElapsed]);

  /* ═══ derived ═══ */
  const night = theme === "night";
  const ac = ACCENTS.find((a) => a.id === accent) || ACCENTS[0];
  const sceneCss = SCENES.find((s) => s.id === scene)?.css;
  const bgLayer = scene === "upload" && upload ? `url(${upload})` : sceneCss;
  const I = { size: 17, strokeWidth: 1.75 };
  const year = new Date().getFullYear();
  const todaySecs = focusLog.d === todayKey() ? focusLog.s : 0;

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (f) { setUpload(URL.createObjectURL(f)); setScene("upload"); }
  };
  const toggleFull = () => {
    if (!document.fullscreenElement) stageRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  let big, sub;
  if (tab === "pomodoro") {
    big = fmt(pLeft, showSeconds);
    sub = pRunning ? (phase === "work" ? "focus" : "break") : `${phase} · ${rounds} done`;
  } else if (tab === "stopwatch") {
    big = fmt(swElapsed, showSeconds);
    sub = swRunning ? "focusing" : swElapsed ? "paused" : "ready";
  } else if (tab === "timer") {
    big = fmt(tLeft, showSeconds);
    sub = tRunning ? "counting down" : tLeft === 0 ? "time's up" : "set";
  } else if (tab === "alarm") {
    big = alarmAt || "00:00";
    sub = alarmFired ? "alarm ringing" : alarmOn ? "alarm set" : "alarm off";
  } else {
    const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
    big = showSeconds ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}`;
    sub = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  const FormatBtn = () =>
    isFull ? (
      <button className="ico mono" title="Toggle seconds" aria-label="Toggle seconds"
        onClick={() => setShowSeconds((s) => !s)}>
        {showSeconds ? "HH:MM:SS" : "HH:MM"}
      </button>
    ) : null;

  return (
    <div className={`site ${night ? "night" : "day"}`} style={{ "--accent": ac.c, "--accentInk": ac.ink }}>
      <style>{`
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Fraunces:ital,opsz,wght@1,9..144,300&family=JetBrains+Mono:wght@400;500;700&display=swap');
*,*::before,*::after{box-sizing:border-box;} body{margin:0;}

.site{--ink:#E9EBEE;--dim:#7C838C;--line:#22242A;--panel:#141518cc;
 --bg:#0A0A0B;--card:#141518;--cardTop:#1B1D21;--sect:#0E0F11;
 min-height:100vh;background:var(--bg);color:var(--ink);
 font-family:'Bricolage Grotesque',system-ui,sans-serif;line-height:1.6;}
.site.day{--ink:#181A1E;--dim:#5A626B;--line:#D3D9DF;--panel:#FFFFFFd9;
 --bg:#E8ECEF;--card:#F5F7F9;--cardTop:#FFFFFF;--sect:#F1F4F6;}

.stage{--h:clamp(4.6rem,18vw,10.5rem);position:relative;min-height:100vh;width:100%;
 overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:1.4rem 1rem 2.5rem;
 background:radial-gradient(120% 90% at 50% 0%,#141417,#0A0A0B 58%,#060607);}
.site.day .stage{background:linear-gradient(180deg,#EDF0F2,#E2E7EB);}
.stage-bg{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center;}
.stage-veil{position:absolute;inset:0;z-index:1;backdrop-filter:blur(1px);}
.site.night .stage-veil{background:rgba(6,7,9,.55);}
.site.day .stage-veil{background:rgba(234,238,241,.5);}
.stage.hasbg{--panel:rgba(14,15,18,.5);}
.site.day .stage.hasbg{--panel:rgba(255,255,255,.55);}

.wrap{position:relative;z-index:2;width:100%;max-width:52rem;display:flex;flex-direction:column;align-items:center;}
.bar-top{display:flex;justify-content:space-between;align-items:center;width:100%;gap:.5rem;}
.brand{font-weight:800;letter-spacing:-.02em;font-size:1rem;color:var(--ink);text-decoration:none;}
.brand em{font-style:normal;color:var(--accent);}
.tools{display:flex;gap:.4rem;align-items:center;}

.ico{width:2.35rem;height:2.35rem;display:grid;place-items:center;border-radius:10px;
 border:1px solid var(--line);background:var(--panel);color:var(--dim);cursor:pointer;
 transition:color .18s,border-color .18s,transform .15s,background .18s;padding:0;}
.ico:hover:not(:disabled){color:var(--ink);border-color:var(--accent);transform:translateY(-2px);}
.ico:disabled{opacity:.3;cursor:not-allowed;}
.ico:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
.ico.on{background:var(--accent);color:var(--accentInk);border-color:var(--accent);}
.ico.mono{font-family:'JetBrains Mono',monospace;font-size:.56rem;letter-spacing:.04em;font-weight:500;width:auto;padding:0 .6rem;}

.go{width:4.2rem;height:4.2rem;border-radius:50%;display:grid;place-items:center;border:none;
 cursor:pointer;background:var(--accent);color:var(--accentInk);transition:transform .15s,filter .2s;}
.go:hover{transform:translateY(-2px);filter:brightness(1.08);}
.go:focus-visible{outline:2px solid var(--accent);outline-offset:4px;}

.pills{display:flex;gap:.25rem;padding:.3rem;border-radius:999px;margin-top:1.1rem;
 border:1px solid var(--line);background:var(--panel);}
.pills button{display:grid;place-items:center;width:2.6rem;height:2.35rem;border:none;
 background:transparent;color:var(--dim);border-radius:999px;cursor:pointer;transition:.2s;}
.pills button.on{background:var(--accent);color:var(--accentInk);}
.pills button:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
.pills.text button{width:auto;padding:0 .95rem;font-family:'JetBrains Mono',monospace;
 font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;}

.ft{display:flex;gap:.4rem;align-items:center;margin:1.8rem 0 .3rem;perspective:1200px;}
.ft-sep{font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1;
 font-size:calc(var(--h)*.34);color:var(--accent);opacity:.8;}
.fd{position:relative;height:var(--h);width:calc(var(--h)*.68);border-radius:calc(var(--h)*.09);
 background:var(--card);box-shadow:0 16px 40px rgba(0,0,0,.45);transform-style:preserve-3d;}
.site.day .fd{box-shadow:0 10px 26px rgba(20,30,40,.13);}
.fd-face{position:absolute;inset:0;display:grid;place-items:center;border-radius:inherit;
 background:linear-gradient(180deg,var(--cardTop) 0 50%,var(--card) 50% 100%);
 font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1;
 font-size:calc(var(--h)*.58);color:var(--ink);font-variant-numeric:tabular-nums;backface-visibility:hidden;}
.fd-line{position:absolute;top:50%;left:0;width:100%;height:1px;background:rgba(0,0,0,.5);z-index:6;pointer-events:none;}
.site.day .fd-line{background:rgba(0,0,0,.1);}
${reduceMotion ? "" : `
@keyframes flipOut{from{transform:rotateX(0)}to{transform:rotateX(-90deg)}}
@keyframes flipIn{from{transform:rotateX(90deg)}to{transform:rotateX(0)}}
.fd-face.out{z-index:3;transform-origin:center;animation:flipOut .2s ease-in forwards;}
.fd-face.in{z-index:2;transform-origin:center;animation:flipIn .2s .2s ease-out both;}`}

.sub{font-family:'JetBrains Mono',monospace;font-size:.64rem;letter-spacing:.18em;
 text-transform:uppercase;color:var(--dim);margin-top:1rem;text-align:center;}
.sub b{color:var(--accent);font-weight:500;}

.quote{font-family:'Fraunces',Georgia,serif;font-style:italic;font-weight:300;
 font-size:clamp(1rem,3.6vw,1.3rem);line-height:1.45;text-align:center;max-width:28rem;
 min-height:3.4rem;margin:1.2rem 0 1.1rem;opacity:.9;cursor:pointer;background:none;
 border:none;color:var(--ink);display:flex;align-items:center;justify-content:center;}
.quote:focus-visible{outline:2px solid var(--accent);outline-offset:6px;border-radius:8px;}
${reduceMotion ? "" : `@keyframes qf{from{opacity:0;transform:translateY(6px)}to{opacity:.9;transform:none}}.qi{animation:qf .6s ease}`}

.row{display:flex;gap:.75rem;align-items:center;justify-content:center;flex-wrap:wrap;}
.set{display:flex;align-items:center;gap:.6rem;margin-bottom:1rem;flex-wrap:wrap;justify-content:center;}
.set input{font-family:'JetBrains Mono',monospace;font-size:.9rem;width:5rem;text-align:center;
 padding:.55rem;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);}
.set label{font-family:'JetBrains Mono',monospace;font-size:.56rem;letter-spacing:.14em;
 text-transform:uppercase;color:var(--dim);}

.laps{width:100%;max-width:20rem;max-height:6rem;overflow-y:auto;margin-top:1.2rem;}
.lap{display:flex;justify-content:space-between;font-family:'JetBrains Mono',monospace;
 font-size:.78rem;color:var(--dim);padding:.4rem 0;border-bottom:1px solid var(--line);}
.hint{font-family:'JetBrains Mono',monospace;font-size:.56rem;letter-spacing:.14em;
 text-transform:uppercase;color:var(--dim);margin-top:1.5rem;opacity:.6;text-align:center;}

.stage.full{justify-content:center;padding:0;--h:clamp(6rem,23vw,16rem);}
.stage.full .bar-top,.stage.full .pills,.stage.full .set,.stage.full .hint{display:none;}
.stage.full .ft{margin:0;gap:.55rem;}
.stage.full .quote{margin-top:2.2rem;max-width:36rem;font-size:clamp(1.1rem,2.1vw,1.6rem);}
.stage.full .row{opacity:.32;transition:opacity .3s;}
.stage.full .row:hover,.stage.full .row:focus-within{opacity:1;}
.stage.full .laps{opacity:.3;transition:opacity .3s;margin-top:1.4rem;max-height:5rem;max-width:16rem;}
.stage.full .laps:hover{opacity:1;}
.exit{position:fixed;top:1.5rem;right:1.5rem;z-index:30;opacity:.3;}
.exit:hover,.exit:focus-visible{opacity:1;}

.scrim{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:40;}
.drawer{position:fixed;top:0;right:0;height:100%;width:min(20rem,88vw);z-index:50;
 background:var(--sect);border-left:1px solid var(--line);padding:1.4rem;overflow-y:auto;
 display:flex;flex-direction:column;gap:1.4rem;}
${reduceMotion ? "" : `@keyframes slide{from{transform:translateX(100%)}to{transform:none}}.drawer{animation:slide .25s ease}`}
.drawer h3{margin:0;font-size:1rem;font-weight:800;display:flex;justify-content:space-between;align-items:center;}
.grp-t{font-family:'JetBrains Mono',monospace;font-size:.56rem;letter-spacing:.16em;
 text-transform:uppercase;color:var(--dim);margin-bottom:.6rem;}
.grp{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;}
.dot{width:2.05rem;height:2.05rem;border-radius:50%;cursor:pointer;padding:0;border:2px solid transparent;
 display:grid;place-items:center;transition:.18s;}
.dot:hover{transform:translateY(-2px);} .dot.on{border-color:var(--ink);}
.sw{width:2.05rem;height:2.05rem;border-radius:8px;cursor:pointer;padding:0;border:2px solid transparent;
 transition:.18s;background-size:cover;background-position:center;}
.sw:hover{transform:translateY(-2px);} .sw.on{border-color:var(--accent);}
.vol{width:100%;accent-color:var(--accent);}
.stat{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--dim);}
.stat b{color:var(--accent);font-size:1.1rem;display:block;font-weight:700;}

.page{max-width:46rem;margin:0 auto;padding:0 1.2rem;}
.sect{padding:3.2rem 0;border-bottom:1px solid var(--line);}
.sect h1,.sect h2{font-size:clamp(1.4rem,4vw,1.9rem);font-weight:800;letter-spacing:-.02em;margin:0 0 .5rem;}
.sect h3{font-size:1rem;margin:1.6rem 0 .4rem;}
.sect p{color:var(--dim);margin:0 0 1rem;}
.lede{font-size:1.05rem;}
.cards{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));margin-top:1.6rem;}
.card{background:var(--sect);border:1px solid var(--line);border-radius:14px;padding:1.2rem;}
.card h3{margin:.7rem 0 .35rem;font-size:.95rem;font-weight:600;}
.card p{font-size:.88rem;margin:0;}
.card .ico{pointer-events:none;}
.steps{counter-reset:s;list-style:none;padding:0;margin:1.6rem 0 0;}
.steps li{counter-increment:s;position:relative;padding-left:2.6rem;margin-bottom:1.1rem;color:var(--dim);font-size:.92rem;}
.steps li::before{content:counter(s);position:absolute;left:0;top:-.1rem;width:1.8rem;height:1.8rem;
 border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--accentInk);
 font-family:'JetBrains Mono',monospace;font-size:.72rem;font-weight:700;}
.steps b{color:var(--ink);font-weight:600;}
.links{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.4rem;}
.links a{font-family:'JetBrains Mono',monospace;font-size:.66rem;letter-spacing:.08em;
 text-transform:uppercase;color:var(--dim);text-decoration:none;border:1px solid var(--line);
 border-radius:9px;padding:.6rem .85rem;transition:.18s;}
.links a:hover{color:var(--ink);border-color:var(--accent);}

.faq{border-bottom:1px solid var(--line);}
.faq-q{width:100%;display:flex;justify-content:space-between;align-items:center;gap:1rem;
 background:none;border:none;color:var(--ink);font-family:inherit;font-size:.98rem;font-weight:600;
 text-align:left;padding:1.05rem 0;cursor:pointer;}
.faq-q svg{flex-shrink:0;color:var(--dim);transition:transform .22s;}
.faq.open .faq-q svg{transform:rotate(180deg);}
.faq-a{color:var(--dim);font-size:.92rem;padding:0 0 1.1rem;max-width:42rem;}

.notice{border:1px dashed var(--line);border-radius:12px;padding:1.2rem;color:var(--dim);font-size:.86rem;margin-top:1.4rem;}
.notice b{color:var(--ink);}
.ad{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.25rem;
 border:1px dashed var(--line);border-radius:12px;padding:1.6rem 1rem;margin:2.4rem auto;
 max-width:46rem;min-height:6rem;}
.ad span,.ad em,.ad small{font-family:'JetBrains Mono',monospace;font-style:normal;
 letter-spacing:.14em;text-transform:uppercase;color:var(--dim);}
.ad span{font-size:.56rem;} .ad em{font-size:.62rem;opacity:.6;} .ad small{font-size:.5rem;opacity:.45;}

.cookie{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:60;max-width:34rem;margin:0 auto;
 background:var(--sect);border:1px solid var(--line);border-radius:14px;padding:1.1rem 1.2rem;
 display:flex;gap:1rem;align-items:center;flex-wrap:wrap;justify-content:space-between;
 box-shadow:0 20px 50px rgba(0,0,0,.4);}
.cookie p{margin:0;font-size:.82rem;color:var(--dim);flex:1 1 16rem;}
.cookie-b{display:flex;gap:.5rem;}
.btn{font-family:'JetBrains Mono',monospace;font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;
 padding:.7rem 1rem;border-radius:10px;cursor:pointer;border:1px solid var(--line);}
.btn.ghost{background:transparent;color:var(--dim);}
.btn.ghost:hover{color:var(--ink);}
.btn.solid{background:var(--accent);color:var(--accentInk);border-color:var(--accent);font-weight:500;}

footer{padding:2.6rem 1.2rem 3rem;text-align:center;}
footer nav{display:flex;gap:1.2rem;justify-content:center;flex-wrap:wrap;margin-bottom:1rem;}
footer a{color:var(--dim);text-decoration:none;font-size:.85rem;}
footer a:hover{color:var(--accent);}
footer small{color:var(--dim);font-size:.78rem;}
      `}</style>

      {/* ══ THE TOOL — hidden on the About/Privacy/Contact pages ══ */}
      {!isDoc && (
        <div ref={stageRef} className={`stage ${bgLayer ? "hasbg" : ""} ${isFull ? "full" : ""}`}>
          {bgLayer && <div className="stage-bg" style={{ background: bgLayer, backgroundSize: "cover", backgroundPosition: "center" }} />}
          {bgLayer && <div className="stage-veil" />}

          {isFull && (
            <button className="ico exit" onClick={toggleFull} title="Exit full screen (Esc)" aria-label="Exit full screen">
              <Minimize2 {...I} />
            </button>
          )}

          <div className="wrap">
            <div className="bar-top">
              <a href="/" className="brand" onClick={go("/")}>focus<em>.</em>clock</a>
              <div className="tools">
                <button className="ico" title={night ? "Day mode" : "Night mode"} aria-label={night ? "Day mode" : "Night mode"}
                  onClick={() => setTheme(night ? "day" : "night")}>
                  {night ? <Sun {...I} /> : <Moon {...I} />}
                </button>
                <button className="ico mono" title="Toggle seconds" aria-label="Toggle seconds"
                  onClick={() => setShowSeconds((s) => !s)}>{showSeconds ? "HH:MM:SS" : "HH:MM"}</button>
                <button className="ico" title="Full screen" aria-label="Full screen" onClick={toggleFull}>
                  <Maximize2 {...I} />
                </button>
                <button className="ico" title="Settings" aria-label="Settings" onClick={() => setPanel(true)}>
                  <Settings {...I} />
                </button>
              </div>
            </div>

            <div className="pills text">
              {["freelancer", "student"].map((a) => (
                <button key={a} className={audience === a ? "on" : ""} onClick={() => setAudience(a)}>{a}</button>
              ))}
            </div>

            <div className="pills">
              {TABS.map(({ id, label, Icon }) => (
                <button key={id} className={tab === id ? "on" : ""} title={label} aria-label={label}
                  onClick={() => setTab(id)}><Icon {...I} /></button>
              ))}
            </div>

            <FlipTime text={big} />
            <div className="sub">{sub}</div>

            <button className="quote" onClick={nextQuote} title="Next line">
              <span key={fade} className="qi">{quote}</span>
            </button>

            {tab === "pomodoro" && (
              <>
                <div className="set">
                  <label htmlFor="wm">Focus</label>
                  <input id="wm" type="number" min="1" max="120" value={workMin} disabled={pRunning}
                    onChange={(e) => setWorkMin(Math.max(1, Math.min(120, Number(e.target.value) || 1)))} />
                  <label htmlFor="bm">Break</label>
                  <input id="bm" type="number" min="1" max="60" value={breakMin} disabled={pRunning}
                    onChange={(e) => setBreakMin(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} />
                </div>
                <div className="row">
                  <button className="go" title={pRunning ? "Pause" : "Start"} aria-label={pRunning ? "Pause" : "Start"}
                    onClick={togglePomodoro}>
                    {pRunning ? <Pause size={22} /> : <Play size={22} style={{ marginLeft: 3 }} />}
                  </button>
                  <button className="ico" title="Reset cycle" aria-label="Reset cycle"
                    onClick={() => { setPRunning(false); setPhase("work"); setRounds(0); setPLeft(workMin * 60000); }}>
                    <RotateCcw {...I} />
                  </button>
                  <FormatBtn />
                </div>
              </>
            )}

            {tab === "stopwatch" && (
              <>
                <div className="row">
                  <button className="ico" title="Lap" aria-label="Lap" disabled={!swElapsed && !swRunning}
                    onClick={() => setLaps((l) => [{ id: Date.now(), t: swNow() }, ...l])}>
                    <Flag {...I} />
                  </button>
                  <button className="go" title={swRunning ? "Pause" : "Start"} aria-label={swRunning ? "Pause" : "Start"}
                    onClick={toggleStopwatch}>
                    {swRunning ? <Pause size={22} /> : <Play size={22} style={{ marginLeft: 3 }} />}
                  </button>
                  <button className="ico" title="Reset" aria-label="Reset" disabled={!swElapsed}
                    onClick={() => { setSwRunning(false); setSwElapsed(0); setLaps([]); }}>
                    <RotateCcw {...I} />
                  </button>
                  <FormatBtn />
                </div>
                {laps.length > 0 && (
                  <div className="laps">
                    {laps.map((l, i) => (
                      <div className="lap" key={l.id}>
                        <span>Lap {laps.length - i}</span><span>{fmt(l.t)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {tab === "timer" && (
              <>
                <div className="set">
                  <label htmlFor="tmin">Minutes</label>
                  <input id="tmin" type="number" min="1" max="180" value={tMin}
                    onChange={(e) => {
                      const v = Math.max(1, Math.min(180, Number(e.target.value) || 1));
                      setTMin(v); if (!tRunning) setTLeft(v * 60000);
                    }} />
                </div>
                <div className="row">
                  <button className="go" title={tRunning ? "Pause" : "Start"} aria-label={tRunning ? "Pause" : "Start"}
                    onClick={toggleTimer}>
                    {tRunning ? <Pause size={22} /> : <Play size={22} style={{ marginLeft: 3 }} />}
                  </button>
                  <button className="ico" title="Reset" aria-label="Reset"
                    onClick={() => { setTRunning(false); setTLeft(tMin * 60000); }}>
                    <RotateCcw {...I} />
                  </button>
                  <FormatBtn />
                </div>
              </>
            )}

            {tab === "alarm" && (
              <>
                <div className="set">
                  <label htmlFor="al">Ring at</label>
                  <input id="al" type="time" value={alarmAt} style={{ width: "7rem" }}
                    onChange={(e) => { setAlarmAt(e.target.value); setAlarmFired(false); }} />
                </div>
                <div className="row">
                  <button className={`ico ${alarmOn ? "on" : ""}`} disabled={!alarmAt}
                    title={alarmOn ? "Cancel alarm" : "Set alarm"} aria-label={alarmOn ? "Cancel alarm" : "Set alarm"}
                    onClick={armAlarm}><AlarmClock {...I} /></button>
                  {alarmFired && (
                    <button className="ico" title="Dismiss" aria-label="Dismiss"
                      onClick={() => { setAlarmFired(false); setAlarmOn(false); }}><BellOff {...I} /></button>
                  )}
                  <FormatBtn />
                </div>
              </>
            )}

            {tab === "clock" && isFull && (
              <div className="row"><FormatBtn /></div>
            )}

            <div className="hint">
              press space to start · focused today: {humanMins(todaySecs)}
            </div>
          </div>
        </div>
      )}

      {/* ══ SETTINGS ══ */}
      {panel && (
        <>
          <div className="scrim" onClick={() => setPanel(false)} />
          <aside className="drawer" role="dialog" aria-label="Settings">
            <h3>Settings
              <button className="ico" onClick={() => setPanel(false)} aria-label="Close settings"><X {...I} /></button>
            </h3>

            <div className="stat">Focused today<b>{humanMins(todaySecs)}</b></div>

            <div>
              <div className="grp-t">Accent colour</div>
              <div className="grp">
                {ACCENTS.map((a) => (
                  <button key={a.id} className={`dot ${accent === a.id ? "on" : ""}`} style={{ background: a.c }}
                    title={a.label} aria-label={a.label} onClick={() => setAccent(a.id)}>
                    {accent === a.id && <Check size={13} strokeWidth={3} color={a.ink} />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="grp-t">Background</div>
              <div className="grp">
                {SCENES.map((s) => (
                  <button key={s.id} className={`sw ${scene === s.id ? "on" : ""}`} style={{ background: s.swatch }}
                    title={s.label} aria-label={s.label} onClick={() => setScene(s.id)} />
                ))}
                {upload && (
                  <button className={`sw ${scene === "upload" ? "on" : ""}`} title="Your photo" aria-label="Your photo"
                    style={{ backgroundImage: `url(${upload})` }} onClick={() => setScene("upload")} />
                )}
                <button className="ico" title="Upload photo" aria-label="Upload photo"
                  onClick={() => fileRef.current?.click()}><ImagePlus {...I} /></button>
                <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
              </div>
            </div>

            <div>
              <div className="grp-t">Focus sound</div>
              <div className="grp">
                {AMBIENCE.map(({ id, label, Icon }) => (
                  <button key={id} className={`ico ${sound === id ? "on" : ""}`} title={label} aria-label={label}
                    onClick={() => toggleSound(id)}><Icon {...I} /></button>
                ))}
              </div>
              <input className="vol" type="range" min="0" max="1" step="0.05" value={vol}
                aria-label="Volume" style={{ marginTop: ".8rem" }} onChange={(e) => setVol(Number(e.target.value))} />
            </div>

            <div>
              <div className="grp-t">Ticking</div>
              <div className="grp">
                <button className={`ico ${ticking ? "on" : ""}`} title="Tick on" aria-label="Tick on"
                  onClick={() => { prime(); setTicking(true); }}><Volume2 {...I} /></button>
                <button className={`ico ${!ticking ? "on" : ""}`} title="Tick off" aria-label="Tick off"
                  onClick={() => setTicking(false)}><VolumeX {...I} /></button>
              </div>
              <p style={{ fontSize: ".75rem", color: "var(--dim)", margin: ".7rem 0 0" }}>
                A steady tick anchors some people and unsettles others. Off by default.
              </p>
            </div>

            <div>
              <div className="grp-t">Display</div>
              <div className="grp">
                <button className={`ico ${!night ? "on" : ""}`} title="Day" aria-label="Day mode"
                  onClick={() => setTheme("day")}><Sun {...I} /></button>
                <button className={`ico ${night ? "on" : ""}`} title="Night" aria-label="Night mode"
                  onClick={() => setTheme("night")}><Moon {...I} /></button>
                <button className="ico mono" onClick={() => setShowSeconds((s) => !s)}>
                  {showSeconds ? "HH:MM:SS" : "HH:MM"}
                </button>
              </div>
            </div>
          </aside>
        </>
      )}

      {/* ══ CONTENT ══ */}
      {!isDoc && <AdSlot size="728 × 90 — leaderboard" note="Highest value: seen by everyone" />}

      <main className="page">
        {path === "/about" && (
          <section className="sect">
            <h1>About</h1>
            <p>
              Online Focus Clock is a single-page tool made by one person in Azamgarh, Uttar Pradesh.
              It exists because most online timers are built for boiling eggs, not for the two hours
              you set aside to finish a client project or revise a chapter.
            </p>
            <p>
              There is no company behind it and no venture funding. It is free, and it stays free
              because a few advertisements sit around the edges of the page — never inside the clock
              itself, and never between you and the start button.
            </p>
            <h3>What it will never do</h3>
            <p>
              Ask you to sign up. Send you an email. Upload your background photo anywhere. Track you
              across other websites for its own purposes. Interrupt a focus session with a pop-up.
            </p>
            <h3>Feedback</h3>
            <p>
              If something is broken, or a feature would make the tool better for the way you work,
              the contact page has an address. Messages from students and freelancers who actually
              use the thing are the only roadmap this project has.
            </p>
          </section>
        )}

        {path === "/privacy" && (
          <section className="sect">
            <h1>Privacy policy</h1>
            <p>Last updated: {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>

            <h3>What is stored on your device</h3>
            <p>
              Your theme, accent colour, background, time format, session lengths and daily focus
              total are saved in your browser's local storage. This information stays on your
              computer. It is never transmitted to us and we cannot read it. Clearing your browser
              data removes it permanently.
            </p>

            <h3>Your background photo</h3>
            <p>
              A photo you choose as a background is read directly by your browser and displayed.
              It is never uploaded to any server.
            </p>

            <h3>Advertising</h3>
            <p>
              This site displays advertising to cover its running costs. Advertising partners,
              including Google, may use cookies to serve advertisements based on your prior visits
              to this or other websites. You can opt out of personalised advertising through Google's
              Ads Settings page, and you may decline non-essential cookies using the banner shown on
              your first visit.
            </p>

            <h3>Analytics</h3>
            <p>
              Aggregate, anonymous information about page visits may be collected to understand which
              tools people use. This does not identify individual visitors.
            </p>

            <h3>Children</h3>
            <p>
              This site is not directed at children under 13 and does not knowingly collect personal
              information from them.
            </p>

            <h3>Contact</h3>
            <p>
              Questions about this policy can be sent to the address on the contact page.
            </p>

            <div className="notice">
              <b>Before you publish:</b> replace the placeholder wording above with your real contact
              address, confirm which analytics you actually run, and — if you have visitors in the EU
              or UK — have this reviewed. This is a starting draft, not legal advice.
            </div>
          </section>
        )}

        {path === "/contact" && (
          <section className="sect">
            <h1>Contact</h1>
            <p>
              Bug reports, feature requests and general messages are all welcome. This is a small,
              independent project, so replies may take a few days.
            </p>
            <div className="notice">
              <b>Add your email address here</b> before you publish. AdSense reviewers check that this
              page has a real, working contact route. A form that goes nowhere, or a missing address,
              is a common reason for rejection.
            </div>
            <div className="links">
              <a href="/" onClick={go("/")}>Back to the clock</a>
            </div>
          </section>
        )}

        {!isDoc && (
          <>
            <section className="sect">
              <h1>{(page || PAGES["/"]).h1}</h1>
              <p className="lede">{(page || PAGES["/"]).intro}</p>
              <p>
                Most timers are built for cooking eggs. This one is built for the two hours you set
                aside for a client project, or the evening before an exam. It stays out of the way,
                it remembers how you like it, and the sound it plays is designed to be forgotten
                rather than enjoyed.
              </p>

              <div className="cards">
                <div className="card">
                  <div className="ico"><Repeat {...I} /></div>
                  <h3>Pomodoro that runs itself</h3>
                  <p>Work and break alternate automatically. You never have to reset anything.</p>
                </div>
                <div className="card">
                  <div className="ico"><AudioLines {...I} /></div>
                  <h3>Sound made, not streamed</h3>
                  <p>Rain, deep noise and a warm drone are generated in your browser. No loops, no data.</p>
                </div>
                <div className="card">
                  <div className="ico"><ImagePlus {...I} /></div>
                  <h3>Your background</h3>
                  <p>Seven scenes, or a photo of your own. It never leaves your device.</p>
                </div>
                <div className="card">
                  <div className="ico"><Maximize2 {...I} /></div>
                  <h3>Distraction-free mode</h3>
                  <p>Full screen leaves only the clock, one line of encouragement, and the controls.</p>
                </div>
              </div>

              <div className="links">
                <a href="/pomodoro-timer" onClick={go("/pomodoro-timer")}>Pomodoro timer</a>
                <a href="/25-minute-timer" onClick={go("/25-minute-timer")}>25 minute timer</a>
                <a href="/50-minute-timer" onClick={go("/50-minute-timer")}>50 minute timer</a>
                <a href="/online-stopwatch" onClick={go("/online-stopwatch")}>Online stopwatch</a>
              </div>
            </section>

            <AdSlot size="336 × 280 — in-content" />

            <section className="sect">
              <h2>How to use it</h2>
              <ol className="steps">
                <li><b>Pick your tool.</b> Pomodoro alternates work and rest for you. The stopwatch counts up, which suits open-ended work. The timer counts down, which suits a set session.</li>
                <li><b>Choose a length.</b> Twenty-five minutes is the default. Writers and programmers often prefer fifty. Revision often works better in shorter bursts.</li>
                <li><b>Press space, or the play button.</b> The clock keeps correct time even if you switch tabs or your screen sleeps.</li>
                <li><b>Go full screen.</b> Everything except the clock and one line of encouragement disappears. Press Escape to come back.</li>
                <li><b>Take the break.</b> The session only works if the rest does. Stand up, look at something far away, drink water.</li>
              </ol>
            </section>

            <section className="sect">
              <h2>Why timed sessions work</h2>
              <p>
                Starting is harder than continuing. A timer lowers the cost of starting, because you
                are not committing to finishing the work — only to twenty-five minutes of it. Once
                those minutes are running, stopping feels worse than continuing, and the session
                usually carries itself.
              </p>
              <p>
                The break matters as much as the work. Attention is not a tap that runs indefinitely.
                A short walk away from the desk, without a screen, is what makes the next session
                possible. Treat the break as part of the method, not a reward for surviving it.
              </p>
              <p>
                Finally, keep the timer visible. Work expands to fill the time available, and a large
                clock at the edge of your vision is a quiet reminder that the time is finite. That is
                the entire reason this clock is designed to be readable from across a room.
              </p>
            </section>

            <AdSlot size="728 × 90 — leaderboard" />

            <section className="sect">
              <h2>Questions</h2>
              {FAQS.map((f) => <Faq key={f.q} {...f} />)}
            </section>

            <section className="sect">
              <h2>What people say</h2>
              <div className="notice">
                <b>Reviews section — deliberately empty.</b>
                <p style={{ margin: ".6rem 0 0" }}>
                  I have not written testimonials for you. Inventing them would deceive your visitors,
                  and Google treats fabricated content as grounds for rejecting an AdSense application.
                  Once real people have used the clock, ask a few for a sentence and their first name,
                  then replace this block. Twenty honest users are worth more than a hundred invented quotes.
                </p>
              </div>
            </section>
          </>
        )}
      </main>

      {!isDoc && <AdSlot size="728 × 90 — footer" note="Lower value: only reached by scrollers" />}

      <footer>
        <nav>
          <a href="/" onClick={go("/")}>Clock</a>
          <a href="/pomodoro-timer" onClick={go("/pomodoro-timer")}>Pomodoro</a>
          <a href="/about" onClick={go("/about")}>About</a>
          <a href="/privacy" onClick={go("/privacy")}>Privacy</a>
          <a href="/contact" onClick={go("/contact")}>Contact</a>
        </nav>
        <small>© {year} Online Focus Clock · Made in India</small>
      </footer>

      {consent === null && <CookieBar onChoose={setConsent} />}
    </div>
  );
}