import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useMemo, useState } from "react";
import { ArrowLeft, Crosshair, RotateCcw } from "lucide-react";
import { useLocation } from "wouter";
import {
  DEFAULT_STYLUS_CALIBRATION,
  readStylusCalibration,
  resetStylusCalibration,
  writeStylusCalibration,
} from "@/lib/stylusCalibration";

const TARGETS = [
  { x: 50, y: 50, label: "Centre target" },
  { x: 14, y: 14, label: "Top-left target" },
  { x: 86, y: 14, label: "Top-right target" },
  { x: 14, y: 86, label: "Bottom-left target" },
  { x: 86, y: 86, label: "Bottom-right target" },
] as const;

export default function StylusPointerReset() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState(0);
  const [samples, setSamples] = useState<Array<{ dx: number; dy: number }>>([]);
  const [saved, setSaved] = useState(() => readStylusCalibration().ox !== 0 || readStylusCalibration().oy !== 0);
  const target = TARGETS[step];
  const progress = useMemo(() => `${step} of ${TARGETS.length}`, [step]);

  const tapTarget = (event: React.PointerEvent<HTMLButtonElement>) => {
    const stage = event.currentTarget.parentElement;
    if (!stage) return;
    const rect = getBoundingClientRectSafe(stage);
    const expectedX = rect.left + rect.width * target.x / 100;
    const expectedY = rect.top + rect.height * target.y / 100;
    const next = [...samples, { dx: expectedX - event.clientX, dy: expectedY - event.clientY }];
    if (step < TARGETS.length - 1) {
      setSamples(next);
      setStep(step + 1);
      return;
    }
    const average = next.reduce((sum, item) => ({ dx: sum.dx + item.dx, dy: sum.dy + item.dy }), { dx: 0, dy: 0 });
    const calibration = {
      ox: (average.dx / next.length / rect.width) * 800,
      oy: (average.dy / next.length / rect.height) * 520,
      scale: DEFAULT_STYLUS_CALIBRATION.scale,
    };
    writeStylusCalibration(calibration);
    setSamples([]);
    setStep(0);
    setSaved(Math.abs(calibration.ox) > 0.01 || Math.abs(calibration.oy) > 0.01);
  };

  const reset = () => {
    resetStylusCalibration();
    setSamples([]);
    setStep(0);
    setSaved(false);
  };

  return (
    <main className="stylus-reset-page">
      <header className="stylus-reset-header">
        <button type="button" className="stylus-reset-back" onClick={() => navigate("/")} aria-label="Back to PacinPlay"><ArrowLeft size={18} /> Back</button>
        <div><span>DEVICE SETUP</span><h1>Stylus Pointer Reset</h1></div>
      </header>
      <section className="stylus-reset-card" aria-labelledby="stylus-reset-title">
        <div className="stylus-reset-intro">
          <Crosshair size={30} aria-hidden="true" />
          <div>
            <h2 id="stylus-reset-title">Tap the centre of the target to realign your stylus pointer</h2>
            <p>Use your finger or stylus. The calibration is saved on this device and applies immediately to drawing and writing modules.</p>
          </div>
        </div>
        <div className="stylus-reset-stage" aria-label={`${target.label}, step ${step + 1} of ${TARGETS.length}`}>
          <div className="stylus-reset-crosshair" aria-hidden="true" />
          <button type="button" className="stylus-reset-target" style={{ left: `${target.x}%`, top: `${target.y}%` }} onPointerUp={tapTarget} aria-label={`Tap ${target.label}`}>
            <span /><i />
          </button>
        </div>
        <div className="stylus-reset-status"><strong>{target.label}</strong><span>{progress}</span>{saved && <em>Saved on this device</em>}</div>
        <button type="button" className="stylus-reset-default" onClick={reset}><RotateCcw size={17} /> Reset to Default</button>
      </section>
    </main>
  );
}
