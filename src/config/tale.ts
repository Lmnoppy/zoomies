import { HERO_NAMES } from './heroNames.ts';
import { sayNames } from './stories.ts';

/**
 * "The Night the Star Broke" (card 034): the big story that joins the levels together, told by the
 * narrator over full-screen pictures. The opening comes before stage 1's map, one short part before each
 * later stage's map, and the ending after stage 3's last party. Each part teaches one wee true thing about space.
 */
export type TalePart = 'open' | 'captain' | 'together' | 'end';

/** What to draw for a page (painted by TaleScene). The black hole is always in the sky. */
export type TalePicture =
  | 'hole' | 'hiccup' | 'burst' | 'baddies' | 'yeti' | 'heroes'
  | 'burp' | 'captain' | 'pots'
  | 'fight' | 'friends' | 'float'
  | 'sorry' | 'scared' | 'mend' | 'nightlight' | 'day' | 'bed';

export interface TalePage {
  text: string;
  picture: TalePicture;
}

const { logan, islay } = HERO_NAMES;

export const TALE: Record<TalePart, TalePage[]> = {
  open: [
    { text: 'Far, far away in space, there is a giant black hole.', picture: 'hole' },
    { text: 'It pulls so hard that not even light can get out!', picture: 'hole' },
    { text: 'Beside it shone a star that kept the dark away. Until one night… hic!', picture: 'hiccup' },
    { text: 'Pop! The star burst into thousands of diamonds, and they tumbled down onto a wee planet.', picture: 'burst' },
    { text: 'The crash woke some cheeky baddies!', picture: 'baddies' },
    { text: 'And it gave a big hairy yeti such a fright that he started throwing snowballs at our friends.', picture: 'yeti' },
    { text: `Who can help? ${logan} and ${islay}, the fastest children in the whole universe! Zoom, zoom, zoom!`, picture: 'heroes' },
  ],
  captain: [
    { text: 'Hooray! Our friends were safe, and the star began to glow again. But then… burp!', picture: 'burp' },
    { text: 'Did you know a black hole can burp? When it gobbles too fast, some of its dinner whooshes away before it’s swallowed!', picture: 'burp' },
    { text: 'Down came another great burst of diamonds, and back came the baddies!', picture: 'baddies' },
    { text: 'Captain Grumbleguts wanted every last one.', picture: 'captain' },
    { text: 'He even pinched Big Morag’s cooking pots, so his gang could wear them as helmets!', picture: 'pots' },
    { text: `Ready, ${logan}? Ready, ${islay}? Zoom, zoom, zoom!`, picture: 'heroes' },
  ],
  together: [
    { text: 'Uh oh! Now the Captain is very cross, and his baddies are fighting back!', picture: 'fight' },
    { text: `But ${logan} and ${islay} are not alone. They helped their friends, and now their friends will help them!`, picture: 'friends' },
    { text: 'Did you know that astronauts float about in space? Even their breakfast floats!', picture: 'float' },
    { text: 'Nearly all the diamonds are found. One more big adventure. Zoom, zoom, zoom!', picture: 'heroes' },
  ],
  end: [
    { text: 'The yeti stopped. He wasn’t bad at all! He only got a fright from that great big pop.', picture: 'sorry' },
    { text: 'And the Captain only kept the diamonds because he’s scared of the dark.', picture: 'scared' },
    { text: 'So everybody put the star back together, piece by piece… and it shone again!', picture: 'mend' },
    { text: 'They kept one wee piece for the Captain. His very own night light!', picture: 'nightlight' },
    { text: 'Did you know the stars are there in the daytime, too? The Sun is just too bright to see them!', picture: 'day' },
    { text: 'Then they had one last party, and went home to bed. Night night, wee stars.', picture: 'bed' },
  ],
};

/** The part told before each stage's map (stage 1 first). */
export const TALE_BEFORE_STAGE: readonly TalePart[] = ['open', 'captain', 'together'];
/** Finishing this level tells the ending. */
export const TALE_END_LEVEL = 'S3L08';

/** The recorded clip for a page ("tale-open-0"); also how a player's save remembers a part ("tale-open"). */
export const taleId = (part: TalePart): string => `tale-${part}`;
export const taleClip = (part: TalePart, page: number): string => `${taleId(part)}-${page}`;

/** The part to tell before this stage's map, unless this player has already heard it. */
export function taleDue(stage: number, heard: readonly string[]): TalePart | undefined {
  const part = TALE_BEFORE_STAGE[stage - 1];
  return part && !heard.includes(taleId(part)) ? part : undefined;
}

/** Every line to record (scripts/make-voices.ts), all said by the narrator. */
export function taleLines(): { key: string; speaker: 'narrator'; text: string }[] {
  return (Object.keys(TALE) as TalePart[]).flatMap((part) =>
    TALE[part].map((page, i) => ({ key: taleClip(part, i), speaker: 'narrator' as const, text: sayNames(page.text) })));
}
