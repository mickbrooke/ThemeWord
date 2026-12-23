/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { ReefHeader } from './components/ReefHeader.tsx';
import { TargetWordSlots } from './components/TargetWordSlots.tsx';
import { ReefDock, DockTile } from './components/ReefDock.tsx';
import { BonusWordsModal } from './components/BonusWordsModal.tsx';
import { LevelCompleteModal } from './components/LevelCompleteModal.tsx';
import { LevelSelectModal } from './components/LevelSelectModal.tsx';
import { HowToPlayModal } from './components/HowToPlayModal.tsx';
import { WordDetailModal } from './components/WordDetailModal.tsx';
import { HighScoresModal } from './components/HighScoresModal.tsx';
import { generateEndlessLevel, getRemainingTileUsage, ReefLevel } from './data/reefLevels.ts';
import { validateWordSubmission, getWordDefinition } from './data/dictionary.ts';
import { GAME_PACKS, GamePackId, getInitialPackId, persistPackId } from './data/packs.ts';
import { calculateWordScore } from './utils/scoring.ts';
import { soundEffects } from './utils/audio.ts';
import { fireWordConfetti, fireMilestoneConfetti } from './utils/confetti.ts';
import {
  StoredHighScores,
  loadHighScores,
  recordRunProgress,
  updatePlayerName,
  clearPackHighScores,
  generateRunId,
} from './utils/highScores.ts';
import { FoundWordEntry, ScoreBreakdown } from './types.ts';
import { motion, AnimatePresence } from 'motion/react';

interface PackRunState {
  runId: string;
  runNumber: number;
  levels: ReefLevel[];
  levelId: number;
  completedLevelIds: Set<number>;
  foundTargetWords: Set<string>;
  bonusWords: FoundWordEntry[];
  totalBonusWords: number;
  revealedHints: Record<string, Set<number>>;
  score: number;
  isNewBestRun: boolean;
}

function createInitialPackRun(packId: GamePackId, runNumber = 1, previousBgImage?: string): PackRunState {
  const firstLevel = generateEndlessLevel(1, { packId, previousBgImage });
  return {
    runId: generateRunId(packId),
    runNumber,
    levels: [firstLevel],
    levelId: 1,
    completedLevelIds: new Set(),
    foundTargetWords: new Set(),
    bonusWords: [],
    totalBonusWords: 0,
    revealedHints: {},
    score: 0,
    isNewBestRun: false,
  };
}

