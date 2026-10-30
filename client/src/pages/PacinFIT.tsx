import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { PACINFIT_LOGO } from "@/const";
import RedBoxCompanion from "@/components/RedBoxCompanion";
import PacinFitTrainer from "@/components/PacinFitTrainer";

type Exercise = { name: string; muscle: string; level: string; impact: string; how: string; anim: string; cal: number; video?: string };
type Routine = { id: string; name: string; description?: string; color?: string; muscle: string; focus: string; env: string; steps: { name: string; reps: string }[] };
type WorkoutLog = { date: string; routine: string; exercise: string; mins: number; cal: number };
type GymExercise = { name: string; muscle: string; equipment: string; impact: string; how: string; cal: number };

// v8.6 replacement pack: user-supplied clips mapped to the closest existing 22-slot labels.
// 102899 hamstring→HAMSTRING STRETCH; 102914 push-up→PUSH UPS; 102930 half-lotus→HIP FLEXOR;
// 102925 side-bend→TORSO TWISTS; 102904 assisted-hamstring→LEG STRETCHES; 102917 calf→CALVES STRETCH;
// 102928 jumping-jack→STANDING LEG RAISES; 102945 burpee/high-knees→LUNGES;
// 102929 jumping-jack variant→SHOULDER ROLLS; 102908 frog-squat→SQUATS.
export const PACINFIT_EXERCISES: Exercise[] = [
  { name: "sit-ups", muscle: "abs", level: "Beginner", impact: "Rectus abdominis core stability", how: "Knees bent, curl your torso with control.", anim: "crunch", cal: 6, video: "/manus-storage/pacinfit-silent-optimal-sit-ups_b72ee71b_cf83ee71.mp4" },
  { name: "lunges", muscle: "quads", level: "Beginner", impact: "Quad, glute, and balance work", how: "Step forward; keep the front knee over the ankle.", anim: "lunge", cal: 7, video: "/manus-storage/pacinfit-silent-102945_870ba1bd_1442ef42.mp4" },
  { name: "squats", muscle: "glutes", level: "Beginner", impact: "Quads, hamstrings, and glutes", how: "Sit back as if lowering into a chair.", anim: "squat", cal: 8, video: "/manus-storage/pacinfit-silent-102908_1533dc22_3ae8060b.mp4" },
  { name: "close grip push-ups", muscle: "triceps", level: "Intermediate", impact: "Triceps and inner chest", how: "Place hands under the chest and keep elbows tight.", anim: "pushup", cal: 8, video: "/manus-storage/pacinfit-silent-optimal-close-grip-push-ups_ed1d665b_655ffc81.mp4" },
  { name: "pull-ups", muscle: "back", level: "Advanced", impact: "Lat and biceps strength", how: "Pull the chest toward the bar without swinging.", anim: "pullup", cal: 9, video: "/manus-storage/pacinfit-silent-optimal-pull-ups_039fb99e_e5aa410a.mp4" },
  { name: "push-ups", muscle: "chest", level: "Beginner", impact: "Chest, shoulders, and triceps", how: "Keep a straight line from shoulders to heels.", anim: "pushup", cal: 7, video: "/manus-storage/pacinfit-silent-102914_2937165b.mp4" },
  { name: "bridges", muscle: "glutes", level: "Beginner", impact: "Glute activation", how: "Press through the feet and lift the hips.", anim: "bridge", cal: 5, video: "/manus-storage/pacinfit-silent-optimal-bridges_36d05c31_ac073f3b.mp4" },
  { name: "superman", muscle: "back", level: "Beginner", impact: "Lower-back endurance", how: "Lift arms and legs gently from the floor.", anim: "superman", cal: 4, video: "/manus-storage/pacinfit-silent-optimal-superman_95b4e647_ac9cd96b.mp4" },
  { name: "standing leg raises", muscle: "quads", level: "Beginner", impact: "Hip control and balance", how: "Stand tall and lift one straight leg with control.", anim: "legraise", cal: 5, video: "/manus-storage/pacinfit-silent-102928_cb89bd06_49363866.mp4" },
  { name: "side leg raises", muscle: "glutes", level: "Beginner", impact: "Hip-abductor and glute endurance", how: "Lie on your side and raise the top leg without rolling back.", anim: "legraise", cal: 5, video: "/manus-storage/pacinfit-silent-optimal-side-leg-raises_a1cd0456_1fc1c76a.mp4" },
  { name: "elbow planks", muscle: "abs", level: "Beginner", impact: "Core endurance and shoulder stability", how: "Brace the core and hold a straight line on your elbows.", anim: "plank", cal: 4, video: "/manus-storage/pacinfit-silent-optimal-elbow-planks_1ea80e8f_b5539a36.mp4" },
  { name: "planks", muscle: "abs", level: "Beginner", impact: "Full-body isometric stability", how: "Keep the hips level while pressing away from the floor.", anim: "plank", cal: 4, video: "/manus-storage/pacinfit-silent-optimal-planks_eb522ec4_dbed0f70.mp4" },
  { name: "leg raises", muscle: "abs", level: "Intermediate", impact: "Lower-ab control", how: "Raise straight legs slowly toward 90 degrees.", anim: "legraise", cal: 6, video: "/manus-storage/pacinfit-silent-102928_cb89bd06_49363866.mp4" },
  { name: "Neck Stretches V1", muscle: "full-body", level: "Mobility", impact: "Neck tension release", how: "Move gently side to side for 15–30 seconds.", anim: "neck", cal: 2, video: "/manus-storage/pacinfit-silent-optimal-neck-stretches-v1_ea6c14c1_c2888e65.mp4" },
  { name: "Neck Stretches V2", muscle: "full-body", level: "Mobility", impact: "3D neck mobility", how: "Move slowly through a comfortable neck range; never force the stretch.", anim: "neck", cal: 2, video: "/manus-storage/pacinfit-silent-optimal-neck-stretches-v2_61537a6c_86bd3e08.mp4" },
  { name: "Shoulder Rolls", muscle: "shoulders", level: "Mobility", impact: "Shoulder mobility", how: "Roll the shoulders slowly through a full circle.", anim: "shoulder", cal: 2, video: "/manus-storage/pacinfit-silent-102929_564d6421_2b5ab9cc.mp4" },
  { name: "Torso Twists", muscle: "abs", level: "Mobility", impact: "Spinal mobility", how: "Rotate gently side to side while staying tall.", anim: "twist", cal: 2, video: "/manus-storage/pacinfit-silent-102925_2be35606.mp4" },
  { name: "Arm Salutation", muscle: "shoulders", level: "Mobility", impact: "Shoulder and upper-body warm-up", how: "Sweep the arms through a comfortable range with relaxed breathing.", anim: "shoulder", cal: 2, video: "/manus-storage/pacinfit-silent-optimal-arm-salutation_79fb644c_d28cb9d2.mp4" },
  { name: "Leg Stretches", muscle: "quads", level: "Mobility", impact: "Lower-body flexibility", how: "Use a supported stance and stretch gradually without bouncing.", anim: "lunge", cal: 2, video: "/manus-storage/pacinfit-silent-102904_5c55bf28_0a9326eb.mp4" },
  { name: "Back Stretches", muscle: "back", level: "Mobility", impact: "Back mobility and release", how: "Fold from the hips and let the back lengthen gently.", anim: "superman", cal: 2, video: "/manus-storage/pacinfit-silent-optimal-back-stretches_4c4f615f_04fea00d.mp4" },
  { name: "Back Rise Stretch", muscle: "back", level: "Mobility", impact: "Upper-back opening and posture", how: "Rise through the chest while drawing the shoulders back gently; keep the neck relaxed.", anim: "superman", cal: 2, video: "/manus-storage/pacinfit-silent-STR-BCKRISE_5cafc6e1.mp4" },
  { name: "Chest Stretches", muscle: "chest", level: "Mobility", impact: "Chest opening and posture", how: "Open through the chest while keeping the shoulders relaxed.", anim: "shoulder", cal: 2, video: "/manus-storage/pacinfit-silent-optimal-chest-stretches_6862b389_5ff56a33.mp4" },
  { name: "Hip Flexor", muscle: "quads", level: "Mobility", impact: "Hip-flexor mobility", how: "Tuck the pelvis gently and keep the front ribs stacked.", anim: "lunge", cal: 2, video: "/manus-storage/pacinfit-silent-102930_5baa76a3.mp4" },
  { name: "Downward Dog", muscle: "full-body", level: "Mobility", impact: "Posterior-chain and shoulder mobility", how: "Press the floor away, lengthen the spine, and keep the knees softly bent as needed.", anim: "default", cal: 2, video: "/manus-storage/pacinfit-silent-COL-DOWNWARDDOG_841d85bd.mp4" },
  { name: "Burpees", muscle: "full-body", level: "Intermediate", impact: "Full-body conditioning", how: "Move from standing to a supported plank, return to standing, and finish with a controlled jump.", anim: "default", cal: 10, video: "/manus-storage/pacinfit-silent-WRK-BURPEES_4e9db492.mp4" },
  { name: "Fist Release", muscle: "shoulders", level: "Mobility", impact: "Hand and forearm release", how: "Open and close the hands slowly while relaxing the wrists and shoulders.", anim: "default", cal: 2, video: "/manus-storage/pacinfit-silent-STR-FistRelease_b92cf864.mp4" },
  { name: "Temple Palm Stretch", muscle: "shoulders", level: "Mobility", impact: "Temple, neck, and shoulder release", how: "Use light palm contact at the temples and breathe without pressing into pain.", anim: "default", cal: 2, video: "/manus-storage/pacinfit-silent-STR-TEMPLEPALMSTRETCH_713468bc.mp4" },
  { name: "Back Up Pull", muscle: "back", level: "Mobility", impact: "Upper-back activation and posture", how: "Draw the elbows back with a long spine, then release with control.", anim: "default", cal: 2, video: "/manus-storage/pacinfit-silent-STR-BACKUPPULL_c58aaf69.mp4" },
  { name: "Back Expansion Triceps", muscle: "triceps", level: "Mobility", impact: "Upper-back and triceps mobility", how: "Open the arms behind the body while keeping the ribs relaxed and the neck long.", anim: "default", cal: 2, video: "/manus-storage/pacinfit-silent-STR-BACKEXPANSIONTRICEPS_435237ab.mp4" },
  { name: "Towel Ankle Stretch", muscle: "full-body", level: "Mobility", impact: "Ankle and calf flexibility", how: "Loop a towel around the foot and gently draw the toes toward you without forcing the range.", anim: "default", cal: 2, video: "/manus-storage/pacinfit-silent-STR-TOWELANKLESTRETCH_fa4e5dc0.mp4" },
];
type VideoGalleryItem = { name: string; src?: string; category: "strength" | "stretch" };
const STRETCH_VIDEO_NAMES = new Set(["NECK STRETCHES V1", "SHOULDER ROLLS", "NECK STRETCHES V2", "BACK STRETCHES", "BACK RISE STRETCH", "LEG STRETCHES", "ARM SALUTATION", "CHEST STRETCHES", "HIP FLEXOR", "CALVES STRETCH", "HAMSTRING STRETCH", "TEMPLE PALM STRETCH", "BACK UP PULL", "BACK EXPANSION TRICEPS", "TOWEL ANKLE STRETCH"]);
export const PACINFIT_VIDEO_ROUTINES = [
  { name: "MORNING WAKE 3-MIN", detail: "4 vids · Daily", videos: ["STANDING LEG RAISES", "ARM SALUTATION"] },
  { name: "DESK FIX 5-MIN", detail: "5 vids · Every 2h", videos: ["NECK STRETCHES V1", "SHOULDER ROLLS"] },
  { name: "SLEEP STRETCH 4-MIN", detail: "4 vids · Night", videos: ["HAMSTRING STRETCH", "BACK STRETCHES"] },
  { name: "STRENGTH CORE 7-MIN", detail: "6 vids · Strength", videos: ["ELBOW PLANKS", "PUSH UPS"] },
] as const;
export const PACINFIT_VIDEO_SEQUENCES = {
  warm: ["NECK STRETCHES V1", "SHOULDER ROLLS", "ARM SALUTATION", "TORSO TWISTS", "STANDING LEG RAISES"],
  work: ["LUNGES", "SQUATS", "BRIDGES", "SIDE LEG RAISES", "ELBOW PLANKS", "SUPERMAN", "PUSH UPS", "CLOSE GRIP PUSH UPS", "SIT UPS", "PULL UPS", "HIP FLEXOR", "LEG STRETCHES", "BURPEES"],
  cool: ["CHEST STRETCHES", "BACK STRETCHES", "BACK RISE STRETCH", "HAMSTRING STRETCH", "CALVES STRETCH", "NECK STRETCHES V2", "DOWNWARD DOG", "FIST RELEASE", "TEMPLE PALM STRETCH", "BACK UP PULL", "BACK EXPANSION TRICEPS", "TOWEL ANKLE STRETCH"],
} as const;
export const PACINFIT_AUTO_SEQUENCES = {
  morning: [...PACINFIT_VIDEO_SEQUENCES.warm.slice(0, 3), ...PACINFIT_VIDEO_SEQUENCES.work.slice(0, 2)],
  desk: [PACINFIT_VIDEO_SEQUENCES.warm[0], PACINFIT_VIDEO_SEQUENCES.warm[1], PACINFIT_VIDEO_SEQUENCES.cool[0], PACINFIT_VIDEO_SEQUENCES.cool[1], PACINFIT_VIDEO_SEQUENCES.warm[3]],
  strength: PACINFIT_VIDEO_SEQUENCES.work.slice(0, 7),
  sleep: PACINFIT_VIDEO_SEQUENCES.cool,
  full: [...PACINFIT_VIDEO_SEQUENCES.warm, ...PACINFIT_VIDEO_SEQUENCES.work, ...PACINFIT_VIDEO_SEQUENCES.cool],
} as const;
export const PACINFIT_VIDEO_GALLERY: VideoGalleryItem[] = [
  { name: "LUNGES", src: "/manus-storage/pacinfit-silent-102945_870ba1bd_1442ef42.mp4", category: "strength" },
  { name: "BRIDGES", src: "/manus-storage/pacinfit-silent-optimal-bridges_36d05c31_ac073f3b.mp4", category: "strength" },
  { name: "ELBOW PLANKS", src: "/manus-storage/pacinfit-silent-optimal-elbow-planks_1ea80e8f_b5539a36.mp4", category: "strength" },
  { name: "SUPERMAN", src: "/manus-storage/pacinfit-silent-optimal-superman_95b4e647_ac9cd96b.mp4", category: "strength" },
  { name: "TORSO TWISTS", src: "/manus-storage/pacinfit-silent-102925_2be35606.mp4", category: "strength" },
  { name: "STANDING LEG RAISES", src: "/manus-storage/pacinfit-silent-102928_cb89bd06_49363866.mp4", category: "strength" },
  { name: "NECK STRETCHES V1", src: "/manus-storage/pacinfit-silent-optimal-neck-stretches-v1_ea6c14c1_c2888e65.mp4", category: "stretch" },
  { name: "SIDE LEG RAISES", src: "/manus-storage/pacinfit-silent-optimal-side-leg-raises_a1cd0456_1fc1c76a.mp4", category: "strength" },
  { name: "SQUATS", src: "/manus-storage/pacinfit-silent-102908_1533dc22_3ae8060b.mp4", category: "strength" },
  { name: "PULL UPS", src: "/manus-storage/pacinfit-silent-optimal-pull-ups_039fb99e_e5aa410a.mp4", category: "strength" },
  { name: "SHOULDER ROLLS", src: "/manus-storage/pacinfit-silent-102929_564d6421_2b5ab9cc.mp4", category: "stretch" },
  { name: "PUSH UPS", src: "/manus-storage/pacinfit-silent-102914_2937165b.mp4", category: "strength" },
  { name: "CLOSE GRIP PUSH UPS", src: "/manus-storage/pacinfit-silent-optimal-close-grip-push-ups_ed1d665b_655ffc81.mp4", category: "strength" },
  { name: "SIT UPS", src: "/manus-storage/pacinfit-silent-optimal-sit-ups_b72ee71c_2e67d34c.mp4", category: "strength" },
  { name: "NECK STRETCHES V2", src: "/manus-storage/pacinfit-silent-optimal-neck-stretches-v2_61537a6c_86bd3e08.mp4", category: "stretch" },
  { name: "BACK STRETCHES", src: "/manus-storage/pacinfit-silent-optimal-back-stretches_4c4f615f_04fea00d.mp4", category: "stretch" },
  { name: "BACK RISE STRETCH", src: "/manus-storage/pacinfit-silent-STR-BCKRISE_5cafc6e1.mp4", category: "stretch" },
  { name: "LEG STRETCHES", src: "/manus-storage/pacinfit-silent-102904_5c55bf28_0a9326eb.mp4", category: "stretch" },
  { name: "ARM SALUTATION", src: "/manus-storage/pacinfit-silent-optimal-arm-salutation_79fb644c_d28cb9d2.mp4", category: "stretch" },
  { name: "CHEST STRETCHES", src: "/manus-storage/pacinfit-silent-optimal-chest-stretches_6862b389_5ff56a33.mp4", category: "stretch" },
  { name: "HIP FLEXOR", src: "/manus-storage/pacinfit-silent-102930_5baa76a3.mp4", category: "stretch" },
  { name: "CALVES STRETCH", src: "/manus-storage/pacinfit-silent-102917_351ab5be_152a6050.mp4", category: "stretch" },
  { name: "HAMSTRING STRETCH", src: "/manus-storage/pacinfit-silent-102899_f55f7d84_300e629b.mp4", category: "stretch" },
  { name: "DOWNWARD DOG", src: "/manus-storage/pacinfit-silent-COL-DOWNWARDDOG_841d85bd.mp4", category: "stretch" },
  { name: "BURPEES", src: "/manus-storage/pacinfit-silent-WRK-BURPEES_4e9db492.mp4", category: "strength" },
  { name: "FIST RELEASE", src: "/manus-storage/pacinfit-silent-STR-FistRelease_b92cf864.mp4", category: "stretch" },
  { name: "TEMPLE PALM STRETCH", src: "/manus-storage/pacinfit-silent-STR-TEMPLEPALMSTRETCH_713468bc.mp4", category: "stretch" },
  { name: "BACK UP PULL", src: "/manus-storage/pacinfit-silent-STR-BACKUPPULL_c58aaf69.mp4", category: "stretch" },
  { name: "BACK EXPANSION TRICEPS", src: "/manus-storage/pacinfit-silent-STR-BACKEXPANSIONTRICEPS_435237ab.mp4", category: "stretch" },
  { name: "TOWEL ANKLE STRETCH", src: "/manus-storage/pacinfit-silent-STR-TOWELANKLESTRETCH_fa4e5dc0.mp4", category: "stretch" },
];
export const PACINFIT_CONFIG = { id: "pacinFIT", name: "PacinFIT", sector: "Life & Wellness", description: "Local movement coach with custom exercise menus, routines, logs, and calendar export.", icon: PACINFIT_LOGO } as const;

