import { L01 } from './L01-meadow';
import { L02 } from './L02-caves';
import type { LevelData } from './parseLevel';

export type Theme = 'meadow' | 'caves';

export interface LevelDef {
  id: string;
  theme: Theme;
  /** Wisp's lantern quest: the finish door stays shut until every lantern is found. */
  lanternQuest: boolean;
  map: string[];
  data: LevelData;
}

/** Levels in play order. After the last party the game goes back to the title. */
export const LEVELS: LevelDef[] = [
  { id: 'L01', theme: 'meadow', lanternQuest: false, ...L01 },
  { id: 'L02', theme: 'caves', lanternQuest: true, ...L02 },
];
