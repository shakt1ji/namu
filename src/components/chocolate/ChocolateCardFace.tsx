import type { ChocolateCardItem } from '../../config/birthdayConfig';
import chocoPieImg from '../../assets/images/pack_choco_pie_1798018298824.jpg';
import gemsImg from '../../assets/images/pack_gems_1798018299509.jpg';
import fuseImg from '../../assets/images/pack_fuse_1798018299488.jpg';
import pulseImg from '../../assets/images/pack_pulse_1798018299602.jpg';
import silkImg from '../../assets/images/pack_silk_1798018333198.jpg';
import kitkatImg from '../../assets/images/pack_kitkat_1798018336191.jpg';
import fiveStarImg from '../../assets/images/pack_5star_1798018335563.jpg';
import kissesImg from '../../assets/images/pack_kisses_1798018333569.jpg';

export const CHOCOLATE_IMAGES: Record<ChocolateCardItem['chocolateKey'], string> = {
  choco_pie: chocoPieImg,
  gems: gemsImg,
  fuse: fuseImg,
  pulse: pulseImg,
  silk: silkImg,
  kitkat: kitkatImg,
  '5star': fiveStarImg,
  kisses: kissesImg,
};

interface ChocolateCardFrontProps {
  card: ChocolateCardItem;
  compact?: boolean;
  showGlossSweep?: boolean;
  index?: number;
  total?: number;
}

/**
 * Thick matte cardstock greeting card modeled after real handmade chocolate card boxes:
 * outer crisp white cut border, pastel printed face, bold pun phrase, real photographed
 * candy wrapper held on with translucent matte tape, and subtle shadow depth.
 */
export function ChocolateCardFront({
  card,
  compact = false,
  showGlossSweep = false,
  index,
  total,
}: ChocolateCardFrontProps) {
  const imageSrc = CHOCOLATE_IMAGES[card.chocolateKey];
  const isTall = card.chocolateKey === 'gems';
  const isWide = card.chocolateKey === 'fuse' || card.chocolateKey === '5star';

  return (
    <div
      className={`relative w-full h-full rounded-[6px] bg-white p-[7px] sm:p-[10px] shadow-[0_18px_42px_rgba(32,16,12,0.28),0_2px_6px_rgba(32,16,12,0.14)] ring-1 ring-black/5 overflow-hidden select-none ${
        compact ? 'p-[5px]' : ''
      }`}
    >
      {/* Inner Pastel Printed Cardstock Sheet */}
      <div
        className={`relative w-full h-full rounded-[3px] ${card.cardPaperClass} flex flex-col items-center justify-between overflow-hidden ${
          compact ? 'px-2 py-2.5' : 'px-4 py-5 sm:px-6 sm:py-6'
        }`}
      >
        {/* Subtle paper fiber sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_14%,rgba(255,255,255,0.7),transparent_55%),radial-gradient(circle_at_84%_86%,rgba(120,80,70,0.06),transparent_52%)]"
        />

        {/* Top Phrase */}
        <div className="relative z-10 w-full text-center pt-1">
          <p
            className={`font-sans font-extrabold tracking-tight text-neutral-900 leading-[1.08] ${
              compact ? 'text-[10px]' : 'text-[22px] sm:text-[26px]'
            }`}
          >
            {card.topText}
          </p>
        </div>

        {/* Center Chocolate Wrapper Mounted On Cardstock */}
        <div className="relative z-10 flex-1 w-full flex items-center justify-center my-1.5 sm:my-2">
          <div
            className={`relative flex items-center justify-center ${
              isTall
                ? 'w-[76%] h-full max-h-[215px]'
                : isWide
                  ? 'w-[96%] aspect-[16/10]'
                  : 'w-[88%] aspect-[4/3]'
            }`}
          >
            {/* Top translucent craft tape holding chocolate packet */}
            {!compact && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -rotate-2 z-20 w-12 h-3.5 rounded-[1px] ${card.tapeAccentClass} border border-white/60 shadow-[0_1px_2px_rgba(0,0,0,0.12)]`}
              />
            )}

            <img
              src={imageSrc}
              alt={`${card.chocolateName} wrapper taped onto handmade card`}
              draggable={false}
              className={`w-full h-full object-contain mix-blend-multiply brightness-[1.07] contrast-[1.08] drop-shadow-[0_10px_14px_rgba(40,18,16,0.2)] [mask-image:radial-gradient(ellipse_82%_80%_at_50%_50%,black_62%,transparent_100%)] ${
                card.chocolateKey === 'fuse'
                  ? 'scale-[1.12] -translate-x-1'
                  : card.chocolateKey === 'gems'
                    ? 'scale-[1.08]'
                    : 'scale-[1.12]'
              }`}
            />

            {/* Subtle bottom tape strip */}
            {!compact && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-1.5 right-6 rotate-3 z-20 w-10 h-3 rounded-[1px] ${card.tapeAccentClass} border border-white/50 shadow-[0_1px_2px_rgba(0,0,0,0.1)]`}
              />
            )}
          </div>
        </div>

        {/* Bottom Phrase (if card uses a closing phrase like "To Me" / "Says" / "Girl") */}
        <div className="relative z-10 w-full text-center min-h-[16px] sm:min-h-[34px] flex items-center justify-center pb-0.5">
          {card.bottomText ? (
            <p
              className={`font-sans font-extrabold tracking-tight text-neutral-900 leading-tight ${
                compact ? 'text-[9.5px]' : 'text-[20px] sm:text-[24px]'
              }`}
            >
              {card.bottomText}
            </p>
          ) : (
            !compact && (
              <p className="font-hand text-base sm:text-lg text-rose-700/75 tracking-wide">
                (for my favourite person ♥)
              </p>
            )
          )}
        </div>

        {/* Tiny corner card number (only on full card view) */}
        {!compact && typeof index === 'number' && typeof total === 'number' && (
          <span className="pointer-events-none absolute bottom-2 right-2.5 text-[10px] font-sans font-semibold tracking-widest text-neutral-400 tabular-nums">
            {index + 1}/{total}
          </span>
        )}

        {/* Dynamic glossy foil light sweep when picked up / tilted */}
        {showGlossSweep && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
          >
            <div className="w-[45%] h-[160%] -top-[30%] left-0 absolute bg-gradient-to-r from-transparent via-white/38 to-transparent -skew-x-18 animate-[shimmerSweep_3.6s_ease-in-out_infinite]" />
          </div>
        )}
      </div>
    </div>
  );
}

