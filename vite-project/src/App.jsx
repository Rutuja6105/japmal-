import { useState, useEffect, useRef, useCallback } from "react";

const TOTAL = 108;
const MAX_ROUNDS = 8;
const SYMBOLS = ["🌸", "✨", "🪷", "🌼", "⭐", "🔱", "💛"];

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Crimson+Pro:ital,wght@0,300;0,400;1,300&display=swap');

  :root {
    --saffron: #FF6B00;
    --gold: #FFD700;
    --gold-light: #FFE566;
    --cream: #FFF8E7;
    --deep-brown: #1A0A00;
    --warm-brown: #3D1A00;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .japa-root {
    background: var(--deep-brown);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'Crimson Pro', serif;
    overflow-x: hidden;
    position: relative;
  }
  .japa-root::before {
    content: '';
    position: fixed; inset: 0;
    background:
      radial-gradient(ellipse at 50% 0%, rgba(255,107,0,0.18) 0%, transparent 60%),
      radial-gradient(ellipse at 20% 80%, rgba(255,215,0,0.08) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 80%, rgba(255,143,171,0.06) 0%, transparent 50%);
    pointer-events: none; z-index: 0;
  }
  .mandala-bg {
    position: fixed; width: 700px; height: 700px;
    top: 50%; left: 50%;
    transform: translate(-50%,-50%);
    opacity: 0.04;
    animation: slowSpin 60s linear infinite;
    pointer-events: none; z-index: 0;
  }
  @keyframes slowSpin { to { transform: translate(-50%,-50%) rotate(360deg); } }

  .japa-container {
    position: relative; z-index: 1;
    display: flex; flex-direction: column; align-items: center;
    padding: 20px; max-width: 520px; width: 100%;
  }

  .om-symbol {
    font-size: 2.8rem; color: var(--gold);
    display: block; margin-bottom: 4px; text-align: center;
    animation: pulseGlow 3s ease-in-out infinite;
  }
  @keyframes pulseGlow {
    0%,100% { filter: drop-shadow(0 0 8px var(--gold)); }
    50%      { filter: drop-shadow(0 0 20px var(--gold)) drop-shadow(0 0 40px rgba(255,180,0,0.5)); }
  }
  .japa-h1 {
    font-family: 'Cinzel Decorative', cursive;
    font-size: 1.05rem; color: var(--gold);
    letter-spacing: 0.12em;
    text-shadow: 0 0 20px rgba(255,180,0,0.5);
    line-height: 1.5; text-align: center;
  }
  .mantra-subtitle {
    font-style: italic; font-size: 0.78rem;
    color: rgba(255,215,0,0.6); letter-spacing: 0.08em;
    margin-top: 4px; text-align: center;
  }

  .mala-wrapper {
    position: relative; width: 320px; height: 320px; margin: 12px 0;
  }
  .mala-svg {
    width: 100%; height: 100%;
    filter: drop-shadow(0 0 18px rgba(255,150,0,0.2));
  }

  .center-display {
    position: absolute; top: 50%; left: 50%;
    transform: translate(-50%,-50%);
    text-align: center; pointer-events: none;
  }
  .count-number {
    font-family: 'Cinzel Decorative', cursive;
    font-size: 3.8rem; font-weight: 700; color: var(--gold);
    line-height: 1;
    text-shadow: 0 0 30px rgba(255,180,0,0.8), 0 2px 4px rgba(0,0,0,0.5);
    transition: transform 0.1s ease;
  }
  .count-number.bump { transform: scale(1.15); }
  .count-label {
    font-size: 0.7rem; color: rgba(255,215,0,0.55);
    letter-spacing: 0.2em; text-transform: uppercase; margin-top: 2px;
  }
  .count-remaining {
    font-size: 0.75rem; color: rgba(255,200,100,0.5);
    margin-top: 3px; font-style: italic;
  }

  .mantra-card {
    background: linear-gradient(135deg, rgba(61,26,0,0.9), rgba(26,10,0,0.95));
    border: 1px solid rgba(255,180,0,0.25); border-radius: 16px;
    padding: 16px 24px; text-align: center;
    box-shadow: 0 4px 30px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,215,0,0.1);
    margin-bottom: 14px; width: 100%;
  }
  .mantra-full {
    font-size: 1rem; color: var(--cream);
    font-style: italic; line-height: 1.9; letter-spacing: 0.03em;
  }
  .hl { color: var(--gold); }

  .tap-btn {
    width: 130px; height: 130px; border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #FF8C00, #CC4400 60%, #8B2500);
    border: 3px solid rgba(255,180,0,0.6);
    box-shadow:
      0 0 30px rgba(255,120,0,0.4),
      0 8px 20px rgba(0,0,0,0.5),
      inset 0 2px 8px rgba(255,255,150,0.2),
      inset 0 -4px 10px rgba(0,0,0,0.3);
    cursor: pointer; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    margin: 2px 0 14px;
    transition: transform 0.08s ease, box-shadow 0.08s ease;
    position: relative; overflow: hidden;
    -webkit-tap-highlight-color: transparent; user-select: none;
  }
  .tap-btn::before {
    content: ''; position: absolute; top: 10%; left: 20%;
    width: 40%; height: 25%;
    background: radial-gradient(ellipse, rgba(255,255,200,0.25), transparent);
    border-radius: 50%; pointer-events: none;
  }
  .tap-btn.pressed {
    transform: scale(0.92);
    box-shadow:
      0 0 15px rgba(255,120,0,0.3),
      0 3px 10px rgba(0,0,0,0.5),
      inset 0 4px 12px rgba(0,0,0,0.3);
  }
  .tap-icon { font-size: 2.2rem; line-height: 1; pointer-events: none; }
  .tap-label {
    font-family: 'Cinzel Decorative', cursive; font-size: 0.55rem;
    color: var(--gold-light); letter-spacing: 0.15em; margin-top: 5px;
    text-shadow: 0 1px 2px rgba(0,0,0,0.5); pointer-events: none;
  }

  .ripple {
    position: absolute; border-radius: 50%;
    background: rgba(255,200,50,0.35);
    width: 20px; height: 20px; pointer-events: none;
    animation: rippleOut 0.5s ease-out forwards;
  }
  @keyframes rippleOut { to { transform: scale(8); opacity: 0; } }

  .progress-wrap { width: 100%; margin-bottom: 10px; }
  .progress-info { display: flex; justify-content: space-between; margin-bottom: 5px; }
  .progress-pct { font-size: 0.7rem; color: rgba(255,215,0,0.6); letter-spacing: 0.1em; }
  .progress-bar-bg {
    width: 100%; height: 6px;
    background: rgba(255,255,255,0.07); border-radius: 3px; overflow: hidden;
  }
  .progress-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--saffron), var(--gold));
    border-radius: 3px; transition: width 0.3s ease;
    box-shadow: 0 0 8px rgba(255,180,0,0.5);
  }

  .rounds-label {
    font-size: 0.65rem; color: rgba(255,215,0,0.4);
    letter-spacing: 0.15em; text-align: center; margin-bottom: 3px;
  }
  .rounds {
    display: flex; gap: 6px; flex-wrap: wrap;
    justify-content: center; margin-top: 6px; margin-bottom: 2px;
  }
  .round-dot {
    width: 10px; height: 10px; border-radius: 50%;
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,180,0,0.2); transition: all 0.3s;
  }
  .round-dot.done {
    background: var(--gold); border-color: var(--gold);
    box-shadow: 0 0 6px rgba(255,215,0,0.6);
  }

  .controls { display: flex; gap: 12px; margin-top: 2px; }
  .ctrl-btn {
    background: rgba(61,26,0,0.8); border: 1px solid rgba(255,180,0,0.2);
    color: rgba(255,215,0,0.7); padding: 8px 20px; border-radius: 20px;
    font-family: 'Crimson Pro', serif; font-size: 0.8rem;
    letter-spacing: 0.1em; cursor: pointer; transition: all 0.2s;
  }
  .ctrl-btn:hover {
    background: rgba(255,107,0,0.2);
    border-color: rgba(255,180,0,0.5); color: var(--gold);
  }

  .completion {
    display: none; position: fixed; inset: 0;
    background: rgba(10,4,0,0.92); z-index: 100;
    flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 30px; animation: fadeIn 0.5s ease;
  }
  .completion.show { display: flex; }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .completion-symbol {
    font-size: 4rem; animation: floatUp 2s ease-in-out infinite; margin-bottom: 16px;
  }
  @keyframes floatUp {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-12px); }
  }
  .completion h2 {
    font-family: 'Cinzel Decorative', cursive; font-size: 1.4rem; color: var(--gold);
    text-shadow: 0 0 30px rgba(255,180,0,0.8); margin-bottom: 10px; line-height: 1.4;
  }
  .completion p {
    font-style: italic; color: rgba(255,220,150,0.8);
    font-size: 1rem; margin-bottom: 24px; line-height: 1.7;
  }

  .particles { position: fixed; inset: 0; pointer-events: none; z-index: 99; overflow: hidden; }
  .particle {
    position: absolute; font-size: 1.2rem;
    animation: particleFly 2s ease-out forwards;
  }
  @keyframes particleFly {
    0%   { transform: translateY(0) scale(1); opacity: 1; }
    100% { transform: translateY(-200px) scale(0.3); opacity: 0; }
  }
