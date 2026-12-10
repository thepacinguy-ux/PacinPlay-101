import { useEffect, useRef, useState } from "react";

type ModalRequest = {
  subtitle: string;
  body: string;
  resolve: (accepted: boolean) => void;
};

let openModal: ((request: ModalRequest) => void) | null = null;

export function pacinConfirm(body: string, subtitle = "Are you sure?"): Promise<boolean> {
  return new Promise((resolve) => {
    if (openModal) openModal({ subtitle, body, resolve });
    else resolve(false);
  });
}

export function PacinModalHost() {
  const [request, setRequest] = useState<ModalRequest | null>(null);
  const requestRef = useRef<ModalRequest | null>(null);
  useEffect(() => {
    openModal = (next) => { requestRef.current?.resolve(false); requestRef.current = next; setRequest(next); };
    return () => { openModal = null; requestRef.current?.resolve(false); };
  }, []);
  if (!request) return null;
  const finish = (accepted: boolean) => { request.resolve(accepted); requestRef.current = null; setRequest(null); };
  return <div className="pacin-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) finish(false); }}>
    <section className="pacin-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="pacin-confirm-title" aria-describedby="pacin-confirm-body">
      <div className="pacin-confirm-kicker">PacinPlay</div>
      <h2 id="pacin-confirm-title">{request.subtitle}</h2>
      <p id="pacin-confirm-body">{request.body}</p>
      <div className="pacin-confirm-actions"><button type="button" className="pacin-confirm-cancel" onClick={() => finish(false)}>Cancel</button><button type="button" className="pacin-confirm-delete" onClick={() => finish(true)}>Delete</button></div>
    </section>
  </div>;
}
