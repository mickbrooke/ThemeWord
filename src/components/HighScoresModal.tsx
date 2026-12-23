import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, Crown, Medal, User, Check, Trash2 } from 'lucide-react';
import { GAME_PACKS, GamePackId } from '../data/packs.ts';
import { StoredHighScores } from '../utils/highScores.ts';

interface HighScoresModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePackId: GamePackId;
  activeRunId: string;
  highScores: StoredHighScores;
  onUpdatePlayerName: (name: string) => void;
  onClearPackScores: (packId: GamePackId) => void;
}

function formatDateLabel(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const HighScoresModal: React.FC<HighScoresModalProps> = ({
  isOpen,
  onClose,
  activePackId,
  activeRunId,
  highScores,
  onUpdatePlayerName,
  onClearPackScores,
}) => {
  const [selectedPackId, setSelectedPackId] = useState<GamePackId>(activePackId);
  const [nameInput, setNameInput] = useState<string>(highScores.playerName);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedPackId(activePackId);
      setNameInput(highScores.playerName);
      setConfirmReset(false);
    }
  }, [isOpen, activePackId, highScores.playerName]);

  if (!isOpen) return null;

  const board = highScores.packs[selectedPackId];
  const pack = GAME_PACKS[selectedPackId];

  const handleSaveName = () => {
    onUpdatePlayerName(nameInput);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1400);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-sm bg-[#032a48] border border-sky-500/40 text-white rounded-2xl shadow-2xl p-5 flex flex-col max-h-[88vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-sky-600/30 shrink-0">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="text-lg font-black font-display text-white leading-tight">
                  High Scores
                </h2>
                <p className="text-[11px] text-sky-300/80">Saved locally on this device</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-sky-200 hover:text-white hover:bg-sky-800/40 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Game Tabs: EmmerWord | BolanWord */}
          <div className="pt-3 shrink-0">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-950/60 border border-sky-500/20">
              {(['emmerdale', 'bolan'] as const).map((id) => {
                const p = GAME_PACKS[id];
                const isSelected = id === selectedPackId;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedPackId(id);
                      setConfirmReset(false);
                    }}
                    className={`py-2 px-2.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : 'text-sky-200 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{p.brandName}</span>
                    <span
                      className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                        isSelected ? 'bg-slate-950/15 text-slate-950' : 'bg-white/10 text-sky-300'
                      }`}
                    >
                      {p.badgeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Summary Stats */}
          <div className="grid grid-cols-3 gap-2 pt-3 shrink-0">
            <div className="bg-slate-950/45 border border-sky-500/20 rounded-xl p-2.5 text-center">
              <div className="text-[10px] text-sky-300/80 font-semibold">Best Score</div>
              <div className="text-base font-black text-amber-400 font-mono tabular-nums mt-0.5">
                {board.bestScore}
              </div>
            </div>
            <div className="bg-slate-950/45 border border-sky-500/20 rounded-xl p-2.5 text-center">
              <div className="text-[10px] text-sky-300/80 font-semibold">Best Levels</div>
              <div className="text-base font-black text-emerald-400 font-mono tabular-nums mt-0.5">
                {board.highestLevelCleared}
              </div>
            </div>
            <div className="bg-slate-950/45 border border-sky-500/20 rounded-xl p-2.5 text-center">
              <div className="text-[10px] text-sky-300/80 font-semibold">Total Words</div>
              <div className="text-base font-black text-sky-200 font-mono tabular-nums mt-0.5">
                {board.totalWordsFound}
              </div>
            </div>
          </div>

          {/* Player Name Input */}
          <div className="pt-3 shrink-0">
            <div className="flex items-center gap-1.5 bg-slate-950/45 border border-sky-500/25 rounded-xl px-2.5 py-1.5">
              <User className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <input
                type="text"
                value={nameInput}
                maxLength={18}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                }}
                placeholder="Your name"
                aria-label="Player name"
                className="flex-1 min-w-0 bg-transparent text-xs font-semibold text-white placeholder:text-sky-300/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="px-2.5 py-1 rounded-lg bg-sky-700/70 hover:bg-sky-600 text-[11px] font-bold text-white transition-colors cursor-pointer shrink-0 flex items-center gap-1"
              >
                {savedNotice ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-300" />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save</span>
                )}
              </button>
            </div>
          </div>

          {/* Top 10 Personal Leaderboard */}
          <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-1.5 pr-1">
            {board.entries.length === 0 ? (
              <div className="text-center py-8 text-sky-300/70 text-xs flex flex-col items-center">
                <Crown className="w-7 h-7 text-amber-400/50 mb-2" />
                <span className="font-semibold text-white">No {pack.brandName} scores yet</span>
                <span className="mt-1">Find words to automatically record your top runs here!</span>
              </div>
            ) : (
              board.entries.map((entry, idx) => {
                const rank = idx + 1;
                const isCurrentRun = selectedPackId === activePackId && entry.runId === activeRunId;

                return (
                  <div
                    key={entry.runId}
                    className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                      isCurrentRun
                        ? 'bg-amber-500/20 border-amber-400/70 ring-1 ring-amber-400/30'
                        : 'bg-sky-900/35 border-sky-500/20'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 font-mono tabular-nums ${
                          rank === 1
                            ? 'bg-amber-400 text-slate-950'
                            : rank === 2
                            ? 'bg-slate-200 text-slate-900'
                            : rank === 3
                            ? 'bg-amber-700 text-amber-100'
                            : 'bg-slate-950/60 text-sky-300'
                        }`}
                      >
                        {rank === 1 ? (
                          <Crown className="w-3.5 h-3.5" />
                        ) : rank <= 3 ? (
                          <Medal className="w-3.5 h-3.5" />
                        ) : (
                          rank
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-xs text-white truncate">
                            {entry.playerName}
                          </span>
                          {isCurrentRun && (
                            <span className="text-[9px] font-extrabold uppercase text-amber-300 shrink-0">
                              Live
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-sky-300/80">
                          {entry.levelsCleared} {entry.levelsCleared === 1 ? 'level' : 'levels'}
                          {' · '}
                          {entry.bonusWords} bonus
                          {entry.updatedAt ? ` · ${formatDateLabel(entry.updatedAt)}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-black text-sm text-amber-300 font-mono tabular-nums">
                        {entry.score}
                      </div>
                      <div className="text-[9px] text-sky-300/70 font-semibold">PTS</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer with safe 2-step reset */}
          <div className="pt-3 border-t border-sky-600/30 shrink-0 flex items-center justify-between gap-2">
            {board.entries.length > 0 ? (
              confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearPackScores(selectedPackId);
                      setConfirmReset(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[11px] text-sky-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1 text-[11px] text-sky-300/75 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset {pack.brandName}</span>
                </button>
              )
            ) : (
              <span className="text-[10px] text-sky-300/60">Top 10 runs saved</span>
            )}
            <span className="text-[10px] text-amber-300/80 font-semibold">Local Leaderboard</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
