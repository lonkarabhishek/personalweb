import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion, useSpring, useMotionValue } from 'framer-motion';
import { ArrowUpRight, ArrowRight, Calendar, X, Play } from 'lucide-react';
import { SiteAgent } from '../components/SiteAgent';

/* ═══════════════════════════════════════════════════════════════════════════════
   DESIGN TOKENS
   Monochrome light + one electric accent. No cream, no burnt orange, no serif.
   ═══════════════════════════════════════════════════════════════════════════════ */
export const T = {
  bg:      '#edece8',   // neutral light, not warm cream
  bgAlt:   '#e4e3de',
  dark:    '#0e0e0c',   // near-black for the single dark chapter
  text:    '#161613',
  muted:   '#6d6d67',
  faint:   '#9c9c95',
  accent:  '#1f3aff',   // electric blue, single locked accent
  onDark:  'rgba(255,255,255,0.92)',
  onDarkMuted: 'rgba(255,255,255,0.52)',
  onDarkFaint: 'rgba(255,255,255,0.30)',
  line:    'rgba(20,20,15,0.14)',
  lineDark:'rgba(255,255,255,0.14)',
};

export const F = {
  display: "'Bricolage Grotesque', 'Space Grotesk', system-ui, sans-serif",
  sans:    "'Inter', system-ui, sans-serif",
  mono:    "'Space Mono', ui-monospace, 'SF Mono', monospace",
};

/* Motion tokens (inspired by beui.dev) — spring physics over tweens.
   Interfaces that move with intent: tactile press, soft lifts, magnetic pull. */
export const SPRING_PRESS = { type: 'spring', stiffness: 500, damping: 30 } as const;         // tappable surfaces
export const SPRING_SOFT  = { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 } as const; // hover lifts
export const SPRING_MOUSE = { stiffness: 150, damping: 18, mass: 0.12 } as const;              // cursor-tracking tilt/magnet

/* ═══════════════════════════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════════════════════════ */
const projects = [
  { n: '07', title: 'Big Life Gym', kind: 'Brand Site', year: '2026', tone: 'accent', preview: false,
    link: 'https://big-life-gym.vercel.app', domain: 'big-life-gym.vercel.app',
    desc: 'A bold, high-energy website for a gym. Classes, memberships, trainers, and timetables, built to turn visitors into members.' },
  { n: '01', title: 'Haddu Clothing', kind: 'E-Commerce', year: '2026', tone: 'dark', preview: false,
    link: 'https://www.hadduclothing.com/', domain: 'hadduclothing.com',
    desc: 'A full fashion store built from scratch. Catalog, payments, inventory, shipping, and a Pinterest engine doing 80k views a month.' },
  { n: '02', title: 'JSB Foods', kind: 'Brand Site', year: '2026', tone: 'accent', preview: true,
    link: 'https://jsb-foods.vercel.app', domain: 'jsb-foods.com',
    desc: 'A clean, modern site for a food company. Product showcase, brand story, and trust built into every page.' },
  { n: '03', title: 'TapTurf', kind: 'Web App', year: '2026', tone: 'light', preview: false,
    link: 'https://tapturf.in/', domain: 'tapturf.in',
    desc: 'A sports venue booking platform. Find a turf, pick a slot, book it. Fast and simple end to end.' },
  { n: '04', title: 'Deft Chemistry', kind: 'Brand Site', year: '2025', tone: 'accent', preview: true,
    link: 'https://deft-chemistry-redefined.vercel.app', domain: 'deftchemistry.com',
    desc: 'An elegant web presence for a chemistry brand. Informative, credible, and built to convert.' },
  { n: '05', title: 'The Nashik Kumbh', kind: 'Multilingual', year: '2026', tone: 'dark', preview: false,
    link: 'https://thenashikkumbh.com', domain: 'thenashikkumbh.com',
    desc: 'A trilingual site for Kumbh Mela 2027 in English, Hindi, and Marathi. Bathing dates, travel, and holy sites.' },
  { n: '06', title: 'SD Overseas', kind: 'Brand Site', year: '2025', tone: 'light', preview: true,
    link: 'https://sd-overseas.vercel.app/', domain: 'sdoverseas.com',
    desc: 'A professional web presence for an international trading company. Built for global credibility.' },
];

const services = [
  {
    title: 'Web Development',
    desc: 'Custom sites and web apps that look right and work right. Nothing templated, everything built for the job.',
    tags: ['Landing Pages', 'Business Sites', 'Web Apps', 'Multilingual', 'Responsive'],
    tone: 'accent',
  },
  {
    title: 'E-Commerce',
    desc: 'Online stores ready to sell. Catalogs, payments, inventory, and shipping, wired end to end.',
    tags: ['Online Stores', 'Payments', 'Inventory', 'Shipping'],
    tone: 'light',
  },
  {
    title: 'Growth & Analytics',
    desc: 'Making your data useful. Pinterest, SEO, and dashboards that move the numbers that matter.',
    tags: ['Pinterest', 'SEO', 'Dashboards', 'Reporting'],
    tone: 'dark',
  },
];

const stats = [
  { value: '10+', label: 'Clients shipped' },
  { value: '80K', label: 'Pinterest views / mo' },
  { value: '100+', label: 'Dashboards built' },
  { value: '6+', label: 'Years building' },
];

// Google Search Console, web search, last 28 days (Nov 7 – Dec 4, 2026). Daily
// series are read off the chart and scaled to the report's totals; the totals,
// CTR and position are the report's headline numbers.
const SEARCH = {
  period: 'Nov 7 – Dec 4, 2026',
  window: 'last 28 days',
  range: 'Nov 7 → Dec 4',
  clicks: { total: '8.05K', daily: [77, 95, 112, 95, 95, 86, 112, 103, 120, 163, 189, 215, 310, 344, 387, 318, 310, 370, 456, 525, 576, 396, 370, 413, 370, 413, 482, 550] },
  impressions: { total: '1.25M', daily: [19, 12, 15, 14, 17, 14, 26, 29, 23, 28, 33, 41, 54, 68, 51, 45, 42, 51, 64, 77, 88, 59, 51, 52, 55, 60, 78, 84] },
  position: '7.4',
};

const clients = [
  { name: 'G2', logo: '/logos/g2logo.jpg' },
  { name: 'Cognizant', logo: '/logos/cognizantlogo.jpeg' },
  { name: "Levi's", logo: '/logos/levislogo.png' },
  { name: 'Haddu', logo: '/logos/haddulogo.webp' },
  { name: 'Nurturing Green', logo: '/logos/nurturinggreenlogo.png' },
  { name: 'KIST', logo: '/logos/KIST_Logo.jpg' },
];

const featuredTestimonial = {
  text: "They don't just build a website from scratch. They add their own perspective and elements that genuinely surprise you. Whether it's 3D structures and chemistry bond formulas for a chemical brand, or a quirky, fun site for a B2C brand, they adapt the work to the brand and its audience. Their understanding of what they do goes far beyond what you would normally expect.",
  name: 'Saumya Bagga', role: 'Owner, JSB Foods',
};

const testimonials = [
  { text: 'He took real ownership and became a trusted partner. Strong work ethic, genuine curiosity, and he lifted the whole team.',
    name: 'Syed Rahman', role: 'GTM Ops & Analytics, 6sense',
    link: 'https://www.linkedin.com/in/lonkarabhishek/details/recommendations/' },
  { text: 'He rebuilt our ARR waterfall reporting. It gave leadership visibility they never had and made forecasting far more reliable.',
    name: 'Mitch Osborne', role: 'Director of Business Systems, G2',
    link: 'https://www.linkedin.com/in/lonkarabhishek/details/recommendations/' },
];

/* ═══════════════════════════════════════════════════════════════════════════════
   PRIMITIVES
   ═══════════════════════════════════════════════════════════════════════════════ */
