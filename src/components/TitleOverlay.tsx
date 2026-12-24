import { Play, ListOrdered, Globe, Github } from 'lucide-react';

interface TitleOverlayProps {
  bestRound: number | null;
  totalHoles: number;
  totalCoursePar: number;
  onStart: () => void;
  onOpenScorecard: () => void;
}

export function TitleOverlay({
  bestRound,
  totalHoles,
  totalCoursePar,
  onStart,
  onOpenScorecard,
}: TitleOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-10">
      {/* Upper-left calm negative-space lockup */}
      <div className="max-w-md pt-1 sm:pt-3">
        <div className="pointer-events-auto inline-flex flex-col items-start gap-4">
          {/* Bespoke inline SVG crest & title emblem */}
          <svg
            viewBox="0 0 360 118"
            className="h-auto w-[280px] sm:w-[340px]"
            role="img"
            aria-label="Timberline Links"
          >
            {/* Crafted walnut & brass crest icon */}
            <g transform="translate(0, 12)">
              <path
                d="M12 6 H66 V48 C66 68 48 80 39 86 C30 80 12 68 12 48 Z"
                fill="#266b43"
                stroke="#2c2017"
                strokeWidth="3.5"
              />
              <path
                d="M17 11 H61 V46 C61 63 46 73 39 78 C32 73 17 63 17 46 Z"
                fill="none"
                stroke="#d7ad53"
                strokeWidth="2"
              />
              {/* Flagstick inside crest */}
              <line x1="33" y1="68" x2="33" y2="22" stroke="#f7f4ec" strokeWidth="3" strokeLinecap="round" />
              <path d="M34 22 L56 30 L34 38 Z" fill="#c24b35" />
              {/* Pearl golf ball resting on base */}
              <circle cx="46" cy="59" r="6.5" fill="#f7f4ec" stroke="#2c2017" strokeWidth="1.5" />
            </g>

            {/* Title serif typography */}
            <text
              x="84"
              y="55"
              fill="#2c2017"
              fontFamily="Fraunces, Georgia, serif"
              fontWeight="700"
              fontSize="43"
              letterSpacing="-1.2"
              style={{ paintOrder: 'stroke fill', stroke: 'rgba(247,244,236,0.9)', strokeWidth: 6 }}
            >
              Timberline
            </text>
            <text
              x="86"
              y="91"
              fill="#266b43"
              fontFamily="Fraunces, Georgia, serif"
              fontWeight="600"
              fontSize="31"
              letterSpacing="1.8"
              style={{ paintOrder: 'stroke fill', stroke: 'rgba(247,244,236,0.9)', strokeWidth: 5 }}
            >
              LINKS
            </text>
          </svg>

          <p className="text-sm font-medium text-[#3b2f24] sm:text-base" style={{ textShadow: '0 1px 0 rgba(255,255,255,0.75)' }}>
            {totalHoles} Diorama Parkuru · Par {totalCoursePar}
            {bestRound !== null ? ` · En İyi ${bestRound}` : ''}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-lg bg-[#266b43] px-6 py-3 text-sm font-semibold text-[#f7f4ec] shadow-md transition-colors hover:bg-[#1e5535] active:bg-[#18442a] whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              Oyuna Başla
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenScorecard();
              }}
              className="scorecard-surface inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-[#2c2017] transition-colors hover:bg-[#ece6d6] whitespace-nowrap shrink-0"
            >
              <ListOrdered className="h-4 w-4" />
              {totalHoles} Delik
            </button>
          </div>
        </div>
      </div>

      {/* Bottom control hint + creator credit with icons */}
      <div className="flex flex-col items-center gap-2.5">
        <p
          className="text-center text-xs font-medium tracking-wide text-[#3b2f24] sm:text-[13px]"
          style={{ textShadow: '0 1px 0 rgba(255,255,255,0.78)' }}
        >
          Nişan ve güç için sürükle · Sağ tık / Q-E döndür · Boşluk hızlı vuruş · R sıfırla · Esc duraklat
        </p>

        <footer className="scorecard-surface pointer-events-auto inline-flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 rounded-xl px-4 py-2 text-xs text-[#3b2f24]">
          <span className="font-semibold text-[#2c2017]">Yapımcı: Yasin Cesur</span>
          <span className="h-3.5 w-px bg-[#2c2017]/20 hidden sm:inline-block" aria-hidden="true" />
          <a
            href="https://yasincesur.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#266b43] transition-colors hover:text-[#18442a] hover:underline"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            yasincesur.dev
          </a>
          <span className="h-3.5 w-px bg-[#2c2017]/20 hidden sm:inline-block" aria-hidden="true" />
          <a
            href="https://github.com/yazilimcimumin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#2c2017] transition-colors hover:text-[#266b43] hover:underline"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            yazilimcimumin
          </a>
        </footer>
      </div>
    </div>
  );
}
