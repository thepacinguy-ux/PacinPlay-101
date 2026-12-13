import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GripVertical, PanelTopClose, PanelTopOpen } from "lucide-react";
import { BOARD_THEMES, PIECE_STYLES, type BoardThemeId, type PieceStyleId } from "../../../shared/pieceStyles";

type PanelId = "pieces" | "boards";
type Position = { x: number; y: number };
type DragState = { pointerId: number; offsetX: number; offsetY: number };

type ChessFloatingControlsProps = {
  pieceStyle: PieceStyleId;
  boardTheme: BoardThemeId;
  onPieceStyleChange: (style: PieceStyleId) => void;
  onBoardThemeChange: (theme: BoardThemeId) => void;
};

const STORAGE_KEY = "pacinplay:chess:floating-controls";
const PANEL_SIZE = { pieces: { width: 304, height: 380 }, boards: { width: 304, height: 420 } } as const;
const pieceGroups: Array<{ title: string; note?: string; ids: PieceStyleId[] }> = [
  { title: "Recommended", note: "Distinct Bishop vs Pawn", ids: ["marble", "wood3", "wire", "staunton"] },
  { title: "Industrial & Modern", ids: ["steel", "ceramic", "holo", "solid", "bold", "classic"] },
];
const boardGroups: Array<{ title: string; ids: BoardThemeId[] }> = [
  { title: "Classic Boards", ids: ["traditional", "optimal", "futuristic", "dark"] },
  { title: "Industrial Boards", ids: ["dark", "steel", "concrete", "glass"] },
  { title: "Country Flag Boards", ids: ["jam", "can", "guy", "por", "ant", "sco", "nig", "bra", "gha", "usa"] },
];

function viewport() {
  return { width: window.innerWidth, height: window.innerHeight };
}

function clampPosition(panel: PanelId, position: Position): Position {
  const size = PANEL_SIZE[panel];
  const view = viewport();
  return {
    x: Math.min(Math.max(8, position.x), Math.max(8, view.width - size.width - 8)),
    y: Math.min(Math.max(70, position.y), Math.max(70, view.height - Math.min(size.height, view.height - 78) - 8)),
  };
}

function defaultPositions(): Record<PanelId, Position> {
  const view = viewport();
  return {
    pieces: clampPosition("pieces", { x: 8, y: 78 }),
    boards: clampPosition("boards", { x: view.width - PANEL_SIZE.boards.width - 8, y: view.width < 700 ? 286 : 78 }),
  };
}

function readPositions(): Record<PanelId, Position> {
  const fallback = defaultPositions();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return fallback;
    return {
      pieces: typeof raw.pieces?.x === "number" && typeof raw.pieces?.y === "number" ? clampPosition("pieces", raw.pieces) : fallback.pieces,
      boards: typeof raw.boards?.x === "number" && typeof raw.boards?.y === "number" ? clampPosition("boards", raw.boards) : fallback.boards,
    };
  } catch {
    return fallback;
  }
}