export const Reveal: React.FC<{ children: React.ReactNode; delay?: number; y?: number; className?: string }> = ({ children, delay = 0, y = 28, className = '' }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
};

/* Magnetic — the element drifts toward the cursor and springs back on leave.
   Hover-only by nature (no pointer move on touch); disabled under reduced motion. */
export const Magnetic: React.FC<{ children: React.ReactNode; className?: string; strength?: number }> = ({ children, className = '', strength = 0.35 }) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, SPRING_MOUSE);
  const y = useSpring(my, SPRING_MOUSE);
  return (
    <motion.span
      ref={ref}
      className={`inline-flex ${className}`}
      style={{ x, y }}
      onMouseMove={(e) => {
        if (reduce || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        mx.set((e.clientX - (r.left + r.width / 2)) * strength);
        my.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onMouseLeave={() => { mx.set(0); my.set(0); }}>
      {children}
    </motion.span>
  );
};

/* WordStagger — headline words rise into place one after another on a spring. */
const WordStagger: React.FC<{ text: string; className?: string; style?: React.CSSProperties }> = ({ text, className = '', style }) => {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  return (
    <span className={className} style={style}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden" style={{ verticalAlign: 'top' }}>
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '110%' }}
            whileInView={{ y: '0%' }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ type: 'spring', stiffness: 140, damping: 26, mass: 1.2, delay: i * 0.08 }}>
            {w}{i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════════
   LIVE BUILD — the page assembles itself piece by piece, in place.
   Instead of a blocking loader, real sections materialize from a wireframe as
   agent cursors construct them; a minimal progress + skip chip sits in the
   corner. Each step index maps to a part of the page.
   ═══════════════════════════════════════════════════════════════════════════════ */
const CEASE = [0.16, 1, 0.3, 1] as const;

// The team of agents that build the above-the-fold pieces. They arrive within a
// beat of each other and work in PARALLEL — each lingers on its piece for a few
// seconds (start..start+work), like a real team on a shared canvas.
type Phase = 'idle' | 'working' | 'done';
type PhaseMap = Record<string, Phase>;
const TEAM = [
  { key: 'nav',  id: 'b-nav',  name: 'Layout', color: '#1f3aff', start: 200, work: 3700 },
  { key: 'hero', id: 'b-hero', name: 'Copy',   color: '#e4572e', start: 350, work: 4400 },
  { key: 'figs', id: 'b-figs', name: 'Data',   color: '#12a594', start: 550, work: 4000 },
  { key: 'cta',  id: 'b-cta',  name: 'Growth', color: '#8257e6', start: 750, work: 3600 },
] as const;
const TEAM_KEYS = TEAM.map((m) => m.key);

// Wrap a piece of the page so its agent can build it: a wireframe skeleton while
// idle, content once the agent is on it (`on`), with a faint activity sweep while
// the agent is still working it. Space is reserved so nothing jumps.
const Construct: React.FC<{ on: boolean; working: boolean; children: React.ReactNode; className?: string; contentClassName?: string; id?: string; tint?: string; typed?: boolean }> = ({ on, working, children, className = '', contentClassName = '', id, tint = T.accent, typed = false }) => {
  const reduce = useReducedMotion();
  if (reduce) return <div id={id} className={`${className} ${contentClassName}`}>{children}</div>;
  return (
    <div id={id} className={`relative ${className}`}>
      <motion.div
        className={contentClassName}
        // typed pieces appear instantly so the inner typewriter does the reveal
        animate={typed ? { opacity: on ? 1 : 0 } : { opacity: on ? 1 : 0, y: on ? 0 : 14, filter: on ? 'blur(0px)' : 'blur(7px)' }}
        transition={typed ? { duration: 0.12 } : { duration: 0.6, ease: CEASE }}
        style={{ pointerEvents: on ? 'auto' : 'none' }}>
        {children}
      </motion.div>
      <AnimatePresence>
        {!on && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            className="absolute inset-0 overflow-hidden"
            style={{ border: `1px dashed ${working ? tint : T.line}`, background: working ? `${tint}14` : 'rgba(20,20,15,0.02)' }}>
            {working && <div style={{ position: 'absolute', left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${tint}cc,transparent)`, animation: 'studioScan 1.1s linear infinite' }} />}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {on && working && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            aria-hidden className="absolute left-0 right-0 overflow-hidden pointer-events-none" style={{ bottom: -7, height: 2 }}>
            <div style={{ position: 'absolute', top: 0, bottom: 0, width: '38%', background: `linear-gradient(90deg,transparent,${tint},transparent)`, animation: 'studioSweep 1.25s ease-in-out infinite' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Typewriter: once `start` is true, reveals text character by character with a
// blinking caret, as if an agent were typing it.
const Typed: React.FC<{ text: string; start: boolean; cps?: number; caretColor?: string; delayMs?: number; accentTail?: number; accentColor?: string }> = ({ text, start, cps = 30, caretColor = T.accent, delayMs = 0, accentTail = 0, accentColor = T.accent }) => {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) { setN(text.length); return; }
    if (!start) { setN(0); return; }
    let id: ReturnType<typeof setInterval>;
    const begin = setTimeout(() => {
      let i = 0;
      id = setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) clearInterval(id);
      }, 1000 / cps);
    }, delayMs);
    return () => { clearTimeout(begin); clearInterval(id); };
  }, [start, text, reduce, cps, delayMs]);
  const done = n >= text.length;
  const shown = text.slice(0, n);
  const head = accentTail && done ? shown.slice(0, shown.length - accentTail) : shown;
  const tail = accentTail && done ? shown.slice(shown.length - accentTail) : '';
  return (
    <>
      {head}{tail && <span style={{ color: accentColor }}>{tail}</span>}
      {!reduce && start && !done && (
        <span aria-hidden style={{ display: 'inline-block', width: '0.09em', height: '0.92em', marginLeft: '0.03em', verticalAlign: '-0.08em', background: caretColor, animation: 'studioCaret 0.9s step-end infinite' }} />
      )}
    </>
  );
};

// TypeIn: Typed text that also reserves its final footprint, so the layout
// never jumps while the characters are still being typed.
const TypeIn: React.FC<{ text: string; start: boolean; cps?: number; caretColor?: string; delayMs?: number; accentTail?: number; accentColor?: string; className?: string; style?: React.CSSProperties }> = ({ text, start, cps, caretColor, delayMs, accentTail, accentColor, className = '', style }) => {
  const reduce = useReducedMotion();
  if (reduce) return <span className={className} style={style}>{text}</span>;
  return (
    <span className={className} style={{ ...style, position: 'relative', display: 'inline-block' }}>
      <span aria-hidden style={{ visibility: 'hidden' }}>{text}</span>
      <span style={{ position: 'absolute', left: 0, top: 0, right: 0 }}>
        <Typed text={text} start={start} cps={cps} caretColor={caretColor} delayMs={delayMs} accentTail={accentTail} accentColor={accentColor} />
      </span>
    </span>
  );
};

// A single labelled agent cursor (arrow + name pill), like a live canvas cursor.
const AgentCursor: React.FC<{ color: string; name: string; active: boolean }> = ({ color, name, active }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.28))', flexShrink: 0 }}>
      <path d="M5 2.5 L5 19.5 L9.3 15.4 L12.2 21.8 L14.9 20.6 L12 14.2 L18.2 14.2 Z" fill={color} stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
    <span style={{ transform: 'translate(-3px, 13px)', background: color, color: '#fff', fontFamily: F.mono, fontSize: '10px', letterSpacing: '0.03em', fontWeight: 700, padding: '3px 7px', borderRadius: 5, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(0,0,0,0.22)', opacity: active ? 1 : 0.9 }}>
      {name}
    </span>
  </div>
);

// Overlay of named agent cursors. They arrive together and work their pieces in
// parallel (phase === 'working'), each bobbing on its spot, then park when done.
const CanvasAgents: React.FC<{ phase: PhaseMap }> = ({ phase }) => {
  const reduce = useReducedMotion();
  const [pts, setPts] = useState<Record<string, { x: number; y: number }>>({});
  const [pm, setPm] = useState(false);
  const allDone = TEAM_KEYS.every((k) => phase[k] === 'done');
  useEffect(() => {
    if (reduce) return;
    const measure = () => {
      const next: Record<string, { x: number; y: number }> = {};
      TEAM.forEach((a) => {
        const el = document.getElementById(a.id);
        if (el) {
          const r = el.getBoundingClientRect();
          next[a.id] = { x: r.left + Math.min(70, r.width * 0.1), y: Math.max(8, r.top + Math.min(40, r.height * 0.28)) };
        }
      });
      setPts(next);
    };
    measure();
    const t1 = setTimeout(measure, 120);
    const t2 = setTimeout(measure, 400);
    window.addEventListener('resize', measure);
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('resize', measure); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  // Once the whole team finishes, a PM swings by to sign it off, then leaves.
  useEffect(() => {
    if (reduce) return;
    if (allDone) {
      const show = setTimeout(() => setPm(true), 320);
      const hide = setTimeout(() => setPm(false), 320 + 2200);
      return () => { clearTimeout(show); clearTimeout(hide); };
    }
    setPm(false);
  }, [allDone, reduce]);

  if (reduce) return null;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const pmX = Math.min(vw * 0.62, vw - 230);
  const pmY = Math.min(vh * 0.72, vh - 170);
  // each cursor flies in from a different edge
  const origins = [
    { x: -60, y: vh * 0.3 },
    { x: vw + 60, y: vh * 0.22 },
    { x: -60, y: vh * 0.72 },
    { x: vw + 60, y: vh * 0.66 },
  ];

  return (
    <div aria-hidden className="fixed inset-0 z-[110] pointer-events-none overflow-hidden">
      {TEAM.map((a, i) => {
        const ph = phase[a.key];
        const p = pts[a.id];
        const shown = ph !== 'idle' && !!p;
        const working = ph === 'working';
        const pos = shown ? p! : origins[i % origins.length];
        const opacity = allDone ? 0 : ph === 'idle' ? 0 : working ? 1 : 0.5;
        return (
          <motion.div
            key={a.key}
            initial={{ x: origins[i % origins.length].x, y: origins[i % origins.length].y, opacity: 0 }}
            animate={{ x: pos.x, y: pos.y, opacity, scale: working ? 1 : 0.92 }}
            transition={{ x: { type: 'spring', stiffness: 120, damping: 18, mass: 0.7 }, y: { type: 'spring', stiffness: 120, damping: 18, mass: 0.7 }, opacity: { duration: 0.3 }, scale: { duration: 0.3 } }}
            style={{ position: 'absolute', top: 0, left: 0, willChange: 'transform' }}>
            <motion.div
              animate={working ? { y: [0, -3, 0], x: [0, 1.5, 0] } : { y: 0, x: 0 }}
              transition={working ? { duration: 1.15, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}>
              <AgentCursor color={a.color} name={a.name} active={working} />
            </motion.div>
          </motion.div>
        );
      })}

      {/* PM sign-off: swings in once everything's built, says ready, then leaves */}
      <AnimatePresence>
        {pm && (
          <motion.div
            key="pm"
            initial={{ opacity: 0, x: pmX, y: pmY - 52, scale: 0.9 }}
            animate={{ opacity: 1, x: pmX, y: pmY, scale: 1 }}
            exit={{ opacity: 0, y: pmY - 22, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 170, damping: 16 }}
            style={{ position: 'absolute', top: 0, left: 0, willChange: 'transform' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.28))', flexShrink: 0 }}>
                <path d="M5 2.5 L5 19.5 L9.3 15.4 L12.2 21.8 L14.9 20.6 L12 14.2 L18.2 14.2 Z" fill="#1f9d55" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
              </svg>
              <span className="flex items-center gap-1.5" style={{ transform: 'translate(-3px, 13px)', background: '#1f9d55', color: '#fff', fontFamily: F.mono, fontSize: '10px', letterSpacing: '0.03em', fontWeight: 700, padding: '3px 8px', borderRadius: 5, whiteSpace: 'nowrap', boxShadow: '0 3px 12px rgba(31,157,85,0.4)' }}>
                PM · ready
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 12, height: 12, borderRadius: 999, background: '#fff', color: '#1f9d55', fontSize: '9px', lineHeight: 1 }}>✓</span>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════════
   SEARCH PROOF — Google Search Console numbers under the hero figures, with a
   sparkline of the week's climb. Lines draw in when the Data agent reaches it.
   ═══════════════════════════════════════════════════════════════════════════════ */
const sparkPath = (values: number[], w: number, h: number, pad: number) => {
  const max = Math.max(...values) * 1.08;
  const step = (w - pad * 2) / (values.length - 1);
  const pts = values.map((v, i) => [pad + i * step, h - pad - (v / max) * (h - pad * 2)] as const);
  const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return { d, last: pts[pts.length - 1], area: `${d} L${pts[pts.length - 1][0].toFixed(1)},${h - pad} L${pad},${h - pad} Z` };
};

const SearchProof: React.FC<{ on: boolean }> = ({ on }) => {
  const reduce = useReducedMotion();
  const W = 360, H = 96, P = 6;
  const imp = sparkPath(SEARCH.impressions.daily, W, H, P);
  const clk = sparkPath(SEARCH.clicks.daily, W, H, P);
  const impColor = '#5b3fd6';
  const clkColor = '#4a86f7';
  const figs = [
    { value: SEARCH.impressions.total, label: 'Impressions', color: impColor },
    { value: SEARCH.clicks.total, label: 'Clicks', color: clkColor },
    { value: SEARCH.position, label: 'Avg. position', color: T.text },
  ];
  const draw = (delay: number) => reduce ? {} : { initial: { pathLength: 0, opacity: 0 }, animate: on ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }, transition: { duration: 1.4, ease: [0.16, 1, 0.3, 1] as const, delay } };
  return (
    <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center" style={{ background: '#fff', border: `1px solid ${T.line}`, padding: 'clamp(18px, 2vw, 26px)' }}>
      <div className="lg:col-span-7">
        <div className="flex items-center gap-2 flex-wrap" style={{ fontFamily: F.mono, fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: T.muted }}>
          <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: '#2fb56a', boxShadow: '0 0 0 3px rgba(47,181,106,0.18)' }} />
          Google Search Console <span style={{ color: T.faint }}>·</span> web search <span style={{ color: T.faint }}>·</span> {SEARCH.period}
        </div>
        <p className="mt-2" style={{ fontFamily: F.sans, fontSize: '14px', color: T.muted, lineHeight: 1.55, maxWidth: '44ch' }}>
          Not a claim. Our own numbers on Google, {SEARCH.window}.
        </p>
        <div className="mt-5 grid grid-cols-3 gap-4">
          {figs.map((f, i) => (
            <div key={f.label}>
              <div style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(1.6rem, 2.6vw, 2.4rem)', letterSpacing: '-0.035em', lineHeight: 1, color: f.color }}>
                <TypeIn text={f.value} start={on} cps={14} delayMs={1000 + i * 220} caretColor={f.color} />
              </div>
              <div className="mt-1.5 uppercase" style={{ fontFamily: F.mono, fontSize: '10.5px', letterSpacing: '0.08em', color: T.faint }}>{f.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-5">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 'auto', display: 'block', overflow: 'visible' }} role="img" aria-label="Clicks and impressions rising over the week">
          <defs>
            <linearGradient id="seoImp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={impColor} stopOpacity="0.18" />
              <stop offset="1" stopColor={impColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1={P} x2={W - P} y1={P + (H - P * 2) * g} y2={P + (H - P * 2) * g} stroke={T.line} strokeDasharray="2 4" />
          ))}
          <motion.path d={imp.area} fill="url(#seoImp)" initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 1, delay: 0.9 }} />
          <motion.path d={imp.d} fill="none" stroke={impColor} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" {...draw(0.4)} />
          <motion.path d={clk.d} fill="none" stroke={clkColor} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" {...draw(0.6)} />
          <motion.circle cx={imp.last[0]} cy={imp.last[1]} r="3.5" fill={impColor} initial={{ scale: 0, opacity: 0 }} animate={on ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }} transition={{ ...SPRING_SOFT, delay: 1.7 }} style={{ transformOrigin: `${imp.last[0]}px ${imp.last[1]}px` }} />
          <motion.circle cx={clk.last[0]} cy={clk.last[1]} r="3.5" fill={clkColor} initial={{ scale: 0, opacity: 0 }} animate={on ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }} transition={{ ...SPRING_SOFT, delay: 1.9 }} style={{ transformOrigin: `${clk.last[0]}px ${clk.last[1]}px` }} />
        </svg>
        <div className="mt-2 flex items-center justify-between" style={{ fontFamily: F.mono, fontSize: '10.5px', letterSpacing: '0.06em', color: T.faint }}>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-0.5" style={{ background: impColor }} /> Impressions</span>
            <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-0.5" style={{ background: clkColor }} /> Clicks</span>
          </span>
          <span>{SEARCH.range}</span>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════════
   BOOKING MODAL
   ═══════════════════════════════════════════════════════════════════════════════ */
export const BookingModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4" onClick={onClose}>
        <div className="absolute inset-0" style={{ background: 'rgba(10,10,8,0.72)', backdropFilter: 'blur(10px)' }} />
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 14 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-4xl h-[80vh] overflow-hidden"
          style={{ background: '#fff' }}
          onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${T.line}` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 flex items-center justify-center" style={{ background: T.accent }}>
                <Calendar size={15} color="#fff" />
              </div>
              <div>
                <h3 style={{ fontFamily: F.sans, fontSize: '15px', fontWeight: 600, color: T.text }}>Book a call</h3>
                <p style={{ fontFamily: F.sans, fontSize: '13px', color: T.muted }}>Pick a time that works for you</p>
              </div>
            </div>
            <button onClick={onClose} aria-label="Close"
              className="w-9 h-9 flex items-center justify-center"
              style={{ color: T.muted, background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={18} />
            </button>
          </div>
          <iframe src="https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ3eFH-K6IQk-3avWVjGYP3Q-vfQZlAe9I-fYLdOobcFweup66Evk9dST6B_7YCz4Rj0cKxys5_o"
            style={{ border: 0 }} width="100%" height="100%" title="Book a call" className="h-[calc(100%-65px)]" />
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

/* ═══════════════════════════════════════════════════════════════════════════════
   ASK THE STUDIO — floating button → full-screen takeover with the assistant
   ═══════════════════════════════════════════════════════════════════════════════ */
const ASK_TOPICS = [
  ['01', 'Websites & web apps'],
  ['02', 'Online stores'],
  ['03', 'Growth & analytics'],
  ['04', 'Scope for your project'],
];

// Floating launcher, bottom-right. Appears once the team has finished building the
// page (so it never competes with the intro) and hides while the takeover is open.
const AskButton: React.FC<{ show: boolean; onClick: () => void }> = ({ show, onClick }) => (
  <AnimatePresence>
    {show && (
      <motion.div
        className="fixed z-[120]"
        style={{ right: 'clamp(16px, 2.5vw, 32px)', bottom: 'clamp(16px, 2.5vw, 32px)' }}
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.18 } }}
        transition={SPRING_SOFT}>
        <Magnetic strength={0.22}>
          <motion.button
            onClick={onClick}
            aria-label="Ask the studio"
            className="flex items-center gap-3"
            whileHover={{ y: -2, backgroundColor: T.accent }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_PRESS}
            style={{ background: T.text, color: '#fff', border: 'none', padding: '14px 18px 14px 16px', cursor: 'pointer', boxShadow: '0 16px 44px rgba(14,14,12,0.28)' }}>
            <span className="relative flex w-2 h-2">
              <span className="absolute inline-flex h-full w-full animate-ping" style={{ background: '#2fb56a', opacity: 0.6 }} />
              <span className="relative inline-flex w-2 h-2" style={{ background: '#2fb56a' }} />
            </span>
            <span style={{ fontFamily: F.mono, fontSize: '11.5px', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Ask the studio</span>
            <ArrowUpRight size={14} />
          </motion.button>
        </Magnetic>
      </motion.div>
    )}
  </AnimatePresence>
);

// Full-screen takeover: covers the page (grain + cursors included), locks scroll,
// closes on Escape. Desktop gets a short intro column beside the chat; mobile is
// edge-to-edge chat. The booking modal sits above it (z-200) so "book a call" works.
const AskOverlay: React.FC<{ isOpen: boolean; onClose: () => void; onBook: () => void }> = ({ isOpen, onClose, onBook }) => {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [isOpen, onClose]);

  const mono: React.CSSProperties = { fontFamily: F.mono, fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase' };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog" aria-modal="true" aria-label="Ask the studio"
          className="fixed inset-0 z-[150] flex flex-col"
          style={{ background: T.bg, color: T.text }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.3 }}>
          {/* top bar */}
          <div className="flex items-center justify-between px-5 md:px-10" style={{ height: 64, borderBottom: `1px solid ${T.line}`, flexShrink: 0 }}>
            <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: '17px', letterSpacing: '-0.02em' }}>
              Abhishek Lonkar<span style={{ color: T.accent }}>.</span> Studio
            </span>
            <span className="hidden md:flex items-center gap-2" style={{ ...mono, color: T.muted }}>
              <span className="inline-block w-1.5 h-1.5" style={{ background: '#2fb56a' }} /> Ask the studio
            </span>
            {/* big, unmissable exit: solid square with a cross (Escape also closes) */}
            <motion.button
              onClick={onClose} aria-label="Close" title="Close (Esc)"
              className="flex items-center justify-center"
              whileHover={{ backgroundColor: T.accent, rotate: 90 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_PRESS}
              style={{ width: 44, height: 44, background: T.text, color: '#fff', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
              <X size={22} strokeWidth={2.25} />
            </motion.button>
          </div>

          {/* body */}
          <div className="flex-1 min-h-0 w-full max-w-[1500px] mx-auto flex lg:gap-12 lg:px-10 lg:py-10">
            <motion.div
              className="hidden lg:flex flex-col justify-between shrink-0"
              style={{ width: 380 }}
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}>
              <div>
                <h2 style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2.4rem, 3.6vw, 3.6rem)', lineHeight: 1.0, letterSpacing: '-0.035em' }}>
                  Talk to us<span style={{ color: T.accent }}>.</span>
                </h2>
                <p className="mt-5" style={{ fontFamily: F.sans, fontSize: '15px', color: T.muted, lineHeight: 1.6, maxWidth: '34ch' }}>
                  Ask what we build, how we work, or tell us about your project and we'll give you a rough scope. For specifics, book a call.
                </p>
              </div>
              <ul className="flex flex-col" style={{ borderTop: `1px solid ${T.line}` }}>
                {ASK_TOPICS.map(([n, label]) => (
                  <li key={n} className="flex items-baseline gap-4 py-3" style={{ borderBottom: `1px solid ${T.line}` }}>
                    <span style={{ ...mono, color: T.accent }}>{n}</span>
                    <span style={{ fontFamily: F.sans, fontSize: '14px', color: T.text }}>{label}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.div
              className="flex-1 min-w-0 min-h-0"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}>
              <SiteAgent persona="studio" onBook={onBook} fill autoFocus />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════════
   WORK CARD (branded preview + always-visible detail)
   ═══════════════════════════════════════════════════════════════════════════════ */
// Live website thumbnails. thum.io renders on demand and CDN-caches the result,
// so it returns the real screenshot directly and fast (WordPress mShots serves a
// slow "generating" placeholder on first hit). mShots is kept as a fallback,
// then the branded wordmark. All load in the visitor's browser.
const shotUrl = (link: string) => `https://image.thum.io/get/width/1000/crop/750/noanimate/${link}`;
const shotFallbackUrl = (link: string) => `https://s.wordpress.com/mshots/v1/${encodeURIComponent(link)}?w=1000&h=750`;

const WorkCard: React.FC<{ p: typeof projects[0] }> = ({ p }) => {
  const [hover, setHover] = useState(false);
  const [shotOk, setShotOk] = useState(true);
  const [srcIdx, setSrcIdx] = useState(0);
  const reduce = useReducedMotion();
  // Cursor-tracking 3D tilt on the preview panel (beui-style), springed + reduced-motion safe.
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, SPRING_MOUSE);
  const sry = useSpring(ry, SPRING_MOUSE);
  const onTilt = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 7);
    rx.set(-py * 7);
  };
  const resetTilt = () => { rx.set(0); ry.set(0); };
  const isAccent = p.tone === 'accent';
  const isDark = p.tone === 'dark';
  const panelBg = isAccent ? T.accent : isDark ? T.dark : T.bgAlt;
  const onPanel = isAccent || isDark ? '#fff' : T.text;
  const barBg = isAccent ? 'rgba(255,255,255,0.12)' : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,20,15,0.05)';
  const dot = isAccent || isDark ? 'rgba(255,255,255,0.4)' : 'rgba(20,20,15,0.22)';
  const urlColor = isAccent || isDark ? 'rgba(255,255,255,0.7)' : T.muted;
  // Prefer a bundled static screenshot when provided (instant, same-origin), then
  // the live screenshot providers, then the branded wordmark fallback.
  const localShot = (p as { shot?: string }).shot;
  const sources = [localShot, shotUrl(p.link), shotFallbackUrl(p.link)].filter(Boolean) as string[];

  return (
    <motion.a href={p.link} target="_blank" rel="noopener noreferrer"
      className="group block"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); resetTilt(); }}
      onMouseMove={onTilt}
      whileHover={reduce ? undefined : { y: -5 }}
      transition={SPRING_SOFT}
      style={{ transformStyle: 'preserve-3d' }}>
      {/* Preview panel with browser chrome */}
      <motion.div className="relative overflow-hidden" style={{ background: panelBg, aspectRatio: '16 / 10', rotateX: srx, rotateY: sry, transformPerspective: 1000 }}>
        {/* browser bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center gap-2 px-4" style={{ height: '40px', background: barBg }}>
          <span style={{ width: 8, height: 8, borderRadius: 9999, background: dot }} />
          <span style={{ width: 8, height: 8, borderRadius: 9999, background: dot }} />
          <span style={{ width: 8, height: 8, borderRadius: 9999, background: dot }} />
          <span className="ml-2 truncate" style={{ fontFamily: F.mono, fontSize: '11px', color: urlColor }}>{p.domain}</span>
          {p.preview && (
            <span className="ml-auto flex-shrink-0 uppercase" style={{ fontFamily: F.mono, fontSize: '9px', letterSpacing: '0.08em', color: urlColor, border: `1px solid ${dot}`, padding: '2px 6px', borderRadius: '3px' }}>
              Live preview
            </span>
          )}
        </div>
        {/* wordmark fallback (shown until/unless the live thumbnail loads) */}
        <div className="absolute inset-0 z-0 flex items-center justify-center px-6" style={{ paddingTop: '40px' }}>
          <motion.span animate={{ scale: hover ? 1.04 : 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center" style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(1.5rem, 3vw, 2.4rem)', letterSpacing: '-0.03em', lineHeight: 1.05, color: onPanel }}>
            {p.title}
          </motion.span>
        </div>
        {/* live website thumbnail */}
        {shotOk && (
          <motion.img
            src={sources[srcIdx]} alt={`${p.title} website preview`} loading="lazy"
            onError={() => { if (srcIdx + 1 < sources.length) setSrcIdx(srcIdx + 1); else setShotOk(false); }}
            animate={{ scale: hover ? 1.03 : 1 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 w-full z-10"
            style={{ top: '40px', height: 'calc(100% - 40px)', objectFit: 'cover', objectPosition: 'top center' }}
          />
        )}
        {/* visit chip */}
        <motion.div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5"
          animate={{ opacity: hover ? 1 : 0, y: hover ? 0 : 6 }} transition={{ duration: 0.35 }}
          style={{ background: '#fff', color: T.text, padding: '7px 12px', fontFamily: F.mono, fontSize: '11px', boxShadow: '0 4px 16px rgba(0,0,0,0.18)' }}>
          Visit <ArrowUpRight size={13} />
        </motion.div>
      </motion.div>
      {/* meta */}
      <div className="flex items-center justify-between mt-4" style={{ borderTop: `1px solid ${T.line}`, paddingTop: '14px' }}>
        <span style={{ fontFamily: F.mono, fontSize: '12px', letterSpacing: '0.02em', color: hover ? T.accent : T.muted, transition: 'color 0.3s' }}>
          {p.kind} · {p.year}
        </span>
        <motion.span animate={{ x: hover ? 3 : 0, y: hover ? -3 : 0 }} transition={{ duration: 0.35 }}
          style={{ color: hover ? T.accent : T.faint, transition: 'color 0.3s' }}>
          <ArrowUpRight size={18} />
        </motion.span>
      </div>
      <p className="mt-3" style={{ fontFamily: F.sans, fontSize: '14px', color: T.muted, lineHeight: 1.6 }}>
        {p.desc}
      </p>
    </motion.a>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════════
   SERVICE TILE
   ═══════════════════════════════════════════════════════════════════════════════ */
const ServiceTile: React.FC<{ s: typeof services[0]; className?: string }> = ({ s, className = '' }) => {
  const reduce = useReducedMotion();
  const isAccent = s.tone === 'accent';
  const isDark = s.tone === 'dark';
  const bg = isAccent ? T.accent : isDark ? T.dark : T.bgAlt;
  const head = isAccent || isDark ? '#fff' : T.text;
  const body = isAccent ? 'rgba(255,255,255,0.82)' : isDark ? T.onDarkMuted : T.muted;
  const tagBorder = isAccent ? 'rgba(255,255,255,0.30)' : isDark ? T.lineDark : T.line;
  const tagText = isAccent ? 'rgba(255,255,255,0.9)' : isDark ? T.onDarkMuted : T.muted;
  return (
    <motion.div className={`flex flex-col justify-between ${className}`}
      whileHover={reduce ? undefined : { y: -6 }}
      transition={SPRING_SOFT}
      style={{ background: bg, padding: 'clamp(28px, 3vw, 44px)', minHeight: 'clamp(220px, 26vw, 320px)' }}>
      <h3 style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(1.5rem, 2.6vw, 2.3rem)', lineHeight: 1.05, letterSpacing: '-0.025em', color: head }}>
        {s.title}
      </h3>
      <div>
        <p className="mt-4 mb-6" style={{ fontFamily: F.sans, fontSize: '15px', lineHeight: 1.6, color: body, maxWidth: '38ch' }}>
          {s.desc}
        </p>
        <div className="flex flex-wrap gap-2">
          {s.tags.map((t) => (
            <span key={t} style={{
              fontFamily: F.mono, fontSize: '11px', letterSpacing: '0.02em',
              color: tagText, border: `1px solid ${tagBorder}`, padding: '5px 10px',
            }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════════
   VIDEO EMBED — click-to-play facade (loads the YouTube player only on click)
   ═══════════════════════════════════════════════════════════════════════════════ */
const demoVideos = [
  { id: 'LVILy1s_G3w', title: 'Deft Chemistry', kind: 'Brand website walkthrough' },
];

const VideoEmbed: React.FC<{ v: typeof demoVideos[0] }> = ({ v }) => {
  const [playing, setPlaying] = useState(false);
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`);
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: '16 / 9', background: T.dark, border: `1px solid ${T.line}` }}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={`${v.title} demo`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 w-full h-full"
          style={{ border: 0 }}
        />
      ) : (
        <button
          onClick={() => setPlaying(true)}
          aria-label={`Play the ${v.title} demo`}
          className="group absolute inset-0 w-full h-full"
          style={{ cursor: 'pointer', border: 'none', padding: 0, background: T.dark }}>
          <img
            src={thumb}
            onError={() => setThumb(`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`)}
            alt={`${v.title} demo`}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.82 }}
          />
          <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(10,10,8,0.15), rgba(10,10,8,0.45))' }} />
          <motion.span
            className="absolute left-1/2 top-1/2 flex items-center justify-center"
            style={{ transform: 'translate(-50%,-50%)', width: 'clamp(64px, 8vw, 92px)', height: 'clamp(64px, 8vw, 92px)', borderRadius: '9999px', background: T.accent, boxShadow: '0 10px 40px rgba(31,58,255,0.45)' }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_PRESS}>
            <Play size={30} color="#fff" style={{ marginLeft: 4 }} className="fill-current" />
          </motion.span>
          <span className="absolute left-5 bottom-5 flex items-center gap-2" style={{ fontFamily: F.mono, fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)' }}>
            <span style={{ width: 7, height: 7, borderRadius: 9999, background: T.accent }} /> Watch demo
          </span>
        </button>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════════
   STUDIO PAGE
   ═══════════════════════════════════════════════════════════════════════════════ */
export const StudioPage: React.FC = () => {
  const [showBooking, setShowBooking] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.6 });
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 40));

  useEffect(() => { document.title = 'Abhishek Lonkar Studio'; }, []);

  // Warm the work previews while the intro is still building, so the cards are
  // ready (not loading) by the time the viewer scrolls down to them. The provider
  // renders + CDN-caches each shot, so the head start pays off on scroll.
  useEffect(() => {
    const hosts = ['https://image.thum.io', 'https://s.wordpress.com', 'https://i.ytimg.com'];
    const links = hosts.map((href) => {
      const l = document.createElement('link');
      l.rel = 'preconnect'; l.href = href; l.crossOrigin = 'anonymous';
      document.head.appendChild(l);
      return l;
    });
    const imgs = projects.map((p) => { const im = new Image(); im.src = shotUrl(p.link); return im; });
    const vid = new Image(); vid.src = `https://i.ytimg.com/vi/${demoVideos[0].id}/maxresdefault.jpg`;
    return () => { imgs.forEach((im) => { im.src = ''; }); links.forEach((l) => l.remove()); };
  }, []);

  // Live in-page build: the team works IN PARALLEL. Each agent moves to
  // 'working' when it arrives and 'done' when it finishes; their windows overlap.
  const allDone: PhaseMap = { nav: 'done', hero: 'done', figs: 'done', cta: 'done' };
  const [phase, setPhase] = useState<PhaseMap>(reduce ? allDone : { nav: 'idle', hero: 'idle', figs: 'idle', cta: 'idle' });
  const on = (k: string) => phase[k] !== 'idle';
  const working = (k: string) => phase[k] === 'working';
  const teamDone = TEAM_KEYS.every((k) => phase[k] === 'done');
  const [askOpen, setAskOpen] = useState(false);

  useEffect(() => {
    if (reduce) { setPhase(allDone); return; }
    setPhase({ nav: 'idle', hero: 'idle', figs: 'idle', cta: 'idle' });
    const timers: ReturnType<typeof setTimeout>[] = [];
    TEAM.forEach((m) => {
      timers.push(setTimeout(() => setPhase((p) => ({ ...p, [m.key]: 'working' })), m.start));
      timers.push(setTimeout(() => setPhase((p) => ({ ...p, [m.key]: 'done' })), m.start + m.work));
    });
    return () => { timers.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div style={{ background: T.bg, color: T.text, minHeight: '100vh', fontFamily: F.sans }}>
      <CanvasAgents phase={phase} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700&family=Space+Mono:wght@400;700&display=swap');
        @keyframes studioMarquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        @keyframes studioScan { 0% { top: 0 } 100% { top: 100% } }
        @keyframes studioSweep { 0% { left: -40% } 100% { left: 100% } }
        @keyframes studioCaret { 0%,100% { opacity: 1 } 50% { opacity: 0 } }
        .studio-marquee { animation: studioMarquee 34s linear infinite; }
        #studio-root ::selection { background: rgba(31,58,255,0.18); }
        @media(prefers-reduced-motion:reduce){ .studio-marquee{ animation:none } }
      `}</style>

      <div id="studio-root">
        {/* Film grain */}
        <div aria-hidden style={{
          position: 'fixed', inset: 0, zIndex: 100, pointerEvents: 'none', opacity: 0.03,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '220px 220px',
        }} />

        {/* Scroll progress — thin springed bar tracking read position */}
        <motion.div aria-hidden style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: '2px', zIndex: 101,
          background: T.accent, transformOrigin: '0% 50%', scaleX: progress,
        }} />

        {/* ═══ NAV ═══ */}
        <motion.nav
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
          className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
          style={{ background: scrolled ? 'rgba(237,236,232,0.82)' : 'transparent', backdropFilter: scrolled ? 'blur(16px)' : 'none', borderBottom: scrolled ? `1px solid ${T.line}` : '1px solid transparent' }}>
          <div className="max-w-[1500px] mx-auto px-5 md:px-10 flex items-center justify-between" style={{ height: '68px' }}>
            <a id="b-nav" href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-2.5">
              <img src="/favicon.png" alt="Abhishek Lonkar Studio" className="w-7 h-7 object-cover" />
              <span style={{ fontFamily: F.mono, fontSize: '13px', letterSpacing: '0.02em', color: T.text }}>Abhishek Lonkar Studio</span>
            </a>
            <div className="flex items-center gap-2 md:gap-7">
              <div className="hidden md:flex items-center gap-7">
                {['Work', 'Services', 'About'].map((l) => (
                  <button key={l} onClick={() => scrollTo(l.toLowerCase())}
                    style={{ fontFamily: F.sans, fontSize: '14px', color: T.muted, background: 'none', border: 'none', cursor: 'pointer' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = T.text)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}>
                    {l}
                  </button>
                ))}
                <a href="/pricing"
                  style={{ fontFamily: F.sans, fontSize: '14px', color: T.muted, textDecoration: 'none' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = T.text)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}>
                  Pricing
                </a>
              </div>
              <motion.button onClick={() => setShowBooking(true)}
                whileHover={reduce ? undefined : { scale: 1.03 }} whileTap={reduce ? undefined : { scale: 0.96 }} transition={SPRING_PRESS}
                style={{ fontFamily: F.sans, fontSize: '13px', fontWeight: 500, color: '#fff', background: T.text, padding: '9px 18px', border: 'none', cursor: 'pointer' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = T.accent)}
                onMouseLeave={(e) => (e.currentTarget.style.background = T.text)}>
                Let's talk
              </motion.button>
            </div>
          </div>
        </motion.nav>

        {/* ═══ HERO ═══ */}
        <section className="relative flex items-center" style={{ minHeight: '100svh', padding: '96px clamp(20px, 4vw, 40px) 40px' }}>
          <div className="max-w-[1500px] mx-auto w-full">
            {/* headline: the Copy agent types it out */}
            <h1 id="b-hero" className="max-w-[16ch] md:max-w-[20ch]" style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2.6rem, 8.5vw, 8rem)', lineHeight: 0.98, letterSpacing: '-0.04em' }}>
              <TypeIn text="Websites that grow the business." start={on('hero')} cps={19} caretColor="#e4572e" accentTail={1} accentColor={T.accent} />
            </h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-8 md:mt-10"
              style={{ fontFamily: F.sans, fontSize: 'clamp(16px, 1.3vw, 19px)', color: T.muted, lineHeight: 1.6, maxWidth: '46ch' }}>
              A small digital studio. We design, build, and grow websites and online stores for businesses that want to be taken seriously.
            </motion.p>

            {/* figures: credibility numbers, built in before the buttons */}
            <div id="b-figs" className="mt-12 md:mt-16 pt-8" style={{ borderTop: `1px solid ${T.line}` }}>
              <Construct on={on('figs')} working={working('figs')} tint="#12a594" typed
                contentClassName="grid grid-cols-2 sm:grid-cols-4 gap-y-7 gap-x-4">
                {stats.map((s, i) => (
                  <div key={s.label}>
                    <div style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(1.9rem, 3.2vw, 2.9rem)', letterSpacing: '-0.035em', lineHeight: 1 }}>
                      <TypeIn text={s.value} start={on('figs')} cps={16} delayMs={i * 240} caretColor="#12a594" />
                    </div>
                    <div className="mt-2 uppercase" style={{ fontFamily: F.mono, fontSize: '11px', letterSpacing: '0.08em', color: T.faint }}>{s.label}</div>
                  </div>
                ))}
              </Construct>
              {/* Google Search Console proof: the Data agent builds this right after the figures */}
              <Construct on={on('figs')} working={working('figs')} tint="#12a594">
                <SearchProof on={on('figs')} />
              </Construct>
            </div>

            {/* CTAs — the Growth agent types the labels */}
            <Construct on={on('cta')} working={working('cta')} tint="#8257e6" id="b-cta" typed className="mt-8 md:mt-10">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <Magnetic className="w-full sm:w-auto">
                  <motion.button onClick={() => setShowBooking(true)}
                    whileHover={reduce ? undefined : { scale: 1.02 }} whileTap={reduce ? undefined : { scale: 0.97 }} transition={SPRING_PRESS}
                    className="flex items-center justify-center gap-2.5 w-full"
                    style={{ fontFamily: F.sans, fontSize: '15px', fontWeight: 500, color: '#fff', background: T.accent, padding: '16px 26px', border: 'none', cursor: 'pointer' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = T.text)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = T.accent)}>
                    <TypeIn text="Let's talk" start={on('cta')} cps={24} caretColor="#fff" /> <ArrowRight size={17} />
                  </motion.button>
                </Magnetic>
                <motion.button onClick={() => scrollTo('work')}
                  whileHover={reduce ? undefined : { scale: 1.02 }} whileTap={reduce ? undefined : { scale: 0.97 }} transition={SPRING_PRESS}
                  className="flex items-center justify-center w-full sm:w-auto"
                  style={{ fontFamily: F.sans, fontSize: '15px', color: T.text, background: 'none', border: `1px solid ${T.line}`, padding: '16px 26px', cursor: 'pointer' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.text; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.line; }}>
                  <TypeIn text="See the work" start={on('cta')} cps={24} delayMs={360} caretColor="#8257e6" />
                </motion.button>
              </div>
            </Construct>
          </div>
        </section>

        {/* ═══ LOGO MARQUEE (the one marquee) ═══ */}
        <div style={{ borderTop: `1px solid ${T.line}`, borderBottom: `1px solid ${T.line}` }}>
          <div className="max-w-[1500px] mx-auto px-5 md:px-10 pt-5">
            <span className="uppercase" style={{ fontFamily: F.mono, fontSize: '11px', letterSpacing: '0.14em', color: T.faint }}>
              Experience across
            </span>
          </div>
          <div className="relative overflow-hidden pb-6 pt-4">
            <div className="flex" style={{ width: 'max-content' }}>
              <div className="flex items-center studio-marquee">
                {[...clients, ...clients].map((c, i) => (
                  <div key={i} className="flex items-center gap-3 flex-shrink-0" style={{ paddingRight: '64px' }}>
                    <img src={c.logo} alt={c.name} className="w-7 h-7 object-contain" style={{ filter: 'grayscale(1)', opacity: 0.55 }} />
                    <span style={{ fontFamily: F.sans, fontSize: 'clamp(1.1rem, 1.6vw, 1.5rem)', fontWeight: 500, color: T.faint, whiteSpace: 'nowrap' }}>{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ═══ WORK ═══ */}
        <section id="work" style={{ padding: 'clamp(64px, 8vw, 130px) clamp(20px, 4vw, 40px)', scrollMarginTop: '68px' }}>
          <div className="max-w-[1500px] mx-auto">
            <Reveal>
              <h2 className="mb-10 md:mb-14" style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2rem, 5vw, 4rem)', lineHeight: 1, letterSpacing: '-0.035em' }}>
                Selected work
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 md:gap-y-16">
              {projects.map((p) => (
                <Reveal key={p.n} y={24}><WorkCard p={p} /></Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ WORK IN MOTION (video) ═══ */}
        <section style={{ padding: 'clamp(64px, 8vw, 130px) clamp(20px, 4vw, 40px)', borderTop: `1px solid ${T.line}` }}>
          <div className="max-w-[1500px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 md:mb-12">
              <Reveal>
                <h2 style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2rem, 5vw, 4rem)', lineHeight: 1, letterSpacing: '-0.035em' }}>
                  Work in motion
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p style={{ fontFamily: F.sans, fontSize: '15px', color: T.muted, lineHeight: 1.6, maxWidth: '38ch' }}>
                  A closer look at the details. Here is a walkthrough of the Deft Chemistry brand website.
                </p>
              </Reveal>
            </div>
            <Reveal y={24}>
              <VideoEmbed v={demoVideos[0]} />
              <div className="flex items-center gap-3 mt-4">
                <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(1.05rem, 1.5vw, 1.3rem)', letterSpacing: '-0.02em', color: T.text }}>
                  {demoVideos[0].title}
                </span>
                <span style={{ width: '4px', height: '4px', borderRadius: '9999px', background: T.faint }} />
                <span style={{ fontFamily: F.mono, fontSize: '12px', color: T.muted }}>{demoVideos[0].kind}</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═══ SERVICES (bento) ═══ */}
        <section id="services" style={{ padding: 'clamp(64px, 8vw, 130px) clamp(20px, 4vw, 40px)', borderTop: `1px solid ${T.line}`, scrollMarginTop: '68px' }}>
          <div className="max-w-[1500px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
              <Reveal>
                <h2 style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2rem, 5vw, 4rem)', lineHeight: 1, letterSpacing: '-0.035em' }}>
                  What I do
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p style={{ fontFamily: F.sans, fontSize: '15px', color: T.muted, lineHeight: 1.6, maxWidth: '40ch' }}>
                  You work with me directly, backed by a small team. No account managers, no tickets. You say what you need, we build it properly.
                </p>
              </Reveal>
            </div>

            <Reveal y={20}>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3" style={{ gridAutoFlow: 'dense' }}>
                <ServiceTile s={services[0]} className="md:col-span-7 md:row-span-2" />
                <ServiceTile s={services[1]} className="md:col-span-5" />
                <ServiceTile s={services[2]} className="md:col-span-5" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═══ STATS + ABOUT ═══ */}
        <section id="about" style={{ padding: 'clamp(64px, 8vw, 130px) clamp(20px, 4vw, 40px)', borderTop: `1px solid ${T.line}`, scrollMarginTop: '68px' }}>
          <div className="max-w-[1500px] mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6 pb-14 md:pb-20" style={{ borderBottom: `1px solid ${T.line}` }}>
              {stats.map((s, i) => (
                <Reveal key={i} delay={i * 0.06} y={18}>
                  <div>
                    <div style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2.4rem, 5vw, 4.2rem)', letterSpacing: '-0.04em', lineHeight: 1 }}>{s.value}</div>
                    <div className="mt-2" style={{ fontFamily: F.sans, fontSize: '13px', color: T.muted }}>{s.label}</div>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 pt-14 md:pt-20">
              <div className="md:col-span-5">
                <Reveal>
                  <h2 style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2rem, 4vw, 3.4rem)', lineHeight: 1.02, letterSpacing: '-0.035em' }}>
                    Engineer first,<br />builder always.
                  </h2>
                </Reveal>
              </div>
              <div className="md:col-span-6 md:col-start-7">
                <Reveal delay={0.1}>
                  <p className="mb-5" style={{ fontFamily: F.sans, fontSize: '17px', lineHeight: 1.75, color: T.muted }}>
                    I started as an engineer, writing code and figuring out how systems connect. That taught me to think clearly and build things that actually work.
                  </p>
                </Reveal>
                <Reveal delay={0.15}>
                  <p className="mb-5" style={{ fontFamily: F.sans, fontSize: '17px', lineHeight: 1.75, color: T.muted }}>
                    Then I joined G2, one of the biggest software review platforms, where I went from crunching data to helping teams make better decisions. Building the right thing matters more than building fast.
                  </p>
                </Reveal>
                <Reveal delay={0.2}>
                  <p style={{ fontFamily: F.sans, fontSize: '17px', lineHeight: 1.75, color: T.text }}>
                    Today I do both. I build websites and stores for businesses, and I help teams make sense of their data. Make it work, keep it simple, earn the trust.
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ DARK CHAPTER: testimonials + CTA + footer ═══ */}
        <section style={{ background: T.dark, color: T.onDark }}>
          <div className="max-w-[1500px] mx-auto px-5 md:px-10" style={{ paddingTop: 'clamp(64px, 8vw, 120px)', paddingBottom: 'clamp(48px, 5vw, 72px)' }}>
            {/* testimonials */}
            <div className="pb-16 md:pb-24" style={{ borderBottom: `1px solid ${T.lineDark}` }}>
              {/* featured client testimonial */}
              <Reveal>
                <figure className="pb-12 md:pb-16 mb-12 md:mb-16" style={{ borderBottom: `1px solid ${T.lineDark}` }}>
                  <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: '3rem', lineHeight: 0.6, color: T.accent }}>&ldquo;</span>
                  <blockquote className="mt-2" style={{ fontFamily: F.display, fontWeight: 500, fontSize: 'clamp(1.4rem, 2.6vw, 2.4rem)', lineHeight: 1.4, letterSpacing: '-0.02em', color: T.onDark, maxWidth: '1000px' }}>
                    {featuredTestimonial.text}
                  </blockquote>
                  <figcaption className="mt-8 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                    <span style={{ fontFamily: F.sans, fontSize: '15px', fontWeight: 500, color: T.onDark }}>{featuredTestimonial.name}</span>
                    <span className="hidden sm:block" style={{ width: '4px', height: '4px', borderRadius: '9999px', background: T.onDarkFaint }} />
                    <span style={{ fontFamily: F.sans, fontSize: '15px', color: T.onDarkMuted }}>{featuredTestimonial.role}</span>
                  </figcaption>
                </figure>
              </Reveal>
              {/* supporting testimonials */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
                {testimonials.map((t, i) => (
                  <Reveal key={i} delay={i * 0.1}>
                    <a href={t.link} target="_blank" rel="noopener noreferrer" className="block group">
                      <p style={{ fontFamily: F.display, fontWeight: 500, fontSize: 'clamp(1.2rem, 1.7vw, 1.6rem)', lineHeight: 1.4, letterSpacing: '-0.015em', color: T.onDark }}>
                        {t.text}
                      </p>
                      <div className="mt-6">
                        <span className="block" style={{ fontFamily: F.sans, fontSize: '14px', fontWeight: 500, color: T.onDark }}>{t.name}</span>
                        <span className="block mt-1" style={{ fontFamily: F.sans, fontSize: '14px', color: T.onDarkMuted }}>{t.role}</span>
                      </div>
                    </a>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="py-16 md:py-28 text-center">
              <h2>
                <WordStagger text="Have a project?"
                  style={{ fontFamily: F.display, fontWeight: 600, fontSize: 'clamp(2.6rem, 8vw, 7rem)', lineHeight: 0.98, letterSpacing: '-0.04em', color: T.onDark }} />
              </h2>
              <Reveal delay={0.08}>
                <Magnetic className="mt-9 w-full sm:w-auto" strength={0.4}>
                  <motion.button onClick={() => setShowBooking(true)}
                    whileHover={reduce ? undefined : { scale: 1.03 }} whileTap={reduce ? undefined : { scale: 0.97 }} transition={SPRING_PRESS}
                    className="inline-flex items-center justify-center gap-2.5 w-full"
                    style={{ fontFamily: F.sans, fontSize: '16px', fontWeight: 500, color: '#fff', background: T.accent, padding: '17px 38px', border: 'none', cursor: 'pointer' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#fff', e.currentTarget.style.color = T.dark)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = T.accent, e.currentTarget.style.color = '#fff')}>
                    Let's talk <ArrowRight size={18} />
                  </motion.button>
                </Magnetic>
              </Reveal>
            </div>

            {/* footer */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pt-10" style={{ borderTop: `1px solid ${T.lineDark}` }}>
              <div className="flex flex-wrap items-center gap-6">
                {[
                  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/lonkarabhishek/' },
                  { label: 'Email', href: 'mailto:abhisheksoffice11@gmail.com' },
                  { label: 'WhatsApp', href: 'https://wa.me/919403612979?text=Hi%20Abhishek%2C%20I%20saw%20your%20studio%20site.%20Can%20we%20chat%3F' },
                ].map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer"
                    style={{ fontFamily: F.sans, fontSize: '14px', color: T.onDarkMuted }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = T.onDark)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = T.onDarkMuted)}>
                    {l.label}
                  </a>
                ))}
              </div>
              <span style={{ fontFamily: F.mono, fontSize: '12px', color: T.onDarkFaint }}>Pune, India · {new Date().getFullYear()}</span>
            </div>
          </div>

          {/* oversized wordmark */}
          <div className="overflow-hidden px-5 md:px-10 pb-6" style={{ maxWidth: '1500px', margin: '0 auto' }}>
            <div className="select-none pointer-events-none" style={{ fontFamily: F.display, fontWeight: 700, fontSize: 'clamp(4rem, 19vw, 17rem)', lineHeight: 0.82, letterSpacing: '-0.05em', color: 'rgba(255,255,255,0.055)', whiteSpace: 'nowrap' }}>
              STUDIO
            </div>
          </div>
        </section>
      </div>

      {/* Ask the studio: floating button (after the team has finished building) → full-screen takeover */}
      <AskButton show={teamDone && !askOpen} onClick={() => setAskOpen(true)} />
      <AskOverlay isOpen={askOpen} onClose={() => setAskOpen(false)} onBook={() => setShowBooking(true)} />
      <BookingModal isOpen={showBooking} onClose={() => setShowBooking(false)} />
    </div>
  );
};
