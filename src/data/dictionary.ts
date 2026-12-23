import { WordValidationResult } from "../types.ts";
import { GAME_PACKS, GamePackId } from "./packs.ts";

// Combined lookup set & prefix helper kept for backward compatibility
export const VALID_WORDS_SET = new Set<string>([
  ...GAME_PACKS.emmerdale.words,
  ...GAME_PACKS.bolan.words,
]);

export const PREFIX_SET = new Set<string>();
for (const word of VALID_WORDS_SET) {
  for (let i = 1; i <= word.length; i++) {
    PREFIX_SET.add(word.slice(0, i));
  }
}

export function hasWordWithPrefix(prefix: string): boolean {
  if (!prefix) return true;
  return PREFIX_SET.has(prefix.toUpperCase());
}

/**
 * Retrieve trivia definition for the active game pack
 */
export function getWordDefinition(word: string, packId: GamePackId = 'emmerdale'): string | undefined {
  return GAME_PACKS[packId].definitions[word.toUpperCase()];
}

/**
 * Strict per-pack word validation (EmmerWord or BolanWord)
 */
export function validateWordSubmission(
  word: string,
  alreadyFoundWords: Set<string>,
  packId: GamePackId = 'emmerdale'
): WordValidationResult {
  const pack = GAME_PACKS[packId];
  const upper = (word || "").toUpperCase().trim();

  if (upper.length < 3 || upper.length > 16) {
    return {
      isValid: false,
      word: upper,
      status: "INVALID_LENGTH",
      message:
        upper.length < 3
          ? `"${upper}" has only ${upper.length} letters. Words must be at least 3 letters.`
          : `"${upper}" has ${upper.length} letters. Words cannot exceed 16 letters.`,
    };
  }

  if (alreadyFoundWords.has(upper)) {
    return {
      isValid: false,
      word: upper,
      status: "ALREADY_FOUND",
      message: `"${upper}" is already in your word list!`,
      definition: getWordDefinition(upper, packId),
    };
  }

  if (!pack.wordSet.has(upper)) {
    return {
      isValid: false,
      word: upper,
      status: "NOT_IN_DICTIONARY",
      message: `"${upper}" is not in the ${pack.subjectLabel} dictionary.`,
    };
  }

  return {
    isValid: true,
    word: upper,
    status: "VALID",
    message: `Valid ${pack.subjectLabel} word! "${upper}" added to your list.`,
    definition: getWordDefinition(upper, packId),
  };
}
