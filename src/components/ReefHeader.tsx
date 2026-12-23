import React, { useState, useEffect } from 'react';
import { Trophy, Volume2, VolumeX, Lightbulb } from 'lucide-react';
import pkg from '../../package.json';
import { GamePackConfig } from '../data/packs.ts';

const APP_VERSION = `v${pkg.version}`;

interface ReefHeaderProps {
  levelNumber: number;
  packConfig: GamePackConfig;
  subtitle: string;
  score: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenLevelSelect?: () => void;
  onOpenHighScores?: () => void;
  onTogglePack?: () => void;
  onHint?: () => void;
}

export const ReefHeader: React.FC<ReefHeaderProps> = ({
  levelNumber,
  packConfig,
  subtitle,
  score,
  soundEnabled,
  onToggleSound,
  onOpenLevelSelect,
  onOpenHighScores,
  onTogglePack,
  onHint
}) => {
  const [showVersion, setShowVersion] = useState(false);

  useEffect(() => {
    if (!showVersion) return;
    const timer = setTimeout(() => setShowVersion(false), 3500);
    return () => clearTimeout(timer);
  }, [showVersion]);

  const otherGameName = packConfig.id === 'emmerdale' ? 'BolanWord' : 'EmmerWord';

  return (
    <header className="w-full max-w-md mx-auto shrink-0 px-3 xs:px-4 pt-2.5 pb-1 flex items-center justify-between select-none">
      {/* Left: Round Level Number Badge + Title & Switchable Edition Badge */}
      <div className="flex items-center gap-2 xs:gap-2.5 relative">
        <button
          onClick={onOpenLevelSelect}
          title="Endless Run & Switch Game"
          className={`w-9 h-9 xs:w-10 xs:h-10 rounded-full bg-[#fbb01b] hover:brightness-105 text-slate-950 font-black flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer shrink-0 font-display ${
            levelNumber >= 100 ? 'text-xs xs:text-sm' : 'text-lg xs:text-xl'
          }`}
        >
          {levelNumber}
        </button>

        <div className="flex flex-col justify-center leading-none min-w-0 relative">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowVersion((prev) => !prev)}
              title={`Show ${packConfig.brandName} version`}
              className="text-sm xs:text-lg sm:text-xl font-black tracking-tight text-white font-display hover:text-amber-300 active:scale-95 transition-all cursor-pointer text-left"
            >
              {packConfig.brandName}
            </button>
            <button
              type="button"
              onClick={onTogglePack}
              title={`Switch to ${otherGameName}`}
              className="px-1.5 xs:px-2 py-0.5 rounded-full bg-[#ff0055] hover:bg-rose-500 active:scale-95 transition-all text-white text-[9px] xs:text-[10px] font-black tracking-wider uppercase shadow-xs shrink-0 cursor-pointer"
            >
              {packConfig.badgeLabel}
            </button>
          </div>
          <span className={`${packConfig.accentTextClass} text-[10px] xs:text-xs font-semibold mt-1 truncate`}>
            {subtitle}
          </span>

          {showVersion && (
            <button
              type="button"
              onClick={() => setShowVersion(false)}
              className={`absolute top-full left-0 mt-1.5 z-50 px-2.5 py-1 rounded-lg ${packConfig.popoverBgClass} border border-amber-400/50 text-amber-200 text-[11px] font-bold shadow-xl backdrop-blur-md whitespace-nowrap cursor-pointer`}
            >
              {packConfig.brandName} <span className="font-mono text-white">{APP_VERSION}</span>
            </button>
          )}
        </div>
      </div>

      {/* Right: Clickable High Scores / Points Capsule + Hint Button + Circular Sound Button */}
      <div className="flex items-center gap-1 xs:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenHighScores}
          title="View High Scores & Personal Leaderboard"
          className="flex items-center gap-1 px-2 xs:px-3 py-1.5 rounded-full bg-[#032a48]/90 hover:bg-sky-900/80 border border-amber-400/40 text-amber-300 font-extrabold text-[11px] xs:text-xs shadow-xs font-mono tabular-nums active:scale-95 transition-all cursor-pointer"
        >
          <Trophy className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-amber-400" />
          <span>{score} PTS</span>
        </button>

        {onHint && (
          <button
            onClick={onHint}
            title="Reveal Clue / Hint"
            className="w-8 h-8 xs:w-9 xs:h-9 rounded-full bg-[#f59e0b] hover:bg-amber-400 text-slate-950 flex items-center justify-center hover:brightness-110 active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-slate-950" />
          </button>
        )}

        <button
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          className="w-8 h-8 xs:w-9 xs:h-9 rounded-full bg-[#032a48]/90 border border-sky-400/30 text-white flex items-center justify-center hover:bg-sky-900/60 active:scale-95 transition-all shadow-xs cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-sky-200" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>
    </header>
  );
};
