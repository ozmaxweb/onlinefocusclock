import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Play, Pause, RotateCcw, Flag, Maximize2, Minimize2,
  Sun, Moon, ImagePlus, CloudRain, Waves, AudioLines, Wind, Moon as MoonIcon,
  Timer as TimerIcon, Hourglass, AlarmClock, Clock, BellOff,
  Settings, X, ChevronDown, Check, Repeat, Volume2, VolumeX,
  Bell, Music, Zap, Radio,
} from "lucide-react";

/* ═══════ AD SWITCH ═══════
   Leave this false until AdSense approves you. Empty boxes labelled
   "Advertisement" make a live site look unfinished, and reviewers have
   rejected applications for exactly that. Flip to true on approval day and
   every slot reappears where it was designed to sit. */
const SHOW_ADS = false;

/* ═══════ STORAGE ═══════ */
function useStored(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const s = window.localStorage.getItem(`ofc:${key}`);
      return s === null ? initial : JSON.parse(s);
    } catch { return initial; }
  });
  useEffect(() => {
    try { window.localStorage.setItem(`ofc:${key}`, JSON.stringify(v)); }
    catch { /* private mode or quota */ }
  }, [key, v]);
  return [v, setV];
}

/* ═══════ DATA ═══════ */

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

/* five looping focus tones, all generated in the browser */
const TONES = [
  { id: "rain",  label: "Rain",       Icon: CloudRain },
  { id: "deep",  label: "Deep noise", Icon: Waves },
  { id: "drone", label: "Warm drone", Icon: AudioLines },
  { id: "ocean", label: "Ocean",      Icon: Wind },
  { id: "night", label: "Night air",  Icon: MoonIcon },
];

/* four alarm sounds */
const ALARMS = [
  { id: "chime",   label: "Chime",   Icon: Music },
  { id: "bell",    label: "Bell",    Icon: Bell },
  { id: "digital", label: "Digital", Icon: Zap },
  { id: "marimba", label: "Marimba", Icon: Radio },
];

/* four ticking styles */
const TICKS = [
  { id: "wood",      label: "Wood" },
  { id: "click",     label: "Click" },
  { id: "soft",      label: "Soft" },
  { id: "metronome", label: "Metronome" },
];

const TABS = [
  { id: "pomodoro",  label: "Pomodoro",  Icon: Repeat },
  { id: "stopwatch", label: "Stopwatch", Icon: TimerIcon },
  { id: "timer",     label: "Timer",     Icon: Hourglass },
  { id: "alarm",     label: "Alarm",     Icon: AlarmClock },
  { id: "clock",     label: "Clock",     Icon: Clock },
];

/* which time formats make sense where. MM:SS is for short sessions. */
const MODES = {
  pomodoro:  ["ms", "hms", "hm"],
  timer:     ["ms", "hms", "hm"],
  stopwatch: ["hms", "ms", "hm"],
  alarm:     ["hm"],
  clock:     ["hms", "hm"],
};
const MODE_LABEL = { hms: "HH:MM:SS", hm: "HH:MM", ms: "MM:SS" };

