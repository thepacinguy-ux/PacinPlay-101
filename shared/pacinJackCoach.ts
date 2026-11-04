import { handValue, type JackAction, type JackCard, type JackRuleConfig } from "./pacinJack";

export type JackProbabilities = { bustIfHit: number; winIfStand: number; dealerBust: number; push: number; lose: number };
export type JackCoachAdvice = { action: JackAction; why: string; probabilities: JackProbabilities };

export function getJackProbabilities(hand: JackCard[], dealerUp: JackCard | undefined, shoe: JackCard[], rules: JackRuleConfig): JackProbabilities {
  const current = handValue(hand).total;
  const draws = shoe.length || 1;
  const busts = shoe.filter((card) => handValue([...hand, card]).total > 21).length;
  const bustIfHit = Math.round((busts / draws) * 100);
  const dealerValue = dealerUp ? handValue([dealerUp]).total : 6;
  const dealerBust = Math.max(12, Math.min(64, 58 - dealerValue * 3 + (rules.dealerHitsSoft17 ? -3 : 3)));
  const winIfStand = Math.max(8, Math.min(88, 50 + (current - dealerValue) * 7));
  const push = Math.max(4, Math.min(20, 12 - Math.abs(current - dealerValue) * 2));
  return { bustIfHit, winIfStand, dealerBust, push, lose: Math.max(0, 100 - winIfStand - push) };
}

export function getJackCoach(hand: JackCard[], dealerUp: JackCard | undefined, shoe: JackCard[], rules: JackRuleConfig): JackCoachAdvice {
  const value = handValue(hand).total;
  const probabilities = getJackProbabilities(hand, dealerUp, shoe, rules);
  const action: JackAction = value < 12 ? "hit" : value >= 17 ? "stand" : probabilities.bustIfHit >= 45 ? "stand" : "hit";
  const dealer = dealerUp ? handValue([dealerUp]).total : 6;
  const why = action === "stand" ? `You have ${value} vs Dealer ${dealer} — protect the hand.` : `You have ${value} — take a card while the shoe is favorable.`;
  return { action, why, probabilities };
}
