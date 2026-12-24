import { L01 } from './L01-meadow';
import { L02 } from './L02-caves';
import { L03 } from './L03-workshop';
import { L04 } from './L04-hills';
import { L05 } from './L05-volcano';
import { L06 } from './L06-space';
import { L07 } from './L07-forest';
import { L08 } from './L08-snow';
import { S2L01 } from './S2L01-meadow';
import { S2L02 } from './S2L02-caves';
import { S2L03 } from './S2L03-workshop';
import { S2L04 } from './S2L04-hills';
import { S2L05 } from './S2L05-volcano';
import { S2L06 } from './S2L06-space';
import { S2L07 } from './S2L07-forest';
import { S2L08 } from './S2L08-snow';
import { S3L01 } from './S3L01-meadow';
import { S3L02 } from './S3L02-caves';
import { S3L03 } from './S3L03-workshop';
import { S3L04 } from './S3L04-hills';
import { S3L05 } from './S3L05-volcano';
import { S3L06 } from './S3L06-space';
import { S3L07 } from './S3L07-forest';
import { S3L08 } from './S3L08-snow';
import type { StageId } from '../config/tuning';
import type { FriendId } from '../entities/Friends';
import type { LevelData } from './parseLevel';

export type Theme = 'meadow' | 'caves' | 'workshop' | 'hills' | 'volcano' | 'space' | 'forest' | 'snow';

export interface LevelDef {
  id: string;
  /** 1, 2 for the trickier versions (card 028), 3 where baddies hit back (card 033). The rules are STAGES in tuning.ts. */
  stage: StageId;
  theme: Theme;
  /** A friend's fetch quest: the friend's home (the finish) stays shut until everything is found. */
  quest?: FriendId;
  /** The space level (card 024): the hero rides a rocket and flies instead of running and jumping. */
  flying?: boolean;
  /** Clover's Meadow (card 025): the hero rides Thistle the unicorn (same running and jumping). */
  ride?: 'unicorn';
  map: string[];
  data: LevelData;
}

type StageDef = Omit<LevelDef, 'stage' | 'map' | 'data'> & { built: { map: string[]; data: LevelData } };
const inStage = (stage: StageId, defs: StageDef[]): LevelDef[] => defs.map(({ built, ...d }) => ({ ...d, stage, ...built }));

/**
 * Levels in play order: the eight of stage 1, then the same eight worlds again for stage 2 (trickier) and stage 3 (baddies hit back).
 * After the last party the map goes back to the first level.
 */
export const LEVELS: LevelDef[] = [
  ...inStage(1, [
    { id: 'L01', theme: 'meadow', built: L01 },
    { id: 'L02', theme: 'caves', quest: 'wisp', built: L02 },
    { id: 'L03', theme: 'workshop', quest: 'morag', built: L03 },
    { id: 'L04', theme: 'hills', quest: 'dougie', built: L04 },
    { id: 'L05', theme: 'volcano', quest: 'ember', built: L05 },
    { id: 'L06', theme: 'space', quest: 'zog', flying: true, built: L06 },
    { id: 'L07', theme: 'forest', quest: 'clover', ride: 'unicorn', built: L07 },
    { id: 'L08', theme: 'snow', built: L08 },
  ]),
  ...inStage(2, [
    { id: 'S2L01', theme: 'meadow', built: S2L01 },
    { id: 'S2L02', theme: 'caves', quest: 'wisp', built: S2L02 },
    { id: 'S2L03', theme: 'workshop', quest: 'morag', built: S2L03 },
    { id: 'S2L04', theme: 'hills', quest: 'dougie', built: S2L04 },
    { id: 'S2L05', theme: 'volcano', quest: 'ember', built: S2L05 },
    { id: 'S2L06', theme: 'space', quest: 'zog', flying: true, built: S2L06 },
    { id: 'S2L07', theme: 'forest', quest: 'clover', ride: 'unicorn', built: S2L07 },
    { id: 'S2L08', theme: 'snow', built: S2L08 },
  ]),
  ...inStage(3, [
    { id: 'S3L01', theme: 'meadow', built: S3L01 },
    { id: 'S3L02', theme: 'caves', quest: 'wisp', built: S3L02 },
    { id: 'S3L03', theme: 'workshop', quest: 'morag', built: S3L03 },
    { id: 'S3L04', theme: 'hills', quest: 'dougie', built: S3L04 },
    { id: 'S3L05', theme: 'volcano', quest: 'ember', built: S3L05 },
    { id: 'S3L06', theme: 'space', quest: 'zog', flying: true, built: S3L06 },
    { id: 'S3L07', theme: 'forest', quest: 'clover', ride: 'unicorn', built: S3L07 },
    { id: 'S3L08', theme: 'snow', built: S3L08 },
  ]),
];

/** Levels in each stage (one page of the map). */
export const STAGE_SIZE = 8;
