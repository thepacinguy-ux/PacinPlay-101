import { useEffect, useRef, useState } from "react";
import TextToolbar from "@/components/TextToolbar";
import ReadAloudControls from "@/components/ReadAloudControls";

type LargeTextBoxProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  listMode?: "checklist" | "numbered" | "alphabetical" | "normal";
  onListModeChange?: () => void;
  inputRef?: { current: HTMLTextAreaElement | null };
}

export default function LargeTextBox({ value, onChange, placeholder = "Type here...", ariaLabel = "Large text editor", className = "", listMode, onListModeChange, inputRef: externalInputRef }: LargeTextBoxProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toolbarRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });

  useEffect(() => {
    inputRef.current?.setSelectionRange(selection.start, selection.end);
  }, [selection]);

  const focusAt = (position: number, scroll: "top" | "bottom" | "none") => {
    const next = Math.max(0, Math.min(value.length, position));
    setSelection({ start: next, end: next });
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      if (scroll === "top") scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      if (scroll === "bottom") scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    });
  };

  const controls = <div className="large-text-box-controls" aria-label="Text navigation controls">
    <button type="button" onClick={() => focusAt(0, "top")}>↑ TOP</button>
    <button type="button" onClick={() => focusAt(value.length, "none")}>END ↓</button>
    <button type="button" onClick={() => focusAt(value.length, "bottom")}>BOTTOM ↓↓</button>
  </div>;

  return <div className={`large-text-box ${className}`}>
    <TextToolbar targetRef={toolbarRef} value={value} onChange={onChange} listMode={listMode} onListModeChange={onListModeChange} label="Text tools" />
    <ReadAloudControls text={value} label="Read Aloud" />
    {controls}
    <div ref={scrollRef} className="large-text-box-scroll">
      <textarea
        ref={(node) => { inputRef.current = node; toolbarRef.current = node; if (externalInputRef) externalInputRef.current = node; }}
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onSelect={(event) => setSelection({ start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd })}
        placeholder={placeholder}
        rows={9}
      />
    </div>
    {controls}
  </div>;
}
