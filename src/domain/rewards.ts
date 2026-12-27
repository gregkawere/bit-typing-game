/** Cosmetic outfits for Bit. They come from points and change nothing else. */
export interface Outfit { id: string; name: string; at: number }
export const OUTFITS: Outfit[] = [
  { id: 'none', name: 'Just Bit', at: 0 },
  { id: 'leaf', name: 'Leaf hat', at: 500 },
  { id: 'scarf', name: 'Cosy scarf', at: 2000 },
  { id: 'crown', name: 'Flower crown', at: 5000 },
  { id: 'glasses', name: 'Star glasses', at: 10000 },
];
export const wearable = (id: string, points: number): string =>
  OUTFITS.some((o) => o.id === id && points >= o.at) ? id : 'none';
