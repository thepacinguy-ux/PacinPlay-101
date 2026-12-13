import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, CircleDot, RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { PACINPONG_LOGO, PACINPONG_OPPONENTS } from "@/const";
import { sounds } from "@/lib/sounds";
import { PACINFIT_VIDEO_GALLERY } from "./PacinFIT";
import { advancePong, createPongState, getPongAITargetCenter, hasPongWinner, movePaddle, PONG_DIFFICULTIES, type PongDifficulty, type PongOpponentId, type PongSide, type PongState } from "@shared/pacinPong";

const TOKEN_OPTIONS = ["🟢", "🔴", "⭐", "🦊", "👑", "🐙"] as const;
const SCORE_LIMIT = 7;
type PongPlayer = "top" | "bottom";
type PongMode = "pvp" | "ai";
type PongOpponent = (typeof PACINPONG_OPPONENTS)[number];
type OperatorMode = "versus" | "squash";
type BallSpeed = "slow" | "med" | "fast" | "ramp";
type WallBounce = "real" | "sticky";
type PaddleSize = "large" | "med" | "small";
type VideoPack = "stretch" | "strength" | "warm" | "mix";

const PACINPONG_VIDEO_PACKS: Record<VideoPack, string[]> = {
  warm: ["NECK STRETCHES V1", "SHOULDER ROLLS", "ARM SALUTATION", "TORSO TWISTS", "STANDING LEG RAISES", "NECK STRETCHES V2", "BACK STRETCHES"],
  strength: ["LUNGES", "SQUATS", "BRIDGES", "SIDE LEG RAISES", "ELBOW PLANKS", "SUPERMAN", "PUSH UPS", "CLOSE GRIP PUSH UPS", "SIT UPS", "PULL UPS", "HIP FLEXOR"],
  stretch: ["CHEST STRETCHES", "HAMSTRING STRETCH", "CALVES STRETCH", "LEG STRETCHES", "BACK STRETCHES", "NECK STRETCHES V2", "ARM SALUTATION"],
  mix: ["LUNGES", "ELBOW PLANKS", "SUPERMAN", "PUSH UPS", "HAMSTRING STRETCH", "CHEST STRETCHES", "SQUATS", "BRIDGES", "SHOULDER ROLLS", "BACK STRETCHES", "LEG STRETCHES", "CALVES STRETCH", "TORSO TWISTS", "STANDING LEG RAISES"],
};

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
  const configRef = useRef<{ mode: PongMode; difficulty: PongDifficulty; opponent: PongOpponentId }>({ mode: "pvp", difficulty: 3, opponent: "demmy" });
  const nameRef = useRef({ top: "Operator 2", bottom: "Operator 1" });
  const [mode, setMode] = useState<PongMode>("pvp");
  const [difficulty, setDifficulty] = useState<PongDifficulty>(3);
  const [opponentId, setOpponentId] = useState<PongOpponentId>("demmy");
  const [topName, setTopName] = useState("Operator 2");
  const [bottomName, setBottomName] = useState("Operator 1");
  const [topToken, setTopToken] = useState<(typeof TOKEN_OPTIONS)[number]>("🔴");
  const [bottomToken, setBottomToken] = useState<(typeof TOKEN_OPTIONS)[number]>("🟢");
  const [scores, setScores] = useState({ top: 0, bottom: 0 });
  const [winner, setWinner] = useState<PongSide | null>(null);
  const [squash, setSquash] = useState(false);
  const [operatorMode, setOperatorMode] = useState<OperatorMode>("versus");
  const [targetCount, setTargetCount] = useState(5);
  const [ballSpeed, setBallSpeed] = useState<BallSpeed>("med");
  const [wallBounce, setWallBounce] = useState<WallBounce>("real");
  const [rallyGoal, setRallyGoal] = useState(10);
  const [paddleSize, setPaddleSize] = useState<PaddleSize>("med");
  const [videoPack, setVideoPack] = useState<VideoPack>("stretch");
  const [videoWall, setVideoWall] = useState(true);
  const [operatorOpen, setOperatorOpen] = useState(true);
  const [hitTargets, setHitTargets] = useState<number[]>([]);
  const hitTargetsRef = useRef<number[]>([]);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const videoTargetsRef = useRef<Array<{ name: string; x: number; y: number; w: number; h: number; hit: boolean }>>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [status, setStatus] = useState("Choose a local mode, then drag the shields in the arena.");
  const selectedOpponent = PACINPONG_OPPONENTS.find((opponent) => opponent.id === opponentId) ?? PACINPONG_OPPONENTS[0];
  const videoPackItems = useMemo(() => PACINPONG_VIDEO_PACKS[videoPack].map((name) => PACINFIT_VIDEO_GALLERY.find((item) => item.name === name)).filter((item): item is (typeof PACINFIT_VIDEO_GALLERY)[number] => Boolean(item?.src)), [videoPack]);
  const activeVideoItems = useMemo(() => Array.from({ length: targetCount }, (_, index) => videoPackItems[index % Math.max(1, videoPackItems.length)]), [targetCount, videoPackItems]);

  const resetGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base = createPongState(canvas.clientWidth || 320, canvas.clientHeight || 620);
    const widthScale = paddleSize === "large" ? 1.38 : paddleSize === "small" ? 0.72 : 1;
    stateRef.current = { ...base, paddleWidth: Math.max(64, Math.min(base.width * 0.52, base.paddleWidth * widthScale)), top: { ...base.top, width: Math.max(64, Math.min(base.width * 0.52, base.paddleWidth * widthScale)) }, bottom: { ...base.bottom, width: Math.max(64, Math.min(base.width * 0.52, base.paddleWidth * widthScale)) }, puck: { ...base.puck, vx: base.puck.vx * (ballSpeed === "slow" ? 0.62 : ballSpeed === "fast" ? 1.45 : 1), vy: base.puck.vy * (ballSpeed === "slow" ? 0.62 : ballSpeed === "fast" ? 1.45 : 1) } };
    runningRef.current = true;
    setScores({ top: 0, bottom: 0 });
    setWinner(null);
    hitTargetsRef.current = [];
    setHitTargets([]);
    videoTargetsRef.current = [];
    setStatus(operatorMode === "squash" ? "Squash wall trainer ready. Hit every target zone, then repeat the rally." : mode === "ai" ? `${selectedOpponent.name} is reading the upper line. Defend your baseline.` : "Local pass-and-play served. Defend your baseline.");
  };

  useEffect(() => {
    configRef.current = { mode, difficulty, opponent: opponentId };
    nameRef.current = { top: mode === "ai" ? selectedOpponent.name : topName, bottom: bottomName };
  }, [mode, difficulty, opponentId, topName, bottomName, selectedOpponent.name]);

  useEffect(() => {
    resetGame();
    // Configuration changes should create a fresh local match, not alter a live rally.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, difficulty, opponentId, operatorMode, ballSpeed, paddleSize, videoPack, targetCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const resize = () => {
      const rect = getBoundingClientRectSafe(canvas);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(280, Math.floor(rect.width * dpr));
      canvas.height = Math.max(520, Math.floor(rect.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      stateRef.current = createPongState(rect.width, rect.height);
      runningRef.current = true;
      setScores({ top: 0, bottom: 0 });
      setWinner(null);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    let animationFrame = 0;
    const render = () => {
      const rect = getBoundingClientRectSafe(canvas);
      const state = stateRef.current;
      if (operatorMode === "squash" && videoWall) {
        const wallWidth = rect.width * 0.88;
        const gap = 8;
        const tileWidth = (wallWidth - gap * Math.max(0, targetCount - 1)) / Math.max(1, targetCount);
        const startX = (rect.width - wallWidth) / 2;
        videoTargetsRef.current = activeVideoItems.map((item, index) => ({ name: item.name, x: startX + index * (tileWidth + gap), y: 104, w: tileWidth, h: 86, hit: hitTargetsRef.current.includes(index) }));
      } else {
        videoTargetsRef.current = [];
      }
      if (state && runningRef.current) {
        const config = configRef.current;
        const controlledState = config.mode === "ai"
          ? { ...state, top: movePaddle(state.top, getPongAITargetCenter(state, config.difficulty, config.opponent), state.width) }
          : state;
        const previousY = controlledState.puck.y;
        const step = ballSpeed === "slow" ? 0.72 : ballSpeed === "fast" ? 1.18 : ballSpeed === "ramp" ? 1.02 + Math.min(0.18, controlledState.puck.speed / 80) : 0.95;
        let next = advancePong(controlledState, step, operatorMode === "squash");
        if (operatorMode === "squash" && wallBounce === "sticky" && previousY > 8 && next.puck.y <= 14) {
          next = { ...next, puck: { ...next.puck, vx: next.puck.vx * 0.7, vy: next.puck.vy * 0.7 } };
        }
        stateRef.current = next;
        if (operatorMode === "squash" && videoWall && next.puck.vy < 0) {
          const struck = videoTargetsRef.current.findIndex((target) => !target.hit && next.puck.x + next.puckRadius > target.x && next.puck.x - next.puckRadius < target.x + target.w && next.puck.y - next.puckRadius < target.y + target.h && next.puck.y + next.puckRadius > target.y);
          if (struck >= 0) {
            const zone = struck;
            setHitTargets((current) => { const nextTargets = current.includes(zone) ? current : [...current, zone]; hitTargetsRef.current = nextTargets; return nextTargets; });
            next = { ...next, puck: { ...next.puck, vy: Math.abs(next.puck.vy), y: videoTargetsRef.current[struck].y + videoTargetsRef.current[struck].h + next.puckRadius } };
          }
        } else if (operatorMode === "squash" && previousY > 8 && next.puck.y <= 14) {
          const zone = Math.max(0, Math.min(targetCount - 1, Math.floor((next.puck.x / Math.max(1, next.width)) * targetCount)));
          setHitTargets((current) => { const nextTargets = current.includes(zone) ? current : [...current, zone]; hitTargetsRef.current = nextTargets; return nextTargets; });
        }
        setScores((currentScores) => currentScores.top === next.topScore && currentScores.bottom === next.bottomScore ? currentScores : { top: next.topScore, bottom: next.bottomScore });
        const nextWinner = hasPongWinner(next, SCORE_LIMIT);
        if (operatorMode === "squash" && hitTargetsRef.current.length >= targetCount && next.puck.y <= 14) {
          hitTargetsRef.current = [];
          setHitTargets([]);
          setScores((currentScores) => ({ ...currentScores, bottom: currentScores.bottom + 1 }));
          setStatus("All target zones cleared. New squash wall round served.");
        }
        if (nextWinner) {
          runningRef.current = false;
          if (config.mode === "ai" && nextWinner === "top") sounds.playLoss();
          else sounds.playWin();
          setWinner(nextWinner);
          setStatus(winnerLabel(nextWinner, nameRef.current.top, nameRef.current.bottom));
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
        drawPaddle(current.top.x, 18, operatorMode === "squash" ? "#ff6a00" : "#f04b5f");
        drawPaddle(current.bottom.x, rect.height - 32, "#00e5cc");
        if (operatorMode === "squash") {
          context.fillStyle = "#111a2a";
          context.fillRect(0, 0, rect.width, 92);
          context.fillStyle = "#00e5cc";
          context.fillRect(0, 92, rect.width, 3);
          context.fillStyle = "#fff";
          context.font = "700 11px ui-monospace, monospace";
          context.fillText(`SQUASH VIDEO WALL · ${videoPack.toUpperCase()} PACK`, 14, 42);
          if (videoWall) {
            videoTargetsRef.current.forEach((target, index) => {
              const video = videoRefs.current[target.name];
              if (target.hit) {
                context.fillStyle = "#111";
                context.fillRect(target.x, target.y, target.w, target.h);
                context.fillStyle = "#00e5cc";
                context.font = "bold 24px ui-monospace, monospace";
                context.fillText("✓", target.x + target.w / 2 - 8, target.y + target.h / 2 + 8);
              } else if (video && video.readyState >= 2) {
                try { context.drawImage(video, target.x, target.y, target.w, target.h); } catch { context.fillStyle = "#222"; context.fillRect(target.x, target.y, target.w, target.h); }
              } else {
                context.fillStyle = "#222";
                context.fillRect(target.x, target.y, target.w, target.h);
              }
              context.strokeStyle = target.hit ? "#333" : "#00e5cc";
              context.lineWidth = 2;
              context.strokeRect(target.x, target.y, target.w, target.h);
              context.fillStyle = "#000b";
              context.fillRect(target.x, target.y + target.h - 17, target.w, 17);
              context.fillStyle = "#fff";
              context.font = "700 9px ui-monospace, monospace";
              context.fillText(`${index + 1}. ${target.name}`, target.x + 4, target.y + target.h - 5);
            });
          } else {
            for (let index = 0; index < targetCount; index += 1) {
              const zoneWidth = rect.width / targetCount;
              context.fillStyle = hitTargetsRef.current.includes(index) ? "#263246" : "#ff6a00";
              context.fillRect(index * zoneWidth + 4, 108, Math.max(12, zoneWidth - 8), 18);
              context.fillStyle = "#05080f";
              context.font = "700 10px ui-monospace, monospace";
              context.fillText(`${index + 1}`, index * zoneWidth + zoneWidth / 2 - 3, 121);
            }
          }
        }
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
  }, [squash, operatorMode, targetCount, ballSpeed, wallBounce, rallyGoal, paddleSize, videoWall, videoPack, activeVideoItems]);

  const moveFromPointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const state = stateRef.current;
    if (!canvas || !state || winner) return;
    const rect = getBoundingClientRectSafe(canvas);
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const player = pointerIds.current.get(event.pointerId) ?? (y < rect.height / 2 ? "top" : "bottom");
    if (configRef.current.mode === "ai" && player === "top") return;
    stateRef.current = { ...state, [player]: movePaddle(state[player], x, rect.width) };
  };

  const renderTokenButtons = (side: "top" | "bottom") => {
    const token = side === "top" ? topToken : bottomToken;
    const setToken = side === "top" ? setTopToken : setBottomToken;
    return <div className="token-row">{TOKEN_OPTIONS.map((choice) => <button type="button" key={choice} className={token === choice ? "token-choice selected" : "token-choice"} onClick={() => setToken(choice)}>{choice}</button>)}</div>;
  };

  return (
    <main className="pong-shell">
      <header className="pong-topbar"><Link href="/" className="pong-back"><ArrowLeft size={16} /> Hub</Link><div className="pong-brand"><img src={PACINPONG_LOGO} alt="PacinPlay" /><span>PACIN<span>PONG</span></span></div><button type="button" className="pong-audio" onClick={() => setSoundOn((value) => !value)} aria-label={soundOn ? "Mute PacinPong audio" : "Enable PacinPong audio"}>{soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></header>
      <section className="pong-intro"><div className="pong-eyebrow"><Zap size={14} /> MODULE 10 / KINETIC DEFENSE</div><h1>Hold the <strong>baseline.</strong></h1><p>PacinPong v2.0 adds an operator-controlled Squash wall trainer alongside local Versus play and Virtual Opponent practice.</p></section>
      <section className="pong-mode-panel">
        <div className="pong-mode-tabs" role="tablist" aria-label="PacinPong local match mode"><button type="button" className={mode === "pvp" ? "is-selected" : ""} onClick={() => setMode("pvp")}>Local 1-on-1</button><button type="button" className={mode === "ai" ? "is-selected" : ""} onClick={() => setMode("ai")}>Practice vs Virtual Opponent</button></div>
        {mode === "ai" ? <>
          <div className="pong-difficulty-row"><div><span className="pong-panel-kicker">VIRTUAL OPPONENT DIFFICULTY</span><strong>Choose the pressure profile.</strong></div><div className="pong-difficulty-options">{PONG_DIFFICULTIES.map((option) => <button type="button" key={option.level} className={difficulty === option.level ? "is-selected" : ""} onClick={() => setDifficulty(option.level)}><b>{option.level}</b><span>{option.name}</span></button>)}</div></div>
          <div className="pong-opponent-grid">{PACINPONG_OPPONENTS.map((opponent) => <button type="button" key={opponent.id} className={opponentId === opponent.id ? "pong-opponent-card is-selected" : "pong-opponent-card"} style={{ "--opponent-accent": opponent.accent } as React.CSSProperties} onClick={() => setOpponentId(opponent.id)}><span className="pong-opponent-art"><img src={opponent.image} alt="PacinPlay" /></span><span><strong>{opponent.name}</strong><small>{opponent.subtitle}</small></span><em>{opponentId === opponent.id ? "SELECTED" : "SELECT"}</em></button>)}</div>
          <p className="pong-selected-copy">{selectedOpponent.description} {PONG_DIFFICULTIES.find((option) => option.level === difficulty)?.description}</p>
        </> : <p className="pong-mode-copy">Both operators play on this device. The upper and lower halves remain independently draggable, including simultaneous touch pointers.</p>}
      </section>
      <section className="pong-setup-row">
        <label className="pong-player-card bottom-card"><span>LOWER OPERATOR</span><input value={bottomName} maxLength={18} autoComplete="nickname" onChange={(event) => setBottomName(event.target.value)} onBlur={() => { if (!bottomName.trim()) setBottomName("Operator 1"); }} />{renderTokenButtons("bottom")}</label>
        <div className="pong-vs">VS</div>
        <label className="pong-player-card top-card"><span>{mode === "ai" ? "UPPER AI OPERATOR" : "UPPER OPERATOR"}</span><input value={mode === "ai" ? selectedOpponent.name : topName} maxLength={18} autoComplete="nickname" disabled={mode === "ai"} onChange={(event) => setTopName(event.target.value)} onBlur={() => { if (mode !== "ai" && !topName.trim()) setTopName("Operator 2"); }} />{mode === "ai" ? <span className="pong-ai-note">{selectedOpponent.subtitle}</span> : renderTokenButtons("top")}</label>
      </section>
      <section className="pong-scoreboard"><div><span>{mode === "ai" ? selectedOpponent.name : `${topToken} ${topName || "Operator 2"}`}</span><b>{scores.top}</b></div><div className="pong-score-divider">FIRST TO {SCORE_LIMIT}</div><div><b>{scores.bottom}</b><span>{bottomName || "Operator 1"} {bottomToken}</span></div></section>
      <section className="pong-operator-panel"><button type="button" className="pong-operator-toggle" onClick={() => setOperatorOpen((open) => !open)}><span>OPERATOR · {operatorMode === "squash" ? "SQUASH VIDEO WALL" : "MATCH SETTINGS"}</span><span>{operatorOpen ? "−" : "+"}</span></button>{operatorOpen && <div className="pong-operator-grid"><label>Mode<select value={operatorMode} onChange={(event) => { const next = event.target.value as OperatorMode; setOperatorMode(next); setSquash(next === "squash"); }}><option value="versus">Versus · Duel</option><option value="squash">Squash · PacinFIT Video Wall</option></select></label><label>Video pack<select value={videoPack} onChange={(event) => setVideoPack(event.target.value as VideoPack)}><option value="stretch">Stretch · Cool Down</option><option value="strength">Strength · Workout</option><option value="warm">Warm Up</option><option value="mix">Mix · All 22</option></select></label><label>Video targets<select value={targetCount} onChange={(event) => setTargetCount(Number(event.target.value))}><option value={3}>3 videos</option><option value={5}>5 videos</option><option value={7}>7 videos</option></select></label><label>Video wall<select value={videoWall ? "on" : "off"} onChange={(event) => setVideoWall(event.target.value === "on")}><option value="on">On · looping clips</option><option value="off">Off · target zones</option></select></label><label>Ball speed<select value={ballSpeed} onChange={(event) => setBallSpeed(event.target.value as BallSpeed)}><option value="slow">Slow · Learn</option><option value="med">Med · Train</option><option value="fast">Fast · Pro</option><option value="ramp">Ramp · Accel</option></select></label><label>Wall bounce<select value={wallBounce} onChange={(event) => setWallBounce(event.target.value as WallBounce)}><option value="real">Real · Angle</option><option value="sticky">Sticky · Control</option></select></label><label>Rally goal<input type="number" min={3} max={50} value={rallyGoal} onChange={(event) => setRallyGoal(Math.max(3, Math.min(50, Number(event.target.value) || 3)))} /></label><label>Paddle size<select value={paddleSize} onChange={(event) => setPaddleSize(event.target.value as PaddleSize)}><option value="large">Large</option><option value="med">Medium</option><option value="small">Small · Pro</option></select></label></div>}</section>
      <section className="pong-stage-wrap"><div className="pong-stage-label"><span>PORTRAIT ARENA / {squash ? (videoWall ? "SQUASH VIDEO WALL" : "SQUASH TRAINING") : mode === "ai" ? "VIRTUAL OPPONENT PRACTICE" : "MULTI-TOUCH"}</span><small>{winner ? "MATCH COMPLETE" : squash ? `${videoPack.toUpperCase()} PACK · ${targetCount} TARGETS` : mode === "ai" ? `${selectedOpponent.name.toUpperCase()} / LEVEL ${difficulty}` : "NET: LOCAL"}</small></div><button type="button" className={squash ? "pong-squash-toggle is-selected" : "pong-squash-toggle"} onClick={() => { const next = !squash; setSquash(next); setOperatorMode(next ? "squash" : "versus"); }}>{squash ? "SQUASH ON · VIDEO WALL" : "ENABLE SQUASH WALLS"}</button><canvas ref={canvasRef} className="pong-canvas" onPointerDown={(event) => { const rect = getBoundingClientRectSafe(event.currentTarget); const isTop = event.clientY - rect.top < rect.height / 2; if (configRef.current.mode === "ai" && isTop) return; pointerIds.current.set(event.pointerId, isTop ? "top" : "bottom"); event.currentTarget.setPointerCapture(event.pointerId); moveFromPointer(event); }} onPointerMove={moveFromPointer} onPointerUp={(event) => pointerIds.current.delete(event.pointerId)} onPointerCancel={(event) => pointerIds.current.delete(event.pointerId)} aria-label="PacinPong local two-player touch arena" />{videoWall && <div className="pong-video-bank" aria-hidden="true">{activeVideoItems.map((item) => <video key={item.name} ref={(node) => { videoRefs.current[item.name] = node; }} src={item.src} muted loop playsInline autoPlay preload="auto" onCanPlay={(event) => { event.currentTarget.play().catch(() => undefined); }} />)}</div>}</section>
      <div className={winner ? "pong-status winner" : "pong-status"}><CircleDot size={16} /> {status}</div>
      <div className="pong-actions"><button type="button" onClick={resetGame}><RotateCcw size={16} /> Reset match</button><span>{mode === "ai" ? `Drag the lower shield. ${selectedOpponent.name} controls the upper line.` : "Drag top and bottom shields independently."}</span></div>
    </main>
  );
}
