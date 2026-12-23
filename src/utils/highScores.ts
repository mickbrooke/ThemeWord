import { GamePackId } from '../data/packs.ts';

export interface HighScoreEntry {
  runId: string;
  playerName: string;
  score: number;
  levelsCleared: number;
  bonusWords: number;
  updatedAt: string; // ISO date string
}

export interface PackScoreBoard {
  bestScore: number;
  highestLevelCleared: number;
  totalWordsFound: number;
  entries: HighScoreEntry[];
}

export interface StoredHighScores {
  playerName: string;
  packs: Record<GamePackId, PackScoreBoard>;
}

const STORAGE_KEY = 'word_swipe_local_highscores_v1';
const MAX_LEADERBOARD_ENTRIES = 10;

function createEmptyPackBoard(): PackScoreBoard {
  return {
    bestScore: 0,
    highestLevelCleared: 0,
    totalWordsFound: 0,
    entries: [],
  };
}

function createDefaultStore(): StoredHighScores {
  return {
    playerName: 'Player',
    packs: {
      emmerdale: createEmptyPackBoard(),
      bolan: createEmptyPackBoard(),
    },
  };
}

export function generateRunId(packId: GamePackId): string {
  return `${packId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadHighScores(): StoredHighScores {
  if (typeof window === 'undefined') return createDefaultStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultStore();
    const parsed = JSON.parse(raw) as Partial<StoredHighScores>;
    const defaults = createDefaultStore();
    return {
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim()
          ? parsed.playerName.trim().slice(0, 18)
          : defaults.playerName,
      packs: {
        emmerdale: {
          ...createEmptyPackBoard(),
          ...(parsed.packs?.emmerdale ?? {}),
          entries: Array.isArray(parsed.packs?.emmerdale?.entries)
            ? parsed.packs.emmerdale.entries.slice(0, MAX_LEADERBOARD_ENTRIES)
            : [],
        },
        bolan: {
          ...createEmptyPackBoard(),
          ...(parsed.packs?.bolan ?? {}),
          entries: Array.isArray(parsed.packs?.bolan?.entries)
            ? parsed.packs.bolan.entries.slice(0, MAX_LEADERBOARD_ENTRIES)
            : [],
        },
      },
    };
  } catch {
    return createDefaultStore();
  }
}

export function saveHighScores(store: StoredHighScores): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

export function updatePlayerName(
  store: StoredHighScores,
  nextName: string,
  activeRunIds?: Partial<Record<GamePackId, string>>
): StoredHighScores {
  const cleaned = nextName.trim().slice(0, 18) || 'Player';
  const nextPacks: Record<GamePackId, PackScoreBoard> = {
    emmerdale: {
      ...store.packs.emmerdale,
      entries: store.packs.emmerdale.entries.map((entry) =>
        activeRunIds?.emmerdale && entry.runId === activeRunIds.emmerdale
          ? { ...entry, playerName: cleaned }
          : entry
      ),
    },
    bolan: {
      ...store.packs.bolan,
      entries: store.packs.bolan.entries.map((entry) =>
        activeRunIds?.bolan && entry.runId === activeRunIds.bolan
          ? { ...entry, playerName: cleaned }
          : entry
      ),
    },
  };

  const updated: StoredHighScores = {
    playerName: cleaned,
    packs: nextPacks,
  };
  saveHighScores(updated);
  return updated;
}

export function recordRunProgress(
  store: StoredHighScores,
  params: {
    packId: GamePackId;
    runId: string;
    score: number;
    levelsCleared: number;
    bonusWords: number;
    wordsFoundDelta?: number;
  }
): { store: StoredHighScores; isNewBest: boolean } {
  const { packId, runId, score, levelsCleared, bonusWords, wordsFoundDelta = 0 } = params;
  const currentPack = store.packs[packId];
  const prevBest = currentPack.bestScore;
  const isNewBest = score > 0 && score > prevBest;

  let nextEntries = [...currentPack.entries];
  if (score > 0) {
    const existingIdx = nextEntries.findIndex((e) => e.runId === runId);
    const updatedEntry: HighScoreEntry = {
      runId,
      playerName: store.playerName,
      score,
      levelsCleared,
      bonusWords,
      updatedAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      nextEntries[existingIdx] = updatedEntry;
    } else {
      nextEntries.push(updatedEntry);
    }

    nextEntries = nextEntries
      .sort((a, b) => b.score - a.score || b.levelsCleared - a.levelsCleared)
      .slice(0, MAX_LEADERBOARD_ENTRIES);
  }

  const nextPackBoard: PackScoreBoard = {
    bestScore: Math.max(prevBest, score),
    highestLevelCleared: Math.max(currentPack.highestLevelCleared, levelsCleared),
    totalWordsFound: currentPack.totalWordsFound + wordsFoundDelta,
    entries: nextEntries,
  };

  const nextStore: StoredHighScores = {
    ...store,
    packs: {
      ...store.packs,
      [packId]: nextPackBoard,
    },
  };

  saveHighScores(nextStore);
  return { store: nextStore, isNewBest };
}

export function clearPackHighScores(
  store: StoredHighScores,
  packId: GamePackId
): StoredHighScores {
  const nextStore: StoredHighScores = {
    ...store,
    packs: {
      ...store.packs,
      [packId]: createEmptyPackBoard(),
    },
  };
  saveHighScores(nextStore);
  return nextStore;
}
