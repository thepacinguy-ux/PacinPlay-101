import { BOARD_THEMES, PIECE_STYLES, type BoardThemeId, type PieceStyleId } from "../../../shared/pieceStyles";

type ChessVisualControlsProps = {
  pieceStyle: PieceStyleId;
  boardTheme: BoardThemeId;
  onPieceStyleChange: (style: PieceStyleId) => void;
  onBoardThemeChange: (theme: BoardThemeId) => void;
};

export default function ChessVisualControls({ pieceStyle, boardTheme, onPieceStyleChange, onBoardThemeChange }: ChessVisualControlsProps) {
  return (
    <section className="chess-visual-controls" aria-label="Chess appearance controls">
      <div className="chess-visual-group">
        <span className="style-label">Piece Design:</span>
        <div className="style-buttons" role="group" aria-label="Piece design">
          {Object.values(PIECE_STYLES).map((style) => (
            <button key={style.id} type="button" className={`style-btn ${pieceStyle === style.id ? "is-active" : ""}`} onClick={() => onPieceStyleChange(style.id)} title={style.description} aria-pressed={pieceStyle === style.id}>
              {style.name}
            </button>
          ))}
        </div>
      </div>
      <div className="chess-visual-group">
        <span className="style-label">Board Design:</span>
        <div className="style-buttons" role="group" aria-label="Board design">
          {Object.values(BOARD_THEMES).map((theme) => (
            <button key={theme.id} type="button" className={`style-btn board-theme-btn theme-${theme.id} ${boardTheme === theme.id ? "is-active" : ""}`} onClick={() => onBoardThemeChange(theme.id)} title={theme.description} aria-pressed={boardTheme === theme.id}>
              {theme.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export { type ChessVisualControlsProps };
