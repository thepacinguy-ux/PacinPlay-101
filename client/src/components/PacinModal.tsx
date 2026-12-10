import { useEffect, useRef, useState } from "react";

type ConfirmRequest = {
  kind: "confirm";
  subtitle: string;
  body: string;
  confirmLabel?: string;
  resolve: (accepted: boolean) => void;
};

type PromptRequest = {
  kind: "prompt";
  subtitle: string;
  body: string;
  initialValue: string;
  resolve: (value: string | null) => void;
};

type ModalRequest = ConfirmRequest | PromptRequest;

let openModal: ((request: ModalRequest) => void) | null = null;

export function pacinConfirm(body: string, subtitle = "Are you sure?", confirmLabel = "Delete"): Promise<boolean> {
  return new Promise((resolve) => {
    if (openModal) openModal({ kind: "confirm", subtitle, body, confirmLabel, resolve });
    else resolve(false);
  });
}

export function pacinPrompt(body: string, subtitle = "Enter a name", initialValue = ""): Promise<string | null> {
  return new Promise((resolve) => {
    if (openModal) openModal({ kind: "prompt", subtitle, body, initialValue, resolve });
    else resolve(null);
  });
}

export function PacinModalHost() {
  const [request, setRequest] = useState<ModalRequest | null>(null);
  const [inputValue, setInputValue] = useState("");
  const requestRef = useRef<ModalRequest | null>(null);
  const cancelRequest = (current: ModalRequest | null) => {
    if (!current) return;
    if (current.kind === "prompt") current.resolve(null);
    else current.resolve(false);
  };

  useEffect(() => {
    openModal = (next) => {
      cancelRequest(requestRef.current);
      requestRef.current = next;
      setInputValue(next.kind === "prompt" ? next.initialValue : "");
      setRequest(next);
    };
    return () => {
      openModal = null;
      cancelRequest(requestRef.current);
      requestRef.current = null;
    };
  }, []);

  if (!request) return null;

  const finish = (value: boolean | string | null) => {
    if (request.kind === "prompt") request.resolve(typeof value === "string" && value.trim() ? value.trim() : null);
    else request.resolve(value === true);
    requestRef.current = null;
    setRequest(null);
  };

  return <div className="pacin-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) finish(false); }}>
    <section className="pacin-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="pacin-confirm-title" aria-describedby="pacin-confirm-body">
      <div className="pacin-confirm-kicker">PacinPlay</div>
      <h2 id="pacin-confirm-title">{request.subtitle}</h2>
      <p id="pacin-confirm-body">{request.body}</p>
      {request.kind === "prompt" && <input autoFocus className="pacin-confirm-input" value={inputValue} onChange={(event) => setInputValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") finish(inputValue); }} />}
      <div className="pacin-confirm-actions">
        <button type="button" className="pacin-confirm-cancel" onClick={() => finish(false)}>Cancel</button>
        <button type="button" className="pacin-confirm-delete" onClick={() => finish(request.kind === "prompt" ? inputValue : true)}>{request.kind === "prompt" ? "OK" : request.confirmLabel || "Delete"}</button>
      </div>
    </section>
  </div>;
}
