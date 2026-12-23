// EmmerWord (Yorkshire Dales) scenic backgrounds
import emmerdaleFarmImg from '../assets/images/emmerdale_farm_1797525300260.jpg';
import woolpackPubImg from '../assets/images/woolpack_pub_1797525300649.jpg';
import dingleCottageImg from '../assets/images/dingle_cottage_1797525301614.jpg';
import homeFarmManorImg from '../assets/images/home_farm_manor_1797525301528.jpg';
import villageMainStreetImg from '../assets/images/village_main_street_1797525301522.jpg';
import yorkshireDalesStormImg from '../assets/images/yorkshire_dales_storm_1797525302229.jpg';

// BolanWord (T. Rex & Marc Bolan) scenic backgrounds
import electricStageImg from '../assets/images/trex_electric_stage_1797993281829.jpg';
import glamDiscoImg from '../assets/images/trex_glam_disco_1797993283304.jpg';
import cosmicSwanImg from '../assets/images/trex_cosmic_swan_1797993283683.jpg';
import sliderVinylImg from '../assets/images/trex_slider_vinyl_1797993283555.jpg';
import mysticForestImg from '../assets/images/trex_mystic_forest_1797993284738.jpg';
import chromeCruiserImg from '../assets/images/trex_chrome_cruiser_1797993285853.jpg';

import { GAME_PACKS, GamePackId } from './packs.ts';

export interface ReefLevel {
  id: number;
  name: string;
  pack: string;
  packId: GamePackId;
  tiles: string[];
  tileBadges: number[];
  tileScores: number[];
  targetWords: string[];
  wordPaths: Record<string, number[]>;
  backgroundImage: string;
  backgroundAlt: string;
  backgroundOverlayClass: string;
  backgroundImageClass?: string;
}

export interface GenerateLevelOptions {
  packId?: GamePackId;
  previousTargetCount?: number;
  previousBgImage?: string;
  recentWords?: Set<string>;
}

const RARE_SCORE_MAP: Record<string, number> = {
  A: 1, E: 1, I: 1, O: 1, U: 1, N: 1, R: 1, T: 1, L: 1, S: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5, J: 5, X: 5, Q: 5, Z: 5,
};

const TARGET_COUNT_OPTIONS = [3, 4, 5, 6, 7] as const;

// Strictly horizontal & vertical (orthogonal) neighbor lookup for the 2x5 tile dock (indices 0..9)
const ORTHO_NEIGHBORS: readonly (readonly number[])[] = Array.from({ length: 10 }, (_, i) => {
  const r = Math.floor(i / 5);
  const c = i % 5;
  const neighbors: number[] = [];
  if (r > 0) neighbors.push(i - 5);
  if (r < 1) neighbors.push(i + 5);
  if (c > 0) neighbors.push(i - 1);
  if (c < 4) neighbors.push(i + 1);
  return neighbors;
});

const HOT_FILL_LETTERS = ['A', 'E', 'R', 'T', 'N', 'S', 'L', 'O', 'I', 'D', 'M', 'P'] as const;

interface ScenePreset {
  backgroundImage: string;
  variants: {
    alt: string;
    overlayClass: string;
    imageClass?: string;
  }[];
  titles: string[];
  keywords: Set<string>;
}

