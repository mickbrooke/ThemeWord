import { EMMERDALE_WORDS, EMMERDALE_WORD_DEFINITIONS } from './emmerdaleWords.ts';
import { TREX_WORDS, TREX_WORD_DEFINITIONS, TREX_PRIORITY_WORDS } from './trexWords.ts';

export type GamePackId = 'emmerdale' | 'bolan';

export interface GamePackConfig {
  id: GamePackId;
  brandName: string;
  badgeLabel: string;
  packCode: string;
  subtitleUnit: string;
  subjectLabel: string;
  triviaTitle: string;
  triviaFooter: string;
  triviaFallback: string;
  rulesTagline: string;
  rulesWordDesc: string;
  bonusDesc: string;
  bonusEmptyHint: string;
  canvasBgClass: string;
  accentTextClass: string;
  separatorClass: string;
  popoverBgClass: string;
  words: string[];
  definitions: Record<string, string>;
  wordSet: Set<string>;
  priorityWords?: Set<string>;
}

export const GAME_PACKS: Record<GamePackId, GamePackConfig> = {
  emmerdale: {
    id: 'emmerdale',
    brandName: 'EmmerWord',
    badgeLabel: 'DALES',
    packCode: 'EMMERDALE',
    subtitleUnit: 'Emmerdale Words',
    subjectLabel: 'Emmerdale',
    triviaTitle: 'Emmerdale Trivia',
    triviaFooter: 'Emmerdale Full History (1972–Present)',
    triviaFallback: 'A featured word from the full history of Emmerdale & Emmerdale Farm.',
    rulesTagline: "Only words from Emmerdale's full history (1972–present) count",
    rulesWordDesc:
      'Only characters, families, locations, pets, and iconic village terms from Emmerdale & Emmerdale Farm (1972–present) are accepted.',
    bonusDesc:
      'Extra valid Emmerdale words swiped from your letter tiles earn +50 bonus points each!',
    bonusEmptyHint:
      'Swipe any extra Emmerdale word on the grid to earn bonus points!',
    canvasBgClass: 'bg-[#01355e]',
    accentTextClass: 'text-cyan-200',
    separatorClass: 'text-sky-300/60',
    popoverBgClass: 'bg-[#032a48]/95',
    words: EMMERDALE_WORDS,
    definitions: EMMERDALE_WORD_DEFINITIONS,
    wordSet: new Set(EMMERDALE_WORDS),
  },
  bolan: {
    id: 'bolan',
    brandName: 'BolanWord',
    badgeLabel: 'T. REX',
    packCode: 'T. REX',
    subtitleUnit: 'T. Rex & Bolan Words',
    subjectLabel: 'T. Rex / Bolan',
    triviaTitle: 'T. Rex & Marc Bolan Trivia',
    triviaFooter: 'T. Rex & Marc Bolan Discography',
    triviaFallback: 'A featured word from the musical universe of Marc Bolan & T. Rex.',
    rulesTagline: "Only words from Marc Bolan & T. Rex's music and glam-rock world count",
    rulesWordDesc:
      'Only songs, albums, lyric motifs, bandmates, gear, venues, and glam-rock / folk lore from Marc Bolan & T. Rex are accepted.',
    bonusDesc:
      'Extra valid T. Rex & Marc Bolan words swiped from your letter tiles earn +50 bonus points each!',
    bonusEmptyHint:
      'Swipe any extra T. Rex or Marc Bolan word on the grid to earn bonus points!',
    canvasBgClass: 'bg-[#120b1e]',
    accentTextClass: 'text-amber-200',
    separatorClass: 'text-amber-300/60',
    popoverBgClass: 'bg-[#190d28]/95',
    words: TREX_WORDS,
    definitions: TREX_WORD_DEFINITIONS,
    wordSet: new Set(TREX_WORDS),
    priorityWords: TREX_PRIORITY_WORDS,
  },
};

const STORAGE_KEY = 'word_swipe_active_pack';

export function getInitialPackId(): GamePackId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const param = (params.get('game') || params.get('pack') || '').toLowerCase();
    if (param === 'bolan' || param === 'trex' || param === 'bolanword') return 'bolan';
    if (param === 'emmerdale' || param === 'emmerword' || param === 'dales') return 'emmerdale';

    const hash = window.location.hash.toLowerCase();
    if (hash.includes('bolan') || hash.includes('trex')) return 'bolan';
    if (hash.includes('emmerdale') || hash.includes('emmerword')) return 'emmerdale';

    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'emmerdale' || saved === 'bolan') return saved;

    const path = window.location.pathname.toLowerCase();
    if (path.includes('bolan')) return 'bolan';
    if (path.includes('emmer')) return 'emmerdale';
  }
  return 'emmerdale';
}

export function persistPackId(packId: GamePackId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, packId);
    const url = new URL(window.location.href);
    url.searchParams.set('game', packId);
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore storage/history restrictions in sandboxed iframes
  }
}