export default function PacinFitClean() {
  const [, navigate] = useLocation();
  const [module] = useState<"flow" | "breathe" | "patch" | "pulse">("flow");
  const [audioActive, setAudioActive] = useState(false);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#020A06] text-white">
      <header className="absolute left-0 right-0 top-0 z-50 flex h-12 items-center justify-between border-b border-[#143D2E] bg-[#0B1E16] px-4">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => navigate("/")} aria-label="Back to PacinGame Universe" className="grid h-6 w-6 place-items-center rounded-full bg-[#FF8C00] text-[10px] font-bold text-black">P</button>
          <span className="font-bold text-sm tracking-widest">PACINGAME</span>
          <span className="ml-2 text-[10px] text-white/40">v8.7 CLEAN · NO OLD CONTENT</span>
        </div>
        <div className="hidden text-[9px] text-white/30 sm:block">COLLECTION READY · AUDIO SYNC</div>
      </header>

      <main className="absolute inset-0 bottom-[56px] top-12 overflow-auto bg-gradient-to-b from-[#0B1E16] to-black p-3 sm:p-5">
        <section className="mx-auto flex min-h-full max-w-6xl items-center justify-center py-3" aria-label="PacinFIT clean movement stage">
          <PacinFitTrainer />
        </section>
      </main>

      <RedBoxCompanion module={module} audioActiveParent={audioActive} onAudioStateChange={setAudioActive} />
    </div>
  );
}