export default function ChessFloatingControls({ pieceStyle, boardTheme, onPieceStyleChange, onBoardThemeChange }: ChessFloatingControlsProps) {
  const [positions, setPositions] = useState<Record<PanelId, Position>>(readPositions);
  const [collapsed, setCollapsed] = useState<Record<PanelId, boolean>>({ pieces: true, boards: true });
  const panelRefs = useRef<Record<PanelId, HTMLElement | null>>({ pieces: null, boards: null });
  const dragRef = useRef<Record<PanelId, DragState | null>>({ pieces: null, boards: null });

  useEffect(() => {
    const handleResize = () => setPositions((current) => ({ pieces: clampPosition("pieces", current.pieces), boards: clampPosition("boards", current.boards) }));
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const persistPositions = (next: Record<PanelId, Position>) => {
    setPositions(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* offline storage can be unavailable */ }
  };

  const startDrag = (panel: PanelId, event: ReactPointerEvent<HTMLDivElement>) => {
    const element = panelRefs.current[panel];
    if (!element) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const rect = getBoundingClientRectSafe(element);
    dragRef.current[panel] = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
  };

  const moveDrag = (panel: PanelId, event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current[panel];
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const next = { ...positions, [panel]: clampPosition(panel, { x: event.clientX - drag.offsetX, y: event.clientY - drag.offsetY }) };
    persistPositions(next);
  };

  const stopDrag = (panel: PanelId, event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current[panel];
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    dragRef.current[panel] = null;
  };

  const resetPanel = (panel: PanelId) => persistPositions({ ...positions, [panel]: defaultPositions()[panel] });

  const renderPanel = (panel: PanelId) => {
    const isPieces = panel === "pieces";
    return (
      <section
        key={panel}
        ref={(element) => { panelRefs.current[panel] = element; }}
        className={`chess-floating-panel chess-floating-${panel}`}
        style={{ left: `${positions[panel].x}px`, top: `${positions[panel].y}px` }}
        aria-label={isPieces ? "Floating chess piece controls" : "Floating chess board controls"}
      >
        <div
          className={`chess-floating-header ${isPieces ? "is-orange" : "is-blue"}`}
          role="button"
          tabIndex={0}
          onPointerDown={(event) => startDrag(panel, event)}
          onPointerMove={(event) => moveDrag(panel, event)}
          onPointerUp={(event) => stopDrag(panel, event)}
          onPointerCancel={(event) => stopDrag(panel, event)}
          onDoubleClick={() => resetPanel(panel)}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              const delta = event.key === "ArrowLeft" ? { x: -16, y: 0 } : event.key === "ArrowRight" ? { x: 16, y: 0 } : event.key === "ArrowUp" ? { x: 0, y: -16 } : { x: 0, y: 16 };
              persistPositions({ ...positions, [panel]: clampPosition(panel, { x: positions[panel].x + delta.x, y: positions[panel].y + delta.y }) });
            }
          }}
        >
          <span><GripVertical size={14} aria-hidden="true" /> {isPieces ? "PIECES" : "BOARD"} · Drag Me</span>
          <button type="button" className="chess-floating-collapse" onPointerDown={(event) => event.stopPropagation()} onClick={() => setCollapsed((current) => ({ ...current, [panel]: !current[panel] }))} aria-label={`${collapsed[panel] ? "Expand" : "Collapse"} ${isPieces ? "piece" : "board"} panel`} title={collapsed[panel] ? "Expand panel" : "Collapse panel"}>
            {collapsed[panel] ? <PanelTopOpen size={14} aria-hidden="true" /> : <PanelTopClose size={14} aria-hidden="true" />}
          </button>
        </div>
        {!collapsed[panel] && <div className="chess-floating-body">
          {isPieces ? <>
            <div className="chess-floating-note">5+ distinct designs · Bishop ≠ Pawn</div>
            {pieceGroups.map((group) => <div className="chess-floating-group" key={group.title}><div className="chess-floating-group-title"><span>{group.title}</span>{group.note ? <small>{group.note}</small> : null}</div><div className="chess-floating-grid chess-floating-piece-grid">{group.ids.map((id) => <button key={id} type="button" className={`chess-floating-pill ${pieceStyle === id ? "is-active" : ""}`} onClick={() => onPieceStyleChange(id)} aria-pressed={pieceStyle === id} title={PIECE_STYLES[id].description}>{PIECE_STYLES[id].name}<small>{PIECE_STYLES[id].description}</small></button>)}</div></div>)}
          </> : <>
            {boardGroups.map((group) => <div className="chess-floating-group" key={group.title}><div className="chess-floating-group-title"><span>{group.title}</span><small>{group.ids.length} options</small></div><div className="chess-floating-grid chess-floating-board-grid">{group.ids.map((id) => <button key={id} type="button" className={`chess-floating-pill board-pill theme-${id} ${boardTheme === id ? "is-active" : ""}`} onClick={() => onBoardThemeChange(id)} aria-pressed={boardTheme === id} title={BOARD_THEMES[id].description}><span className="chess-floating-swatch" aria-hidden="true" />{BOARD_THEMES[id].name}<small>{BOARD_THEMES[id].description}</small></button>)}</div></div>)}
          </>}
        </div>}
      </section>
    );
  };

  return <div className="chess-floating-controls" aria-label="Draggable chess appearance controls">{renderPanel("pieces")}{renderPanel("boards")}</div>;
}

export { type ChessFloatingControlsProps };
