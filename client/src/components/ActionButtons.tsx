import { useCallback } from "react";
import type { KingAction } from "@shared/pacinKing";

type ActionButtonsProps = {
  canAct: boolean;
  callAmount: number;
  betAmount: number;
  onAction: (action: KingAction, amount?: number) => void;
  onBetChange: (value: number) => void;
  onDeal: () => void;
  canDeal: boolean;
  dealLabel: string;
  onClear: () => void;
};

function tap() {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(10);
  try {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.frequency.value = 720; gain.gain.value = 0.035; osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.045);
  } catch { /* audio is optional */ }
}

export function ActionButtons({ canAct, callAmount, betAmount, onAction, onBetChange, onDeal, canDeal, dealLabel, onClear }: ActionButtonsProps) {
  const fire = useCallback((action: KingAction, amount?: number) => { tap(); onAction(action, amount); }, [onAction]);
  return <div className="base-action-controls">
    <div className="base-turn-banner">{canAct ? "YOUR TURN · SEAT LOCKED" : "WAITING · DEAL A HAND OR ADVANCE THE STREET"}</div>
    <div className="base-main-actions">
      <button className="base-action fold" disabled={!canAct} onClick={() => fire("fold")}>✋<span>FOLD</span></button>
      <button className="base-action check" disabled={!canAct || callAmount > 0} onClick={() => fire("check")}>✓<span>{callAmount > 0 ? `CALL ${callAmount} ⭐` : "CHECK"}</span></button>
      <button className="base-action bet" disabled={!canAct} onClick={() => fire(betAmount > callAmount ? "raise" : "bet", betAmount)}>◆<span>{betAmount > callAmount ? "RAISE" : "BET"}</span></button>
      <button className="base-action allin" disabled={!canAct} onClick={() => fire("allIn")}>🔥<span>ALL-IN</span></button>
    </div>
    <div className="base-bet-controls">
      <div className="base-chip-buttons" aria-label="Bet chip denominations">{[10,25,50,100,500].map((value) => <button key={value} className={`mini-chip chip-${value}`} onClick={() => { tap(); onBetChange(betAmount + value); }} aria-label={`Add ${value} play chips`}>{value}</button>)}</div>
      <label className="base-bet-slider">BET: <b>{betAmount} ⭐</b><input type="range" min="10" max="1000" step="10" value={betAmount} onChange={(event) => onBetChange(Number(event.target.value))} /></label>
      <button className="base-utility-button" onClick={onClear}>CLEAR</button>
      <button className="base-utility-button deal" disabled={!canDeal} onClick={() => { tap(); onDeal(); }}>{dealLabel}</button>
    </div>
  </div>;
}
