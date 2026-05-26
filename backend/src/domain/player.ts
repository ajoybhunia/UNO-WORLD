import type { Card } from "./card.ts";

export type Player = {
  id: string;
  name: string;
  hand: Card[];
  score: number;
  hasCalledUno: boolean;
};