const PACK_SCENES: Record<GamePackId, ScenePreset[]> = {
  emmerdale: [
    {
      backgroundImage: emmerdaleFarmImg,
      variants: [
        {
          alt: 'Emmerdale Farm stone farmhouse in the Yorkshire Dales at golden morning light',
          overlayClass: 'from-slate-950/65 via-emerald-950/25 to-slate-950/70',
        },
        {
          alt: 'Butlers Farm pastures in cool misty Yorkshire dawn',
          overlayClass: 'from-teal-950/70 via-cyan-950/35 to-slate-950/80',
          imageClass: 'scale-x-[-1] saturate-90 brightness-90',
        },
      ],
      titles: ['Emmerdale Farm', 'Butlers Pastures', 'Sugden Heartland', 'Yorkshire Harvest', 'Dawn Over the Fields'],
      keywords: new Set([
        'FARM', 'SUGDEN', 'ANNIE', 'JACK', 'JOE', 'PEGGY', 'MATT', 'SKILBECK', 'DOLLY',
        'ANDY', 'VICTORIA', 'ROBERT', 'SARAH', 'BUTLERS', 'BARTON', 'MOIRA', 'PETE', 'ROSS',
        'FINN', 'ADAM', 'HOLLY', 'MATTY', 'BARN', 'SHEEP', 'LAMB', 'FLOCK', 'HERD', 'COW',
        'COWS', 'BULL', 'CALF', 'HAY', 'BALE', 'CROP', 'PLOW', 'OAT', 'OATS', 'CORN', 'RYE',
        'TRACTOR', 'MILK', 'FIELD', 'GATE', 'YARD', 'GLOVER', 'NED', 'DAVE', 'WYCHWOOD',
      ]),
    },
    {
      backgroundImage: woolpackPubImg,
      variants: [
        {
          alt: 'The Woolpack stone village pub glowing warmly at dusk',
          overlayClass: 'from-slate-950/65 via-amber-950/20 to-slate-950/75',
        },
        {
          alt: 'Cosy evening lanterns glowing outside The Woolpack',
          overlayClass: 'from-amber-950/70 via-rose-950/25 to-slate-950/80',
          imageClass: 'scale-x-[-1] saturate-125 brightness-95',
        },
      ],
      titles: ['The Woolpack', 'Last Orders', 'Woolpack Regulars', 'Pints & Village Gossip', 'Behind the Bar'],
      keywords: new Set([
        'WOOLPACK', 'PUB', 'BAR', 'TAP', 'INN', 'PINT', 'ALE', 'BREW', 'KEG', 'PIE', 'STEW',
        'AMOS', 'BREARLY', 'HENRY', 'WILKS', 'SETH', 'BETTY', 'ALAN', 'TURNER', 'DIANE',
        'CHAS', 'CHARITY', 'MARLON', 'TERRY', 'BOB', 'RYAN', 'GAIL', 'WOOL', 'PACK', 'SIEGE',
      ]),
    },
    {
      backgroundImage: dingleCottageImg,
      variants: [
        {
          alt: 'Wishing Well stone cottage nestled by Yorkshire woodland at sunset',
          overlayClass: 'from-slate-950/65 via-stone-950/25 to-slate-950/75',
        },
        {
          alt: 'Wishing Well Cottage under deep blue twilight skies',
          overlayClass: 'from-indigo-950/70 via-blue-950/35 to-slate-950/80',
          imageClass: 'scale-x-[-1] hue-rotate-15 brightness-90',
        },
      ],
      titles: ['The Dingle Clan', 'Wishing Well Cottage', 'The Dingle Code', 'Dingle Family Court', 'Scrapyard Shenanigans'],
      keywords: new Set([
        'DINGLE', 'WISHING', 'WELL', 'COTTAGE', 'ZAK', 'LISA', 'NELLIE', 'BUTCH', 'BEN',
        'TINA', 'SAM', 'SAMSON', 'LYDIA', 'CAIN', 'SHADRACH', 'FAITH', 'MANDY', 'DEBBIE',
        'BELLE', 'AARON', 'NOAH', 'ELI', 'GENNIE', 'VINNY', 'NATE', 'CALEB', 'RUBY', 'DEL',
        'MOSES', 'EVE', 'LIV', 'CLAN', 'CODE', 'COURT', 'SCRAP', 'PIG', 'STY', 'COOP', 'ALFIE',
        'PIPER', 'CHIP', 'SCAM', 'HEIST', 'VAN',
      ]),
    },
    {
      backgroundImage: homeFarmManorImg,
      variants: [
        {
          alt: 'Home Farm Georgian stone manor estate in misty blue twilight',
          overlayClass: 'from-slate-950/60 via-sky-950/25 to-slate-950/75',
        },
        {
          alt: 'Golden dusk over Home Farm parkland and the distant Yorkshire Dales',
          overlayClass: 'from-amber-950/65 via-slate-900/30 to-slate-950/80',
          imageClass: 'scale-x-[-1] sepia-[0.2] saturate-125 brightness-95',
        },
      ],
      titles: ['Home Farm Estate', 'The Tate Dynasty', 'Manor Secrets', 'High Stakes at Home Farm', 'Heirs & Rivals'],
      keywords: new Set([
        'HOME', 'MANOR', 'ESTATE', 'TATE', 'FRANK', 'KIM', 'CHRIS', 'ZOE', 'JAMIE', 'JEAN',
        'ANDREA', 'MILLIE', 'GRAHAM', 'FOSTER', 'WHITE', 'CHRISSIE', 'REBECCA', 'LACHLAN',
        'DECLAN', 'MEGAN', 'MACEY', 'WILL', 'DAWN', 'TAYLOR', 'STABLE', 'HORSE', 'PONY',
        'RACE', 'HUNT', 'HEIR', 'WILLS', 'DEED', 'WOOD', 'WOODS', 'HIDE', 'HOP', 'BISTRO',
      ]),
    },
    {
      backgroundImage: villageMainStreetImg,
      variants: [
        {
          alt: 'Emmerdale village main street with stone bridge and parish church tower',
          overlayClass: 'from-slate-950/70 via-slate-900/30 to-slate-950/75',
        },
        {
          alt: 'Emmerdale Main Street cottages in crisp morning light',
          overlayClass: 'from-sky-950/70 via-blue-950/35 to-slate-950/80',
          imageClass: 'scale-x-[-1] brightness-90 contrast-105',
        },
      ],
      titles: ['Main Street', 'Village Legends', 'Beckindale Echoes', 'Emmerdale Vets & Cafe', 'Parish & Post Office'],
      keywords: new Set([
        'VILLAGE', 'PARISH', 'CHURCH', 'VICAR', 'CAFE', 'SHOP', 'POST', 'VET', 'VETS',
        'SALON', 'GARAGE', 'GRANGE', 'HALL', 'BRIDGE', 'LANE', 'STONE', 'WALL', 'ERIC',
        'POLLARD', 'VAL', 'DAVID', 'EDNA', 'BIRCH', 'PEARL', 'LEN', 'PADDY', 'KIRK', 'RHONA',
        'VANESSA', 'LAUREL', 'ASHLEY', 'THOMAS', 'GABBY', 'ARTHUR', 'VIV', 'VIC', 'WINDSOR',
        'HOPE', 'BRENDA', 'NICOLA', 'RODNEY', 'BERNICE', 'SHARMA', 'JAI', 'PRIYA', 'RISHI',
        'LIAM', 'CHARLES', 'HARRIET', 'TEA', 'CAKE', 'FETE', 'FAIR', 'SHOW', 'VOW', 'WED',
        'TOOTSIE', 'PET', 'DOG', 'HOTTEN', 'OTLEY', 'ESHOLT', 'LEEDS', 'BECKINDALE',
      ]),
    },
    {
      backgroundImage: yorkshireDalesStormImg,
      variants: [
        {
          alt: 'Dramatic Yorkshire Dales moorland hills and dry-stone wall under breaking storm clouds',
          overlayClass: 'from-slate-950/60 via-slate-900/20 to-slate-950/75',
        },
        {
          alt: 'Electric storm gathering over the Yorkshire Dales moors',
          overlayClass: 'from-slate-950/75 via-sky-950/35 to-slate-950/85',
          imageClass: 'scale-x-[-1] contrast-125 saturate-90',
        },
      ],
      titles: ['Yorkshire Dales', 'Super Soap Week', 'Storm Over the Moors', 'Dales Drama', 'Beckindale Cliffhanger'],
      keywords: new Set([
        'STORM', 'CRASH', 'PLANE', 'FIRE', 'FLOOD', 'STUNT', 'FEUD', 'DRAMA', 'SOAP',
        'MOOR', 'MOORS', 'DALE', 'DALES', 'VALE', 'CRAG', 'BECK', 'YORKSHIRE', 'EMMERDALE',
        'KING', 'TOM', 'JIMMY', 'CARL', 'MATTHEW', 'MAX', 'SADIE', 'MEENA', 'CAMERON',
        'PIERCE', 'JAIL', 'COP', 'LAW', 'PLOT', 'LORE', 'ERA', 'AIRE', 'WHARFE', 'ARNCLIFFE',
      ]),
    },
  ],
  bolan: [
    {
      backgroundImage: electricStageImg,
      variants: [
        {
          alt: '1971 glam rock stage with vintage sunburst Les Paul guitar and Marshall stacks in golden spotlights',
          overlayClass: 'from-slate-950/65 via-amber-950/25 to-slate-950/75',
        },
        {
          alt: 'Wembley Empire Pool concert stage glowing in smoky midnight blue and gold',
          overlayClass: 'from-slate-950/70 via-indigo-950/30 to-slate-950/80',
          imageClass: 'scale-x-[-1] contrast-110 brightness-95',
        },
      ],
      titles: ['Electric Warrior', 'Wembley Empire Pool', '20th Century Riff', 'Born to Boogie', 'Live & Electric'],
      keywords: new Set([
        'ELECTRIC', 'WARRIOR', 'BANG', 'GONG', 'GET', 'STAGE', 'LIVE', 'GIG', 'TOUR', 'SHOW',
        'WEMBLEY', 'EMPIRE', 'POOL', 'ARENA', 'CROWD', 'GUITAR', 'LES', 'GIBSON', 'FENDER',
        'AMP', 'AMPS', 'FUZZ', 'WAH', 'VOX', 'RIFF', 'CHORD', 'ROCK', 'ROLL', 'CENTURY',
        'BOY', 'TOY', 'RAW', 'RAMP', 'SHOCK', 'LOUD', 'FIRE', 'FLAME', 'SPARK', 'FLASH',
        'BILL', 'LEGEND', 'CURRIE', 'STEVE', 'DRUM', 'DRUMS', 'BASS', 'CHILDREN', 'RINGO', 'STARR',
      ]),
    },
    {
      backgroundImage: glamDiscoImg,
      variants: [
        {
          alt: '1970s London glam rock theater with shimmering mirrorball and burgundy velvet curtains',
          overlayClass: 'from-slate-950/65 via-rose-950/25 to-slate-950/75',
        },
        {
          alt: 'Ballrooms of Mars glowing with crimson and gold stardust reflections',
          overlayClass: 'from-purple-950/70 via-rose-950/30 to-slate-950/80',
          imageClass: 'scale-x-[-1] saturate-115 brightness-95',
        },
      ],
      titles: ['Ballrooms of Mars', 'T. Rextasy Night', 'Glam & Glitter', 'Top of the Pops', 'Dandy in the Underworld'],
      keywords: new Set([
        'GLAM', 'GLITTER', 'SATIN', 'VELVET', 'FEATHER', 'BOA', 'SILK', 'LACE', 'BOOTS', 'COAT',
        'CANE', 'HAT', 'RING', 'RINGS', 'DANDY', 'DISCO', 'BOOGIE', 'DANCE', 'DANCER', 'BALLROOMS',
        'MARS', 'HOT', 'LOVE', 'LASER', 'SOLID', 'GOLD', 'EASY', 'ACTION', 'GROOVER', 'GROOVE',
        'TOP', 'POPS', 'BBC', 'POP', 'FAN', 'FANS', 'MANIA', 'TREXTASY', 'DINO', 'GLORIA', 'JONES',
        'BOWIE', 'DAVID', 'ELTON', 'RUBY', 'JEWEL', 'SHINE', 'SMILE', 'KISS', 'LIPS', 'SUIT', 'SOUL',
      ]),
    },
    {
      backgroundImage: cosmicSwanImg,
      variants: [
        {
          alt: 'Graceful white swan gliding across a midnight lake beneath a glowing crescent moon and starry sky',
          overlayClass: 'from-slate-950/60 via-indigo-950/25 to-slate-950/75',
        },
        {
          alt: 'Starlit cosmic waters beneath a crimson-tinted twilight crescent moon',
          overlayClass: 'from-indigo-950/70 via-slate-900/30 to-slate-950/80',
          imageClass: 'scale-x-[-1] hue-rotate-15 brightness-95',
        },
      ],
      titles: ['Ride a White Swan', 'Cosmic Dancer', 'Planet Queen', 'Crimson Moon', 'A Beard of Stars'],
      keywords: new Set([
        'SWAN', 'WHITE', 'RIDE', 'COSMIC', 'PLANET', 'QUEEN', 'STAR', 'STARS', 'BEARD', 'MOON',
        'CRIMSON', 'LUNAR', 'SOLAR', 'SUN', 'MAMBO', 'SPACE', 'SPACEBALL', 'RICOCHET', 'COSMOS',
        'ORBIT', 'COMET', 'UNIVERSE', 'SKY', 'NIGHT', 'DIAMOND', 'HALO', 'PEARL', 'OPAL', 'SEA',
        'WAVE', 'TIDE', 'WING', 'THUNDER', 'STORM', 'DAWN', 'DREAM', 'TEENAGE', 'VISION', 'DOMINO',
        'DOVE', 'MONOLITH', 'VENUS', 'LOON', 'MIST', 'SILVER', 'LIGHT', 'BEAM', 'RAY', 'RAYS',
      ]),
    },
    {
      backgroundImage: sliderVinylImg,
      variants: [
        {
          alt: '1972 London recording studio at midnight with spinning black vinyl, glowing vacuum tubes, and reel-to-reel tape deck',
          overlayClass: 'from-slate-950/65 via-amber-950/20 to-slate-950/75',
        },
        {
          alt: 'Warm analog studio control room during late-night T. Rex Wax Co. sessions',
          overlayClass: 'from-stone-950/70 via-amber-950/30 to-slate-950/80',
          imageClass: 'scale-x-[-1] sepia-[0.15] contrast-105',
        },
      ],
      titles: ['The Slider Sessions', 'Trident Studios', 'T. Rex Wax Co.', 'Château Midnight', 'Tanx & Tape Reels'],
      keywords: new Set([
        'SLIDER', 'TANX', 'ZINC', 'ALLOY', 'ZIP', 'GUN', 'VINYL', 'DISC', 'TAPE', 'REEL', 'DEMO',
        'TRACK', 'ALBUM', 'SINGLE', 'SIDE', 'CHART', 'FLY', 'EMI', 'WAX', 'TRIDENT', 'CHATEAU',
        'PARIS', 'ABBEY', 'RADIO', 'TONY', 'VISCONTI', 'TELEGRAM', 'SAM', 'METAL', 'GURU', 'MAIN',
        'MAN', 'BABY', 'STRANGE', 'BABE', 'FLO', 'EDDIE', 'MARK', 'SOUND', 'PIT', 'GLOW', 'BEAT',
        'HORN', 'SAX', 'CHOIR', 'SONG', 'SING', 'SITAR', 'CHROME', 'BRASS', 'MARC', 'BOLAN', 'REX',
      ]),
    },
    {
      backgroundImage: mysticForestImg,
      variants: [
        {
          alt: 'Enchanted twilight British forest clearing with acoustic guitar, bongos, and campfire beneath ancient mossy oaks',
          overlayClass: 'from-slate-950/65 via-emerald-950/25 to-slate-950/75',
        },
        {
          alt: 'Moonlit misty woodland glade from the psychedelic folk era of Tyrannosaurus Rex',
          overlayClass: 'from-teal-950/70 via-slate-950/30 to-slate-950/80',
          imageClass: 'scale-x-[-1] saturate-95 brightness-90',
        },
      ],
      titles: ['Unicorn Glade', 'Prophets & Sages', 'The Wizard’s Hat', 'Mystic Lady', 'Bongos in the Woods'],
      keywords: new Set([
        'UNICORN', 'PROPHET', 'FOLK', 'MYSTIC', 'LADY', 'WIZARD', 'MAGIC', 'SPELL', 'MYTH',
        'ELF', 'ELVES', 'FAIRY', 'DRAGON', 'KNIGHT', 'KING', 'CROWN', 'THRONE', 'SWORD', 'CASTLE',
        'TOWER', 'SPIRES', 'FOREST', 'WOOD', 'WOODS', 'OAK', 'WILLOW', 'ROSE', 'LOTUS', 'TREE',
        'SEAL', 'SEASONS', 'WARLORD', 'ROYAL', 'DEBORAH', 'DEBORA', 'CAT', 'BLACK', 'BONGO',
        'BONGOS', 'CONGA', 'MICKEY', 'FINN', 'TOOK', 'HARP', 'FLUTE', 'JOHN', 'PEEL', 'RABBIT',
        'FIGHTER', 'WOLF', 'BEAR', 'DEER', 'STAG', 'OWL', 'HAWK', 'FOX', 'MOTH', 'JADE', 'DUSK',
      ]),
    },
    {
      backgroundImage: chromeCruiserImg,
      variants: [
        {
          alt: 'Sleek 1950s midnight-blue chrome classic car parked along a rain-slicked London Soho street at dusk',
          overlayClass: 'from-slate-950/65 via-sky-950/25 to-slate-950/75',
        },
        {
          alt: 'Warm Soho streetlamp reflections gleaming off vintage chrome fenders after midnight rain',
          overlayClass: 'from-slate-950/70 via-amber-950/25 to-slate-950/80',
          imageClass: 'scale-x-[-1] contrast-110 brightness-95',
        },
      ],
      titles: ['Cadillac & Jeepster', 'Soho Rain & Chrome', 'Buick Mackane', 'London Boys', 'New York City Groove'],
      keywords: new Set([
        'CADILLAC', 'JEEPSTER', 'BUICK', 'MACKANE', 'TRUCK', 'TYKE', 'CAR', 'CARS', 'AUTO',
        'DRIVE', 'WHEEL', 'WHEELS', 'HUBCAP', 'MOTOR', 'SPEED', 'ROAD', 'STREET', 'LANE',
        'SOHO', 'LONDON', 'BOYS', 'BARNES', 'SHRINE', 'CHELSEA', 'HACKNEY', 'NEW', 'YORK', 'CITY',
        'MOD', 'COOL', 'HIP', 'RAIN', 'IRON', 'STEEL', 'CHUCK', 'BERRY', 'ELVIS', 'BUDDY', 'HOLLY',
        'CHARIOT', 'CHOOGLE', 'BLUES', 'LEAN', 'WOMAN', 'DIRTY', 'SWEET', 'CLAD', 'LIFE', 'GAS',
      ]),
    },
  ],
};

