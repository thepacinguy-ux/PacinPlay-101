import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSound } from "@/contexts/SoundContext";

export default function SoundDock() {
  const { soundEnabled, toggleSound } = useSound();
  return (
    <div className="sound-dock" aria-label="Global sound controls">
      <Button type="button" variant="outline" size="sm" className="sound-toggle" onClick={toggleSound} aria-pressed={soundEnabled} title={soundEnabled ? "Turn sound off" : "Turn sound on"}>
        {soundEnabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
        <span>{soundEnabled ? "Sound On" : "Sound Off"}</span>
      </Button>
    </div>
  );
}
