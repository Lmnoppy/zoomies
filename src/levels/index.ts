import { L01 } from './L01-meadow';
import { L02 } from './L02-caves';
import { L03 } from './L03-workshop';
import { L04 } from './L04-hills';
import { L05 } from './L05-volcano';
import { L06 } from './L06-space';
import type { FriendId } from '../entities/Friends';
import type { LevelData } from './parseLevel';

export type Theme = 'meadow' | 'caves' | 'workshop' | 'hills' | 'volcano' | 'space';

export interface LevelDef {
  id: string;
  theme: Theme;
  /** A friend's fetch quest: the friend's home (the finish) stays shut until everything is found. */
  quest?: FriendId;
  /** The space level (card 024): the hero rides a rocket and flies instead of running and jumping. */
  flying?: boolean;
  map: string[];
  data: LevelData;
}

/** Levels in play order. After the last party the game goes back to the title. */
export const LEVELS: LevelDef[] = [
  { id: 'L01', theme: 'meadow', ...L01 },
  { id: 'L02', theme: 'caves', quest: 'wisp', ...L02 },
  { id: 'L03', theme: 'workshop', quest: 'morag', ...L03 },
  { id: 'L04', theme: 'hills', quest: 'dougie', ...L04 },
  { id: 'L05', theme: 'volcano', quest: 'ember', ...L05 },
  { id: 'L06', theme: 'space', quest: 'zog', flying: true, ...L06 },
];
