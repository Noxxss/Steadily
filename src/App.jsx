import { useState, useEffect, useCallback, useRef } from "react";

// ─── CONSTANTS ───
const COLORS = {
  sage: "#6B9080", sageDark: "#5A7F6B", sageLight: "#A4C3B2", sagePale: "#E8F0EB",
  cream: "#F6F4E8", creamDark: "#EDE9D5", gold: "#D4A03E", goldLight: "#F5E6C0",
  charcoal: "#2D2D2D", charcoalLight: "#555", coral: "#D85A30",
  bg: "#FAFAF5", white: "#FFFFFF", border: "#E2E0D5",
};

const HABIT_PRESETS = [
  { name: "Exercise", icon: "🏃", cat: "exercise" },
  { name: "Sleep 8 hours", icon: "🌙", cat: "sleep" },
  { name: "Eat healthy", icon: "🥗", cat: "nutrition" },
  { name: "Meditate", icon: "🧘", cat: "mindfulness" },
  { name: "Read 20 min", icon: "📖", cat: "reading" },
  { name: "Drink water", icon: "💧", cat: "hydration" },
  { name: "No screens 1hr before bed", icon: "📵", cat: "screentime" },
  { name: "Journal", icon: "✍️", cat: "mindfulness" },
];

const MOODS = [
  { level: 5, label: "Great", color: "#5DCAA5" },
  { level: 4, label: "Good", color: "#A4C3B2" },
  { level: 3, label: "Okay", color: "#D4A03E" },
  { level: 2, label: "Low", color: "#E8A87C" },
  { level: 1, label: "Rough", color: "#D85A30" },
];

const QUOTES = [
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "You don't have to be extreme, just consistent.", author: "Unknown" },
  { text: "A river cuts through rock not because of its power but its persistence.", author: "Jim Watkins" },
  { text: "Be patient with yourself. Self-growth is tender.", author: "Brianna Wiest" },
  { text: "Progress, not perfection, is what we should be asking of ourselves.", author: "Julia Cameron" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Rohn" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
];

const ENCOURAGEMENTS = [
  "Keep it up! 🌱", "One day at a time 💚", "Proud of you! ✨",
  "You've got this! 🌿", "Steady wins the race 🐢", "Look how far you've come 🌟",
  "Every step counts 👣", "You're building something real 🏗️",
];

const today = () => new Date().toISOString().split("T")[0];
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

// ─── STORAGE HELPERS ───
const store = {
  get: (k, d) => { try { const v = localStorage.getItem("steadily_" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => localStorage.setItem("steadily_" + k, JSON.stringify(v)),
};

const genId = () => Math.random().toString(36).slice(2, 10);

// ─── STYLES ───
const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,600&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'DM Sans', sans-serif; background: ${COLORS.bg}; color: ${COLORS.charcoal}; -webkit-font-smoothing: antialiased; }
button { font-family: inherit; cursor: pointer; border: none; background: none; }
input, textarea, select { font-family: inherit; }
a { color: inherit; text-decoration: none; }

@keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes scalePop { 0% { transform: scale(0.8); opacity: 0; } 60% { transform: scale(1.05); } 100% { transform: scale(1); opacity: 1; } }
@keyframes checkDraw { to { stroke-dashoffset: 0; } }
@keyframes confetti { 0% { transform: translateY(0) rotate(0); opacity: 1; } 100% { transform: translateY(-60px) rotate(360deg); opacity: 0; } }
@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.04); } }
@keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

