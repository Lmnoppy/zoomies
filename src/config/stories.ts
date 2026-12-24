import { SAY_NAMES } from './heroNames.ts';
import type { HeroId } from './tuning';

/** Everyone with a voice: the storyteller, the friends, and the big baddies in their cutscenes. */
export type Speaker = 'narrator' | 'wisp' | 'morag' | 'dougie' | 'ember' | 'zog' | 'clover' | 'captain' | 'bruno' | 'yeti';

/**
 * The story before each level (card 021): the friend says hello, tells what happened, and asks for
 * help. Short sentences a grown-up can read along with; the friend also says them aloud.
 * `{name}` is the player's name. The first time a player plays a level they hear the whole story;
 * after that just the last page (the ask), so replays get going quickly.
 */
export type StoryPicture =
  | { kind: 'heroes' }
  | { kind: 'diamonds' }
  | { kind: 'grabber' }
  | { kind: 'boss' }
  | { kind: 'pots' }
  | { kind: 'items'; item: 'lantern' | 'tool' | 'egg' | 'cup' | 'spark' | 'bunny'; count: number }
  | { kind: 'rocket' }
  | { kind: 'unicorn' }
  | { kind: 'friends' }
  | { kind: 'yeti' }
  | { kind: 'kick' }
  | { kind: 'throws' }
  | { kind: 'zoombar' }
  | { kind: 'rescue' }
  | { kind: 'hotrock' }
  | { kind: 'power'; power: 'water' | 'fire' }
  | { kind: 'none' };

export interface StoryPage {
  text: string;
  picture: StoryPicture;
}

export interface Story {
  speaker: Exclude<Speaker, 'captain' | 'bruno' | 'yeti'>;
  pages: StoryPage[];
}