function computeTileScores(tiles: string[]): number[] {
  return tiles.map((ch) => RARE_SCORE_MAP[ch.toUpperCase()] ?? 1);
}

function isOrthoAdjacent(i: number, j: number): boolean {
  const r1 = Math.floor(i / 5);
  const c1 = i % 5;
  const r2 = Math.floor(j / 5);
  const c2 = j % 5;
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

function findFirstOrthoPath(tiles: string[], word: string): number[] | null {
  let found: number[] | null = null;

  const dfs = (pos: number, idx: number, visitedMask: number, path: number[]) => {
    if (found) return;
    if (pos === word.length) {
      found = [...path];
      return;
    }
    const ch = word[pos];
    const neighbors = ORTHO_NEIGHBORS[idx];
    for (let k = 0; k < neighbors.length; k++) {
      const next = neighbors[k];
      if (!(visitedMask & (1 << next)) && tiles[next] === ch) {
        path.push(next);
        dfs(pos + 1, next, visitedMask | (1 << next), path);
        path.pop();
        if (found) return;
      }
    }
  };

  for (let start = 0; start < tiles.length; start++) {
    if (tiles[start] === word[0]) {
      dfs(1, start, 1 << start, [start]);
      if (found) return found;
    }
  }

  return found;
}

/**
 * Counts how many remaining words use each tile index (0..9) along their canonical
 * horizontal/vertical path. Using one canonical path per word guarantees every remaining
 * word stays 100% swipeable while never leaving stray duplicate tiles behind.
 */
export function getRemainingTileUsage(
  tiles: string[],
  words: string[],
  wordPaths?: Record<string, number[]>
): number[] {
  const counts = new Array<number>(tiles.length).fill(0);

  for (const word of words) {
    const path = wordPaths?.[word] ?? findFirstOrthoPath(tiles, word);
    if (!path) continue;
    for (const tileId of path) {
      if (tileId >= 0 && tileId < counts.length) {
        counts[tileId] += 1;
      }
    }
  }

  return counts;
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function popcount(mask: number): number {
  let count = 0;
  let m = mask;
  while (m > 0) {
    count += m & 1;
    m >>= 1;
  }
  return count;
}

function findRandomPlacement(
  grid: (string | null)[],
  word: string,
  requireNewCell: boolean,
  preferOverlap: boolean
): number[] | null {
  const starts = shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const hasExistingLetters = grid.some((c) => c !== null);

  if (hasExistingLetters) {
    starts.sort((a, b) => (grid[b] === word[0] ? 1 : 0) - (grid[a] === word[0] ? 1 : 0));
  }

  let bestPath: number[] | null = null;
  let bestOverlap = -1;
  let visits = 0;

  const dfs = (
    pos: number,
    idx: number,
    visitedMask: number,
    path: number[],
    newCells: number,
    overlapCells: number
  ) => {
    if (++visits > 90) return;
    if (pos === word.length) {
      if ((!requireNewCell || newCells > 0) && overlapCells > bestOverlap) {
        bestOverlap = overlapCells;
        bestPath = [...path];
      }
      return;
    }

    const ch = word[pos];
    const nexts = shuffleArray(ORTHO_NEIGHBORS[idx]);
    if (preferOverlap) {
      nexts.sort((a, b) => (grid[b] === ch ? 1 : 0) - (grid[a] === ch ? 1 : 0));
    }

    for (let k = 0; k < nexts.length; k++) {
      const next = nexts[k];
      if (visitedMask & (1 << next)) continue;
      if (grid[next] !== null && grid[next] !== ch) continue;

      const isNew = grid[next] === null ? 1 : 0;
      const isOverlap = grid[next] === ch ? 1 : 0;
      path.push(next);
      dfs(pos + 1, next, visitedMask | (1 << next), path, newCells + isNew, overlapCells + isOverlap);
      path.pop();

      if (bestPath && (!preferOverlap || bestOverlap >= 2)) return;
    }
  };

  for (let i = 0; i < starts.length; i++) {
    const start = starts[i];
    if (grid[start] !== null && grid[start] !== word[0]) continue;
    const isNew = grid[start] === null ? 1 : 0;
    const isOverlap = grid[start] === word[0] ? 1 : 0;
    dfs(1, start, 1 << start, [start], isNew, isOverlap);
    if (bestPath && (!preferOverlap || bestOverlap >= 2)) return bestPath;
  }

  return bestPath;
}

interface PathCandidate {
  path: number[];
  mask: number;
}

function getWordPathCandidates(tiles: string[], word: string, maxPaths = 6): PathCandidate[] {
  const results: PathCandidate[] = [];
  const seenMasks = new Set<number>();

  const dfs = (pos: number, idx: number, visitedMask: number, path: number[]) => {
    if (results.length >= maxPaths) return;
    if (pos === word.length) {
      if (!seenMasks.has(visitedMask)) {
        seenMasks.add(visitedMask);
        results.push({ path: [...path], mask: visitedMask });
      }
      return;
    }
    const ch = word[pos];
    const neighbors = ORTHO_NEIGHBORS[idx];
    for (let k = 0; k < neighbors.length; k++) {
      const next = neighbors[k];
      if (!(visitedMask & (1 << next)) && tiles[next] === ch) {
        path.push(next);
        dfs(pos + 1, next, visitedMask | (1 << next), path);
        path.pop();
        if (results.length >= maxPaths) return;
      }
    }
  };

  for (let start = 0; start < 10; start++) {
    if (tiles[start] === word[0]) {
      dfs(1, start, 1 << start, [start]);
      if (results.length >= maxPaths) break;
    }
  }

  return results;
}

function pickSceneAndTitle(packId: GamePackId, targetWords: string[], previousBgImage?: string) {
  const presets = PACK_SCENES[packId];
  const scores = presets.map((preset) => {
    let matches = 0;
    for (const word of targetWords) {
      if (preset.keywords.has(word)) matches++;
    }
    const repeatPenalty = preset.backgroundImage === previousBgImage ? -10 : 0;
    return {
      preset,
      score: matches * 5 + repeatPenalty + Math.random() * 2,
    };
  });

  scores.sort((a, b) => b.score - a.score);
  const chosenPreset = scores[0].preset;
  const variant = chosenPreset.variants[Math.floor(Math.random() * chosenPreset.variants.length)];
  const title = chosenPreset.titles[Math.floor(Math.random() * chosenPreset.titles.length)];

  return {
    title,
    backgroundImage: chosenPreset.backgroundImage,
    backgroundAlt: variant.alt,
    backgroundOverlayClass: variant.overlayClass,
    backgroundImageClass: variant.imageClass || '',
  };
}

interface CandidateBoard {
  tiles: string[];
  targetWords: string[];
  wordPaths: Record<string, number[]>;
  coverage: number;
  score: number;
}

function buildPuzzleCandidate(
  playableWords: readonly string[],
  desiredCount: number,
  recentWords: Set<string>,
  priorityWords?: Set<string>
): CandidateBoard | null {
  const highDensity = desiredCount >= 6;
  const maxAttempts = highDensity ? 95 : 55;
  let bestExact: CandidateBoard | null = null;
  let bestFallback: CandidateBoard | null = null;

  const hasPriority = Boolean(priorityWords && priorityWords.size > 0);
  const priorityPlayable = hasPriority
    ? playableWords.filter((w) => priorityWords!.has(w))
    : playableWords;
  const secondaryPlayable = hasPriority
    ? playableWords.filter((w) => !priorityWords!.has(w))
    : [];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const grid: (string | null)[] = new Array(10).fill(null);

    const minAnchorLen = highDensity ? 3 : desiredCount <= 4 ? 5 : 4;
    const maxAnchorLen = highDensity ? 5 : desiredCount === 3 ? 9 : 7;

    // Always anchor from priority words (song titles & people names) when available
    let anchorPool = priorityPlayable.filter(
      (w) => w.length >= minAnchorLen && w.length <= maxAnchorLen && !recentWords.has(w)
    );
    if (anchorPool.length < 8) {
      anchorPool = priorityPlayable.filter(
        (w) => w.length >= minAnchorLen && w.length <= maxAnchorLen
      );
    }
    if (anchorPool.length === 0) {
      anchorPool = playableWords.filter(
        (w) => w.length >= minAnchorLen && w.length <= maxAnchorLen
      );
    }

    const anchor = anchorPool[Math.floor(Math.random() * anchorPool.length)];
    const anchorPath = findRandomPlacement(grid, anchor, false, false);
    if (!anchorPath) continue;
    anchorPath.forEach((cell, i) => {
      grid[cell] = anchor[i];
    });

    const maxPackLen = highDensity ? 5 : 7;
    // Pack priority song/people words onto the grid FIRST, then fall back to secondary words only if cells remain
    const priorityPackCandidates = shuffleArray(
      priorityPlayable.filter((w) => w !== anchor && w.length >= 3 && w.length <= maxPackLen)
    );
    const secondaryPackCandidates = hasPriority
      ? shuffleArray(
          secondaryPlayable.filter((w) => w !== anchor && w.length >= 3 && w.length <= maxPackLen)
        )
      : [];
    const candidatePool = [...priorityPackCandidates, ...secondaryPackCandidates];

    for (let p = 0; p < candidatePool.length; p++) {
      const emptyCount = grid.filter((c) => c === null).length;
      if (emptyCount === 0) break;

      const word = candidatePool[p];
      if (word.length > emptyCount + 3) continue;

      let sharedLetters = 0;
      for (let i = 0; i < 10; i++) {
        if (grid[i] && word.includes(grid[i]!)) sharedLetters++;
      }
      if (highDensity && sharedLetters < 1) continue;
      if (sharedLetters === 0 && emptyCount < word.length) continue;

      const path = findRandomPlacement(grid, word, true, highDensity);
      if (path) {
        path.forEach((cell, i) => {
          grid[cell] = word[i];
        });
      }
    }

    const completedTiles: string[] = grid.map(
      (cell) => cell ?? HOT_FILL_LETTERS[Math.floor(Math.random() * HOT_FILL_LETTERS.length)]
    );

    const validEntries: {
      word: string;
      paths: PathCandidate[];
      freshness: number;
      isPriority: number;
    }[] = [];
    for (let i = 0; i < playableWords.length; i++) {
      const word = playableWords[i];
      const paths = getWordPathCandidates(completedTiles, word);
      if (paths.length > 0) {
        validEntries.push({
          word,
          paths,
          freshness: recentWords.has(word) ? 0 : 1,
          isPriority: hasPriority && priorityWords!.has(word) ? 1 : 0,
        });
      }
    }

    if (validEntries.length < 3) continue;

    const pickCount = Math.min(desiredCount, validEntries.length);
    const chosen: {
      word: string;
      path: number[];
      mask: number;
      freshness: number;
      isPriority: number;
    }[] = [];
    const chosenSet = new Set<string>();
    let coveredMask = 0;

    const anchorEntry = validEntries.find((v) => v.word === anchor);
    if (anchorEntry) {
      const anchorMask = anchorPath.reduce((acc, cell) => acc | (1 << cell), 0);
      chosen.push({
        word: anchorEntry.word,
        path: [...anchorPath],
        mask: anchorMask,
        freshness: anchorEntry.freshness,
        isPriority: anchorEntry.isPriority,
      });
      chosenSet.add(anchorEntry.word);
      coveredMask |= anchorMask;
    }

    while (chosen.length < pickCount) {
      let bestPick: {
        word: string;
        path: number[];
        mask: number;
        freshness: number;
        isPriority: number;
      } | null = null;
      let bestItemScore = -1e9;

      for (let i = 0; i < validEntries.length; i++) {
        const item = validEntries[i];
        if (chosenSet.has(item.word)) continue;

        // Pick the single canonical orthogonal path for this word that covers the most uncovered tiles
        let bestPathCandidate = item.paths[0];
        let bestNewBits = popcount(bestPathCandidate.mask & ~coveredMask);
        for (let p = 1; p < item.paths.length; p++) {
          const candidatePath = item.paths[p];
          const newBits = popcount(candidatePath.mask & ~coveredMask);
          if (newBits > bestNewBits) {
            bestNewBits = newBits;
            bestPathCandidate = candidatePath;
          }
        }

        const duplicatePathPenalty = item.paths.length > 1 ? -6 : 0;
        const itemScore =
          bestNewBits * 25 +
          item.isPriority * 38 +
          item.freshness * 14 +
          Math.min(item.word.length, 6) * 2 +
          duplicatePathPenalty +
          Math.random() * 3;
        if (itemScore > bestItemScore) {
          bestItemScore = itemScore;
          bestPick = {
            word: item.word,
            path: bestPathCandidate.path,
            mask: bestPathCandidate.mask,
            freshness: item.freshness,
            isPriority: item.isPriority,
          };
        }
      }

      if (!bestPick) break;
      chosen.push(bestPick);
      chosenSet.add(bestPick.word);
      coveredMask |= bestPick.mask;
    }

    const coverage = popcount(coveredMask);
    const freshCount = chosen.reduce((acc, c) => acc + c.freshness, 0);
    const priorityCount = chosen.reduce((acc, c) => acc + c.isPriority, 0);
    const bonusPotential = validEntries.length - chosen.length;
    const wordPaths: Record<string, number[]> = {};
    for (const item of chosen) {
      wordPaths[item.word] = item.path;
    }

    const candidate: CandidateBoard = {
      tiles: completedTiles,
      targetWords: chosen
        .map((c) => c.word)
        .sort((a, b) => a.length - b.length || a.localeCompare(b)),
      wordPaths,
      coverage,
      score:
        coverage * 100 +
        chosen.length * 40 +
        priorityCount * 55 +
        freshCount * 15 +
        Math.min(bonusPotential, 6) * 4,
    };

    const meetsPriorityGoal = !hasPriority || priorityCount >= Math.max(2, desiredCount - 1);

    if (chosen.length === desiredCount) {
      if (!bestExact || candidate.score > bestExact.score) {
        bestExact = candidate;
      }
      if (coverage === 10 && meetsPriorityGoal && freshCount >= Math.max(2, desiredCount - 1)) {
        return bestExact;
      }
    } else if (!bestFallback || candidate.score > bestFallback.score) {
      bestFallback = candidate;
    }
  }

  return bestExact ?? bestFallback;
}

/**
 * Generates a fresh, randomized, 100% valid orthogonal puzzle for the chosen pack (EmmerWord or BolanWord).
 */
export function generateEndlessLevel(
  levelId: number,
  options: GenerateLevelOptions = {}
): ReefLevel {
  const {
    packId = 'emmerdale',
    previousTargetCount,
    previousBgImage,
    recentWords = new Set<string>(),
  } = options;

  const packConfig = GAME_PACKS[packId];
  const playableWords = packConfig.words.filter((w) => w.length >= 3 && w.length <= 10);
  const priorityWords = packConfig.priorityWords;

  const countChoices = TARGET_COUNT_OPTIONS.filter((c) => c !== previousTargetCount);
  const desiredCount = countChoices[Math.floor(Math.random() * countChoices.length)];

  const fallbackBoard: CandidateBoard =
    packId === 'bolan'
      ? {
          tiles: ['S', 'W', 'A', 'N', 'G', 'O', 'N', 'G', 'N', 'O'],
          targetWords: ['GONG', 'SONG', 'SWAN'],
          wordPaths: {
            SWAN: [0, 1, 2, 3],
            SONG: [0, 5, 6, 7],
            GONG: [4, 9, 8, 7],
          },
          coverage: 10,
          score: 1000,
        }
      : {
          tiles: ['J', 'O', 'E', 'L', 'A', 'F', 'A', 'R', 'M', 'V'],
          targetWords: ['JOE', 'VAL', 'FARM', 'VALE'],
          wordPaths: {
            JOE: [0, 1, 2],
            VAL: [9, 4, 3],
            FARM: [5, 6, 7, 8],
            VALE: [9, 4, 3, 2],
          },
          coverage: 10,
          score: 1000,
        };

  const generated =
    buildPuzzleCandidate(playableWords, desiredCount, recentWords, priorityWords) ??
    buildPuzzleCandidate(playableWords, 4, new Set<string>(), priorityWords) ??
    fallbackBoard;

  const scene = pickSceneAndTitle(packId, generated.targetWords, previousBgImage);

  return {
    id: levelId,
    name: scene.title,
    pack: packConfig.packCode,
    packId,
    tiles: generated.tiles,
    tileBadges: getRemainingTileUsage(generated.tiles, generated.targetWords, generated.wordPaths),
    tileScores: computeTileScores(generated.tiles),
    targetWords: generated.targetWords,
    wordPaths: generated.wordPaths,
    backgroundImage: scene.backgroundImage,
    backgroundAlt: scene.backgroundAlt,
    backgroundOverlayClass: scene.backgroundOverlayClass,
    backgroundImageClass: scene.backgroundImageClass,
  };
}
