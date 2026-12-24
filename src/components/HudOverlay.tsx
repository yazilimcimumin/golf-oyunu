import {
  Camera,
  ListOrdered,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatRelativePar } from '../game/scoring';
import type { HudSnapshot } from '../game/types';

interface HudOverlayProps {
  hud: HudSnapshot;
  onOpenScorecard: () => void;
  onCycleCamera: () => void;
  onResetHole: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onNextHole: () => void;
}

export function HudOverlay({
  hud,
  onOpenScorecard,
  onCycleCamera,
  onResetHole,
  onToggleMute,
  onPause,
  onNextHole,
}: HudOverlayProps) {
  const runningDiff = hud.totalStrokes - hud.totalParPlayed;
  const powerPct = Math.round(hud.aimPower * 100);
  const powerColor =
    powerPct < 45 ? '#2e8b57'
    : powerPct < 78 ? '#c9932e'
    : '#c24b35';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top perimeter row */}
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        {/* Top-Left Scorecard Readout */}
        <div className="scorecard-surface pointer-events-auto flex items-center justify-between gap-3 rounded-xl px-3.5 py-2 sm:justify-start sm:gap-5 sm:px-4 sm:py-2.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-semibold tracking-wider text-[#6a5847] uppercase sm:text-[11px]">
              Delik {hud.holeIndex + 1} / {hud.totalHoles}
            </span>
            <span className="font-display truncate text-sm leading-tight font-bold text-[#2c2017] sm:text-lg whitespace-nowrap">
              {hud.holeName}
            </span>
          </div>

          <div className="h-7 w-px bg-[#2c2017]/15 sm:h-8" aria-hidden="true" />

          <div className="flex items-center gap-3.5 sm:gap-5 shrink-0">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-semibold tracking-wider text-[#6a5847] uppercase">Par</span>
              <span className="font-mono-nums hero-numeral text-lg leading-none font-semibold text-[#2c2017] sm:text-2xl">
                {hud.par}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-semibold tracking-wider text-[#6a5847] uppercase">Vuruş</span>
              <span
                className="font-mono-nums hero-numeral text-lg leading-none font-semibold text-[#266b43] sm:text-2xl"
                data-testid="hud-strokes"
              >
                {hud.strokes}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-semibold tracking-wider text-[#6a5847] uppercase">Toplam</span>
              <span className="font-mono-nums hero-numeral text-lg leading-none font-semibold text-[#2c2017] sm:text-2xl">
                {hud.totalParPlayed > 0 ? formatRelativePar(runningDiff) : 'E'}
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right Compact Utility Icon Buttons */}
        <div className="pointer-events-auto flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Skor kartını ve delik listesini aç"
            title="Skor Kartı (S)"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenScorecard();
            }}
            className="scorecard-surface flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2c2017] transition-colors hover:bg-[#ece6d6] sm:h-10 sm:w-10"
          >
            <ListOrdered className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Kamera açısını değiştir (${hud.cameraPreset === 'follow' ? 'Takip' : hud.cameraPreset === 'overview' ? 'Üstten' : 'Alçak'})`}
            title={`Kamera: ${hud.cameraPreset === 'follow' ? 'Takip' : hud.cameraPreset === 'overview' ? 'Üstten' : 'Alçak'} (C)`}
            onClick={(e) => {
              e.currentTarget.blur();
              onCycleCamera();
            }}
            className="scorecard-surface flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2c2017] transition-colors hover:bg-[#ece6d6] sm:h-10 sm:w-10"
          >
            <Camera className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Bu deliği sıfırla"
            title="Deliği Sıfırla (R)"
            onClick={(e) => {
              e.currentTarget.blur();
              onResetHole();
            }}
            className="scorecard-surface flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2c2017] transition-colors hover:bg-[#ece6d6] sm:h-10 sm:w-10"
          >
            <RotateCcw className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={hud.muted ? 'Sesi aç' : 'Sesi kapat'}
            title={hud.muted ? 'Sesi Aç (M)' : 'Sesi Kapat (M)'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="scorecard-surface flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2c2017] transition-colors hover:bg-[#ece6d6] sm:h-10 sm:w-10"
          >
            {hud.muted ? <VolumeX className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" /> : <Volume2 className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Oyunu duraklat"
            title="Duraklat (Esc)"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="scorecard-surface flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2c2017] transition-colors hover:bg-[#ece6d6] sm:h-10 sm:w-10"
          >
            <Pause className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
          </button>
        </div>
      </div>

      {/* Transient Event notice */}
      {hud.lastEventLabel && hud.mode === 'playing' && (
        <div className="mx-auto mt-2">
          <div className="scorecard-dark rounded-lg px-4 py-1.5 text-sm font-semibold text-[#f7f4ec]">
            {hud.lastEventLabel}
          </div>
        </div>
      )}

      {/* Celebratory Hole Complete Banner */}
      {hud.mode === 'holeComplete' && (
        <div className="pointer-events-auto mx-auto mb-4 w-full max-w-sm">
          <div className="scorecard-surface flex flex-col items-center gap-3 rounded-2xl px-6 py-5 text-center">
            <span className="text-xs font-semibold tracking-wider text-[#6a5847] uppercase">
              Delik {hud.holeIndex + 1} · {hud.holeName}
            </span>
            <h2 className="font-display text-3xl font-bold text-[#2c2017]">
              {hud.holeResultLabel ?? 'Delikte!'}
            </h2>
            <div className="flex items-center gap-6 py-1 text-sm">
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-[#6a5847] uppercase">Vuruş</span>
                <span className="font-mono-nums text-2xl font-semibold text-[#266b43]">{hud.strokes}</span>
              </div>
              <div className="h-7 w-px bg-[#2c2017]/15" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-[#6a5847] uppercase">Par</span>
                <span className="font-mono-nums text-2xl font-semibold text-[#2c2017]">{hud.par}</span>
              </div>
              <div className="h-7 w-px bg-[#2c2017]/15" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-[#6a5847] uppercase">Tur</span>
                <span className="font-mono-nums text-2xl font-semibold text-[#2c2017]">
                  {formatRelativePar(runningDiff)}
                </span>
              </div>
            </div>
            <div className="flex w-full items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onResetHole();
                }}
                className="flex-1 cursor-pointer rounded-lg border border-[#2c2017]/20 bg-transparent px-4 py-2.5 text-sm font-semibold text-[#2c2017] transition-colors hover:bg-[#ebe5d6] whitespace-nowrap"
              >
                Tekrar Oyna
              </button>
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onNextHole();
                }}
                className="flex-1 cursor-pointer rounded-lg bg-[#266b43] px-4 py-2.5 text-sm font-semibold text-[#f7f4ec] transition-colors hover:bg-[#1e5535] whitespace-nowrap"
              >
                {hud.holeIndex + 1 < hud.totalHoles ? 'Sonraki Delik' : 'Final Skor Kartı'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Edge: Aim Power Meter OR hole description */}
      {hud.mode === 'playing' && (
        <div className="flex flex-col items-center gap-2">
          {hud.isAiming && (
            <div
              className="scorecard-surface flex w-64 items-center gap-3 rounded-xl px-3.5 py-2 sm:w-72"
              data-testid="power-meter"
            >
              <span className="text-[11px] font-semibold tracking-wider text-[#6a5847] uppercase">
                Güç
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#2c2017]/12">
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${powerPct}%`,
                    backgroundColor: powerColor,
                  }}
                />
              </div>
              <span className="font-mono-nums w-9 text-right text-xs font-semibold text-[#2c2017]">
                {powerPct}%
              </span>
            </div>
          )}

          {!hud.isAiming && !hud.isMoving && (
            <p
              className="text-center text-xs font-medium text-[#3b2f24]"
              style={{ textShadow: '0 1px 0 rgba(255,255,255,0.78)' }}
            >
              {hud.holeSubtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
