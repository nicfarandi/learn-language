import type { Who } from '../components/characters/Character';

/**
 * Each unit is a place in Minou's little town, with the neighbour who lives there and the colours of its
 * postcard. Postcard colours are fixed pastels that read in light and dark mode.
 */
export type Place = { name: string; en: string; who: Who; bg: string; ink: string };

const PLACES: Record<string, Place> = {
  u00: { name: 'Le jardin', en: 'The garden', who: 'minou', bg: '#D7F0DF', ink: '#2A6E46' },
  u01: { name: 'La place', en: 'The town square', who: 'plume', bg: '#DCDDF6', ink: '#41479A' },
  u02: { name: 'L’école', en: 'The school', who: 'minou', bg: '#DCE8FB', ink: '#2F4C96' },
  u03: { name: 'La boutique', en: 'The little shop', who: 'noisette', bg: '#FBE3EA', ink: '#99405F' },
  u04: { name: 'La boulangerie', en: 'The bakery', who: 'basile', bg: '#FCE8C4', ink: '#8F5A10' },
  u05: { name: 'Le marché', en: 'The market', who: 'basile', bg: '#E2F2CF', ink: '#4D6E1E' },
  u06: { name: 'Chez Minou', en: 'At Minou’s', who: 'minou', bg: '#FFE6D5', ink: '#9A4A1C' },
  u07: { name: 'Le parc', en: 'The park', who: 'plume', bg: '#D3F0EC', ink: '#1F6B63' },
  u08: { name: 'La gare', en: 'The station', who: 'plume', bg: '#E4DDF8', ink: '#5B4399' },
  u09: { name: 'En ville', en: 'In town', who: 'plume', bg: '#DDE3EE', ink: '#3A4A66' },
  u10: { name: 'La maison', en: 'The house', who: 'minou', bg: '#F8E1D8', ink: '#8E4433' },
  u11: { name: 'La plage', en: 'The beach', who: 'noisette', bg: '#D6ECFA', ink: '#22618C' },
  u12: { name: 'Au café', en: 'At the café', who: 'noisette', bg: '#F3E3D3', ink: '#86502A' },
};

const FALLBACK: Place = { name: 'En promenade', en: 'Out for a walk', who: 'minou', bg: '#EFE6DA', ink: '#5A4A3A' };

export function placeOf(unitId: string): Place {
  return PLACES[unitId] ?? FALLBACK;
}
