export interface BoardProperty {
  id: string;
  name: string;
  group: "downtown" | "neighborhoods" | "suburbs" | "parks" | "utilities" | "railroads" | "special";
  price: number;
  rent: number[];
  houseCost: number;
  mortgage: number;
  owner?: string | null; // player id or null
  houses: number; // 0-5 (5 = hotel)
  colorHex: string;
  subtitle: string;
}

export interface PlayerToken {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
}

export const TOKENS: PlayerToken[] = [
  { id: "leafs", name: "Maple Leafs Jersey", emoji: "🏒", color: "#00205B", description: "Blue and white hockey pride" },
  { id: "ttc", name: "TTC Token", emoji: "🪙", color: "#DA291C", description: "Classic red rocket transit fare" },
  { id: "cntower", name: "CN Tower", emoji: "🗼", color: "#686868", description: "The iconic skyline needle" },
  { id: "beaver", name: "Canadian Beaver", emoji: "🦫", color: "#8B4513", description: "Hard-working local builder" },
  { id: "tims", name: "Tim Hortons Cup", emoji: "☕", color: "#C8102E", description: "Double-double fuel for the board" },
];

export const BOARD_TILES: BoardProperty[] = [
  { id: "go", name: "GO Transit Hub", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#008080", subtitle: "Collect $200 Salary on Pass" },
  
  // Downtown Group (Blue)
  { id: "cntower", name: "CN Tower", group: "downtown", price: 400, rent: [50, 200, 600, 1400, 1700, 2000], houseCost: 200, mortgage: 200, houses: 0, colorHex: "#1a365d", subtitle: "Downtown Landmark" },
  { id: "chance_1", name: "TTC Chance", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#718096", subtitle: "Draw a Chance Card" },
  { id: "eaton", name: "Toronto Eaton Centre", group: "downtown", price: 350, rent: [35, 175, 500, 1100, 1300, 1500], houseCost: 200, mortgage: 175, houses: 0, colorHex: "#1a365d", subtitle: "Retail Hub" },
  
  // Railroad 1
  { id: "rr_union", name: "Union Station GO", group: "railroads", price: 200, rent: [25, 50, 100, 200], houseCost: 0, mortgage: 100, houses: 0, colorHex: "#2d3748", subtitle: "GO Transit Hub" },

  // Neighborhoods Group (Orange)
  { id: "kensington", name: "Kensington Market", group: "neighborhoods", price: 220, rent: [18, 90, 250, 700, 875, 1050], houseCost: 150, mortgage: 110, houses: 0, colorHex: "#dd6b20", subtitle: "Bohemian Vibe" },
  { id: "chest_1", name: "Community Chest", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#718096", subtitle: "Draw Community Chest" },
  { id: "annex", name: "The Annex", group: "neighborhoods", price: 200, rent: [16, 80, 220, 600, 800, 1000], houseCost: 150, mortgage: 100, houses: 0, colorHex: "#dd6b20", subtitle: "Victorian Streets" },
  { id: "yorkville", name: "Yorkville", group: "neighborhoods", price: 240, rent: [20, 100, 300, 750, 925, 1100], houseCost: 150, mortgage: 120, houses: 0, colorHex: "#dd6b20", subtitle: "Luxury Boutiques" },

  { id: "jail", name: "The 6ix Jail / Just Visiting", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#4a5568", subtitle: "Just Visiting / In Jail" },

  // Suburbs Group (Green)
  { id: "mississauga", name: "Mississauga Square One", group: "suburbs", price: 280, rent: [24, 120, 360, 850, 1025, 1200], houseCost: 150, mortgage: 140, houses: 0, colorHex: "#38a169", subtitle: "Square One Shopping Centre" },
  { id: "utility_hydro", name: "Toronto Hydro", group: "utilities", price: 150, rent: [0], houseCost: 0, mortgage: 75, houses: 0, colorHex: "#d69e2e", subtitle: "Electric Company" },
  { id: "brampton", name: "Brampton Heart Lake", group: "suburbs", price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, mortgage: 130, houses: 0, colorHex: "#38a169", subtitle: "Heart Lake Park" },
  { id: "markham", name: "Markham Pacific Mall", group: "suburbs", price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, mortgage: 150, houses: 0, colorHex: "#38a169", subtitle: "Pacific Mall" },

  // Railroad 2
  { id: "rr_mississauga", name: "Square One GO Station", group: "railroads", price: 200, rent: [25, 50, 100, 200], houseCost: 0, mortgage: 100, houses: 0, colorHex: "#2d3748", subtitle: "GO Transit Line" },

  // Parks Group (Purple)
  { id: "highpark", name: "High Park", group: "parks", price: 60, rent: [4, 20, 60, 180, 320, 450], houseCost: 50, mortgage: 30, houses: 0, colorHex: "#805ad5", subtitle: "Cherry Blossoms & Zoo" },
  { id: "chest_2", name: "Community Chest", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#718096", subtitle: "Draw Community Chest" },
  { id: "islands", name: "Toronto Islands", group: "parks", price: 60, rent: [10, 30, 90, 270, 400, 550], houseCost: 50, mortgage: 30, houses: 0, colorHex: "#805ad5", subtitle: "Center Island & Beaches" },

  { id: "freeparking", name: "Tim's Free Parking", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#3182ce", subtitle: "Grab a Coffee & Relax" },

  // More Downtown / Neighborhoods
  { id: "rogers", name: "Rogers Centre", group: "downtown", price: 320, rent: [28, 150, 450, 1000, 1200, 1400], houseCost: 200, mortgage: 160, houses: 0, colorHex: "#1a365d", subtitle: "Home of the Blue Jays" },
  { id: "chance_2", name: "TTC Chance", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#718096", subtitle: "Draw a Chance Card" },
  { id: "dundas", name: "Yonge-Dundas Square", group: "downtown", price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, mortgage: 150, houses: 0, colorHex: "#1a365d", subtitle: "Toronto's Times Square" },
  { id: "financial", name: "Financial District", group: "downtown", price: 400, rent: [50, 200, 600, 1400, 1700, 2000], houseCost: 200, mortgage: 200, houses: 0, colorHex: "#1a365d", subtitle: "Bay Street Towers" },

  // Railroad 3 & Utility 2
  { id: "rr_brampton", name: "Goreway Station GO", group: "railroads", price: 200, rent: [25, 50, 100, 200], houseCost: 0, mortgage: 100, houses: 0, colorHex: "#2d3748", subtitle: "GO Transit Line" },
  { id: "rr_markham", name: "Markham GO Station", group: "railroads", price: 200, rent: [25, 50, 100, 200], houseCost: 0, mortgage: 100, houses: 0, colorHex: "#2d3748", subtitle: "GO Transit Line" },
  { id: "utility_water", name: "Toronto Water", group: "utilities", price: 150, rent: [0], houseCost: 0, mortgage: 75, houses: 0, colorHex: "#d69e2e", subtitle: "Lake Ontario Supply" },

  // More Neighborhoods
  { id: "queenwest", name: "Queen West", group: "neighborhoods", price: 180, rent: [14, 70, 200, 550, 750, 950], houseCost: 100, mortgage: 90, houses: 0, colorHex: "#dd6b20", subtitle: "Art & Indie Culture" },
  { id: "distillery", name: "Distillery District", group: "neighborhoods", price: 160, rent: [12, 60, 180, 500, 700, 900], houseCost: 100, mortgage: 80, houses: 0, colorHex: "#dd6b20", subtitle: "Historic Brick Lanes" },

  // More Suburbs & Parks
  { id: "richmondhill", name: "Richmond Green Park", group: "suburbs", price: 240, rent: [20, 100, 300, 750, 925, 1100], houseCost: 150, mortgage: 120, houses: 0, colorHex: "#38a169", subtitle: "Richmond Hill" },
  { id: "vaughan", name: "Vaughan Mills", group: "suburbs", price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, mortgage: 130, houses: 0, colorHex: "#38a169", subtitle: "Shopping & Wonderland" },
  { id: "rouge", name: "Rouge National Park", group: "parks", price: 100, rent: [6, 30, 90, 270, 400, 550], houseCost: 50, mortgage: 50, houses: 0, colorHex: "#805ad5", subtitle: "Urban Wilderness" },
  { id: "edwards", name: "Edwards Gardens", group: "parks", price: 120, rent: [8, 40, 100, 300, 450, 600], houseCost: 50, mortgage: 60, houses: 0, colorHex: "#805ad5", subtitle: "Botanical Oasis" },
  { id: "bluffs", name: "Scarborough Bluffs", group: "parks", price: 140, rent: [10, 50, 150, 450, 625, 750], houseCost: 50, mortgage: 70, houses: 0, colorHex: "#805ad5", subtitle: "Lakefront Cliffs" },

  { id: "goto_jail", name: "Caught in Traffic! Go to Jail", group: "special", price: 0, rent: [], houseCost: 0, mortgage: 0, houses: 0, colorHex: "#e53e3e", subtitle: "Gardiner Expressway Gridlock" },
];

export function mergeSavedTorontoProperties(saved: BoardProperty[] | null | undefined): BoardProperty[] {
  const savedById = new Map((saved ?? []).map((tile) => [tile.id, tile]));
  return BOARD_TILES.map((tile) => {
    const previous = savedById.get(tile.id);
    return {
      ...tile,
      owner: previous?.owner ?? null,
      houses: previous?.houses ?? tile.houses,
    };
  });
}

export interface GameCard {
  text: string;
  type: "money" | "move" | "jail" | "repair";
  amount?: number;
  destination?: number;
}

export const CHANCE_CARDS: GameCard[] = [
  { text: "You’ve been caught in traffic on the Gardiner! Pay $50 fine.", type: "money", amount: -50 },
  { text: "Found a great deal at the Eaton Centre! Collect $100.", type: "money", amount: 100 },
  { text: "Your car needs suspension repairs after Toronto potholes! Pay $150.", type: "money", amount: -150 },
  { text: "GO Transit fare inspection bonus! Collect $50.", type: "money", amount: 50 },
  { text: "Speeding down the DVP! Go directly to Jail.", type: "jail" },
];

export const COMMUNITY_CHEST_CARDS: GameCard[] = [
  { text: "You received a provincial tax refund! Collect $200.", type: "money", amount: 200 },
  { text: "Your favorite Queen West spot closed down. Lose $50.", type: "money", amount: -50 },
  { text: "You’ve won a sold-out concert ticket draw at Rogers Centre! Collect $100.", type: "money", amount: 100 },
  { text: "Condo maintenance fee assessment. Pay $75.", type: "money", amount: -75 },
  { text: "Bank error in your favor at Bay Street. Collect $150.", type: "money", amount: 150 },
];