export const STORIES: Record<string, Story> = {
  L01: {
    speaker: 'narrator',
    pages: [
      { text: 'Here we are in the meadow, where lots of the diamonds landed.', picture: { kind: 'diamonds' } },
      { text: 'Oh no! The sneaky Grabbers are pinching the magic diamonds.', picture: { kind: 'grabber' } },
      { text: 'Can you zoom across the meadow and grab the diamonds, {name}? Let’s go!', picture: { kind: 'diamonds' } },
    ],
  },
  L02: {
    speaker: 'wisp',
    pages: [
      { text: 'Hello! I’m Wisp, a wee ghost. Och, don’t be scared. I’m friendly!', picture: { kind: 'none' } },
      { text: 'I live in an old castle, but I got lost in the Crystal Caves.', picture: { kind: 'none' } },
      { text: 'And I dropped my five lanterns. Now it’s awfy dark!', picture: { kind: 'items', item: 'lantern', count: 5 } },
      { text: 'Will you find my lanterns and take me home, {name}? Thank you!', picture: { kind: 'items', item: 'lantern', count: 5 } },
    ],
  },
  L03: {
    speaker: 'morag',
    pages: [
      { text: 'Hello! I’m Big Morag. I make the shiny diamonds in my workshop.', picture: { kind: 'diamonds' } },
      { text: 'But a teeny mouse ran past, and I got such a fright!', picture: { kind: 'none' } },
      { text: 'I dropped my four tools: my hammer, my spanner, my brush and my cog.', picture: { kind: 'items', item: 'tool', count: 4 } },
      { text: 'And grumpy Captain Grumbleguts is sitting on a sack of my diamonds!', picture: { kind: 'boss' } },
      { text: 'Can you find my tools, and bop the Captain three times, {name}? Off you go!', picture: { kind: 'items', item: 'tool', count: 4 } },
    ],
  },
  L04: {
    speaker: 'dougie',
    pages: [
      { text: 'Hello there. I’m Dougie the dino. I love bagpipe music… and naps.', picture: { kind: 'none' } },
      { text: 'I had a wee nap on the hill, and my four eggs rolled away!', picture: { kind: 'items', item: 'egg', count: 4 } },
      { text: 'There’s a loch by my nest. A water bubble lets you swim!', picture: { kind: 'power', power: 'water' } },
      { text: 'Will you catch my eggs and bring them home to my nest, {name}? Thank you.', picture: { kind: 'items', item: 'egg', count: 4 } },
    ],
  },
  L05: {
    speaker: 'ember',
    pages: [
      { text: 'Hello… I’m Ember, the little fire dragon. Ah… ah… achoo!', picture: { kind: 'none' } },
      { text: 'I’ve got a terrible cold, and I keep sneezing bubbles!', picture: { kind: 'none' } },
      { text: 'Three warm honey drinks would make me all better.', picture: { kind: 'items', item: 'cup', count: 3 } },
      { text: 'Grab the fire bubble, and my sneezes won’t bother you.', picture: { kind: 'power', power: 'fire' } },
      { text: 'Will you bring me my warm drinks, {name}? Oh, thank you!', picture: { kind: 'items', item: 'cup', count: 3 } },
    ],
  },
  L06: {
    speaker: 'zog',
    pages: [
      { text: 'Hello! I’m Zog, a wee space lizard. I came to see the big black hole!', picture: { kind: 'none' } },
      { text: 'But I bumped my saucer on the space rocks. Bonk!', picture: { kind: 'none' } },
      { text: 'My three star sparks fell out, and my saucer can’t fly without them.', picture: { kind: 'items', item: 'spark', count: 3 } },
      { text: 'Hop in your rocket! Fly up, down and along. Bumping a rock just goes boing.', picture: { kind: 'rocket' } },
      { text: 'Will you find my star sparks, {name}? Thank you!', picture: { kind: 'items', item: 'spark', count: 3 } },
    ],
  },
  L07: {
    speaker: 'clover',
    pages: [
      { text: 'Hello! I’m Clover the rabbit. And this is Thistle, the magic unicorn!', picture: { kind: 'unicorn' } },
      { text: 'Thistle loves to run. Hop on, and you can gallop like the wind!', picture: { kind: 'unicorn' } },
      { text: 'My four baby bunnies are playing hide and seek, and they won’t come home for tea.', picture: { kind: 'items', item: 'bunny', count: 4 } },
      { text: 'They’re hiding in the bushes. Look for their wee ears!', picture: { kind: 'items', item: 'bunny', count: 4 } },
      { text: 'Will you find my babies and bring them home, {name}? Thank you!', picture: { kind: 'items', item: 'bunny', count: 4 } },
    ],
  },
  L08: {
    speaker: 'narrator',
    pages: [
      { text: 'Brrr! All our friends went up the snowy mountains to play.', picture: { kind: 'friends' } },
      { text: 'But a big, hairy yeti with pointy teeth is throwing snowballs at them!', picture: { kind: 'yeti' } },
      { text: 'Splat! They are all hiding behind the snow walls. You can hide there too.', picture: { kind: 'friends' } },
      { text: 'Dodge the snowballs, get up close, and do a super ninja kick!', picture: { kind: 'kick' } },
      { text: 'Can you stop the cheeky yeti and save our friends, {name}? Let’s go!', picture: { kind: 'yeti' } },
    ],
  },
  // Stage 2 (card 028): shorter, because everyone has met before.
  S2L01: {
    speaker: 'narrator',
    pages: [
      { text: 'Uh oh! The cheeky baddies are back, and they’re even tougher!', picture: { kind: 'pots' } },
      { text: 'They pinched Big Morag’s cooking pots, and put them on their heads!', picture: { kind: 'pots' } },
      { text: 'Bop them once, and the pot goes clang! Bop them again to win.', picture: { kind: 'pots' } },
      { text: 'Can you zoom across the meadow and bop those pots, {name}? Let’s go!', picture: { kind: 'diamonds' } },
    ],
  },
  S2L02: {
    speaker: 'wisp',
    pages: [
      { text: 'Hello again! It’s me, Wisp. Och, what a night!', picture: { kind: 'none' } },
      { text: 'The wind blew my five lanterns away, deep into the caves.', picture: { kind: 'items', item: 'lantern', count: 5 } },
      { text: 'Will you find my lanterns one more time, {name}? Thank you!', picture: { kind: 'items', item: 'lantern', count: 5 } },
    ],
  },
  S2L03: {
    speaker: 'morag',
    pages: [
      { text: 'Oh, hello! Those cheeky baddies pinched my pots and my tools!', picture: { kind: 'pots' } },
      { text: 'And the Captain is back! He’s tougher now. Bop him five times.', picture: { kind: 'boss' } },
      { text: 'Can you find my four tools, and get my diamonds back, {name}?', picture: { kind: 'items', item: 'tool', count: 4 } },
    ],
  },
  S2L04: {
    speaker: 'dougie',
    pages: [
      { text: 'Hello there. I had another wee nap… and off my eggs went again!', picture: { kind: 'items', item: 'egg', count: 4 } },
      { text: 'They roll faster now! But you are much faster than an egg.', picture: { kind: 'items', item: 'egg', count: 4 } },
      { text: 'Will you catch my four eggs and bring them home, {name}? Thank you.', picture: { kind: 'items', item: 'egg', count: 4 } },
    ],
  },
  S2L05: {
    speaker: 'ember',
    pages: [
      { text: 'Hello… it’s Ember. My cold came back. Ah… ah… achoo!', picture: { kind: 'none' } },
      { text: 'It’s a big one! I’m sneezing even more bubbles.', picture: { kind: 'power', power: 'fire' } },
      { text: 'Will you bring me four warm honey drinks, {name}? Oh, thank you!', picture: { kind: 'items', item: 'cup', count: 4 } },
    ],
  },
  S2L06: {
    speaker: 'zog',
    pages: [
      { text: 'Hello! Zog here. I was nearly home, and then… bonk! More space rocks!', picture: { kind: 'none' } },
      { text: 'My saucer dropped four star sparks, and the rocks are even wobblier now.', picture: { kind: 'items', item: 'spark', count: 4 } },
      { text: 'Will you fly your rocket and find my star sparks, {name}? Thank you!', picture: { kind: 'rocket' } },
    ],
  },
  S2L07: {
    speaker: 'clover',
    pages: [
      { text: 'Hello again! My babies love hide and seek. They want another go!', picture: { kind: 'items', item: 'bunny', count: 4 } },
      { text: 'Thistle can jump right over the streams. Hold on tight!', picture: { kind: 'unicorn' } },
      { text: 'Will you find my four wee babies again, {name}? Thank you!', picture: { kind: 'items', item: 'bunny', count: 4 } },
    ],
  },
  S2L08: {
    speaker: 'narrator',
    pages: [
      { text: 'Brrr! The cheeky yeti is back, and he’s throwing even more snowballs!', picture: { kind: 'yeti' } },
      { text: 'Our friends are hiding behind the snow walls again.', picture: { kind: 'friends' } },
      { text: 'He’s tougher now. It takes two super ninja kicks to stop him!', picture: { kind: 'kick' } },
      { text: 'Can you stop the yeti and save our friends, {name}? Let’s go!', picture: { kind: 'yeti' } },
    ],
  },
  // Stage 3 (card 033): the baddies hit back. The first story explains the zoom bar and the friends' rescue.
  S3L01: {
    speaker: 'narrator',
    pages: [
      { text: 'Oh dear! Now the baddies are really cross, and they’re fighting back!', picture: { kind: 'throws' } },
      { text: 'When you see this sign, watch out! Jump, or zoom right through.', picture: { kind: 'throws' } },
      { text: 'Every bump takes a bolt of zoom. Diamonds fill it up again!', picture: { kind: 'zoombar' } },
      { text: 'All out of zoom? Don’t worry! A friend will come and help you.', picture: { kind: 'rescue' } },
      { text: 'Are you ready for the biggest adventure yet, {name}? Let’s go!', picture: { kind: 'diamonds' } },
    ],
  },
  S3L02: {
    speaker: 'wisp',
    pages: [
      { text: 'Woo, hello! The skeletons played catch with my five lanterns!', picture: { kind: 'items', item: 'lantern', count: 5 } },
      { text: 'Mind your head! They’re throwing their bones about, too.', picture: { kind: 'throws' } },
      { text: 'Will you be brave and find my lanterns, {name}? Thank you!', picture: { kind: 'items', item: 'lantern', count: 5 } },
    ],
  },
  S3L03: {
    speaker: 'morag',
    pages: [
      { text: 'Hello, my wee pal! What a mess! My tools are gone again.', picture: { kind: 'items', item: 'tool', count: 4 } },
      { text: 'The Captain is throwing slippy banana skins! Bop him six times.', picture: { kind: 'boss' } },
      { text: 'Can you find my four tools, and stop that Captain, {name}?', picture: { kind: 'items', item: 'tool', count: 4 } },
    ],
  },
  S3L04: {
    speaker: 'dougie',
    pages: [
      { text: 'Hello there. The zombies had a pillow fight, and woke up my eggs!', picture: { kind: 'throws' } },
      { text: 'Off they rolled, faster than ever. Oh, my poor wee eggs!', picture: { kind: 'items', item: 'egg', count: 4 } },
      { text: 'Will you catch all four and bring them home, {name}? Thank you.', picture: { kind: 'items', item: 'egg', count: 4 } },
    ],
  },
  S3L05: {
    speaker: 'ember',
    pages: [
      { text: 'Achoo! Oh, it’s you! I’ve got the sniffles one more time.', picture: { kind: 'none' } },
      { text: 'Big Bruno is stomping about out there. Hop over his dusty waves!', picture: { kind: 'none' } },
      { text: 'Will you bring me four warm honey drinks, {name}? You’re so kind!', picture: { kind: 'items', item: 'cup', count: 4 } },
    ],
  },
  S3L06: {
    speaker: 'zog',
    pages: [
      { text: 'Zog here! My saucer went bonk again, and out fell five star sparks!', picture: { kind: 'items', item: 'spark', count: 5 } },
      { text: 'Careful! The glowing orange rocks are hot, hot, hot! Fly round them.', picture: { kind: 'hotrock' } },
      { text: 'Will you fly out and find my star sparks, {name}? Thank you!', picture: { kind: 'rocket' } },
    ],
  },
  S3L07: {
    speaker: 'clover',
    pages: [
      { text: 'Oh, hello! The wolves are pouncing, and my babies ran off to hide!', picture: { kind: 'items', item: 'bunny', count: 4 } },
      { text: 'Thistle isn’t scared of wolves. Gallop right through them!', picture: { kind: 'unicorn' } },
      { text: 'Will you find my four wee babies, {name}? Thank you!', picture: { kind: 'items', item: 'bunny', count: 4 } },
    ],
  },
  S3L08: {
    speaker: 'narrator',
    pages: [
      { text: 'Brrr! The yeti is back, and he has never been so grumpy!', picture: { kind: 'yeti' } },
      { text: 'His snowballs take your zoom now. Hide behind the snow walls!', picture: { kind: 'zoombar' } },
      { text: 'It takes three super ninja kicks to stop him this time!', picture: { kind: 'kick' } },
      { text: 'Can you save all our friends one last time, {name}? Let’s go!', picture: { kind: 'friends' } },
    ],
  },
};

