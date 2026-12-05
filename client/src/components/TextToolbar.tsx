import { useRef, useState } from "react";
import { Clipboard, Copy, Scissors, RotateCcw, RotateCw, Trash2, CheckSquare, ChevronDown } from "lucide-react";

type TextTarget = HTMLInputElement | HTMLTextAreaElement | HTMLDivElement;
type Props = {
  targetRef: { current: TextTarget | null };
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
};

const isFormField = (target: TextTarget): target is HTMLInputElement | HTMLTextAreaElement => target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

export default function TextToolbar({ targetRef, value, onChange, label = "Text tools" }: Props) {
  const [open, setOpen] = useState(false);
  const history = useRef<string[]>([]);
  const future = useRef<string[]>([]);
  const focusTarget = () => { const target = targetRef.current; if (target) { target.focus(); return target; } return null; };
  const replaceValue = (next: string, start = next.length, end = start, record = true) => {
    const target = focusTarget();
    if (!target) return;
    if (isFormField(target)) {
      if (record && target.value !== next) { history.current.push(target.value); future.current = []; }
      onChange?.(next);
      requestAnimationFrame(() => { target.focus(); target.setSelectionRange(start, end); });
    } else {
      target.innerText = next;
      target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: next }));
    }
  };
  const selectedText = () => {
    const target = targetRef.current;
    if (!target) return "";
    if (isFormField(target)) return target.value.slice(target.selectionStart ?? 0, target.selectionEnd ?? 0);
    return window.getSelection()?.toString() || target.innerText;
  };
  const run = async (action: string) => {
    const target = focusTarget();
    if (!target) return;
    if (action === "select") {
      if (isFormField(target)) target.select();
      else { const range = document.createRange(); range.selectNodeContents(target); const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range); }
    } else if (action === "copy") {
      await navigator.clipboard?.writeText(selectedText());
    } else if (action === "cut") {
      await navigator.clipboard?.writeText(selectedText());
      if (isFormField(target)) { const start = target.selectionStart ?? 0; const end = target.selectionEnd ?? start; replaceValue(target.value.slice(0, start) + target.value.slice(end), start, start); }
      else document.execCommand("delete");
    } else if (action === "paste") {
      const text = await navigator.clipboard?.readText();
      if (text == null) return;
      if (isFormField(target)) { const start = target.selectionStart ?? target.value.length; const end = target.selectionEnd ?? start; replaceValue(target.value.slice(0, start) + text + target.value.slice(end), start + text.length); }
      else document.execCommand("insertText", false, text);
    } else if (action === "clear") {
      if (window.confirm("Clear this text?")) replaceValue("");
    } else if (action === "undo" || action === "redo") {
      if (isFormField(target)) {
        if (action === "undo") { const previous = history.current.pop(); if (previous !== undefined) { future.current.unshift(target.value); replaceValue(previous, previous.length, previous.length, false); } }
        else { const next = future.current.shift(); if (next !== undefined) { history.current.push(target.value); replaceValue(next, next.length, next.length, false); } }
      } else document.execCommand(action);
    }
  };
  const buttons = [
    ["select", "Select All", CheckSquare], ["copy", "Copy All", Copy], ["paste", "Paste", Clipboard], ["cut", "Cut", Scissors],
    ["undo", "Undo", RotateCcw], ["redo", "Redo", RotateCw], ["clear", "Clear", Trash2],
  ] as const;
  return <div className="pacin-text-toolbar" aria-label={label}>
    <button type="button" className="pacin-text-toolbar-toggle" onClick={() => setOpen((current) => !current)} aria-expanded={open}><span>✎ Text tools</span><ChevronDown size={15} className={open ? "rotate-180" : ""} /></button>
    {open && <div className="pacin-text-toolbar-actions">{buttons.map(([action, text, Icon]) => <button type="button" key={action} onClick={() => void run(action)} title={text}><Icon size={14} /><span>{text}</span></button>)}</div>}
  </div>;
}
