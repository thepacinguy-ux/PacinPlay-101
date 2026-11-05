import { useMemo, useState } from "react";
import type { KingState } from "@shared/pacinKing";

type SeatSelectProps = { seats: KingState["seats"]; selected: number | null; onSit: (id: number) => void; onClose?: () => void };
export function SeatSelect({ seats, selected, onSit, onClose }: SeatSelectProps) {
  const [preview, setPreview] = useState<number | null>(selected);
  const selectedSeat = useMemo(() => seats.find((seat) => seat.id === preview), [preview, seats]);
  return <section className="seat-select-panel" aria-label="Choose your seat">
    <div className="seat-select-heading"><div><span className="eyebrow">BEFORE FIRST HAND</span><h2>Choose Your Seat</h2><p>Where do you want to sit? Faces stay visible from every seat.</p></div>{onClose && <button className="seat-close" onClick={onClose}>CLOSE</button>}</div>
    <div className="seat-select-grid">{seats.map((seat) => <button key={seat.id} className={`seat-select-card ${seat.claimed ? "occupied" : "empty"} ${preview === seat.id ? "selected" : ""}`} onClick={() => !seat.claimed && setPreview(seat.id)} disabled={seat.claimed}>
      <span className="seat-select-face">{seat.claimed ? "◉‿◉" : "○"}</span><b>SEAT {seat.id + 1}</b><small>{seat.claimed ? seat.name : seat.id === 0 ? "Early position" : seat.id === seats.length - 1 ? "Button side" : "Balanced view"}</small><em>{seat.claimed ? "OCCUPIED" : "EMPTY · SELECT"}</em>
    </button>)}</div>
    <div className="seat-select-confirm">{selectedSeat ? <><b>SEAT {selectedSeat.id + 1} · {selectedSeat.id === 0 ? "EARLY" : selectedSeat.id === seats.length - 1 ? "BUTTON SIDE" : "MIDDLE"}</b><span>Good view of the live Virtual Opponent faces.</span><button onClick={() => onSit(selectedSeat.id)}>SIT HERE · LOCK SEAT</button></> : <span>Tap an empty seat to preview it.</span>}</div>
  </section>;
}
