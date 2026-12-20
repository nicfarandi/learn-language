import WORD_ICONS from '../../content/fr/word-icons.json';
import type { Word } from '../content/types';

const ICONS = WORD_ICONS as Record<string, string>;

/**
 * Icons that draw a thing you can point at (an object, an animal, a place, a person, the weather), as opposed
 * to the symbols some words borrow (an arrow for "before", a tick for "yes", a light bulb for "idea"). Only
 * these, numerals and colour swatches are used to "name the object".
 */
const OBJECT_ICONS = new Set([
  'alarm', 'apple', 'armchair', 'baby-carriage', 'backpack', 'baguette', 'ball-football', 'ball-tennis', 'ballpen', 'bandage',
  'barbell', 'basket', 'bath', 'beach', 'bed', 'bell', 'bell-ringing', 'bike', 'bolt', 'book', 'book-2', 'books', 'bottle',
  'bowl', 'box', 'bread', 'briefcase', 'building', 'building-arch', 'building-church', 'building-eiffel-tower',
  'building-hospital', 'building-monument', 'building-skyscraper', 'building-store', 'building-warehouse', 'buildings', 'bus',
  'cake', 'calculator', 'calendar', 'camera', 'car', 'carrot', 'cash', 'cash-banknote', 'cat', 'chart-pie', 'cheese',
  'chef-hat', 'clock', 'cloud', 'cloud-rain', 'cloud-snow', 'coffee', 'coins', 'cookie', 'credit-card', 'crown', 'cup',
  'dental', 'desk', 'device-gamepad-2', 'device-laptop', 'device-tv', 'dog', 'door', 'droplet', 'ear', 'egg', 'eye',
  'file-certificate', 'file-text', 'first-aid-kit', 'fish', 'flag', 'flame', 'flower', 'footsteps', 'forms', 'fridge',
  'ghost', 'gift', 'glass', 'glass-full', 'hammer', 'hand-finger', 'hand-stop', 'hanger', 'headphones', 'home', 'home-2',
  'ice-cream', 'id', 'jacket', 'key', 'l:biceps-flexed', 'l:bone', 'l:carrot', 'l:cherry', 'l:citrus', 'l:cloud-sun',
  'l:croissant', 'l:cup-soda', 'l:guitar', 'l:key-round', 'l:landmark', 'l:sandwich', 'l:turtle', 'l:wine', 'lamp', 'leaf',
  'lock', 'luggage', 'mail', 'mailbox', 'man', 'map', 'masks-theater', 'meat', 'medal', 'microphone', 'microphone-2', 'milk',
  'mood-boy', 'mood-kid', 'moon', 'moon-stars', 'mountain', 'movie', 'music', 'my:dress', 'my:trousers', 'news', 'notebook',
  'nurse', 'old', 'pencil', 'phone', 'photo', 'piano', 'pill', 'pizza', 'plane', 'plane-arrival', 'plant', 'plant-2',
  'presentation', 'receipt', 'ripple', 'road', 'rocket', 'sailboat', 'salad', 'school', 'shirt', 'shirt-sport', 'shoe',
  'shopping-bag', 'shopping-cart', 'sign-right', 'snowflake', 'sofa', 'speakerphone', 'stairs', 'star', 'steering-wheel',
  'stethoscope', 'sun', 'sunrise', 'sunset-2', 'swimming', 'table', 'tag', 'tent', 'thermometer', 'ticket', 'tie', 'tool',
  'tools-kitchen', 'tools-kitchen-2', 'train', 'tree', 'trees', 'trophy', 'truck', 'umbrella', 'vacuum-cleaner', 'wash',
  'weight', 'wind', 'window', 'woman', 'world', 'writing-sign',
]);

/** A noun as the word list writes it: with its article ("le pain", "l'eau", "des œufs"). */
const NOUN = /^(le|la|les|un|une|des|du|l['’]|de la |de l['’])\s*\S/i;

const cache = new WeakMap<Word, string | null>();

/**
 * The picture a word can be named from, or undefined: a noun drawn by an object icon, a number drawn as a
 * numeral, or a colour drawn as a swatch. Days and months (drawn as their French abbreviation) and words
 * drawn by a symbol are left out, since the picture would give the answer away or not show the thing.
 */
export function pictureKey(word: Word): string | undefined {
  let key = cache.get(word);
  if (key === undefined) {
    const k = ICONS[word.id];
    // A name, not a phrase: "l'addition, s'il vous plaît" is drawn as a bill but isn't the bill's name.
    const name = !/[,?!;:]/.test(word.fr) && word.fr.split(/\s+/).length <= 4;
    key = k && name && (k.startsWith('num:') || k.startsWith('sw:') || (OBJECT_ICONS.has(k) && NOUN.test(word.fr))) ? k : null;
    cache.set(word, key);
  }
  return key ?? undefined;
}