interface ChocolateCardBackProps {
  card: ChocolateCardItem;
  index: number;
  total: number;
}

export function ChocolateCardBack({ card, index, total }: ChocolateCardBackProps) {
  return (
    <div className="relative w-full h-full rounded-[6px] bg-white p-[8px] sm:p-[10px] shadow-[0_20px_48px_rgba(32,16,12,0.3),0_2px_8px_rgba(32,16,12,0.14)] ring-1 ring-black/5 overflow-hidden select-none">
      <div className="relative w-full h-full rounded-[3px] parchment-paper border border-rose-200/70 px-4 sm:px-6 py-4 sm:py-5 flex flex-col justify-between text-rose-950">
        {/* Top little postage mark */}
        <div className="flex items-center justify-between border-b border-rose-900/12 pb-2 shrink-0">
          <span className="font-display italic text-xs text-rose-800/80">
            Note #{index + 1} of {total}
          </span>
          <span className="w-7 h-7 rounded-full border border-dashed border-rose-400/70 bg-rose-50/70 flex items-center justify-center text-sm leading-none">
            {card.backEmoji}
          </span>
        </div>

        {/* Handwritten Love Note */}
        <div className="my-auto py-2 text-center">
          <h3 className="font-hand text-2xl sm:text-[30px] font-bold text-rose-900 leading-[1.12]">
            {card.backHeading}
          </h3>
          <p className="mt-2.5 font-display text-[14.5px] sm:text-[16px] leading-[1.48] text-rose-950/92 text-balance">
            “{card.backNote}”
          </p>
        </div>

        {/* Signature line */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-rose-900/12 shrink-0">
          <span className="font-display text-[10px] uppercase tracking-[0.12em] text-rose-700/70 whitespace-nowrap">
            Tap for front
          </span>
          <span className="font-hand text-base sm:text-lg text-rose-800 font-semibold whitespace-nowrap">
            — Tera hi hu ❤️
          </span>
        </div>
      </div>
    </div>
  );
}