export default function App() {
  // Active edition: EmmerWord ('emmerdale') or BolanWord ('bolan')
  const [activePackId, setActivePackId] = useState<GamePackId>(() => getInitialPackId());
  const packConfig = GAME_PACKS[activePackId];

  // Separate endless randomized runs preserved for both EmmerWord and BolanWord
  const [runsByPack, setRunsByPack] = useState<Record<GamePackId, PackRunState>>(() => ({
    emmerdale: createInitialPackRun('emmerdale'),
    bolan: createInitialPackRun('bolan'),
  }));

  // Per-pack recent word history so each game explores its full dictionary before cycling
  const recentWordsByPackRef = useRef<Record<GamePackId, Set<string>>>({
    emmerdale: new Set(runsByPack.emmerdale.levels[0]?.targetWords ?? []),
    bolan: new Set(runsByPack.bolan.levels[0]?.targetWords ?? []),
  });

  const activeRun = runsByPack[activePackId];
  const currentLevel: ReefLevel = useMemo(
    () => activeRun.levels.find((l) => l.id === activeRun.levelId) ?? activeRun.levels[0],
    [activeRun.levels, activeRun.levelId]
  );

  // Sync browser document title & URL/localStorage when active game changes
  useEffect(() => {
    document.title = `${packConfig.brandName} - ${packConfig.subjectLabel} Word Swipe Game`;
    persistPackId(activePackId);
  }, [activePackId, packConfig.brandName, packConfig.subjectLabel]);

  // Selected tile IDs forming the current word in the preview tray
  const [selectedTileIds, setSelectedTileIds] = useState<number[]>([]);

  // Letters currently on the dock — automatically removes any letter not needed by remaining unfound words
  const dockTiles: DockTile[] = useMemo(() => {
    const remainingWords = currentLevel.targetWords.filter(
      (w) => !activeRun.foundTargetWords.has(w)
    );
    const remainingCounts = getRemainingTileUsage(currentLevel.tiles, remainingWords);

    return currentLevel.tiles.map((letter, index) => {
      const remainingCount = remainingCounts[index] ?? 0;
      return {
        id: index,
        letter,
        badge: remainingCount,
        score: currentLevel.tileScores[index] ?? 1,
        isRemoved: remainingCount === 0,
      };
    });
  }, [currentLevel, activeRun.foundTargetWords]);

  // Audio preference
  const [soundEnabled, setSoundEnabled] = useState<boolean>(soundEffects.isEnabled());

  // Local High Scores & Personal Leaderboards (persisted in localStorage)
  const [highScores, setHighScores] = useState<StoredHighScores>(() => loadHighScores());

  // UI Modals
  const [isBonusModalOpen, setIsBonusModalOpen] = useState<boolean>(false);
  const [isLevelCompleteOpen, setIsLevelCompleteOpen] = useState<boolean>(false);
  const [isLevelSelectOpen, setIsLevelSelectOpen] = useState<boolean>(false);
  const [isHighScoresOpen, setIsHighScoresOpen] = useState<boolean>(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState<boolean>(false);
  const [activeWordDetail, setActiveWordDetail] = useState<{
    word: string;
    definition?: string;
    scoreBreakdown?: ScoreBreakdown;
  } | null>(null);

  // Toast / feedback message banner
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'bonus' | 'error';
  } | null>(null);

  // Shake trigger for the preview tray
  const [shakeTray, setShakeTray] = useState<number>(0);

  const showToast = useCallback((text: string, type: 'success' | 'bonus' | 'error') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 1800);
  }, []);

  const updateActiveRun = useCallback(
    (updater: (prev: PackRunState) => PackRunState) => {
      setRunsByPack((prev) => ({
        ...prev,
        [activePackId]: updater(prev[activePackId]),
      }));
    },
    [activePackId]
  );

  // Switch between EmmerWord and BolanWord
  const handleSelectPack = useCallback(
    (nextPackId: GamePackId) => {
      if (nextPackId === activePackId) return;
      setActivePackId(nextPackId);
      setSelectedTileIds([]);
      setIsLevelCompleteOpen(false);
      setActiveWordDetail(null);
      showToast(`Switched to ${GAME_PACKS[nextPackId].brandName}!`, 'success');
    },
    [activePackId, showToast]
  );

  const handleTogglePack = useCallback(() => {
    const nextPackId: GamePackId = activePackId === 'emmerdale' ? 'bolan' : 'emmerdale';
    handleSelectPack(nextPackId);
  }, [activePackId, handleSelectPack]);

  // Switch to a level already generated in the active run
  const loadLevel = useCallback(
    (lvlId: number) => {
      setSelectedTileIds([]);
      setIsLevelCompleteOpen(false);
      updateActiveRun((prev) => ({
        ...prev,
        levelId: lvlId,
        foundTargetWords: new Set(),
        bonusWords: [],
        revealedHints: {},
      }));
    },
    [updateActiveRun]
  );

  // Generate and append a brand-new randomized puzzle for the active game pack
  const appendAndLoadFreshLevel = useCallback(() => {
    const recentSet = recentWordsByPackRef.current[activePackId];
    if (recentSet.size > 260) {
      recentSet.clear();
    }

    const latest = activeRun.levels[activeRun.levels.length - 1];
    const nextId = (latest?.id ?? 0) + 1;

    const freshLevel = generateEndlessLevel(nextId, {
      packId: activePackId,
      previousTargetCount: latest?.targetWords.length,
      previousBgImage: latest?.backgroundImage,
      recentWords: recentSet,
    });

    for (const w of freshLevel.targetWords) {
      recentSet.add(w);
    }

    setSelectedTileIds([]);
    setIsLevelCompleteOpen(false);
    updateActiveRun((prev) => ({
      ...prev,
      levels: [...prev.levels, freshLevel],
      levelId: nextId,
      foundTargetWords: new Set(),
      bonusWords: [],
      revealedHints: {},
    }));
  }, [activePackId, activeRun.levels, updateActiveRun]);

  // Start a completely fresh randomized run from Level 1 for the active game pack
  const handleStartNewRun = useCallback(() => {
    const recentSet = recentWordsByPackRef.current[activePackId];
    recentSet.clear();

    const freshRun = createInitialPackRun(
      activePackId,
      activeRun.runNumber + 1,
      currentLevel.backgroundImage
    );
    for (const w of freshRun.levels[0]?.targetWords ?? []) {
      recentSet.add(w);
    }

    setSelectedTileIds([]);
    setIsLevelCompleteOpen(false);
    updateActiveRun(() => freshRun);
    showToast(`New randomized ${packConfig.brandName} run started!`, 'success');
  }, [
    activePackId,
    activeRun.runNumber,
    currentLevel.backgroundImage,
    packConfig.brandName,
    showToast,
    updateActiveRun,
  ]);

  // The active word currently in the preview tray
  const currentWord = useMemo(() => {
    const tileMap = new Map(dockTiles.map((t) => [t.id, t.letter]));
    return selectedTileIds.map((id) => tileMap.get(id) || '').join('');
  }, [dockTiles, selectedTileIds]);

  // Swipe & Let Go Action: Evaluates the swiped word immediately on release
  const handleSwipeComplete = useCallback(
    (ids: number[]) => {
      if (ids.length < 3) {
        setSelectedTileIds([]);
        return;
      }

      const tileMap = new Map(dockTiles.map((t) => [t.id, t.letter]));
      const word = ids.map((id) => tileMap.get(id) || '').join('').toUpperCase().trim();

      const isTarget = currentLevel.targetWords.includes(word);

      if (isTarget) {
        if (activeRun.foundTargetWords.has(word)) {
          soundEffects.playAlreadyFound();
          setShakeTray((prev) => prev + 1);
          showToast(`"${word}" is already found!`, 'error');
          setSelectedTileIds([]);
          return;
        }

        const scoreBreakdown = calculateWordScore(word, 0, 1);
        const points = scoreBreakdown.totalPoints;

        const nextFound = new Set(activeRun.foundTargetWords);
        nextFound.add(word);
        const levelCompleted = nextFound.size === currentLevel.targetWords.length;
        const nextCompleted = new Set(activeRun.completedLevelIds);
        if (levelCompleted) nextCompleted.add(currentLevel.id);
        const nextScore = activeRun.score + points;

        const beatBest =
          nextScore > 0 && nextScore > highScores.packs[activePackId].bestScore;

        setHighScores((prevScores) =>
          recordRunProgress(prevScores, {
            packId: activePackId,
            runId: activeRun.runId,
            score: nextScore,
            levelsCleared: nextCompleted.size,
            bonusWords: activeRun.totalBonusWords,
            wordsFoundDelta: 1,
          }).store
        );

        updateActiveRun((prev) => ({
          ...prev,
          foundTargetWords: nextFound,
          completedLevelIds: nextCompleted,
          score: nextScore,
          isNewBestRun: prev.isNewBestRun || beatBest,
        }));
        setSelectedTileIds([]);

        soundEffects.playWordSuccess();
        fireWordConfetti();
        showToast(
          beatBest && !activeRun.isNewBestRun
            ? `NEW BEST! +${points} PTS · "${word}"!`
            : `+${points} PTS! "${word}" found!`,
          'success'
        );

        if (levelCompleted) {
          soundEffects.playLevelComplete();
          setTimeout(() => {
            fireMilestoneConfetti();
            setIsLevelCompleteOpen(true);
          }, 500);
        }
        return;
      }

      // Check Bonus Word against active pack's strict dictionary
      const allFoundWords = new Set([
        ...Array.from(activeRun.foundTargetWords),
        ...activeRun.bonusWords.map((b) => b.word),
      ]);

      const validation = validateWordSubmission(word, allFoundWords, activePackId);

      if (validation.isValid) {
        const bonusPoints = 50;
        const scoreBreakdown = calculateWordScore(word, 0, 1);
        const entry: FoundWordEntry = {
          word,
          timestamp: Date.now(),
          points: bonusPoints,
          scoreBreakdown,
          definition: validation.definition || getWordDefinition(word, activePackId),
          path: [...ids],
        };

        const nextScore = activeRun.score + bonusPoints;
        const nextTotalBonus = activeRun.totalBonusWords + 1;
        const beatBest =
          nextScore > 0 && nextScore > highScores.packs[activePackId].bestScore;

        setHighScores((prevScores) =>
          recordRunProgress(prevScores, {
            packId: activePackId,
            runId: activeRun.runId,
            score: nextScore,
            levelsCleared: activeRun.completedLevelIds.size,
            bonusWords: nextTotalBonus,
            wordsFoundDelta: 1,
          }).store
        );

        updateActiveRun((prev) => ({
          ...prev,
          bonusWords: [entry, ...prev.bonusWords],
          totalBonusWords: nextTotalBonus,
          score: nextScore,
          isNewBestRun: prev.isNewBestRun || beatBest,
        }));
        setSelectedTileIds([]);

        soundEffects.playBonus();
        showToast(
          beatBest && !activeRun.isNewBestRun
            ? `NEW BEST! +50 BONUS PTS · "${word}"!`
            : `+50 BONUS PTS! "${word}" added!`,
          'bonus'
        );
      } else {
        if (validation.status === 'ALREADY_FOUND') {
          soundEffects.playAlreadyFound();
          showToast(`"${word}" is already in your word list!`, 'error');
        } else {
          soundEffects.playInvalidWord();
          showToast(`"${word}" is not a ${packConfig.subjectLabel} word`, 'error');
        }
        setShakeTray((prev) => prev + 1);
        setSelectedTileIds([]);
      }
    },
    [
      dockTiles,
      currentLevel.id,
      currentLevel.targetWords,
      activeRun.runId,
      activeRun.score,
      activeRun.isNewBestRun,
      activeRun.completedLevelIds,
      activeRun.foundTargetWords,
      activeRun.bonusWords,
      activeRun.totalBonusWords,
      activePackId,
      highScores.packs,
      packConfig.subjectLabel,
      updateActiveRun,
      showToast,
    ]
  );

  // Sound toggle
  const handleToggleSound = useCallback(() => {
    const enabled = soundEffects.toggleSound();
    setSoundEnabled(enabled);
  }, []);

  // Reveal a hint letter for an unfound target word
  const handleHint = useCallback(() => {
    const unfoundWords = currentLevel.targetWords.filter(
      (w) => !activeRun.foundTargetWords.has(w)
    );
    if (unfoundWords.length === 0) {
      showToast('All target words found!', 'success');
      return;
    }

    for (const word of unfoundWords) {
      const currentHints = activeRun.revealedHints[word] || new Set<number>();
      const unrevealedIndices: number[] = [];
      for (let i = 0; i < word.length; i++) {
        if (!currentHints.has(i)) unrevealedIndices.push(i);
      }

      if (unrevealedIndices.length > 0) {
        const randomIdx = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
        soundEffects.playHint();
        updateActiveRun((prev) => ({
          ...prev,
          revealedHints: {
            ...prev.revealedHints,
            [word]: new Set([...(prev.revealedHints[word] || []), randomIdx]),
          },
        }));
        showToast(`Hint revealed for ${word.length}L word!`, 'success');
        return;
      }
    }

    showToast('All hints revealed for remaining words!', 'bonus');
  }, [
    currentLevel.targetWords,
    activeRun.foundTargetWords,
    activeRun.revealedHints,
    updateActiveRun,
    showToast,
  ]);

  // Click on a found target word to inspect trivia
  const handleWordClick = useCallback(
    (word: string) => {
      setActiveWordDetail({
        word,
        definition: getWordDefinition(word, activePackId),
        scoreBreakdown: calculateWordScore(word, 0, 1),
      });
    },
    [activePackId]
  );

  // Advance to next level
  const handleNextLevel = useCallback(() => {
    const nextId = activeRun.levelId + 1;
    const existingNext = activeRun.levels.find((l) => l.id === nextId);
    if (existingNext) {
      loadLevel(nextId);
    } else {
      appendAndLoadFreshLevel();
    }
  }, [activeRun.levelId, activeRun.levels, loadLevel, appendAndLoadFreshLevel]);

  // Replay current level
  const handleReplayLevel = useCallback(() => {
    loadLevel(activeRun.levelId);
  }, [activeRun.levelId, loadLevel]);

  // Update player name in local high scores
  const handleUpdatePlayerName = useCallback(
    (name: string) => {
      setHighScores((prev) =>
        updatePlayerName(prev, name, {
          emmerdale: runsByPack.emmerdale.runId,
          bolan: runsByPack.bolan.runId,
        })
      );
    },
    [runsByPack.emmerdale.runId, runsByPack.bolan.runId]
  );

  // Clear local high scores for a specific pack
  const handleClearPackScores = useCallback(
    (packId: GamePackId) => {
      setHighScores((prev) => clearPackHighScores(prev, packId));
      showToast(`${GAME_PACKS[packId].brandName} high scores cleared`, 'success');
    },
    [showToast]
  );

  return (
    <div
      className={`h-[100dvh] max-h-[100dvh] w-full flex flex-col justify-between overflow-hidden ${packConfig.canvasBgClass} text-white relative font-body select-none transition-colors duration-500`}
    >
      {/* Dynamic Per-Level Scenic Background with Smooth Crossfade */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={`bg-${activePackId}-run-${activeRun.runNumber}-level-${currentLevel.id}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={currentLevel.backgroundImage}
              alt={currentLevel.backgroundAlt}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-center ${currentLevel.backgroundImageClass || ''}`}
            />
            <div
              className={`absolute inset-0 bg-gradient-to-b ${currentLevel.backgroundOverlayClass}`}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Top Header */}
      <div className="relative z-10 w-full shrink-0">
        <ReefHeader
          levelNumber={currentLevel.id}
          packConfig={packConfig}
          subtitle={`${packConfig.words.length} ${packConfig.subtitleUnit}`}
          score={activeRun.score}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenLevelSelect={() => setIsLevelSelectOpen(true)}
          onOpenHighScores={() => setIsHighScoresOpen(true)}
          onTogglePack={handleTogglePack}
          onHint={handleHint}
        />

        {/* Sub-header Bar */}
        <div className="w-full max-w-md mx-auto px-4 py-1 flex items-center justify-between gap-2 text-xs font-bold shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="tracking-wider uppercase text-white font-display text-[11px] xs:text-xs shrink-0">
              WORDS TO FIND: {activeRun.foundTargetWords.size}/{currentLevel.targetWords.length}
            </span>
            <span className={`${packConfig.separatorClass} shrink-0`}>·</span>
            <span className={`${packConfig.accentTextClass} text-[11px] xs:text-xs font-semibold truncate`}>
              {currentLevel.name}
            </span>
          </div>
          <button
            onClick={() => setIsBonusModalOpen(true)}
            className="px-3 py-0.5 rounded-full bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-black text-[11px] xs:text-xs shadow-xs active:scale-95 transition-all cursor-pointer flex items-center gap-1 shrink-0"
            title={`View discovered ${packConfig.subjectLabel} bonus words`}
          >
            <span>Bonus:</span>
            <span>{activeRun.bonusWords.length}</span>
          </button>
        </div>
      </div>

      {/* Toast Feedback Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={`fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full shadow-xl text-xs font-bold border backdrop-blur-md pointer-events-none whitespace-nowrap ${
              toastMessage.type === 'success'
                ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/40'
                : toastMessage.type === 'bonus'
                ? 'bg-amber-950/90 text-amber-200 border-amber-500/40'
                : 'bg-rose-950/90 text-rose-200 border-rose-500/40'
            }`}
          >
            {toastMessage.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Middle Section: Frosted Target Word Slots + Preview Capsule */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center overflow-hidden">
        <TargetWordSlots
          targetWords={currentLevel.targetWords}
          foundWordsSet={activeRun.foundTargetWords}
          revealedHints={activeRun.revealedHints}
          onWordClick={handleWordClick}
        />

        <motion.div
          key={shakeTray}
          animate={shakeTray > 0 ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
          transition={{ duration: 0.3 }}
          className="w-52 xs:w-60 h-10 px-4 rounded-full bg-[#0a1e36]/90 border border-[#38bdf8]/35 flex items-center justify-center text-white font-extrabold tracking-widest text-lg shadow-xl backdrop-blur-sm mx-auto my-1 shrink-0"
        >
          {currentWord ? (
            <span className="font-display font-black text-xl text-white tracking-widest animate-scaleIn">
              {currentWord}
            </span>
          ) : (
            <div className="w-4 h-4 rounded-full bg-sky-400/20" />
          )}
        </motion.div>
      </div>

      {/* Bottom Dock: Swipe & Release Letter Grid */}
      <div className="relative z-10 w-full shrink-0">
        <ReefDock
          tiles={dockTiles}
          selectedTileIds={selectedTileIds}
          onSwipeChange={setSelectedTileIds}
          onSwipeComplete={handleSwipeComplete}
        />
      </div>

      {/* Modals */}
      <BonusWordsModal
        isOpen={isBonusModalOpen}
        onClose={() => setIsBonusModalOpen(false)}
        bonusWords={activeRun.bonusWords}
        packConfig={packConfig}
      />

      <LevelCompleteModal
        isOpen={isLevelCompleteOpen}
        levelNumber={currentLevel.id}
        levelName={currentLevel.name}
        score={activeRun.score}
        bestScore={highScores.packs[activePackId].bestScore}
        isNewBest={activeRun.isNewBestRun}
        bonusCount={activeRun.bonusWords.length}
        onNextLevel={handleNextLevel}
        onReplayLevel={handleReplayLevel}
        onOpenHighScores={() => {
          setIsLevelCompleteOpen(false);
          setIsHighScoresOpen(true);
        }}
      />

      <LevelSelectModal
        isOpen={isLevelSelectOpen}
        onClose={() => setIsLevelSelectOpen(false)}
        activePackId={activePackId}
        onSelectPack={handleSelectPack}
        levels={activeRun.levels}
        completedLevelIds={activeRun.completedLevelIds}
        currentLevelId={currentLevel.id}
        onSelectLevel={loadLevel}
        onGenerateNextPuzzle={appendAndLoadFreshLevel}
        onStartNewRun={handleStartNewRun}
        onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
        onOpenHighScores={() => setIsHighScoresOpen(true)}
      />

      <HighScoresModal
        isOpen={isHighScoresOpen}
        onClose={() => setIsHighScoresOpen(false)}
        activePackId={activePackId}
        activeRunId={activeRun.runId}
        highScores={highScores}
        onUpdatePlayerName={handleUpdatePlayerName}
        onClearPackScores={handleClearPackScores}
      />

      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
        packConfig={packConfig}
      />

      <WordDetailModal
        word={activeWordDetail?.word || null}
        definition={activeWordDetail?.definition}
        scoreBreakdown={activeWordDetail?.scoreBreakdown}
        packConfig={packConfig}
        onClose={() => setActiveWordDetail(null)}
      />
    </div>
  );
}
