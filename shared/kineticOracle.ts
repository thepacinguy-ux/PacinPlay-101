import { OPERATOR_AFFIRMATIONS } from "./wellnessReporting";

export type OracleTelemetry = {
  sessionMinutes: number;
  difficultyMultiplier: number;
  caloriesBurned: number;
  synapticNodesBoosted: number;
  paceFactor: number;
  affirmation: string;
  response: "YES" | "NO" | "MAYBE";
};

export function calculateOracleTelemetry(seed: number = Date.now()): OracleTelemetry {
  const sessionMinutes = (seed % 45) + 15; // 15 to 59 minutes
  const difficultyMultiplier = Number((( (seed % 15) / 10 ) + 1.0).toFixed(2)); // 1.0 to 2.5

  const caloriesBurned = Math.floor(sessionMinutes * 1.8 * difficultyMultiplier);
  const synapticNodesBoosted = Math.floor(sessionMinutes * 1250 * difficultyMultiplier);
  
  // Pace Factor formula: P_F = beta_base + (delta_t * mu_diff / C_sludge) * 1.25
  // beta_base = 100, C_sludge = 2.0
  const baseBeta = 100;
  const cSludge = 2.0;
  const paceFactor = Number((baseBeta + ((sessionMinutes * difficultyMultiplier) / cSludge) * 1.25).toFixed(1));

  const affirmation = OPERATOR_AFFIRMATIONS[Math.abs(seed) % OPERATOR_AFFIRMATIONS.length];
  const responseCycle: Array<"YES" | "NO" | "MAYBE"> = ["YES", "MAYBE", "NO", "MAYBE", "YES", "NO"];
  const response = responseCycle[Math.abs(seed) % responseCycle.length];

  return {
    sessionMinutes,
    difficultyMultiplier,
    caloriesBurned,
    synapticNodesBoosted,
    paceFactor,
    affirmation,
    response,
  };
}