.fade-up { animation: fadeUp 0.5s ease both; }
.fade-up-1 { animation: fadeUp 0.5s ease 0.1s both; }
.fade-up-2 { animation: fadeUp 0.5s ease 0.2s both; }
.fade-up-3 { animation: fadeUp 0.5s ease 0.3s both; }
.scale-pop { animation: scalePop 0.4s ease both; }
`;

// ─── COMPONENTS ───

function ConsistencyRing({ percentage, size = 100, stroke = 8 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percentage / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={COLORS.border} strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={COLORS.sage} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
        style={{ transform: "rotate(90deg)", transformOrigin: "center", fontSize: size * 0.28, fontWeight: 600, fill: COLORS.charcoal, fontFamily: "'Fraunces', serif" }}>
        {Math.round(percentage)}%
      </text>
    </svg>
  );
}

function CalendarHeatmap({ entries, days = 35 }) {
  const cells = [];
  const d = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(d);
    date.setDate(date.getDate() - i);
    const key = date.toISOString().split("T")[0];
    const entry = entries.find(e => e.date === key);
    let bg = "#EEEEE8";
    if (entry?.status === "completed") bg = COLORS.sage;
    else if (entry?.status === "skipped") bg = COLORS.creamDark;
    cells.push(
      <div key={key} title={`${key}: ${entry?.status || "no data"}`}
        style={{ width: 14, height: 14, borderRadius: 3, background: bg, transition: "background 0.3s" }} />
    );
  }
  return <div style={{ display: "flex", gap: 3, flexWrap: "wrap", maxWidth: 140 }}>{cells}</div>;
}

function HabitCard({ habit, entries, onComplete, onSkip, onNote }) {
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");
  const [justCompleted, setJustCompleted] = useState(false);
  const todayEntry = entries.find(e => e.date === today());
  const isDone = todayEntry?.status === "completed";
  const isSkipped = todayEntry?.status === "skipped";

  const handleComplete = () => {
    if (isDone) return;
    setJustCompleted(true);
    onComplete(habit.id);
    setTimeout(() => setJustCompleted(false), 800);
  };

  const scheduledDays = entries.filter(e => e.status !== undefined).length || 1;
  const completedDays = entries.filter(e => e.status === "completed").length;
  const consistency = Math.round((completedDays / Math.max(scheduledDays, 1)) * 100);

  return (
    <div className="fade-up" style={{
      background: COLORS.white, borderRadius: 16, padding: "20px 22px", marginBottom: 12,
      border: `1px solid ${isDone ? COLORS.sage : COLORS.border}`,
      transition: "all 0.3s ease", position: "relative", overflow: "hidden",
      boxShadow: isDone ? `0 0 0 1px ${COLORS.sage}20` : "none",
    }}>
      {justCompleted && (
        <div style={{ position: "absolute", top: 10, right: 16, display: "flex", gap: 4 }}>
          {[0,1,2].map(i => (
            <div key={i} style={{
              width: 6, height: 6, borderRadius: 3, background: [COLORS.sage, COLORS.gold, COLORS.sageLight][i],
              animation: `confetti 0.7s ease ${i * 0.1}s both`,
            }} />
          ))}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={handleComplete} style={{
          width: 48, height: 48, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, background: isDone ? COLORS.sage : COLORS.sagePale,
          transition: "all 0.3s ease", transform: justCompleted ? "scale(1.1)" : "scale(1)",
          border: isDone ? "none" : `2px dashed ${COLORS.sageLight}`,
        }}>
          {isDone ? <span style={{ color: COLORS.white, fontSize: 20 }}>✓</span> : <span>{habit.icon}</span>}
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 500, fontSize: 15, color: isDone ? COLORS.sage : COLORS.charcoal,
            textDecoration: isDone ? "line-through" : "none", transition: "all 0.3s" }}>
            {habit.name}
          </div>
          <div style={{ fontSize: 12, color: COLORS.charcoalLight, marginTop: 2 }}>
            {consistency}% consistency · {completedDays} days done
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {!isDone && !isSkipped && (
            <button onClick={() => onSkip(habit.id)} style={{
              fontSize: 11, color: COLORS.charcoalLight, padding: "4px 10px",
              borderRadius: 8, background: COLORS.cream, fontWeight: 500,
            }}>Skip</button>
          )}
          <button onClick={() => setShowNote(!showNote)} style={{
            fontSize: 16, color: COLORS.charcoalLight, padding: "4px 6px",
            borderRadius: 8, opacity: 0.5,
          }}>✎</button>
        </div>
      </div>
      {isSkipped && <div style={{ fontSize: 12, color: COLORS.gold, marginTop: 8, fontStyle: "italic" }}>Skipped today — no penalty ✌️</div>}
      {showNote && (
        <div style={{ marginTop: 12, animation: "fadeUp 0.3s ease" }}>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="How did it go? Any notes..."
            style={{ width: "100%", padding: 10, borderRadius: 10, border: `1px solid ${COLORS.border}`,
              fontSize: 13, resize: "none", height: 60, background: COLORS.cream, outline: "none" }} />
          <button onClick={() => { onNote(habit.id, note); setShowNote(false); setNote(""); }}
            style={{ marginTop: 6, fontSize: 12, fontWeight: 500, color: COLORS.sage, padding: "4px 0" }}>
            Save note
          </button>
        </div>
      )}
    </div>
  );
}

// ─── PAGES ───

function LandingPage({ onGetStarted }) {
  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg }}>
      {/* Nav */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 32px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${COLORS.sage}, ${COLORS.sageDark})`,
            display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontSize: 18, fontWeight: 600 }}>S</div>
          <span style={{ fontSize: 20, fontWeight: 600, fontFamily: "'Fraunces', serif", letterSpacing: -0.5 }}>Steadily</span>
        </div>
        <button onClick={onGetStarted} style={{ padding: "10px 24px", borderRadius: 12, background: COLORS.sage, color: COLORS.white, fontWeight: 500, fontSize: 14 }}>
          Get started free
        </button>
      </nav>

      {/* Hero */}
      <div className="fade-up" style={{ textAlign: "center", padding: "80px 24px 40px", maxWidth: 680, margin: "0 auto" }}>
        <div style={{ display: "inline-block", background: COLORS.goldLight, color: COLORS.gold, fontSize: 12, fontWeight: 600,
          padding: "6px 16px", borderRadius: 20, marginBottom: 24, letterSpacing: 0.5 }}>NO GUILT. NO BROKEN STREAKS.</div>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(36px, 6vw, 56px)", fontWeight: 600, lineHeight: 1.1, marginBottom: 20, color: COLORS.charcoal, letterSpacing: -1 }}>
          Build habits that<br /><span style={{ color: COLORS.sage }}>actually stick.</span>
        </h1>
        <p className="fade-up-1" style={{ fontSize: 18, color: COLORS.charcoalLight, lineHeight: 1.6, maxWidth: 500, margin: "0 auto 36px" }}>
          The forgiving habit tracker with AI coaching and accountability partners. Miss a day? We welcome you back.
        </p>
        <button className="fade-up-2" onClick={onGetStarted} style={{
          padding: "16px 40px", borderRadius: 14, background: COLORS.sage, color: COLORS.white,
          fontSize: 16, fontWeight: 500, boxShadow: `0 4px 24px ${COLORS.sage}40`, transition: "transform 0.2s",
        }} onMouseEnter={e => e.target.style.transform = "translateY(-2px)"} onMouseLeave={e => e.target.style.transform = "translateY(0)"}>
          Start tracking for free →
        </button>
      </div>

      {/* Features */}
      <div className="fade-up-3" style={{ display: "flex", gap: 20, maxWidth: 900, margin: "40px auto 60px", padding: "0 24px", flexWrap: "wrap", justifyContent: "center" }}>
        {[
          { title: "Forgiving by design", desc: "Missed a day? Steadily welcomes you back with a reflection prompt, not a penalty. Skipped days don't break your progress.", icon: "🌿" },
          { title: "AI-powered nudges", desc: "Get personalized encouragement when you need it most, based on your patterns and progress.", icon: "✨" },
          { title: "Accountability buddies", desc: "Get paired with someone working on similar goals for gentle mutual support. No pressure.", icon: "🤝" },
        ].map((f, i) => (
          <div key={i} style={{ flex: "1 1 260px", background: COLORS.white, borderRadius: 18, padding: 28,
            border: `1px solid ${COLORS.border}`, transition: "transform 0.2s, box-shadow 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.06)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 500, marginBottom: 8 }}>{f.title}</h3>
            <p style={{ fontSize: 14, color: COLORS.charcoalLight, lineHeight: 1.6 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Pricing */}
      <div style={{ textAlign: "center", padding: "40px 24px 80px" }}>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, marginBottom: 32 }}>Simple pricing</h2>
        <div style={{ display: "flex", gap: 20, maxWidth: 640, margin: "0 auto", flexWrap: "wrap", justifyContent: "center" }}>
          <div style={{ flex: "1 1 280px", background: COLORS.white, borderRadius: 18, padding: 32, border: `1px solid ${COLORS.border}`, textAlign: "left" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.charcoalLight, marginBottom: 4 }}>FREE</div>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 32, fontWeight: 600 }}>$0<span style={{ fontSize: 14, fontWeight: 400, color: COLORS.charcoalLight }}>/forever</span></div>
            <div style={{ fontSize: 14, color: COLORS.charcoalLight, margin: "16px 0", lineHeight: 1.8 }}>
              Track up to 3 habits<br/>Daily check-ins<br/>Basic weekly summary<br/>Calendar heatmap
            </div>
            <button onClick={onGetStarted} style={{ width: "100%", padding: "12px", borderRadius: 10, border: `1px solid ${COLORS.sage}`, color: COLORS.sage, fontWeight: 500, fontSize: 14 }}>
              Get started
            </button>
          </div>
          <div style={{ flex: "1 1 280px", background: COLORS.white, borderRadius: 18, padding: 32,
            border: `2px solid ${COLORS.sage}`, textAlign: "left", position: "relative" }}>
            <div style={{ position: "absolute", top: -12, right: 20, background: COLORS.gold, color: COLORS.white,
              fontSize: 11, fontWeight: 600, padding: "4px 12px", borderRadius: 8 }}>POPULAR</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.sage, marginBottom: 4 }}>PRO</div>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 32, fontWeight: 600 }}>$9<span style={{ fontSize: 14, fontWeight: 400, color: COLORS.charcoalLight }}>/month</span></div>
            <div style={{ fontSize: 14, color: COLORS.charcoalLight, margin: "16px 0", lineHeight: 1.8 }}>
              Unlimited habits<br/>AI coaching nudges<br/>Accountability buddies<br/>Mood tracking + analytics<br/>Weekly AI progress report
            </div>
            <button onClick={onGetStarted} style={{ width: "100%", padding: "12px", borderRadius: 10, background: COLORS.sage, color: COLORS.white, fontWeight: 500, fontSize: 14 }}>
              Start free trial
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "24px", borderTop: `1px solid ${COLORS.border}`, fontSize: 13, color: COLORS.charcoalLight }}>
        © 2026 Steadily. Built with 💚 for steady progress.
      </div>
    </div>
  );
}

