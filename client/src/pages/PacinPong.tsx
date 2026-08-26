import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, CircleDot, RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { PACINPONG_LOGO } from "@/const";
import { advancePong, createPongState, hasPongWinner, movePaddle, type PongSide, type PongState } from "@shared/pacinPong";

const TOKEN_OPTIONS = ["🟢", "🔴", "⭐", "🦊", "👑", "🐙"] as const;
const SCORE_LIMIT = 7;

type PongPlayer = "top" | "bottom";

function winnerLabel(side: PongSide | null, topName: string, bottomName: string) {
  if (side === "top") return `${topName || "Operator 2"} secured the upper line.`;
  if (side === "bottom") return `${bottomName || "Operator 1"} secured the lower line.`;
  return "The Kinetic Node is live.";
}

export default function PacinPong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<PongState | null>(null);
  const pointerIds = useRef(new Map<number, PongPlayer>());
  const runningRef = useRef(true);
  const [topName, setTopName] = useState("Operator 2");
  const [bottomName, setBottomName] = useState("Operator 1");
  const [topToken, setTopToken] = useState<(typeof TOKEN_OPTIONS)[number]>("🔴");
  const [bottomToken, setBottomToken] = useState<(typeof TOKEN_OPTIONS)[number]>("🟢");
  const [scores, setScores] = useState({ top: 0, bottom: 0 });
  const [winner, setWinner] = useState<PongSide | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [status, setStatus] = useState("Drag either shield in its half. Two pointers can play at once.");

  const resetGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    stateRef.current = createPongState(canvas.width || 320, canvas.height || 620);
    runningRef.current = true;
    setScores({ top: 0, bottom: 0 });
    setWinner(null);
    setStatus("Kinetic Node served. Defend your baseline.");
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(280, Math.floor(rect.width * dpr));
      canvas.height = Math.max(520, Math.floor(rect.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      stateRef.current = createPongState(rect.width, rect.height);
      setScores({ top: 0, bottom: 0 });
      setWinner(null);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    let animationFrame = 0;
    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const state = stateRef.current;
      if (state && runningRef.current) {
        const next = advancePong(state, 0.95);
        stateRef.current = next;
        setScores((currentScores) => currentScores.top === next.topScore && currentScores.bottom === next.bottomScore ? currentScores : { top: next.topScore, bottom: next.bottomScore });
        const nextWinner = hasPongWinner(next, SCORE_LIMIT);
        if (nextWinner) {
          runningRef.current = false;
          setWinner(nextWinner);
          setStatus(winnerLabel(nextWinner, topName, bottomName));
        }
      }
      const current = stateRef.current;
      context.clearRect(0, 0, rect.width, rect.height);
      const gradient = context.createLinearGradient(0, 0, rect.width, rect.height);
      gradient.addColorStop(0, "#091425");
      gradient.addColorStop(1, "#02060e");
      context.fillStyle = gradient;
      context.fillRect(0, 0, rect.width, rect.height);
      context.strokeStyle = "rgba(255,255,255,.13)";
      context.setLineDash([8, 12]);
      context.beginPath();
      context.moveTo(0, rect.height / 2);
      context.lineTo(rect.width, rect.height / 2);
      context.stroke();
      context.setLineDash([]);
      if (current) {
        const drawPaddle = (x: number, y: number, color: string) => {
          context.shadowColor = color;
          context.shadowBlur = 16;
          context.fillStyle = color;
          context.fillRect(x, y, current.paddleWidth, current.paddleHeight);
          context.shadowBlur = 0;
        };
        drawPaddle(current.top.x, 18, "#f04b5f");
        drawPaddle(current.bottom.x, rect.height - 32, "#50ef9a");
        context.shadowColor = "#ff9d3f";
        context.shadowBlur = 22;
        context.fillStyle = "#fff7d6";
        context.beginPath();
        context.arc(current.puck.x, current.puck.y, current.puckRadius, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
      }
      animationFrame = window.requestAnimationFrame(render);
    };
    render();
    return () => {
      window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
    };
  }, []);

  const moveFromPointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const state = stateRef.current;
    if (!canvas || !state || winner) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const player = pointerIds.current.get(event.pointerId) ?? (y < rect.height / 2 ? "top" : "bottom");
    stateRef.current = { ...state, [player]: movePaddle(state[player], x, rect.width) };
  };

  return (
    <main className="pong-shell">
      <header className="pong-topbar"><Link href="/" className="pong-back"><ArrowLeft size={16} /> Hub</Link><div className="pong-brand"><img src={PACINPONG_LOGO} alt="PacinPong" /><span>PACIN<span>PONG</span></span></div><button type="button" className="pong-audio" onClick={() => setSoundOn((value) => !value)} aria-label={soundOn ? "Mute PacinPong audio" : "Enable PacinPong audio"}>{soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></header>
      <section className="pong-intro"><div className="pong-eyebrow"><Zap size={14} /> MODULE 10 / KINETIC DEFENSE</div><h1>Hold the <strong>baseline.</strong></h1><p>Two operators, one Kinetic Node. Drag shields in your own half; simultaneous touch control keeps both lines active.</p></section>
      <section className="pong-setup-row">
        <label className="pong-player-card bottom-card"><span>LOWER OPERATOR</span><input value={bottomName} maxLength={18} onChange={(event) => setBottomName(event.target.value)} /><div className="token-row">{TOKEN_OPTIONS.map((token) => <button type="button" key={token} className={bottomToken === token ? "token-choice selected" : "token-choice"} onClick={() => setBottomToken(token)}>{token}</button>)}</div></label>
        <div className="pong-vs">VS</div>
        <label className="pong-player-card top-card"><span>UPPER OPERATOR</span><input value={topName} maxLength={18} onChange={(event) => setTopName(event.target.value)} /><div className="token-row">{TOKEN_OPTIONS.map((token) => <button type="button" key={token} className={topToken === token ? "token-choice selected" : "token-choice"} onClick={() => setTopToken(token)}>{token}</button>)}</div></label>
      </section>
      <section className="pong-scoreboard"><div><span>{topToken} {topName || "Operator 2"}</span><b>{scores.top}</b></div><div className="pong-score-divider">FIRST TO {SCORE_LIMIT}</div><div><b>{scores.bottom}</b><span>{bottomName || "Operator 1"} {bottomToken}</span></div></section>
      <section className="pong-stage-wrap"><div className="pong-stage-label"><span>PORTRAIT ARENA / MULTI-TOUCH</span><small>{winner ? "MATCH COMPLETE" : "NET: LOCAL"}</small></div><canvas ref={canvasRef} className="pong-canvas" onPointerDown={(event) => { pointerIds.current.set(event.pointerId, event.clientY - event.currentTarget.getBoundingClientRect().top < event.currentTarget.clientHeight / 2 ? "top" : "bottom"); event.currentTarget.setPointerCapture(event.pointerId); moveFromPointer(event); }} onPointerMove={moveFromPointer} onPointerUp={(event) => pointerIds.current.delete(event.pointerId)} onPointerCancel={(event) => pointerIds.current.delete(event.pointerId)} aria-label="PacinPong two-player touch arena" /></section>
      <div className={winner ? "pong-status winner" : "pong-status"}><CircleDot size={16} /> {status}</div>
      <div className="pong-actions"><button type="button" onClick={resetGame}><RotateCcw size={16} /> Reset match</button><span>Drag top and bottom shields independently.</span></div>
    </main>
  );
}
