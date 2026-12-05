import {
  PACINBREATHE_LOGO,
  PACINBOUNCE_LOGO,
  PACIN_CHESS_ICON,
  PACINDOODLE_LOGO,
  PACINFLOW_LOGO,
  PACINGLEICH_LOGO,
  PACINGRID_LOGO,
  PACINMEMO_LOGO,
  PACINPOP_LOGO,
  PACINPULSE_LOGO,
  PACINSCRIBE_LOGO,
  PACINTRACK_LOGO,
} from "@/const";

const ROWS = [
  ["PacinGleich", PACINGLEICH_LOGO],
  ["PacinGrid", PACINGRID_LOGO],
  ["PacinChess", PACIN_CHESS_ICON],
  ["PacinPop", PACINPOP_LOGO],
  ["PacinBounce", PACINBOUNCE_LOGO],
  ["PacinBreathe", PACINBREATHE_LOGO],
  ["PacinDoodle", PACINDOODLE_LOGO],
  ["PacinFlow", PACINFLOW_LOGO],
  ["PacinMemo", PACINMEMO_LOGO],
  ["PacinPulse", PACINPULSE_LOGO],
  ["PacinScribe", PACINSCRIBE_LOGO],
  ["PacinTrack", PACINTRACK_LOGO],
] as const;

export default function TouchIsolation() {
  return (
    <main style={{ minHeight: "100vh", padding: 24, background: "#fff", color: "#111", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ margin: "0 0 8px", fontSize: 24 }}>Touch Isolation</h1>
      <p style={{ margin: "0 0 18px" }}>Plain controls only. Tap any row to show its alert.</p>
      <div style={{ display: "grid", gap: 10, maxWidth: 520 }}>
        {ROWS.map(([name, image]) => (
          <button
            key={name}
            type="button"
            onClick={() => window.alert(name)}
            style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 76, padding: 8, border: "1px solid #bbb", borderRadius: 8, background: "#fafafa", color: "#111", textAlign: "left", font: "inherit" }}
          >
            <img src={image} alt="" width={60} height={60} loading="lazy" style={{ display: "block", objectFit: "cover", borderRadius: 6, background: "#222" }} />
            <span>{name}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