function AuthPage({ onAuth, isLogin, setIsLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!email || !password) return setError("Please fill in all fields");
    if (!isLogin && !name) return setError("Please enter your name");
    if (password.length < 6) return setError("Password must be at least 6 characters");

    const users = store.get("users", []);
    if (isLogin) {
      const user = users.find(u => u.email === email && u.password === password);
      if (!user) return setError("Invalid email or password");
      onAuth(user);
    } else {
      if (users.find(u => u.email === email)) return setError("Account already exists");
      const user = { id: genId(), name, email, password, plan: "free", createdAt: today(), onboarded: false };
      users.push(user);
      store.set("users", users);
      onAuth(user);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.bg, padding: 24 }}>
      <div className="fade-up" style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: `linear-gradient(135deg, ${COLORS.sage}, ${COLORS.sageDark})`,
            display: "inline-flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontSize: 24, fontWeight: 600, marginBottom: 16 }}>S</div>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 500 }}>{isLogin ? "Welcome back" : "Create your account"}</h1>
          <p style={{ fontSize: 14, color: COLORS.charcoalLight, marginTop: 6 }}>{isLogin ? "Pick up where you left off" : "Start building better habits today"}</p>
        </div>
        <div style={{ background: COLORS.white, borderRadius: 18, padding: 28, border: `1px solid ${COLORS.border}` }}>
          {!isLogin && (
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: COLORS.charcoalLight, display: "block", marginBottom: 6 }}>Name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
                style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 14, outline: "none", background: COLORS.cream }} />
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 500, color: COLORS.charcoalLight, display: "block", marginBottom: 6 }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 14, outline: "none", background: COLORS.cream }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, fontWeight: 500, color: COLORS.charcoalLight, display: "block", marginBottom: 6 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters"
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 14, outline: "none", background: COLORS.cream }} />
          </div>
          {error && <div style={{ color: COLORS.coral, fontSize: 13, marginBottom: 12, padding: "8px 12px", background: "#FEF0EC", borderRadius: 8 }}>{error}</div>}
          <button onClick={handleSubmit} style={{
            width: "100%", padding: 14, borderRadius: 12, background: COLORS.sage, color: COLORS.white,
            fontSize: 15, fontWeight: 500, marginBottom: 12,
          }}>{isLogin ? "Log in" : "Create account"}</button>
          <div style={{ textAlign: "center", fontSize: 13, color: COLORS.charcoalLight }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setIsLogin(!isLogin); setError(""); }} style={{ color: COLORS.sage, fontWeight: 500, fontSize: 13 }}>
              {isLogin ? "Sign up" : "Log in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function OnboardingPage({ user, onComplete }) {
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState([]);
  const [customHabit, setCustomHabit] = useState("");
  const [frequency, setFrequency] = useState({});

  const toggleHabit = (h) => {
    setSelected(prev => prev.find(s => s.name === h.name) ? prev.filter(s => s.name !== h.name) : [...prev, h]);
  };

  const finish = () => {
    const habits = selected.map(h => ({
      id: genId(), name: h.name, icon: h.icon || "⭐", category: h.cat || "custom",
      frequency: frequency[h.name] || "daily", createdAt: today(), archived: false,
    }));
    store.set(`habits_${user.id}`, habits);
    const users = store.get("users", []);
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) { users[idx].onboarded = true; store.set("users", users); }
    onComplete({ ...user, onboarded: true });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.bg, padding: 24 }}>
      <div className="fade-up" style={{ width: "100%", maxWidth: 520 }}>
        {/* Progress dots */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 32 }}>
          {[1,2,3].map(s => (
            <div key={s} style={{ width: s === step ? 24 : 8, height: 8, borderRadius: 4,
              background: s <= step ? COLORS.sage : COLORS.border, transition: "all 0.3s" }} />
          ))}
        </div>

        {step === 1 && (
          <div className="fade-up">
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, textAlign: "center", marginBottom: 8 }}>What do you want to work on?</h2>
            <p style={{ textAlign: "center", fontSize: 14, color: COLORS.charcoalLight, marginBottom: 28 }}>Pick the habits you'd like to build. You can always change these later.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 24 }}>
              {HABIT_PRESETS.map(h => {
                const active = selected.find(s => s.name === h.name);
                return (
                  <button key={h.name} onClick={() => toggleHabit(h)} style={{
                    padding: "12px 18px", borderRadius: 12, fontSize: 14, fontWeight: 500,
                    border: `1.5px solid ${active ? COLORS.sage : COLORS.border}`,
                    background: active ? COLORS.sagePale : COLORS.white, color: active ? COLORS.sageDark : COLORS.charcoal,
                    transition: "all 0.2s",
                  }}>
                    {h.icon} {h.name}
                  </button>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
              <input value={customHabit} onChange={e => setCustomHabit(e.target.value)} placeholder="Or add your own..."
                style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 14, outline: "none" }} />
              <button onClick={() => { if (customHabit.trim()) { toggleHabit({ name: customHabit, icon: "⭐", cat: "custom" }); setCustomHabit(""); } }}
                style={{ padding: "10px 18px", borderRadius: 10, background: COLORS.sage, color: COLORS.white, fontSize: 14, fontWeight: 500 }}>Add</button>
            </div>
            <button onClick={() => selected.length > 0 && setStep(2)} disabled={selected.length === 0}
              style={{ width: "100%", padding: 14, borderRadius: 12, background: selected.length > 0 ? COLORS.sage : COLORS.border,
                color: COLORS.white, fontSize: 15, fontWeight: 500, transition: "background 0.2s" }}>
              Continue ({selected.length} selected)
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="fade-up">
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, textAlign: "center", marginBottom: 8 }}>Set your rhythm</h2>
            <p style={{ textAlign: "center", fontSize: 14, color: COLORS.charcoalLight, marginBottom: 28 }}>How often do you want to practice each habit?</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
              {selected.map(h => (
                <div key={h.name} style={{ background: COLORS.white, borderRadius: 14, padding: "16px 18px", border: `1px solid ${COLORS.border}`,
                  display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{h.icon} {h.name}</span>
                  <select value={frequency[h.name] || "daily"} onChange={e => setFrequency({ ...frequency, [h.name]: e.target.value })}
                    style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, outline: "none", background: COLORS.cream }}>
                    <option value="daily">Every day</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="3x">3x per week</option>
                  </select>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, padding: 14, borderRadius: 12, border: `1px solid ${COLORS.border}`, fontSize: 15, fontWeight: 500, color: COLORS.charcoalLight }}>Back</button>
              <button onClick={() => setStep(3)} style={{ flex: 2, padding: 14, borderRadius: 12, background: COLORS.sage, color: COLORS.white, fontSize: 15, fontWeight: 500 }}>Continue</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="fade-up" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, marginBottom: 8 }}>You're all set!</h2>
            <p style={{ fontSize: 14, color: COLORS.charcoalLight, marginBottom: 32, lineHeight: 1.6 }}>
              You've chosen {selected.length} habit{selected.length > 1 ? "s" : ""} to work on. Remember: progress, not perfection. Every day you show up is a win.
            </p>
            <button onClick={finish} style={{
              padding: "16px 40px", borderRadius: 14, background: COLORS.sage, color: COLORS.white,
              fontSize: 16, fontWeight: 500, boxShadow: `0 4px 24px ${COLORS.sage}40`,
            }}>Let's go →</button>
          </div>
        )}
      </div>
    </div>
  );
}

