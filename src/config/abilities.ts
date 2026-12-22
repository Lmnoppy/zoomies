import type { HeroId } from './tuning';

/**
 * What each hero can do, shown on the hero cards. Add a hero (or a new move) by adding a list here:
 * the cards draw whatever is listed. `icon` is what a toddler reads; `name` and `keys` are for grown-ups.
 */
export interface Ability {
  id: string;
  icon: string;
  name: string;
  keys: string;
}

const SHARED: Ability[] = [
  { id: 'zoom', icon: '💨', name: 'Super speed', keys: '← →' },
  { id: 'jump', icon: '⬆', name: 'Big jump', keys: 'Space' },
];

export const ABILITIES: Record<HeroId, Ability[]> = {
  logan: [...SHARED, { id: 'thunder-dash', icon: '⚡', name: 'Thunder Dash: smash crystal walls', keys: 'Shift' }],
  islay: [
    ...SHARED,
    { id: 'star-spin', icon: '⭐', name: 'Star Spin: jump again in the air', keys: 'Space ×2' },
    { id: 'float', icon: '🪶', name: 'Float down gently', keys: 'hold Space' },
  ],
};
