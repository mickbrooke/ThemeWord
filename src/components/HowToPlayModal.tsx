import React from 'react';
import { X, CheckCircle, HandMetal } from 'lucide-react';
import { GamePackConfig } from '../data/packs.ts';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  packConfig: GamePackConfig;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose, packConfig }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <HandMetal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
              {packConfig.brandName} Rules
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {packConfig.rulesTagline}
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3 my-4 text-sm text-slate-700 dark:text-slate-200">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-black/5 dark:border-white/5">
            <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Swipe &amp; Let Go
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Drag across adjacent tiles horizontally or vertically (no diagonals) and release to submit your word. Drag backwards to undo a letter.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-black/5 dark:border-white/5">
            <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {packConfig.subjectLabel} Words Only
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {packConfig.rulesWordDesc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-black/5 dark:border-white/5">
            <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Earn Bonus Words (+50 PTS)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {packConfig.bonusDesc} Tap found target words to read their trivia.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-black/5 dark:border-white/5">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              4
            </span>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Switch Games &amp; Endless Runs
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tap the pink edition badge (<strong>DALES</strong> / <strong>T. REX</strong>) to switch between EmmerWord and BolanWord anytime, or tap the level number to view your endless run!
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Understood, Let&apos;s Play!</span>
        </button>
      </div>
    </div>
  );
};
