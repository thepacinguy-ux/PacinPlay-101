import { ArrowLeft, RotateCcw } from "lucide-react";
import { useLocation } from "wouter";
import { getPacingOsModule } from "@shared/pacingOsModuleMap";

type PacingOsHeaderProps = {
  moduleKey: string;
  status?: string;
  backTo?: string;
  onReset?: () => void;
  logoSrc?: string;
};

export default function PacingOsHeader({ moduleKey, status, backTo = "/", onReset, logoSrc }: PacingOsHeaderProps) {
  const [, navigate] = useLocation();
  const module = getPacingOsModule(moduleKey);

  return (
    <header className="pacing-os-header">
      <button type="button" className="pacing-os-back" onClick={() => navigate(backTo)} aria-label="Back to PacinGuy Universe">
        <ArrowLeft size={16} />
      </button>
      {logoSrc ? <img className="pacing-os-logo" src={logoSrc} alt="PacinGuy Productions- PcinGame Universe" /> : <span className="pacing-os-hex" style={{ borderColor: module.col, color: module.col }} aria-hidden="true">{module.sym}</span>}
      <div className="pacing-os-header-text">
        <strong>{module.k.toUpperCase()} // {module.cat}</strong>
        <span>PACINGUY OS · TACTICAL MODULE · v1.4.2 · SECURE</span>
        {status && <small>{status}</small>}
      </div>
      <span className="pacing-os-status"><i /> OS</span>
      {onReset && <button type="button" className="pacing-os-reset" onClick={onReset} aria-label={`Reset ${module.k}`}><RotateCcw size={14} /></button>}
    </header>
  );
}
