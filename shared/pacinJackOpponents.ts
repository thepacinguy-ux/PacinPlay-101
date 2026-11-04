export type JackOpponentId = "mymy" | "rygan" | "pip" | "momo" | "kiki" | "zed" | "lulu" | "max";
export type JackOpponentProfile = { id: JackOpponentId; name: string; avatar: string; personality: string; skill: number; luck: number; tagline: string };

export const PACINJACK_OPPONENTS: JackOpponentProfile[] = [
  { id: "mymy", name: "MyMy", avatar: "👑✨", personality: "Formidable and lucky", skill: 95, luck: 98, tagline: "The House Favourite. Beat her if you can." },
  { id: "rygan", name: "Rygan", avatar: "🐉", personality: "Balanced and friendly", skill: 80, luck: 80, tagline: "Rygan plays smart and kind." },
  { id: "pip", name: "Pip", avatar: "🟣", personality: "Cautious", skill: 65, luck: 60, tagline: "Stands early and protects the stack." },
  { id: "momo", name: "Momo", avatar: "🟠", personality: "Risky", skill: 70, luck: 65, tagline: "Hits often and trusts the feeling." },
  { id: "kiki", name: "Kiki", avatar: "🟡", personality: "Lucky streaks", skill: 60, luck: 70, tagline: "A lucky streak can change the table." },
  { id: "zed", name: "Zed", avatar: "🔵", personality: "Mathy", skill: 75, luck: 55, tagline: "Counts every visible edge." },
  { id: "lulu", name: "Lulu", avatar: "🟢", personality: "Fun and random", skill: 55, luck: 75, tagline: "Keeps the table smiling." },
  { id: "max", name: "Max", avatar: "⚫", personality: "Steady", skill: 68, luck: 62, tagline: "Slow, steady, and hard to shake." },
];

export const getJackOpponent = (name: string | null | undefined) => PACINJACK_OPPONENTS.find((opponent) => opponent.name === name);