/** How the speech voices should say our Scottish names (shown spelled properly on screen). */
const SAY_AS: [string | RegExp, string][] = [
  ...Object.entries(SAY_NAMES),
  [/Grumbleguts/g, 'Grumble-guts'],
];

/** The text to show, with the player's name filled in. */
export function storyText(page: StoryPage, name: string): string {
  return page.text.replace('{name}', name);
}

/** Names spelled the way they sound, for the recordings. */
export function sayNames(text: string): string {
  return SAY_AS.reduce((t, [re, say]) => t.replaceAll(re, say), text);
}

/** The text to speak: same words, names spelled the way they sound. */
export function spokenText(page: StoryPage, name: string): string {
  return sayNames(storyText(page, name));
}

/**
 * Recorded voices (card 023): every page is a small audio clip in public/voices, made once with
 * scripts/make-voices.ts. A recording can't know the player's name, so on the ask pages the friend
 * says "wee lad" to Logan and "wee lass" to Islay instead (the name still shows on screen).
 */
export const CALL: Record<HeroId, { id: string; words: string }> = {
  logan: { id: 'lad', words: 'wee lad' },
  islay: { id: 'lass', words: 'wee lass' },
};

/** The clip for one page: "L02-1", or "L02-3-lass" for a page that says the name. */
export function clipKey(levelId: string, index: number, hero: HeroId): string {
  const page = STORIES[levelId].pages[index];
  return page.text.includes('{name}') ? `${levelId}-${index}-${CALL[hero].id}` : `${levelId}-${index}`;
}

/** Every line to record: its clip key, who says it, and the words to say. */
export function voiceLines(): { key: string; speaker: Speaker; text: string }[] {
  const out: { key: string; speaker: Speaker; text: string }[] = [];
  for (const [levelId, story] of Object.entries(STORIES)) {
    story.pages.forEach((page, i) => {
      const heroes: HeroId[] = page.text.includes('{name}') ? ['logan', 'islay'] : ['logan'];
      for (const hero of heroes) out.push({ key: clipKey(levelId, i, hero), speaker: story.speaker, text: spokenText(page, CALL[hero].words) });
    });
  }
  return out;
}

/** Which pages to show: the whole story the first time, then just the ask. */
export function pagesFor(story: Story, seenBefore: boolean): StoryPage[] {
  return seenBefore ? story.pages.slice(-1) : story.pages;
}
