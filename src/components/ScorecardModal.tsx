import { X, RotateCcw, Play, Globe, Github } from 'lucide-react';
import { COURSES } from '../game/courses';
import { computeScoreTotals, formatRelativePar } from '../game/scoring';
import type { HudSnapshot } from '../game/types';

interface ScorecardModalProps {
  hud: HudSnapshot;
  mode: 'scorecard' | 'courseComplete';
  onClose?: () => void;
  onSelectHole: (index: number) => void;
  onRestartCourse: () => void;
}

export function ScorecardModal({
  hud,
  mode,
  onClose,
  onSelectHole,
  onRestartCourse,
}: ScorecardModalProps) {
  const totals = computeScoreTotals(hud.scores);
  const isComplete = mode === 'courseComplete';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#231b14]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isComplete ? 'Tur Tamamlandı Skor Kartı' : `${COURSES.length} Delik Skor Kartı`}
    >
      <div className="scorecard-surface flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4 pb-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#6a5847] uppercase">
              Timberline Links
            </p>
            <h2 className="font-display text-2xl font-bold text-[#2c2017] sm:text-3xl">
              {isComplete ? 'Tur Tamamlandı' : 'Skor Kartı'}
            </h2>
          </div>
          {onClose && !isComplete && (
            <button
              type="button"
              aria-label="Skor kartını kapat"
              onClick={onClose}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2c2017]/15 text-[#2c2017] hover:bg-[#ebe5d6]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Summary stat strip */}
        <div className="grid grid-cols-3 gap-3 border-y border-[#2c2017]/12 py-3.5 text-center">
          <div>
            <span className="text-[10px] font-semibold tracking-wider text-[#6a5847] uppercase">
              Skor
            </span>
            <p className="font-mono-nums text-2xl font-semibold text-[#2c2017]">
              {totals.completedHoles > 0 ? formatRelativePar(totals.relativePar) : 'E'}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-semibold tracking-wider text-[#6a5847] uppercase">
              Tek Vuruşta
            </span>
            <p className="font-mono-nums text-2xl font-semibold text-[#b8872f]">
              {totals.holesInOne}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-semibold tracking-wider text-[#6a5847] uppercase">
              En İyi Tur
            </span>
            <p className="font-mono-nums text-2xl font-semibold text-[#266b43]">
              {hud.bestRound !== null ? hud.bestRound : '—'}
            </p>
          </div>
        </div>

        {/* Scrollable hole table */}
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-2">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-[#f7f4ec]">
              <tr className="border-b border-[#2c2017]/12 text-[11px] font-semibold tracking-wider text-[#6a5847] uppercase">
                <th className="py-2 pr-2">#</th>
                <th className="py-2 pr-2">Delik</th>
                <th className="py-2 text-center">Par</th>
                <th className="py-2 text-center">Skor</th>
                <th className="py-2 pr-2 text-right">+/-</th>
              </tr>
            </thead>
            <tbody>
              {COURSES.map((course, idx) => {
                const entry = hud.scores[idx];
                const isCurrent = idx === hud.holeIndex && !isComplete;
                const diff = entry?.strokes !== null ? entry.strokes - course.par : null;
                return (
                  <tr
                    key={course.id}
                    className={`border-b border-[#2c2017]/8 ${isCurrent ? 'bg-[#266b43]/10' : ''}`}
                  >
                    <td className="font-mono-nums py-2 pr-2 text-xs font-semibold text-[#6a5847]">
                      {course.id}
                    </td>
                    <td className="py-2 pr-2">
                      <button
                        type="button"
                        onClick={() => onSelectHole(idx)}
                        className="cursor-pointer text-left font-medium text-[#2c2017] hover:text-[#266b43] hover:underline"
                      >
                        {course.name}
                      </button>
                    </td>
                    <td className="font-mono-nums py-2 text-center text-[#5c4b3c]">{course.par}</td>
                    <td className="font-mono-nums py-2 text-center font-semibold text-[#2c2017]">
                      {entry?.strokes !== null ? entry.strokes : '—'}
                    </td>
                    <td
                      className={`font-mono-nums py-2 pr-2 text-right font-semibold ${
                        diff === null
                          ? 'text-[#8c7a69]'
                          : diff < 0
                            ? 'text-[#266b43]'
                            : diff === 0
                              ? 'text-[#5c4b3c]'
                              : 'text-[#c24b35]'
                      }`}
                    >
                      {diff !== null ? formatRelativePar(diff) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="sticky -bottom-px z-10 bg-[#f7f4ec] shadow-[0_-1px_0_rgba(44,32,23,0.18)]">
              <tr className="text-sm font-bold text-[#2c2017]">
                <td className="bg-[#f7f4ec] py-2.5 pr-2" colSpan={2}>Toplam</td>
                <td className="font-mono-nums bg-[#f7f4ec] py-2.5 text-center">{totals.totalCoursePar}</td>
                <td className="font-mono-nums bg-[#f7f4ec] py-2.5 text-center">
                  {totals.completedHoles > 0 ? totals.totalStrokes : '—'}
                </td>
                <td className="font-mono-nums bg-[#f7f4ec] py-2.5 pr-2 text-right">
                  {totals.completedHoles > 0 ? formatRelativePar(totals.relativePar) : '—'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-3">
          {!isComplete && onClose ? (
            <>
              <button
                type="button"
                onClick={onRestartCourse}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2c2017]/20 px-4 py-2.5 text-sm font-semibold text-[#2c2017] hover:bg-[#ebe5d6]"
              >
                <RotateCcw className="h-4 w-4" />
                Turu Sıfırla
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#266b43] px-4 py-2.5 text-sm font-semibold text-[#f7f4ec] hover:bg-[#1e5535]"
              >
                <Play className="h-4 w-4 fill-current" />
                Devam Et
              </button>
            </>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRestartCourse}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#266b43] px-5 py-3 text-sm font-semibold text-[#f7f4ec] hover:bg-[#1e5535]"
            >
              <RotateCcw className="h-4 w-4" />
              Tekrar Oyna
            </button>
          )}
        </div>

        {/* Creator footer */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-[#2c2017]/10 pt-3 text-[11px] text-[#5c4b3c]">
          <span className="font-semibold text-[#2c2017]">Yapımcı: Yasin Cesur</span>
          <a
            href="https://yasincesur.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#266b43] hover:underline"
          >
            <Globe className="h-3 w-3" aria-hidden="true" />
            yasincesur.dev
          </a>
          <a
            href="https://github.com/yazilimcimumin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#2c2017] hover:text-[#266b43] hover:underline"
          >
            <Github className="h-3 w-3" aria-hidden="true" />
            yazilimcimumin
          </a>
        </div>
      </div>
    </div>
  );
}
