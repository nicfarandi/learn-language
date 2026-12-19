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
  u13: { name: 'La banque', en: 'The bank', who: 'olive', bg: '#DDEFE4', ink: '#2E6B4C' },
  u14: { name: 'La piscine', en: 'The swimming pool', who: 'plume', bg: '#D3ECF7', ink: '#1F5F84' },
  u15: { name: 'La boutique de mode', en: 'The clothes shop', who: 'capucine', bg: '#FBE1EA', ink: '#9A3A5C' },
  u16: { name: 'L’aéroport', en: 'The airport', who: 'plume', bg: '#E1E4F7', ink: '#3E4592' },
  u17: { name: 'La pharmacie', en: 'The chemist’s', who: 'olive', bg: '#DCF1E8', ink: '#22694E' },
  u18: { name: 'La salle de bains', en: 'The bathroom', who: 'minou', bg: '#D9EEF4', ink: '#245F70' },
  u19: { name: 'Le marché aux fleurs', en: 'The flower market', who: 'capucine', bg: '#F6E3F4', ink: '#86397E' },
  u20: { name: 'La bibliothèque', en: 'The library', who: 'olive', bg: '#EDE6D8', ink: '#6A5530' },
  u21: { name: 'Le port', en: 'The harbour', who: 'plume', bg: '#D8E6F2', ink: '#2D5277' },
  u22: { name: 'Le théâtre', en: 'The theatre', who: 'capucine', bg: '#F5DEDE', ink: '#8C3535' },
  u23: { name: 'Le grenier', en: 'The attic', who: 'minou', bg: '#F1E7DA', ink: '#7A5530' },
  u24: { name: 'Le musée', en: 'The museum', who: 'olive', bg: '#E7E3F2', ink: '#4F4489' },
  u25: { name: 'La poste', en: 'The post office', who: 'plume', bg: '#FCEBC9', ink: '#8A5A06' },
  u26: { name: 'L’épicerie', en: 'The grocer’s', who: 'basile', bg: '#E5F0D3', ink: '#4A6A1F' },
  u27: { name: 'L’observatoire', en: 'The observatory', who: 'olive', bg: '#DFE2F5', ink: '#363F8F' },
  u28: { name: 'Le stade', en: 'The stadium', who: 'basile', bg: '#DDF0DC', ink: '#2F6A2C' },
  u29: { name: 'Le bureau', en: 'The office', who: 'olive', bg: '#E2E8EE', ink: '#384A5E' },
  u30: { name: 'Le cabinet médical', en: 'The doctor’s', who: 'olive', bg: '#DCEFEF', ink: '#1F6464' },
  u31: { name: 'Le quartier', en: 'The neighbourhood', who: 'noisette', bg: '#F2E6DA', ink: '#7D4E2A' },
  u32: { name: 'La montagne', en: 'The mountains', who: 'plume', bg: '#DEEBF5', ink: '#2F587C' },
  u33: { name: 'Le salon de thé', en: 'The tea room', who: 'noisette', bg: '#F4E4DC', ink: '#874832' },
  u34: { name: 'La grande place', en: 'The main square', who: 'minou', bg: '#FFE9D2', ink: '#8E4F12' },
  u35: { name: 'Le centre d’examen', en: 'The exam centre', who: 'minou', bg: '#E4E9FF', ink: '#2F46A8' },
};

const FALLBACK: Place = { name: 'En promenade', en: 'Out for a walk', who: 'minou', bg: '#EFE6DA', ink: '#5A4A3A' };

export function placeOf(unitId: string): Place {
  return PLACES[unitId] ?? FALLBACK;
}
