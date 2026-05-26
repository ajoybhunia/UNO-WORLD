export type CardColor = "red" | "yellow" | "green" | "blue" | "wild";
export type CardType =
  | "number"
  | "skip"
  | "reverse"
  | "draw_two"
  | "wild"
  | "wild_draw_four";

export type Card = {
  id: string;
  color: CardColor;
  type: CardType;
  value?: number;
};

const colors: CardColor[] = ["red", "yellow", "green", "blue"];
const numberValues = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function createDeck(): Card[] {
  const deck: Card[] = [];

  for (const color of colors) {
    deck.push({ id: `${color}_0`, color, type: "number", value: 0 });

    for (const value of numberValues.slice(1)) {
      for (let copy = 1; copy <= 2; copy++) {
        deck.push({
          id: `${color}_${value}_${copy}`,
          color,
          type: "number",
          value,
        });
      }
    }

    for (const type of ["skip", "reverse", "draw_two"] as const) {
      for (let copy = 1; copy <= 2; copy++) {
        deck.push({
          id: `${color}_${type}_${copy}`,
          color,
          type,
        });
      }
    }
  }

  for (let copy = 1; copy <= 4; copy++) {
    deck.push({ id: `wild_${copy}`, color: "wild", type: "wild" });
    deck.push({
      id: `wild_draw_four_${copy}`,
      color: "wild",
      type: "wild_draw_four",
    });
  }

  return deck;
}

export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