const PAGES = {
  "/": {
    tab: null,
    desc: "A free online focus clock with a flip-clock timer, Pomodoro cycle, stopwatch, alarm and calming background sounds. Built for students and freelancers.",
    title: "Online Focus Clock — Timer, Stopwatch & Alarm for Study and Work",
    h1: "A quieter way to time your work",
    intro: "A free flip-clock timer, stopwatch and alarm built for people who need to concentrate. No account, no clutter, no countdown screaming at you from a bright red screen.",
  },
  "/pomodoro-timer": {
    tab: "pomodoro",
    desc: "A free online Pomodoro timer. Twenty-five minutes of focus, five of rest, cycling automatically. Flip-clock display, focus sounds, no sign-up.",
    title: "Pomodoro Timer — Free Online 25/5 Focus Timer",
    h1: "Pomodoro timer",
    intro: "Twenty-five minutes of work, five minutes of rest, repeated. The cycle advances on its own, so you never have to look at the clock to know what comes next.",
  },
  "/25-minute-timer": {
    tab: "timer", minutes: 25,
    desc: "A free 25 minute countdown timer, already set. Large flip-clock digits, calming sounds, and it keeps correct time even in a background tab.",
    title: "25 Minute Timer — Free Online Countdown",
    h1: "25 minute timer",
    intro: "A twenty-five minute countdown, already set. Press play, or press the space bar. It keeps correct time even if you switch tabs.",
  },
  "/50-minute-timer": {
    tab: "timer", minutes: 50,
    desc: "A free 50 minute countdown timer for deep work sessions. Large flip-clock digits, focus sounds, full-screen mode, no account needed.",
    title: "50 Minute Timer — Free Online Countdown",
    h1: "50 minute timer",
    intro: "Fifty minutes suits writing, coding and long-form reading better than twenty-five. The countdown is set and waiting.",
  },
  "/online-stopwatch": {
    tab: "stopwatch",
    desc: "A free online stopwatch with lap times and a full-screen mode that reads clearly from across a room. Nothing to install.",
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
  { q: "Where do the sounds come from?",
    a: "Every sound — five focus tones, four alarms and four ticking styles — is generated live in your browser using the Web Audio API. No files are downloaded and no music is streamed, so they never loop audibly and use almost no data." },
  { q: "On my phone the browser bar still shows in full screen. Why?",
    a: "Apple does not allow any website to hide Safari's or Chrome's toolbar on iPhone and iPad. Full-screen mode removes everything this site controls, but the browser's own bars stay. For a truly clean screen, open the site, tap Share, and choose Add to Home Screen. Launching it from that icon hides the browser entirely." },
  { q: "Why is there no sound on my iPhone?",
    a: "Check the silent switch on the side of the phone. Apple mutes browser-generated audio whenever that switch is set to silent, and no website can override it. Turn the ringer on and raise the volume." },
  { q: "Can I turn the ticking off?",
    a: "Ticking is off by default. Some people find a steady tick anchors their attention; others find it makes them anxious. Four styles are available if it helps you." },
  { q: "Can I use my own background photo?",
    a: "Yes. The photo never leaves your device — it is not uploaded anywhere. A soft veil is placed over it automatically so the digits stay readable." },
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

function formatTime(ms, mode) {
  const t = Math.max(0, Math.round(ms / 1000));
  if (mode === "ms") return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return mode === "hm" ? `${pad(h)}:${pad(m)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
}

const humanMins = (s) => {
  const m = Math.floor(s / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

/* ═══════ SIZE THE CLOCK TO ITS CONTAINER ═══════
   Measuring the viewport was wrong: the clock lives inside .wrap, which is
   capped at 52rem. On a 1194px iPad that meant cards sized for 1194px being
   stuffed into an 832px box, so they spilled off the edge. Measure the box
   the digits actually sit in, and recompute on rotation. */
function useClockSize(text, isFull, ref) {
  const [box, setBox] = useState({ w: 320, h: 640 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const w = el.getBoundingClientRect().width;
      const h = window.visualViewport?.height || window.innerHeight;
      setBox({ w: Math.round(w), h: Math.round(h) });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    window.addEventListener("orientationchange", read);
    window.visualViewport?.addEventListener("resize", read);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", read);
      window.visualViewport?.removeEventListener("resize", read);
    };
  }, [ref]);

  return useMemo(() => {
    const chars = text.split("");
    const digits = chars.filter((c) => c !== ":").length;
    const colons = chars.length - digits;
    const gap = 6;                                    // px, matches .ft gap
    const gaps = Math.max(0, chars.length - 1) * gap;

    // one card is 0.68h wide, one colon 0.34h
    const perH = digits * 0.68 + colons * 0.34;
    const byWidth = (box.w - gaps - 8) / perH;

    // leave room for the quote, controls and status line
    const landscape = box.h < 520;
    const share = isFull ? (landscape ? 0.5 : 0.42) : 0.26;
    const byHeight = box.h * share;

    const cap = isFull ? 300 : 168;
    return Math.max(38, Math.floor(Math.min(byWidth, byHeight, cap)));
  }, [text, isFull, box.w, box.h]);
}

/* ═══════ FLIP DIGIT ═══════
   The glyph is never cut in half. Two full faces: old rotates out, new in. */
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

/* ═══════ SMALL PIECES ═══════ */

function AdSlot({ size, note }) {
  return (
    <div className="ad" aria-hidden="true">
      <span>Advertisement</span><em>{size}</em>{note && <small>{note}</small>}
    </div>
  );
}

/* Sticky bottom anchor. Floats above the page, so it never pushes content
   or shifts the layout — which is what protects your Core Web Vitals score.
   Hidden in full screen, and dismissible, because an ad you cannot close on
   a focus tool is the kind of thing people leave over. */
function AnchorAd({ onClose }) {
  return (
    <div className="anchor" role="complementary" aria-label="Advertisement">
      <button className="anchor-x" onClick={onClose} aria-label="Close advertisement">
        <X size={14} strokeWidth={2} />
      </button>
      {/* When AdSense approves you, replace this block with your <ins> tag. */}
      <div className="anchor-in">
        <span>Advertisement</span><em>320 × 50 · anchor</em>
      </div>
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
      <p>We use cookies to measure traffic and to serve advertising, which keeps this
        site free. Your settings are stored only in your browser.</p>
      <div className="cookie-b">
        <button className="btn ghost" onClick={() => onChoose("essential")}>Essential only</button>
        <button className="btn solid" onClick={() => onChoose("all")}>Accept all</button>
      </div>
    </div>
  );
}

/* ═══════ APP ═══════ */

export default function App() {
  /* routing */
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

  /* preferences */
  const [theme, setTheme] = useStored("theme", "night");
  const [accent, setAccent] = useStored("accent", "teal");
  const [audience, setAudience] = useStored("audience", "freelancer");
  const [timeFmt, setTimeFmt] = useStored("fmt", "hms");
  const [scene, setScene] = useStored("scene", "matte");
  const [bgFit, setBgFit] = useStored("bgFit", "fit");   // fit = never crop
  const [bgPos, setBgPos] = useStored("bgPos", 50);      // vertical focal point
  const [ticking, setTicking] = useStored("ticking", false);
  const [tickKind, setTickKind] = useStored("tickKind", "wood");
  const [alarmKind, setAlarmKind] = useStored("alarmKind", "chime");
  const [vol, setVol] = useStored("vol", 0.4);
  const [consent, setConsent] = useStored("consent", null);
  const [focusLog, setFocusLog] = useStored("focusLog", { d: todayKey(), s: 0 });
  const [workMin, setWorkMin] = useStored("workMin", 25);
  const [breakMin, setBreakMin] = useStored("breakMin", 5);

  /* session */
  const [tab, setTab] = useState(page?.tab || "pomodoro");
  const [upload, setUpload] = useState(null);
  const [isFull, setIsFull] = useState(false);
  const [panel, setPanel] = useState(false);
  const [sound, setSound] = useState(null);
  const [anchorOpen, setAnchorOpen] = useState(true);

  const [swRunning, setSwRunning] = useState(false);
  const [swElapsed, setSwElapsed] = useState(0);
  const [laps, setLaps] = useState([]);
  const swStart = useRef(0);

  const [tMin, setTMin] = useState(page?.minutes || 25);
  const [tLeft, setTLeft] = useState((page?.minutes || 25) * 60000);
  const [tRunning, setTRunning] = useState(false);
  const tEnd = useRef(0);

  const [phase, setPhase] = useState("work");
  const [pLeft, setPLeft] = useState(25 * 60000);
  const [pRunning, setPRunning] = useState(false);
  const [rounds, setRounds] = useState(0);
  const [pStarted, setPStarted] = useState(false);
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
  const rulerRef = useRef(null);
  const fileRef = useRef(null);
  const tickRef = useRef(null);

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const running = swRunning || tRunning || (pRunning && phase === "work");

  /* ═══ AUDIO ═══ */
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

  /* iOS stays silent until one empty buffer plays inside a real gesture */
  useEffect(() => {
    const unlock = () => {
      try {
        const a = ctxNow(); if (!a) return;
        const b = a.ctx.createBufferSource();
        b.buffer = a.ctx.createBuffer(1, 1, 22050);
        b.connect(a.ctx.destination);
        b.start(0);
      } catch { /* no audio */ }
    };
    window.addEventListener("touchend", unlock, { once: true, passive: true });
    window.addEventListener("click", unlock, { once: true });
    return () => {
      window.removeEventListener("touchend", unlock);
      window.removeEventListener("click", unlock);
    };
  }, [ctxNow]);

  useEffect(() => {
    const wake = () => {
      const a = A.current;
      if (a.ctx && a.ctx.state === "suspended") a.ctx.resume();
    };
    document.addEventListener("visibilitychange", wake);
    return () => document.removeEventListener("visibilitychange", wake);
  }, []);

  function noiseBuffer(ctx, kind) {
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === "pink") {
        b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048;
        d[i] = (b0 + b1 + b2) * 0.5;
      } else d[i] = w * 0.6;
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

  /* ── ticking: four voices ── */
  const tick = useCallback(() => {
    try {
      const a = ctxNow(); if (!a || a.ctx.state !== "running") return;
      const t = a.ctx.currentTime;
      const g = a.ctx.createGain();
      g.connect(a.ctx.destination);

      if (tickKind === "click") {
        const src = a.ctx.createBufferSource();
        src.buffer = noiseBuffer(a.ctx, "white");
        const f = a.ctx.createBiquadFilter();
        f.type = "highpass"; f.frequency.value = 3000;
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
        src.connect(f); f.connect(g);
        src.start(t); src.stop(t + 0.04);
      } else if (tickKind === "soft") {
        const o = a.ctx.createOscillator();
        o.type = "sine"; o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.04, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        o.connect(g); o.start(t); o.stop(t + 0.16);
      } else if (tickKind === "metronome") {
        const o = a.ctx.createOscillator();
        o.type = "square"; o.frequency.value = 1000;
        g.gain.setValueAtTime(0.05, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
        o.connect(g); o.start(t); o.stop(t + 0.03);
      } else { /* wood */
        const o = a.ctx.createOscillator();
        const f = a.ctx.createBiquadFilter();
        o.type = "triangle";
        o.frequency.setValueAtTime(1800, t);
        o.frequency.exponentialRampToValueAtTime(600, t + 0.03);
        f.type = "lowpass"; f.frequency.value = 2600;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.05, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        o.connect(f); f.connect(g);
        o.start(t); o.stop(t + 0.08);
      }
    } catch { /* audio unavailable */ }
  }, [ctxNow, tickKind]);

  /* ── alarm: four voices ── */
  const alarmSound = useCallback(() => {
    try {
      const a = ctxNow(); if (!a) return;
      const play = () => {
        const t = a.ctx.currentTime;

        if (alarmKind === "bell") {
          [1, 2.76, 5.4].forEach((mult, i) => {
            const o = a.ctx.createOscillator();
            const g = a.ctx.createGain();
            o.type = "sine";
            o.frequency.value = 440 * mult;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.3 / (i + 1), t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
            o.connect(g); g.connect(a.ctx.destination);
            o.start(t); o.stop(t + 3.1);
          });
        } else if (alarmKind === "digital") {
          for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
            const at = t + r * 0.8 + i * 0.16;
            const o = a.ctx.createOscillator();
            const g = a.ctx.createGain();
            o.type = "square"; o.frequency.value = 1200;
            g.gain.setValueAtTime(0.0001, at);
            g.gain.exponentialRampToValueAtTime(0.18, at + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
            o.connect(g); g.connect(a.ctx.destination);
            o.start(at); o.stop(at + 0.12);
          }
        } else if (alarmKind === "marimba") {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            const at = t + i * 0.11;
            const o = a.ctx.createOscillator();
            const g = a.ctx.createGain();
            o.type = "triangle"; o.frequency.value = f;
            g.gain.setValueAtTime(0.0001, at);
            g.gain.exponentialRampToValueAtTime(0.28, at + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
            o.connect(g); g.connect(a.ctx.destination);
            o.start(at); o.stop(at + 0.55);
          });
        } else { /* chime */
          [523.25, 659.25, 783.99].forEach((f, i) => {
            const at = t + i * 0.16;
            const o = a.ctx.createOscillator();
            const g = a.ctx.createGain();
            o.type = "sine"; o.frequency.value = f;
            g.gain.setValueAtTime(0.0001, at);
            g.gain.exponentialRampToValueAtTime(0.32, at + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
            o.connect(g); g.connect(a.ctx.destination);
            o.start(at); o.stop(at + 1.2);
          });
        }
      };
      if (a.ctx.state !== "running") a.ctx.resume().then(play).catch(() => {});
      else play();
    } catch { /* audio unavailable */ }
  }, [ctxNow, alarmKind]);

  /* ── focus tones: five loops ── */
  function toggleSound(id) {
    const a = ctxNow(); if (!a) return;

    if (sound === id) {
      const t = a.ctx.currentTime;
      a.gain.gain.cancelScheduledValues(t);
      a.gain.gain.setValueAtTime(Math.max(a.gain.gain.value, 0.0001), t);
      a.gain.gain.linearRampToValueAtTime(0, t + 0.4);
      setTimeout(killNodes, 450);
      setSound(null);
      return;
    }

    const build = () => {
      killNodes();
      const t = a.ctx.currentTime;

      const noise = (kind, cutoff, q = 0.6) => {
        const src = a.ctx.createBufferSource();
        src.buffer = noiseBuffer(a.ctx, kind);
        src.loop = true;
        const f = a.ctx.createBiquadFilter();
        f.type = "lowpass"; f.frequency.value = cutoff; f.Q.value = q;
        src.connect(f);
        src.start();
        a.nodes.push(src, f);
        return f;
      };

      if (id === "rain") {
        noise("white", 1400).connect(a.gain);
      } else if (id === "deep") {
        noise("brown", 400).connect(a.gain);
      } else if (id === "ocean") {
        /* brown noise breathing in and out, like a slow swell */
        const f = noise("brown", 700);
        const swell = a.ctx.createGain();
        swell.gain.value = 0.5;
        const lfo = a.ctx.createOscillator();
        const lfoGain = a.ctx.createGain();
        lfo.frequency.value = 0.09;         // one breath every ~11 seconds
        lfoGain.gain.value = 0.42;
        lfo.connect(lfoGain); lfoGain.connect(swell.gain);
        f.connect(swell); swell.connect(a.gain);
        lfo.start();
        a.nodes.push(swell, lfo, lfoGain);
      } else if (id === "night") {
        /* soft pink air with a faint high shimmer */
        noise("pink", 900).connect(a.gain);
        const o = a.ctx.createOscillator();
        const g = a.ctx.createGain();
        o.type = "sine"; o.frequency.value = 2400;
        g.gain.value = 0.012;
        const lfo = a.ctx.createOscillator();
        const lg = a.ctx.createGain();
        lfo.frequency.value = 0.13; lg.gain.value = 0.008;
        lfo.connect(lg); lg.connect(g.gain);
        o.connect(g); g.connect(a.gain);
        o.start(); lfo.start();
        a.nodes.push(o, g, lfo, lg);
      } else { /* drone */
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
    };

    if (a.ctx.state !== "running") a.ctx.resume().then(build).catch(() => {});
    else build();
  }

  useEffect(() => { const a = A.current; if (a.gain && sound) a.gain.gain.value = vol; }, [vol, sound]);
  useEffect(() => () => killNodes(), []);

  useEffect(() => {
    if (!ticking || !running) return;
    tickRef.current = setInterval(tick, 1000);
    return () => clearInterval(tickRef.current);
  }, [ticking, running, tick]);

  /* focus log */
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setFocusLog((f) => (f.d === todayKey() ? { ...f, s: f.s + 5 } : { d: todayKey(), s: 5 }));
    }, 5000);
    return () => clearInterval(id);
  }, [running, setFocusLog]);

  /* quotes */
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

  /* stopwatch */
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

  /* timer */
  useEffect(() => {
    if (!tRunning) return;
    tEnd.current = Date.now() + tLeft;
    const id = setInterval(() => {
      const left = tEnd.current - Date.now();
      if (left <= 0) { setTLeft(0); setTRunning(false); alarmSound(); return; }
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

  /* pomodoro */
  useEffect(() => {
    if (!pRunning) return;
    pEnd.current = Date.now() + pLeft;
    const id = setInterval(() => {
      const left = pEnd.current - Date.now();
      if (left <= 0) {
        alarmSound();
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

  /* Only re-arm from the inputs before the first start. Otherwise nudging
     the Focus field mid-session silently threw away the paused countdown. */
  useEffect(() => {
    if (!pRunning && !pStarted) setPLeft((phase === "work" ? workMin : breakMin) * 60000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workMin, breakMin, pStarted]);

  const togglePomodoro = () => {
    prime();
    if (pRunning) { setPLeft(Math.max(0, pEnd.current - Date.now())); setPRunning(false); }
    else { setPStarted(true); setPRunning(true); }
  };

  /* clock + alarm */
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      if (alarmOn && !alarmFired && alarmTs.current && Date.now() >= alarmTs.current) {
        setAlarmFired(true);
        alarmSound();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [alarmOn, alarmFired, alarmSound]);

  function armAlarm() {
    prime();
    if (alarmOn) { setAlarmOn(false); setAlarmFired(false); return; }
    if (!alarmAt) return;
    const [h, m] = alarmAt.split(":").map(Number);
    const t = new Date();
    t.setHours(h, m, 0, 0);
    if (t.getTime() <= Date.now()) t.setDate(t.getDate() + 1);
    alarmTs.current = t.getTime();
    setAlarmFired(false);
    setAlarmOn(true);
  }

  /* ═══ fullscreen ═══
     iPhone Safari refuses requestFullscreen on anything but <video>, so the
     real work is done in CSS. Native fullscreen is a bonus where allowed. */
  const toggleFull = () => {
    if (!isFull) {
      setIsFull(true);
      stageRef.current?.requestFullscreen?.().catch(() => { /* CSS handles it */ });
    } else {
      setIsFull(false);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    const h = () => { if (!document.fullscreenElement) setIsFull(false); };
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isFull ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isFull]);

  /* keys */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { if (panel) setPanel(false); else if (isFull) toggleFull(); }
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
  }, [tab, panel, isFull, swRunning, tRunning, pRunning]);

  /* ═══ derived ═══ */
  const modes = MODES[tab];
  const mode = modes.includes(timeFmt) ? timeFmt : modes[0];
  const cycleFmt = () => setTimeFmt(modes[(modes.indexOf(mode) + 1) % modes.length]);

  let big, sub;
  if (tab === "pomodoro") {
    big = formatTime(pLeft, mode);
    sub = pRunning ? (phase === "work" ? "focus" : "break") : `${phase} · ${rounds} done`;
  } else if (tab === "stopwatch") {
    big = formatTime(swElapsed, mode);
    sub = swRunning ? "focusing" : swElapsed ? "paused" : "ready";
  } else if (tab === "timer") {
    big = formatTime(tLeft, mode);
    sub = tRunning ? "counting down" : tLeft === 0 ? "time's up" : "set";
  } else if (tab === "alarm") {
    big = alarmAt || "00:00";
    sub = alarmFired ? "alarm ringing" : alarmOn ? "alarm set" : "alarm off";
  } else {
    const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
    big = mode === "hm" ? `${pad(h)}:${pad(m)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
    sub = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  const cardH = useClockSize(big, isFull, rulerRef);

  const night = theme === "night";
  const ac = ACCENTS.find((a) => a.id === accent) || ACCENTS[0];
  const sceneCss = SCENES.find((s) => s.id === scene)?.css;
  const isPhoto = scene === "upload" && Boolean(upload);
  const bgLayer = isPhoto ? `url(${upload})` : sceneCss;
  const I = { size: 17, strokeWidth: 1.75 };
  const year = new Date().getFullYear();
  const todaySecs = focusLog.d === todayKey() ? focusLog.s : 0;

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (f) { setUpload(URL.createObjectURL(f)); setScene("upload"); }
  };

  /* ═══ page metadata ═══
     Titles already varied per route. Description and canonical did not, so
     Google saw four near-identical pages. All three now follow the route. */
  useEffect(() => {
    const p = PAGES[path] || PAGES["/"];

    /* the running countdown replaces the title, but only for the person
       watching the tab — crawlers see the static one */
    if (pRunning) document.title = `${formatTime(pLeft, "ms")} · ${phase === "work" ? "Focus" : "Break"}`;
    else if (tRunning) document.title = `${formatTime(tLeft, "ms")} · Timer`;
    else if (swRunning) document.title = `${formatTime(swElapsed, "hms")} · Stopwatch`;
    else document.title = p.title;

    const set = (sel, attr, val) => {
      const el = document.querySelector(sel);
      if (el) el.setAttribute(attr, val);
    };
    if (p.desc) set('meta[name="description"]', "content", p.desc);
    set('link[rel="canonical"]', "href", `https://onlinefocusclock.com${path === "/" ? "/" : path}`);
  }, [path, pRunning, pLeft, phase, tRunning, tLeft, swRunning, swElapsed]);

  /* a button with one option is a lie — hide it rather than disable it */
  const FmtBtn = () => (modes.length < 2 ? null : (
    <button className="ico mono" title="Change time format" aria-label="Change time format"
      onClick={cycleFmt}>
      {MODE_LABEL[mode]}
    </button>
  ));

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

.stage{position:relative;min-height:100vh;min-height:100dvh;width:100%;
 overflow:hidden;display:flex;flex-direction:column;align-items:center;
 justify-content:center;padding:1.4rem 1rem 2rem;
 background:radial-gradient(120% 90% at 50% 0%,#141417,#0A0A0B 58%,#060607);}
.site.day .stage{background:linear-gradient(180deg,#EDF0F2,#E2E7EB);}
.stage-bg{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center;}
/* "fit" mode: the photo is shown whole, and a blurred, enlarged copy of it
   fills whatever space is left over. Faces never get cut off. */
.stage-bg.blur{background-size:cover;background-position:center;
 filter:blur(30px) saturate(1.1);transform:scale(1.15);}
.stage-bg.fit{background-size:contain;background-repeat:no-repeat;background-position:center;
 z-index:1;}
.stage-veil{position:absolute;inset:0;z-index:1;backdrop-filter:blur(1px);}
.site.night .stage-veil{background:rgba(6,7,9,.55);}
.site.day .stage-veil{background:rgba(234,238,241,.5);}
.stage.hasbg{--panel:rgba(14,15,18,.5);}
.site.day .stage.hasbg{--panel:rgba(255,255,255,.55);}

.wrap{position:relative;z-index:2;width:100%;max-width:52rem;
 display:flex;flex-direction:column;align-items:center;
 padding-bottom:2vh;              /* optical lift: true centre reads too low */}

/* the header is a child of the stage, not of the centred group. Inside the
   group it drifted down with the clock and left a dead field above it. */
.bar-top{position:absolute;z-index:3;
 top:max(1.2rem,env(safe-area-inset-top));
 left:max(1rem,env(safe-area-inset-left));
 right:max(1rem,env(safe-area-inset-right));
 display:flex;justify-content:space-between;align-items:center;gap:.5rem;}
.brand{font-weight:800;letter-spacing:-.02em;font-size:1rem;color:var(--ink);text-decoration:none;}
.brand em{font-style:normal;color:var(--accent);}
.tools{display:flex;gap:.35rem;align-items:center;}

.ico{width:2.35rem;height:2.35rem;display:grid;place-items:center;border-radius:10px;
 border:1px solid var(--line);background:var(--panel);color:var(--dim);cursor:pointer;
 transition:color .18s,border-color .18s,transform .15s,background .18s;padding:0;flex:none;}
.ico:hover:not(:disabled){color:var(--ink);border-color:var(--accent);transform:translateY(-2px);}
.ico:disabled{opacity:.3;cursor:not-allowed;}
.ico:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
.ico.on{background:var(--accent);color:var(--accentInk);border-color:var(--accent);}
.ico.mono{font-family:'JetBrains Mono',monospace;font-size:.55rem;letter-spacing:.03em;
 font-weight:500;width:auto;padding:0 .55rem;}

.go{width:4.2rem;height:4.2rem;border-radius:50%;display:grid;place-items:center;border:none;
 cursor:pointer;background:var(--accent);color:var(--accentInk);transition:transform .15s,filter .2s;flex:none;}
.go:hover{transform:translateY(-2px);filter:brightness(1.08);}
.go:focus-visible{outline:2px solid var(--accent);outline-offset:4px;}

.pills{display:flex;gap:.25rem;padding:.28rem;border-radius:999px;margin-top:1rem;
 border:1px solid var(--line);background:var(--panel);max-width:100%;overflow-x:auto;}
.pills button{display:grid;place-items:center;width:2.5rem;height:2.3rem;border:none;
 background:transparent;color:var(--dim);border-radius:999px;cursor:pointer;transition:.2s;flex:none;}
.pills button.on{background:var(--accent);color:var(--accentInk);}
.pills button:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
.pills.text button{width:auto;padding:0 .9rem;font-family:'JetBrains Mono',monospace;
 font-size:.6rem;letter-spacing:.1em;text-transform:uppercase;}

.ruler{width:100%;height:0;pointer-events:none;}

/* ══ flip clock: --h is measured from the container, never guessed ══ */
.ft{display:flex;gap:6px;align-items:center;margin:1.6rem 0 .3rem;perspective:1200px;
 max-width:100%;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;}
.ft-sep{font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1;
 font-size:calc(var(--h)*.34);color:var(--accent);opacity:.8;flex:none;}
.fd{position:relative;height:var(--h);width:calc(var(--h)*.68);flex:none;
 border-radius:calc(var(--h)*.09);background:var(--card);
 box-shadow:0 16px 40px rgba(0,0,0,.45);transform-style:preserve-3d;}
.site.day .fd{box-shadow:0 10px 26px rgba(20,30,40,.13);}
.fd-face{position:absolute;inset:0;display:grid;place-items:center;border-radius:inherit;
 background:linear-gradient(180deg,var(--cardTop) 0 50%,var(--card) 50% 100%);
 font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1;
 font-size:calc(var(--h)*.58);color:var(--ink);font-variant-numeric:tabular-nums;
 backface-visibility:hidden;}
.fd-line{position:absolute;top:50%;left:0;width:100%;height:1px;background:rgba(0,0,0,.5);
 z-index:6;pointer-events:none;}
.site.day .fd-line{background:rgba(0,0,0,.1);}
${reduceMotion ? "" : `
@keyframes flipOut{from{transform:rotateX(0)}to{transform:rotateX(-90deg)}}
@keyframes flipIn{from{transform:rotateX(90deg)}to{transform:rotateX(0)}}
.fd-face.out{z-index:3;transform-origin:center;animation:flipOut .2s ease-in forwards;}
.fd-face.in{z-index:2;transform-origin:center;animation:flipIn .2s .2s ease-out both;}`}

.sub{font-family:'JetBrains Mono',monospace;font-size:.62rem;letter-spacing:.18em;
 text-transform:uppercase;color:var(--dim);margin-top:.9rem;text-align:center;}

.quote{font-family:'Fraunces',Georgia,serif;font-style:italic;font-weight:300;
 font-size:clamp(.95rem,3.4vw,1.3rem);line-height:1.45;text-align:center;max-width:28rem;
 min-height:3.2rem;margin:1.1rem 0 1rem;opacity:.9;cursor:pointer;background:none;
 border:none;color:var(--ink);display:flex;align-items:center;justify-content:center;padding:0 .5rem;}
.quote:focus-visible{outline:2px solid var(--accent);outline-offset:6px;border-radius:8px;}
${reduceMotion ? "" : `@keyframes qf{from{opacity:0;transform:translateY(6px)}to{opacity:.9;transform:none}}.qi{animation:qf .6s ease}`}

.row{display:flex;gap:.7rem;align-items:center;justify-content:center;flex-wrap:wrap;}
.set{display:flex;align-items:center;gap:.55rem;margin-bottom:.9rem;flex-wrap:wrap;justify-content:center;}
.set input{font-family:'JetBrains Mono',monospace;font-size:.9rem;width:4.6rem;text-align:center;
 padding:.55rem;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);}
.set label{font-family:'JetBrains Mono',monospace;font-size:.55rem;letter-spacing:.14em;
 text-transform:uppercase;color:var(--dim);}

.laps{width:100%;max-width:20rem;max-height:5.5rem;overflow-y:auto;margin-top:1rem;}
.lap{display:flex;justify-content:space-between;font-family:'JetBrains Mono',monospace;
 font-size:.76rem;color:var(--dim);padding:.35rem 0;border-bottom:1px solid var(--line);}
.hint{font-family:'JetBrains Mono',monospace;font-size:.54rem;letter-spacing:.14em;
 text-transform:uppercase;color:var(--dim);margin-top:1.3rem;opacity:.6;text-align:center;}

/* ══ full screen: CSS-driven, so it works where the API is refused ══
   iOS will not let any page hide the browser toolbar. What we can do is keep
   content out from under it, and out from under the notch. */
.stage.full{position:fixed;inset:0;z-index:100;height:100vh;height:100dvh;
 min-height:0;overflow:hidden;
 padding:max(.6rem,env(safe-area-inset-top)) max(.6rem,env(safe-area-inset-right))
         max(.6rem,env(safe-area-inset-bottom)) max(.6rem,env(safe-area-inset-left));}
.stage.full .wrap{max-width:none;}
.stage.full .bar-top,.stage.full .pills,.stage.full .set,.stage.full .hint{display:none;}
.stage.full .ft{margin:0;}
.stage.full .quote{margin-top:1.4rem;max-width:34rem;}
.stage.full .row{opacity:.4;transition:opacity .3s;margin-top:1.2rem;}
.stage.full .row:hover,.stage.full .row:focus-within{opacity:1;}
.stage.full .laps{opacity:.4;transition:opacity .3s;max-height:4rem;}
.stage.full .laps:hover{opacity:1;}
.exit{position:fixed;z-index:110;opacity:.5;
 top:max(.8rem,env(safe-area-inset-top));right:max(.8rem,env(safe-area-inset-right));}
.exit:hover,.exit:focus-visible{opacity:1;}
/* landscape phones are short: drop everything but the clock */
@media (max-height:460px){
  .stage.full .quote,.stage.full .laps{display:none;}
  .stage.full .row{margin-top:.7rem;}
}
/* touch has no hover — keep controls visible */
@media (hover:none){ .stage.full .row,.stage.full .laps{opacity:.85;} .exit{opacity:.85;} }

.scrim{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:120;}
.drawer{position:fixed;top:0;right:0;height:100%;width:min(21rem,90vw);z-index:130;
 background:var(--sect);border-left:1px solid var(--line);padding:1.3rem;overflow-y:auto;
 display:flex;flex-direction:column;gap:1.3rem;}
${reduceMotion ? "" : `@keyframes slide{from{transform:translateX(100%)}to{transform:none}}.drawer{animation:slide .25s ease}`}
.drawer h3{margin:0;font-size:1rem;font-weight:800;display:flex;justify-content:space-between;align-items:center;}
.grp-t{font-family:'JetBrains Mono',monospace;font-size:.55rem;letter-spacing:.16em;
 text-transform:uppercase;color:var(--dim);margin-bottom:.55rem;}
.grp{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;}
.chip{font-family:'JetBrains Mono',monospace;font-size:.6rem;letter-spacing:.06em;
 padding:.55rem .7rem;border-radius:9px;cursor:pointer;border:1px solid var(--line);
 background:var(--panel);color:var(--dim);transition:.18s;}
.chip:hover{color:var(--ink);border-color:var(--accent);}
.chip.on{background:var(--accent);color:var(--accentInk);border-color:var(--accent);}
.dot{width:2.05rem;height:2.05rem;border-radius:50%;cursor:pointer;padding:0;border:2px solid transparent;
 display:grid;place-items:center;transition:.18s;}
.dot:hover{transform:translateY(-2px);} .dot.on{border-color:var(--ink);}
.sw{width:2.05rem;height:2.05rem;border-radius:8px;cursor:pointer;padding:0;border:2px solid transparent;
 transition:.18s;background-size:cover;background-position:center;}
.sw:hover{transform:translateY(-2px);} .sw.on{border-color:var(--accent);}
.vol{width:100%;accent-color:var(--accent);}
.stat{font-family:'JetBrains Mono',monospace;font-size:.68rem;color:var(--dim);}
.stat b{color:var(--accent);font-size:1.1rem;display:block;font-weight:700;}
.note-s{font-size:.72rem;color:var(--dim);margin:.6rem 0 0;line-height:1.5;}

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

.cookie{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:140;max-width:34rem;margin:0 auto;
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

.anchor{position:fixed;left:0;right:0;bottom:0;z-index:90;
 display:flex;align-items:center;justify-content:center;
 min-height:3.6rem;background:var(--sect);border-top:1px solid var(--line);
 padding:.5rem .5rem calc(.5rem + env(safe-area-inset-bottom));}
.anchor-in{display:flex;flex-direction:column;align-items:center;gap:.15rem;
 width:100%;max-width:46rem;}
.anchor-in span,.anchor-in em{font-family:'JetBrains Mono',monospace;font-style:normal;
 letter-spacing:.14em;text-transform:uppercase;color:var(--dim);}
.anchor-in span{font-size:.5rem;} .anchor-in em{font-size:.58rem;opacity:.55;}
.anchor-x{position:absolute;top:-.85rem;right:.7rem;width:1.7rem;height:1.7rem;
 border-radius:50%;display:grid;place-items:center;cursor:pointer;
 background:var(--sect);border:1px solid var(--line);color:var(--dim);}
.anchor-x:hover{color:var(--ink);border-color:var(--accent);}
.anchor-x:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
/* keep the cookie bar clear of the anchor */
.cookie{bottom:4.6rem;}

footer{padding:2.6rem 1.2rem 3rem;text-align:center;}
footer nav{display:flex;gap:1.2rem;justify-content:center;flex-wrap:wrap;margin-bottom:1rem;}
footer a{color:var(--dim);text-decoration:none;font-size:.85rem;}
footer a:hover{color:var(--accent);}
footer small{color:var(--dim);font-size:.78rem;}
      `}</style>

      {/* ══ TOOL ══ */}
      {!isDoc && (
        <div ref={stageRef} className={`stage ${bgLayer ? "hasbg" : ""} ${isFull ? "full" : ""}`}
          style={{ "--h": `${cardH}px` }}>
          {/* An uploaded photo in "fit" mode shows whole, with a blurred copy
              of itself filling the space behind it. Nothing is ever cropped. */}
          {isPhoto && bgFit === "fit" ? (
            <>
              <div className="stage-bg blur" style={{ backgroundImage: `url(${upload})` }} />
              <div className="stage-bg fit" style={{ backgroundImage: `url(${upload})` }} />
            </>
          ) : isPhoto ? (
            <div className="stage-bg" style={{
              backgroundImage: `url(${upload})`,
              backgroundSize: "cover",
              backgroundPosition: `center ${bgPos}%`,
            }} />
          ) : bgLayer ? (
            <div className="stage-bg" style={{ background: bgLayer, backgroundSize: "cover", backgroundPosition: "center" }} />
          ) : null}
          {bgLayer && <div className="stage-veil" />}

          {isFull && (
            <button className="ico exit" onClick={toggleFull} title="Exit full screen (Esc)" aria-label="Exit full screen">
              <Minimize2 {...I} />
            </button>
          )}

          <div className="bar-top">
            <a href="/" className="brand" onClick={go("/")}>focus<em>.</em>clock</a>
            <div className="tools">
              <button className="ico" title={night ? "Day mode" : "Night mode"} aria-label={night ? "Day mode" : "Night mode"}
                onClick={() => setTheme(night ? "day" : "night")}>
                {night ? <Sun {...I} /> : <Moon {...I} />}
              </button>
              <FmtBtn />
              <button className="ico" title="Full screen" aria-label="Full screen" onClick={toggleFull}>
                <Maximize2 {...I} />
              </button>
              <button className="ico" title="Settings" aria-label="Settings" onClick={() => setPanel(true)}>
                <Settings {...I} />
              </button>
            </div>
          </div>

          <div className="wrap">
            <div ref={rulerRef} className="ruler" aria-hidden="true" />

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
                    onClick={() => { setPRunning(false); setPStarted(false); setPhase("work"); setRounds(0); setPLeft(workMin * 60000); }}>
                    <RotateCcw {...I} />
                  </button>
                  {isFull && <FmtBtn />}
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
                  {isFull && <FmtBtn />}
                </div>
                {laps.length > 0 && (
                  <div className="laps">
                    {laps.map((l, i) => (
                      <div className="lap" key={l.id}>
                        <span>Lap {laps.length - i}</span><span>{formatTime(l.t, "hms")}</span>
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
                  {isFull && <FmtBtn />}
                </div>
              </>
            )}

            {tab === "alarm" && (
              <>
                <div className="set">
                  <label htmlFor="al">Ring at</label>
                  <input id="al" type="time" value={alarmAt} style={{ width: "6.6rem" }}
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
                </div>
              </>
            )}

            {tab === "clock" && isFull && <div className="row"><FmtBtn /></div>}

            <div className="hint">press space to start · focused today: {humanMins(todaySecs)}</div>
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

              {isPhoto && (
                <>
                  <div className="grp" style={{ marginTop: ".7rem" }}>
                    <button className={`chip ${bgFit === "fit" ? "on" : ""}`}
                      onClick={() => setBgFit("fit")}>Whole photo</button>
                    <button className={`chip ${bgFit === "fill" ? "on" : ""}`}
                      onClick={() => setBgFit("fill")}>Fill screen</button>
                  </div>
                  {bgFit === "fill" ? (
                    <>
                      <label className="grp-t" htmlFor="bgpos" style={{ display: "block", marginTop: ".8rem" }}>
                        Vertical position
                      </label>
                      <input id="bgpos" className="vol" type="range" min="0" max="100" step="1"
                        value={bgPos} onChange={(e) => setBgPos(Number(e.target.value))} />
                      <p className="note-s">Fill crops the photo to cover the screen. Drag to bring a
                        face back into view, or choose Whole photo instead.</p>
                    </>
                  ) : (
                    <p className="note-s">The whole photo is shown, with a blurred copy of it filling
                      the space around it. Nothing is cropped.</p>
                  )}
                </>
              )}
            </div>

            <div>
              <div className="grp-t">Focus tone</div>
              <div className="grp">
                {TONES.map(({ id, label, Icon }) => (
                  <button key={id} className={`ico ${sound === id ? "on" : ""}`} title={label} aria-label={label}
                    onClick={() => toggleSound(id)}><Icon {...I} /></button>
                ))}
              </div>
              <input className="vol" type="range" min="0" max="1" step="0.05" value={vol}
                aria-label="Volume" style={{ marginTop: ".8rem" }} onChange={(e) => setVol(Number(e.target.value))} />
            </div>

            <div>
              <div className="grp-t">Alarm sound</div>
              <div className="grp">
                {ALARMS.map(({ id, label }) => (
                  <button key={id} className={`chip ${alarmKind === id ? "on" : ""}`}
                    onClick={() => { setAlarmKind(id); prime(); }}>{label}</button>
                ))}
                <button className="ico" title="Preview" aria-label="Preview alarm" onClick={alarmSound}>
                  <Play size={15} />
                </button>
              </div>
              <p className="note-s">Plays when a timer or Pomodoro session ends.</p>
            </div>

            <div>
              <div className="grp-t">Ticking</div>
              <div className="grp">
                <button className={`ico ${ticking ? "on" : ""}`} title="On" aria-label="Ticking on"
                  onClick={() => { prime(); setTicking(true); }}><Volume2 {...I} /></button>
                <button className={`ico ${!ticking ? "on" : ""}`} title="Off" aria-label="Ticking off"
                  onClick={() => setTicking(false)}><VolumeX {...I} /></button>
              </div>
              {ticking && (
                <div className="grp" style={{ marginTop: ".5rem" }}>
                  {TICKS.map(({ id, label }) => (
                    <button key={id} className={`chip ${tickKind === id ? "on" : ""}`}
                      onClick={() => { setTickKind(id); prime(); }}>{label}</button>
                  ))}
                </div>
              )}
              <p className="note-s">A steady tick anchors some people and unsettles others. Off by default.</p>
            </div>

            <div>
              <div className="grp-t">Display</div>
              <div className="grp">
                <button className={`ico ${!night ? "on" : ""}`} title="Day" aria-label="Day mode"
                  onClick={() => setTheme("day")}><Sun {...I} /></button>
                <button className={`ico ${night ? "on" : ""}`} title="Night" aria-label="Night mode"
                  onClick={() => setTheme("night")}><Moon {...I} /></button>
                <FmtBtn />
              </div>
            </div>
          </aside>
        </>
      )}

      {/* ══ CONTENT ══ */}
      {!isDoc && SHOW_ADS && <AdSlot size="728 × 90 — leaderboard" note="Highest value: seen by everyone" />}

      <main className="page">
        {path === "/about" && (
          <section className="sect">
            <h1>About</h1>
            <p>Online Focus Clock is a single-page tool made by one person. It exists because most
              online timers are built for boiling eggs, not for the two hours you set aside to
              finish a client project or revise a chapter.</p>
            <p>There is no company behind it and no venture funding. It is free, and it stays free
              because a few advertisements sit around the edges of the page — never inside the clock
              itself, and never between you and the start button.</p>
            <h3>What it will never do</h3>
            <p>Ask you to sign up. Send you an email. Upload your background photo anywhere. Track
              you across other websites for its own purposes. Interrupt a focus session with a pop-up.</p>
            <h3>Feedback</h3>
            <p>If something is broken, or a feature would make the tool better for the way you work,
              the contact page has an address. Messages from students and freelancers who actually
              use the thing are the only roadmap this project has.</p>
          </section>
        )}

        {path === "/privacy" && (
          <section className="sect">
            <h1>Privacy policy</h1>
            <p>Last updated: {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
            <h3>What is stored on your device</h3>
            <p>Your theme, accent colour, background, time format, session lengths, sound choices and
              daily focus total are saved in your browser's local storage. This information stays on
              your computer. It is never transmitted to us and we cannot read it. Clearing your
              browser data removes it permanently.</p>
            <h3>Your background photo</h3>
            <p>A photo you choose as a background is read directly by your browser and displayed.
              It is never uploaded to any server.</p>
            <h3>Advertising</h3>
            <p>This site displays advertising to cover its running costs. Advertising partners,
              including Google, may use cookies to serve advertisements based on your prior visits to
              this or other websites. You can opt out of personalised advertising through Google's Ads
              Settings page, and you may decline non-essential cookies using the banner shown on your
              first visit.</p>
            <h3>Analytics</h3>
            <p>Aggregate, anonymous information about page visits may be collected to understand which
              tools people use. This does not identify individual visitors.</p>
            <h3>Children</h3>
            <p>This site is not directed at children under 13 and does not knowingly collect personal
              information from them.</p>
            <h3>Contact</h3>
            <p>Questions about this policy can be sent to grekit.contact@gmail.com.</p>
          </section>
        )}

        {path === "/contact" && (
          <section className="sect">
            <h1>Contact</h1>
            <p>Bug reports, feature requests and general messages are all welcome. This is a small,
              independent project run by one person, so replies may take a few days.</p>
            <h3>Email</h3>
            <p>
              <a href="mailto:grekit.contact@gmail.com" style={{ color: "var(--accent)" }}>
                grekit.contact@gmail.com
              </a>
            </p>
            <h3>What to include</h3>
            <p>If something is broken, it helps enormously to know which browser and device you were
              using, and what you were doing when it happened. A screenshot is worth a paragraph.</p>
            <div className="links"><a href="/" onClick={go("/")}>Back to the clock</a></div>
          </section>
        )}

        {!isDoc && (
          <>
            <section className="sect">
              <h1>{(page || PAGES["/"]).h1}</h1>
              <p className="lede">{(page || PAGES["/"]).intro}</p>
              <p>Most timers are built for cooking eggs. This one is built for the two hours you set
                aside for a client project, or the evening before an exam. It stays out of the way, it
                remembers how you like it, and the sound it plays is designed to be forgotten rather
                than enjoyed.</p>

              <div className="cards">
                <div className="card">
                  <div className="ico"><Repeat {...I} /></div>
                  <h3>Pomodoro that runs itself</h3>
                  <p>Work and break alternate automatically. You never have to reset anything.</p>
                </div>
                <div className="card">
                  <div className="ico"><AudioLines {...I} /></div>
                  <h3>Thirteen sounds, none streamed</h3>
                  <p>Five focus tones, four alarms and four ticking styles, all generated in your browser.</p>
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

            {SHOW_ADS && <AdSlot size="336 × 280 — in-content" />}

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
              <p>Starting is harder than continuing. A timer lowers the cost of starting, because you
                are not committing to finishing the work — only to twenty-five minutes of it. Once
                those minutes are running, stopping feels worse than continuing, and the session
                usually carries itself.</p>
              <p>The break matters as much as the work. Attention is not a tap that runs indefinitely.
                A short walk away from the desk, without a screen, is what makes the next session
                possible. Treat the break as part of the method, not a reward for surviving it.</p>
              <p>Finally, keep the timer visible. Work expands to fill the time available, and a large
                clock at the edge of your vision is a quiet reminder that the time is finite. That is
                the entire reason this clock is designed to be readable from across a room.</p>
            </section>

            {SHOW_ADS && <AdSlot size="728 × 90 — leaderboard" />}

            <section className="sect">
              <h2>Questions</h2>
              {FAQS.map((f) => <Faq key={f.q} {...f} />)}
            </section>
          </>
        )}
      </main>

      {!isDoc && SHOW_ADS && <AdSlot size="728 × 90 — footer" note="Lower value: only reached by scrollers" />}

      <footer style={{ paddingBottom: SHOW_ADS && anchorOpen && consent !== null ? "6rem" : undefined }}>
        <nav>
          <a href="/" onClick={go("/")}>Clock</a>
          <a href="/pomodoro-timer" onClick={go("/pomodoro-timer")}>Pomodoro</a>
          <a href="/about" onClick={go("/about")}>About</a>
          <a href="/privacy" onClick={go("/privacy")}>Privacy</a>
          <a href="/contact" onClick={go("/contact")}>Contact</a>
        </nav>
        <small>© {year} Online Focus Clock</small>
      </footer>

      {consent === null && <CookieBar onChoose={setConsent} />}

      {/* An ad may only run after consent, and never over a focus session */}
      {SHOW_ADS && consent !== null && anchorOpen && !isFull && (
        <AnchorAd onClose={() => setAnchorOpen(false)} />
      )}
    </div>
  );
}