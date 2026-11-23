import { Download } from "lucide-react";
import { createPacinPlayBackup, downloadPacinPlayBackup } from "@/lib/pacinPlayBackup";

export default function PacinModuleExportButton({ module }: { module: string }) {
  const exportModule = () => {
    const backup = createPacinPlayBackup();
    const needle = module.toLowerCase().replace("pacin", "");
    const filtered = Object.fromEntries(
      Object.entries(backup.localStorage).filter(([key]) => key.toLowerCase().includes(needle) || key.toLowerCase().includes("favorite") || key.toLowerCase().includes("setting"))
    );
    downloadPacinPlayBackup({ ...backup, localStorage: filtered });
  };
  return (
    <button type="button" onClick={exportModule} aria-label={`Export ${module} content`} title={`Export ${module} content`}>
      <Download size={15} /> Export
    </button>
  );
}