function DashboardPage({ user, onLogout }) {
  const [habits, setHabits] = useState(store.get(`habits_${user.id}`, []));
  const [entries, setEntries] = useState(store.get(`entries_${user.id}`, []));
  const [moods, setMoods] = useState(store.get(`moods_${user.id}`, []));
  const [showMood, setShowMood] = useState(false);
  const [tab, setTab] = useState("today");
  const [nudge, setNudge] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [newHabit, setNewHabit] = useState("");

  const save = useCallback((h, e, m) => {
    store.set(`habits_${user.id}`, h); store.set(`entries_${user.id}`, e); store.set(`moods_${user.id}`, m);
  }, [user.id]);

  useEffect(() => { save(habits, entries, moods); }, [habits, entries, moods, save]);

  // Welcome back nudge
  useEffect(() => {
    const lastVisit = store.get(`lastVisit_${user.id}`, today());
    const gap = daysBetween(lastVisit, today());
    if (gap >= 2) {
      setNudge({ type: "welcome", text: `Welcome back, ${user.name}! It's been ${gap} days — no judgment here. Even starting with one habit today is a win. 💚` });
    }
    store.set(`lastVisit_${user.id}`, today());
  }, [user]);

  // Milestone check
  useEffect(() => {
    habits.forEach(h => {
      const hEntries = entries.filter(e => e.habitId === h.id && e.status === "completed");
      const count = hEntries.length;
      const milestones = [7, 30, 60, 100];
      const hit = milestones.find(m => count === m);
      if (hit && !store.get(`milestone_${h.id}_${hit}`, false)) {
        store.set(`milestone_${h.id}_${hit}`, true);
        setNudge({ type: "milestone", text: `🎉 ${hit} days of ${h.name}! You've built something real. Keep going!` });
      }
    });
  }, [entries, habits]);

  const todayHabits = habits.filter(h => !h.archived);
  const todayEntries = entries.filter(e => e.date === today());
  const completedToday = todayEntries.filter(e => e.status === "completed").length;
  const allDoneToday = todayHabits.length > 0 && completedToday >= todayHabits.length;
  const todayMood = moods.find(m => m.date === today());

  // Consistency score (last 30 days)
  const last30 = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    last30.push(d.toISOString().split("T")[0]);
  }
  const scheduled30 = last30.length * todayHabits.length;
  const completed30 = entries.filter(e => last30.includes(e.date) && e.status === "completed").length;
  const consistency = scheduled30 > 0 ? Math.round((completed30 / scheduled30) * 100) : 0;

  const markHabit = (habitId, status) => {
    const existing = entries.findIndex(e => e.habitId === habitId && e.date === today());
    const newEntry = { id: genId(), habitId, date: today(), status, note: "", createdAt: new Date().toISOString() };
    if (existing >= 0) {
      setEntries(prev => prev.map((e, i) => i === existing ? { ...e, status } : e));
    } else {
      setEntries(prev => [...prev, newEntry]);
    }
  };

  const addNote = (habitId, note) => {
    const existing = entries.findIndex(e => e.habitId === habitId && e.date === today());
    if (existing >= 0) {
      setEntries(prev => prev.map((e, i) => i === existing ? { ...e, note } : e));
    } else {
      setEntries(prev => [...prev, { id: genId(), habitId, date: today(), status: "completed", note, createdAt: new Date().toISOString() }]);
    }
  };

  const addMood = (level) => {
    const m = { id: genId(), date: today(), level, createdAt: new Date().toISOString() };
    setMoods(prev => [...prev.filter(x => x.date !== today()), m]);
    setShowMood(false);
  };

  const addHabit = () => {
    if (!newHabit.trim()) return;
    setHabits(prev => [...prev, { id: genId(), name: newHabit, icon: "⭐", category: "custom", frequency: "daily", createdAt: today(), archived: false }]);
    setNewHabit("");
  };

  const deleteHabit = (id) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    setEntries(prev => prev.filter(e => e.habitId !== id));
  };

  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg }}>
      {/* Header */}
      <div style={{ background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`, padding: "14px 24px" }}>
        <div style={{ maxWidth: 600, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: `linear-gradient(135deg, ${COLORS.sage}, ${COLORS.sageDark})`,
              display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontSize: 15, fontWeight: 600 }}>S</div>
            <span style={{ fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 500 }}>Steadily</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setShowSettings(!showSettings)} style={{ fontSize: 18, padding: 6, borderRadius: 8, color: COLORS.charcoalLight }}>⚙</button>
            <button onClick={onLogout} style={{ fontSize: 12, padding: "6px 14px", borderRadius: 8, background: COLORS.cream, color: COLORS.charcoalLight, fontWeight: 500 }}>Log out</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 600, margin: "0 auto", padding: "24px 20px" }}>
        {/* Nudge banner */}
        {nudge && (
          <div className="fade-up" style={{
            background: nudge.type === "milestone" ? COLORS.goldLight : COLORS.sagePale,
            borderRadius: 14, padding: "16px 18px", marginBottom: 20, position: "relative",
            border: `1px solid ${nudge.type === "milestone" ? COLORS.gold + "40" : COLORS.sage + "30"}`,
          }}>
            <div style={{ fontSize: 14, lineHeight: 1.6, color: COLORS.charcoal, paddingRight: 24 }}>{nudge.text}</div>
            <button onClick={() => setNudge(null)} style={{ position: "absolute", top: 10, right: 14, fontSize: 16, color: COLORS.charcoalLight }}>×</button>
          </div>
        )}

        {/* Greeting + stats */}
        <div className="fade-up" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 500, marginBottom: 4 }}>
              Hey, {user.name} 👋
            </h1>
            <p style={{ fontSize: 13, color: COLORS.charcoalLight }}>
              {completedToday}/{todayHabits.length} done today · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </p>
          </div>
          <ConsistencyRing percentage={consistency} size={72} stroke={6} />
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20, background: COLORS.cream, borderRadius: 10, padding: 3 }}>
          {[["today", "Today"], ["stats", "Stats"], ["mood", "Mood"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              flex: 1, padding: "10px 0", borderRadius: 8, fontSize: 13, fontWeight: 500,
              background: tab === key ? COLORS.white : "transparent",
              color: tab === key ? COLORS.charcoal : COLORS.charcoalLight,
              boxShadow: tab === key ? "0 1px 4px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.2s",
            }}>{label}</button>
          ))}
        </div>

        {/* Settings panel */}
        {showSettings && (
          <div className="fade-up" style={{ background: COLORS.white, borderRadius: 16, padding: 22, marginBottom: 20, border: `1px solid ${COLORS.border}` }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, fontFamily: "'Fraunces', serif" }}>Settings</h3>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8, color: COLORS.charcoalLight }}>Your habits</div>
              {habits.map(h => (
                <div key={h.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                  <span style={{ fontSize: 14 }}>{h.icon} {h.name}</span>
                  <button onClick={() => deleteHabit(h.id)} style={{ fontSize: 12, color: COLORS.coral, padding: "4px 10px", borderRadius: 6, background: "#FEF0EC" }}>Remove</button>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={newHabit} onChange={e => setNewHabit(e.target.value)} placeholder="Add a new habit..."
                onKeyDown={e => e.key === "Enter" && addHabit()}
                style={{ flex: 1, padding: "10px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, outline: "none" }} />
              <button onClick={addHabit} style={{ padding: "10px 16px", borderRadius: 8, background: COLORS.sage, color: COLORS.white, fontSize: 13, fontWeight: 500 }}>Add</button>
            </div>
            <div style={{ marginTop: 16, padding: "12px 0", borderTop: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 13, color: COLORS.charcoalLight }}>Logged in as <strong>{user.email}</strong></div>
              <div style={{ fontSize: 13, color: COLORS.charcoalLight, marginTop: 4 }}>Plan: <strong style={{ color: COLORS.sage }}>{user.plan === "pro" ? "Pro" : "Free"}</strong></div>
            </div>
          </div>
        )}

        {/* Today tab */}
        {tab === "today" && (
          <div>
            {allDoneToday && (
              <div className="scale-pop" style={{ background: `linear-gradient(135deg, ${COLORS.sage}, ${COLORS.sageDark})`,
                borderRadius: 16, padding: "20px 22px", marginBottom: 16, color: COLORS.white, textAlign: "center" }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>🌟</div>
                <div style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 500 }}>All done for today!</div>
                <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>You showed up. That's what matters.</div>
              </div>
            )}
            {todayHabits.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: COLORS.charcoalLight }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>🌱</div>
                <p style={{ fontSize: 14, marginBottom: 16 }}>No habits yet. Add your first one!</p>
                <div style={{ display: "flex", gap: 8, maxWidth: 320, margin: "0 auto" }}>
                  <input value={newHabit} onChange={e => setNewHabit(e.target.value)} placeholder="e.g. Meditate 10 min"
                    onKeyDown={e => e.key === "Enter" && addHabit()}
                    style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 14, outline: "none" }} />
                  <button onClick={addHabit} style={{ padding: "10px 18px", borderRadius: 10, background: COLORS.sage, color: COLORS.white, fontSize: 14, fontWeight: 500 }}>Add</button>
                </div>
              </div>
            ) : (
              todayHabits.map(h => (
                <HabitCard key={h.id} habit={h}
                  entries={entries.filter(e => e.habitId === h.id)}
                  onComplete={id => markHabit(id, "completed")}
                  onSkip={id => markHabit(id, "skipped")}
                  onNote={addNote} />
              ))
            )}

            {/* Mood check-in prompt */}
            {allDoneToday && !todayMood && !showMood && (
              <button onClick={() => setShowMood(true)} className="fade-up" style={{
                width: "100%", padding: 16, borderRadius: 14, background: COLORS.cream,
                border: `1px solid ${COLORS.border}`, fontSize: 14, color: COLORS.charcoal,
                fontWeight: 500, marginTop: 8,
              }}>How are you feeling? Check in →</button>
            )}
            {showMood && (
              <div className="fade-up" style={{ background: COLORS.white, borderRadius: 16, padding: 22, border: `1px solid ${COLORS.border}`, marginTop: 8, textAlign: "center" }}>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>How are you feeling?</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
                  {MOODS.map(m => (
                    <button key={m.level} onClick={() => addMood(m.level)} style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "10px 12px",
                      borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.white, transition: "all 0.2s",
                    }} onMouseEnter={e => { e.currentTarget.style.background = m.color + "18"; e.currentTarget.style.borderColor = m.color; }}
                       onMouseLeave={e => { e.currentTarget.style.background = COLORS.white; e.currentTarget.style.borderColor = COLORS.border; }}>
                      <div style={{ width: 18, height: 18, borderRadius: 9, background: m.color }} />
                      <span style={{ fontSize: 11, color: COLORS.charcoalLight }}>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {todayMood && (
              <div style={{ textAlign: "center", marginTop: 8, fontSize: 13, color: COLORS.charcoalLight }}>
                Today's mood: <span style={{ color: MOODS.find(m => m.level === todayMood.level)?.color, fontWeight: 500 }}>
                  {MOODS.find(m => m.level === todayMood.level)?.label}</span>
              </div>
            )}

            {/* Daily quote */}
            <div style={{ marginTop: 24, padding: "18px 20px", borderRadius: 14, background: COLORS.cream, border: `1px solid ${COLORS.creamDark}` }}>
              <div style={{ fontSize: 13, fontStyle: "italic", color: COLORS.charcoalLight, lineHeight: 1.6 }}>"{quote.text}"</div>
              <div style={{ fontSize: 12, color: COLORS.charcoalLight, marginTop: 6, fontWeight: 500 }}>— {quote.author}</div>
            </div>
          </div>
        )}

        {/* Stats tab */}
        {tab === "stats" && (
          <div className="fade-up">
            <div style={{ background: COLORS.white, borderRadius: 16, padding: 24, border: `1px solid ${COLORS.border}`, marginBottom: 16, textAlign: "center" }}>
              <ConsistencyRing percentage={consistency} size={120} stroke={10} />
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 500, marginTop: 12 }}>30-day consistency</div>
              <div style={{ fontSize: 13, color: COLORS.charcoalLight, marginTop: 4 }}>{completed30} of {scheduled30} scheduled check-ins completed</div>
            </div>
            {todayHabits.map(h => {
              const hEntries = entries.filter(e => e.habitId === h.id);
              const hCompleted = hEntries.filter(e => e.status === "completed").length;
              const hTotal = Math.max(hEntries.length, 1);
              const hConsistency = Math.round((hCompleted / hTotal) * 100);
              return (
                <div key={h.id} style={{ background: COLORS.white, borderRadius: 14, padding: "18px 20px", marginBottom: 10, border: `1px solid ${COLORS.border}`,
                  display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{h.icon} {h.name}</div>
                    <div style={{ fontSize: 12, color: COLORS.charcoalLight, marginTop: 4 }}>{hCompleted} days completed · {hConsistency}%</div>
                  </div>
                  <CalendarHeatmap entries={hEntries} days={28} />
                </div>
              );
            })}
            {todayHabits.length === 0 && (
              <div style={{ textAlign: "center", padding: 40, color: COLORS.charcoalLight, fontSize: 14 }}>Add some habits to see your stats here.</div>
            )}
          </div>
        )}

        {/* Mood tab */}
        {tab === "mood" && (
          <div className="fade-up">
            <div style={{ background: COLORS.white, borderRadius: 16, padding: 24, border: `1px solid ${COLORS.border}`, marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, marginBottom: 16 }}>Mood history</h3>
              {moods.length === 0 ? (
                <div style={{ textAlign: "center", padding: 20, color: COLORS.charcoalLight, fontSize: 14 }}>
                  No mood data yet. Complete your habits and check in to start tracking.
                </div>
              ) : (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {moods.slice(-30).map(m => {
                    const mood = MOODS.find(x => x.level === m.level);
                    return (
                      <div key={m.id} title={`${m.date}: ${mood?.label}`}
                        style={{ width: 28, height: 28, borderRadius: 8, background: mood?.color + "30",
                          display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: 12, height: 12, borderRadius: 6, background: mood?.color }} />
                      </div>
                    );
                  })}
                </div>
              )}
              {moods.length > 0 && (
                <div style={{ marginTop: 16, fontSize: 13, color: COLORS.charcoalLight, lineHeight: 1.6 }}>
                  Average mood: <strong style={{ color: MOODS.find(m => m.level === Math.round(moods.reduce((s, m) => s + m.level, 0) / moods.length))?.color }}>
                    {MOODS.find(m => m.level === Math.round(moods.reduce((s, m) => s + m.level, 0) / moods.length))?.label}
                  </strong> over {moods.length} check-in{moods.length > 1 ? "s" : ""}
                </div>
              )}
            </div>
            {!todayMood && (
              <div style={{ background: COLORS.white, borderRadius: 16, padding: 22, border: `1px solid ${COLORS.border}`, textAlign: "center" }}>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>How are you feeling today?</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
                  {MOODS.map(m => (
                    <button key={m.level} onClick={() => addMood(m.level)} style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "10px 14px",
                      borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.white, transition: "all 0.2s",
                    }} onMouseEnter={e => { e.currentTarget.style.background = m.color + "18"; e.currentTarget.style.borderColor = m.color; }}
                       onMouseLeave={e => { e.currentTarget.style.background = COLORS.white; e.currentTarget.style.borderColor = COLORS.border; }}>
                      <div style={{ width: 20, height: 20, borderRadius: 10, background: m.color }} />
                      <span style={{ fontSize: 11, color: COLORS.charcoalLight }}>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── MAIN APP ───
export default function App() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(false);

  useEffect(() => {
    const saved = store.get("currentUser", null);
    if (saved) {
      const users = store.get("users", []);
      const found = users.find(u => u.id === saved);
      if (found) {
        setUser(found);
        setPage(found.onboarded ? "dashboard" : "onboard");
      }
    }
  }, []);

  const handleAuth = (u) => {
    store.set("currentUser", u.id);
    setUser(u);
    setPage(u.onboarded ? "dashboard" : "onboard");
  };

  const handleLogout = () => {
    store.set("currentUser", null);
    setUser(null);
    setPage("landing");
  };

  return (
    <>
      <style>{css}</style>
      {page === "landing" && <LandingPage onGetStarted={() => { setIsLogin(false); setPage("auth"); }} />}
      {page === "auth" && <AuthPage onAuth={handleAuth} isLogin={isLogin} setIsLogin={setIsLogin} />}
      {page === "onboard" && user && <OnboardingPage user={user} onComplete={(u) => { setUser(u); setPage("dashboard"); }} />}
      {page === "dashboard" && user && <DashboardPage user={user} onLogout={handleLogout} />}
    </>
  );
}
