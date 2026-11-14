import { BOARD_THEMES, PIECE_STYLES, type BoardThemeId, type PieceStyleId } from "../../../shared/pieceStyles";

type ChessVisualControlsProps = {
  pieceStyle: PieceStyleId;
  boardTheme: BoardThemeId;
  onPieceStyleChange: (style: PieceStyleId) => void;
  onBoardThemeChange: (theme: BoardThemeId) => void;
};

const pieceGroups: Array<{ title: string; note?: string; ids: PieceStyleId[] }> = [
  { title: "Recommended", note: "Distinct Bishop vs Pawn", ids: ["marble", "wood3", "wire", "staunton"] },
  { title: "Industrial & Modern", ids: ["steel", "ceramic", "holo", "solid", "bold", "classic"] },
];

const boardGroups: Array<{ title: string; ids: BoardThemeId[] }> = [
  { title: "Classic Boards", ids: ["traditional", "optimal", "futuristic", "dark"] },
  { title: "Industrial Boards", ids: ["dark", "steel", "concrete", "glass"] },
  { title: "Country Flag Boards", ids: ["jam", "can", "guy", "por", "ant", "sco", "nig", "bra", "gha", "usa"] },
];

export default function ChessVisualControls({ pieceStyle, boardTheme, onPieceStyleChange, onBoardThemeChange }: ChessVisualControlsProps) {
  return (
    <section className="chess-visual-controls clean-chess-controls" aria-label="Chess appearance controls">
      <div className="visual-control-heading">
        <strong>Appearance Matrix</strong>
        <span>Local preference · offline safe</span>
      </div>
      <div className="visual-control-label">Piece Design</div>
      {pieceGroups.map((group) => (
        <div className="visual-control-category" key={group.title}>
          <div className="visual-control-category-title">
            <span>{group.title}</span>
            {group.note ? <small>{group.note}</small> : null}
          </div>
          <div className="style-buttons clean-style-grid" role="group" aria-label={`${group.title} piece designs`}>
            {group.ids.map((id) => {
              const style = PIECE_STYLES[id];
              return (
                <button key={id} type="button" className={`style-btn clean-style-btn style-${id} ${pieceStyle === id ? "is-active" : ""}`} onClick={() => onPieceStyleChange(id)} title={style.description} aria-pressed={pieceStyle === id}>
                  <span className="style-btn-name">{style.name}</span>
                  <small>{style.description}</small>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="visual-control-label">Board Design</div>
      {boardGroups.map((group) => (
        <div className="visual-control-category" key={group.title}>
          <div className="visual-control-category-title"><span>{group.title}</span><small>{group.ids.length} options</small></div>
          <div className="style-buttons clean-board-grid" role="group" aria-label={group.title}>
            {group.ids.map((id) => {
              const theme = BOARD_THEMES[id];
              return (
                <button key={id} type="button" className={`style-btn clean-style-btn board-theme-btn theme-${id} ${boardTheme === id ? "is-active" : ""}`} onClick={() => onBoardThemeChange(id)} title={theme.description} aria-pressed={boardTheme === id}>
                  <span className="theme-swatch" aria-hidden="true" />
                  <span className="style-btn-name">{theme.name}</span>
                  <small>{theme.description}</small>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

export { type ChessVisualControlsProps };