`;

// Pre-compute bead positions
const beadPositions = Array.from({ length: TOTAL }, (_, i) => {
  const angle = (i / TOTAL) * 2 * Math.PI - Math.PI / 2;
  return { x: 160 + 130 * Math.cos(angle), y: 160 + 130 * Math.sin(angle) };
});

function Particle({ id, left, duration, delay, symbol, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, (duration + delay + 0.2) * 1000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div
      className="particle"
      style={{ left: `${left}vw`, bottom: "20%", animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
    >
      {symbol}
    </div>
  );
}

export default function JapaMalaCounter() {
  const [count, setCount] = useState(0);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);
  const [bump, setBump] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState([]);
  const [particles, setParticles] = useState([]);
  const rippleId = useRef(0);
  const particleId = useRef(0);

  // Inject CSS
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  const spawnParticles = useCallback((num = 5) => {
    setParticles((prev) => [
      ...prev,
      ...Array.from({ length: num }, (_, i) => ({
        id: particleId.current++,
        left: Math.random() * 100,
        duration: 1.5 + Math.random(),
        delay: i * 0.08,
        symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      })),
    ]);
  }, []);

  const handleTap = useCallback(() => {
    setCount((prev) => {
      if (prev >= TOTAL) return prev;
      const next = prev + 1;

      setBump(true);
      setTimeout(() => setBump(false), 120);

      setPressed(true);
      setTimeout(() => setPressed(false), 160);

      const rid = rippleId.current++;
      setRipples((r) => [...r, rid]);
      setTimeout(() => setRipples((r) => r.filter((x) => x !== rid)), 520);

      if (next % 9 === 0 || next === 1 || next === TOTAL) spawnParticles();

      if (next === TOTAL) {
        setTimeout(() => {
          setCompletedRounds((r) => r + 1);
          spawnParticles(12);
          setShowCompletion(true);
        }, 400);
      }

      return next;
    });
  }, [spawnParticles]);

  // Keyboard
  useEffect(() => {
    const fn = (e) => {
      if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); handleTap(); }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [handleTap]);

  const handleUndo = () => { setCount((p) => Math.max(0, p - 1)); setShowCompletion(false); };
  const handleReset = () => { setCount(0); setShowCompletion(false); };
  const pct = Math.round((count / TOTAL) * 100);

  return (
    <div className="japa-root">
      {/* Mandala */}
      <svg className="mandala-bg" viewBox="0 0 700 700" xmlns="http://www.w3.org/2000/svg">
        <g fill="none" stroke="#FFD700" strokeWidth="1">
          {[300,250,200,150,100,50].map((r) => <circle key={r} cx="350" cy="350" r={r} />)}
          <g transform="translate(350,350)">
            {[0,22.5,45,67.5,90,112.5,135,157.5].map((d) => (
              <ellipse key={d} ry="90" rx="30" transform={`rotate(${d})`} />
            ))}
          </g>
          <g transform="translate(350,350)">
            <line x1="0" y1="-280" x2="0" y2="280" />
            <line x1="-280" y1="0" x2="280" y2="0" />
            <line x1="-198" y1="-198" x2="198" y2="198" />
            <line x1="198" y1="-198" x2="-198" y2="198" />
          </g>
        </g>
      </svg>

      {/* Particles */}
      <div className="particles">
        {particles.map((p) => (
          <Particle key={p.id} {...p} onDone={() => setParticles((prev) => prev.filter((x) => x.id !== p.id))} />
        ))}
      </div>

      {/* Completion */}
      <div className={`completion ${showCompletion ? "show" : ""}`}>
        <div className="completion-symbol">🪷</div>
        <h2>Hare Krishna!<br />108 Names Chanted</h2>
        <p>
          Your japa is complete.<br />
          <em>May the Lord's blessings be upon you.</em><br /><br />
          हरे कृष्ण हरे कृष्ण
        </p>
        <button className="ctrl-btn" onClick={handleReset}>🔄 Begin New Round</button>
      </div>

      {/* App */}
      <div className="japa-container">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <span className="om-symbol">ॐ</span>
          <h1 className="japa-h1">Japa Mala Counter</h1>
          <div className="mantra-subtitle">Hare Krishna Maha Mantra</div>
        </div>

        {/* Mala ring */}
        <div className="mala-wrapper">
          <svg className="mala-svg" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="guruGrad" cx="35%" cy="35%">
                <stop offset="0%" stopColor="#FFD700" />
                <stop offset="60%" stopColor="#B8860B" />
                <stop offset="100%" stopColor="#5C3010" />
              </radialGradient>
              <radialGradient id="beadGrad" cx="35%" cy="30%">
                <stop offset="0%" stopColor="#C4681A" />
                <stop offset="50%" stopColor="#8B4513" />
                <stop offset="100%" stopColor="#4A2007" />
              </radialGradient>
              <radialGradient id="beadDoneGrad" cx="35%" cy="30%">
                <stop offset="0%" stopColor="#FFE566" />
                <stop offset="50%" stopColor="#FFB800" />
                <stop offset="100%" stopColor="#CC7000" />
              </radialGradient>
            </defs>

            {/* String */}
            <circle cx="160" cy="160" r="130" fill="none" stroke="#5C3010"
              strokeWidth="3.5" strokeDasharray="5 3" opacity="0.6" />

            {/* 108 beads */}
            {beadPositions.map((pos, i) => {
              const done = i < count;
              return (
                <circle key={i} cx={pos.x} cy={pos.y} r={8}
                  fill={done ? "url(#beadDoneGrad)" : "url(#beadGrad)"}
                  stroke={done ? "#FFD700" : "#5C2D0A"}
                  strokeWidth="1"
                  style={{
                    transition: "fill 0.3s",
                    filter: done ? "drop-shadow(0 0 3px rgba(255,200,0,0.8))" : "none",
                  }}
                />
              );
            })}

            {/* Guru bead */}
            <ellipse cx="160" cy="295" rx="14" ry="10" fill="url(#guruGrad)" />
          </svg>

          {/* Counter */}
          <div className="center-display">
            <div className={`count-number${bump ? " bump" : ""}`}>{count}</div>
            <div className="count-label">of 108</div>
            <div className="count-remaining">{TOTAL - count} remaining</div>
          </div>
        </div>

        {/* Mantra card */}
        <div className="mantra-card">
          <div className="mantra-full">
            <span className="hl">Hare</span> Krishna <span className="hl">Hare</span> Krishna<br />
            Krishna Krishna <span className="hl">Hare Hare</span><br />
            <span className="hl">Hare</span> Rama <span className="hl">Hare</span> Rama<br />
            Rama Rama <span className="hl">Hare Hare</span>
          </div>
        </div>

        {/* Tap button */}
        <button className={`tap-btn${pressed ? " pressed" : ""}`} onClick={handleTap}>
          {ripples.map((id) => <div key={id} className="ripple" />)}
          <span className="tap-icon">🙏</span>
          <span className="tap-label">TAP TO CHANT</span>
        </button>

        {/* Progress bar */}
        <div className="progress-wrap">
          <div className="progress-info">
            <span className="progress-pct">{pct}% complete</span>
            <span className="progress-pct">Round {completedRounds + 1}</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Completed rounds */}
        <div className="rounds-label">COMPLETED ROUNDS</div>
        <div className="rounds">
          {Array.from({ length: MAX_ROUNDS }, (_, i) => (
            <div key={i} className={`round-dot${i < completedRounds ? " done" : ""}`} />
          ))}
        </div>

        {/* Controls */}
        <div className="controls">
          <button className="ctrl-btn" onClick={handleUndo}>← Undo</button>
          <button className="ctrl-btn" onClick={handleReset}>↺ Reset</button>
        </div>
      </div>
    </div>
  );
}