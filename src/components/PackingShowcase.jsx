"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import { PACKING_LAYERS } from "@/lib/constants";
import {
  EASE,
  TRANSITION,
  useIsDesktopLg,
  useSafeReducedMotion,
} from "@/lib/motion-tokens";

const SOP_BEATS = [
  { id: 0, num: "01", stageLabel: "Segel Panas Sealer", targetP: 0.08 },
  { id: 1, num: "02", stageLabel: "Apit Kardus Kiri & Kanan", targetP: 0.38 },
  { id: 2, num: "03", stageLabel: "Kardus Melingkar & Lakban", targetP: 0.68 },
  { id: 3, num: "04", stageLabel: "Bubble Wrap & Foto Bukti", targetP: 0.94 },
];

function beatFromProgress(p) {
  if (p < 0.24) return 0;
  if (p < 0.52) return 1;
  if (p < 0.8) return 2;
  return 3;
}

export function PackingShowcase() {
  const trackRef = useRef(null);
  const tabRefs = useRef([]);
  const lastBeatRef = useRef(0);
  const clickLockUntilRef = useRef(0);

  const isDesktopLg = useIsDesktopLg();
  const reduceMotion = useSafeReducedMotion();

  const [sopBeat, setSopBeat] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 72px", "end end"],
  });

  const scrollBarScale = useTransform(scrollYProgress, [0, 1], [0.22, 1]);

  useEffect(() => {
    function releaseClickLock() {
      clickLockUntilRef.current = 0;
    }
    window.addEventListener("wheel", releaseClickLock, { passive: true });
    window.addEventListener("touchstart", releaseClickLock, { passive: true });
    return () => {
      window.removeEventListener("wheel", releaseClickLock);
      window.removeEventListener("touchstart", releaseClickLock);
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isDesktopLg || reduceMotion) return;
    if (performance.now() < clickLockUntilRef.current) return;
    const nextBeat = beatFromProgress(latest);
    if (nextBeat !== lastBeatRef.current) {
      lastBeatRef.current = nextBeat;
      setSopBeat(nextBeat);
    }
  });

  const handleSelectBeat = useCallback(
    (beatIdx, shouldFocus = false) => {
      const bounded = Math.max(0, Math.min(SOP_BEATS.length - 1, beatIdx));
      if (shouldFocus) {
        tabRefs.current[bounded]?.focus();
      }

      if (bounded !== lastBeatRef.current) {
        lastBeatRef.current = bounded;
        setSopBeat(bounded);
      }

      const targetP = SOP_BEATS[bounded].targetP;
      if (isDesktopLg && !reduceMotion && trackRef.current) {
        clickLockUntilRef.current = performance.now() + 650;
        const headerOffset = 72;
        const rect = trackRef.current.getBoundingClientRect();
        const docTop = rect.top + window.scrollY;
        const startY = docTop - headerOffset;
        const scrollable = Math.max(
          1,
          trackRef.current.offsetHeight - window.innerHeight + headerOffset
        );
        const targetY = Math.max(0, startY + targetP * scrollable);
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, behavior: "smooth" });
        });
      }
    },
    [isDesktopLg, reduceMotion]
  );

  function handleTabKeyDown(e, currentIdx) {
    const total = SOP_BEATS.length;
    let nextIdx = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIdx = (currentIdx + 1) % total;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIdx = (currentIdx - 1 + total) % total;
    }
    if (e.key === "Home") nextIdx = 0;
    if (e.key === "End") nextIdx = total - 1;
    if (nextIdx === null) return;

    e.preventDefault();
    handleSelectBeat(nextIdx, true);
  }

  const activeBeat = SOP_BEATS[sopBeat] || SOP_BEATS[0];
  const stepTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: EASE.out };

  const showSealer = sopBeat === 0;
  const showSideShields = sopBeat >= 1;
  const showClampArrows = sopBeat === 1;
  const showWrapBox = sopBeat >= 2;
  const showBubbleProof = sopBeat >= 3;
  const tabBarRatio = (sopBeat + 1) / SOP_BEATS.length;

  return (
    <section
      id="sop-kemasan"
      ref={trackRef}
      aria-labelledby="sop-heading"
      className={`bg-canvas ${
        isDesktopLg && !reduceMotion ? "relative lg:h-[142svh]" : "relative"
      }`}
    >
      <div
        className={
          isDesktopLg && !reduceMotion
            ? "lg:sticky lg:top-[72px] py-10 lg:pt-12 lg:pb-6"
            : "py-12 sm:py-14"
        }
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <h2
              id="sop-heading"
              className="font-display text-3xl font-bold leading-[1.12] tracking-[-0.02em] text-ink text-balance sm:text-4xl"
            >
              Kemasan Empat Lapis Agar Tiba Utuh dan Renyah
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Empat lapisan pelindung menjaga keripik tetap utuh sampai tujuan,
              dengan biaya packing transparan Rp2.000 per pesanan.
            </p>
          </div>

          <div className="mt-6 grid gap-8 md:grid-cols-12 md:items-center lg:mt-6 lg:gap-12">
            <div
              id="sop-stage-panel"
              role="tabpanel"
              aria-labelledby={`sop-tab-${sopBeat}`}
              className="md:col-span-6 lg:col-span-7"
            >
              <div className="overflow-hidden rounded-2xl border border-subtle bg-surface">
                <div className="flex items-center justify-between gap-3 border-b border-subtle bg-sand/45 px-4 py-3 sm:px-5">
                  <div className="min-w-0 flex items-center gap-2 text-xs">
                    <span className="shrink-0 font-semibold text-forest tabular-nums">
                      Lapis {activeBeat.num}
                    </span>
                    <span aria-hidden="true" className="text-muted">
                      /
                    </span>
                    <AnimatePresence mode="wait" initial={false}>
                      <m.span
                        key={activeBeat.id}
                        initial={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 4 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -4 }
                        }
                        transition={TRANSITION.swap}
                        className="truncate font-medium text-ink"
                      >
                        {activeBeat.stageLabel}
                      </m.span>
                    </AnimatePresence>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-muted tabular-nums">
                    {activeBeat.num} / 04
                  </span>
                </div>

                <div className="h-[2px] w-full bg-subtle" aria-hidden="true">
                  {isDesktopLg && !reduceMotion ? (
                    <m.div
                      className="h-full w-full origin-left bg-[var(--sop-green)]"
                      style={{ scaleX: scrollBarScale }}
                    />
                  ) : (
                    <m.div
                      className="h-full w-full origin-left bg-[var(--sop-green)]"
                      initial={false}
                      animate={{ scaleX: tabBarRatio }}
                      transition={stepTransition}
                    />
                  )}
                </div>

                <div className="relative aspect-[480/304] w-full overflow-hidden bg-surface">
                  <svg
                    viewBox="0 16 480 304"
                    className="h-full w-full"
                    role="img"
                    aria-label="Diagram perakitan kemasan empat lapis CimoFood"
                  >
                    <defs>
                      <radialGradient
                        id="sop-studio-glow"
                        cx="50%"
                        cy="54%"
                        r="46%"
                      >
                        <stop
                          offset="0%"
                          stopColor="var(--sop-card)"
                          stopOpacity="0.9"
                        />
                        <stop
                          offset="100%"
                          stopColor="var(--sop-card)"
                          stopOpacity="0"
                        />
                      </radialGradient>

                      <pattern
                        id="sop-bubble-refined"
                        width="20"
                        height="20"
                        patternUnits="userSpaceOnUse"
                      >
                        <circle
                          cx="10"
                          cy="10"
                          r="6.2"
                          fill="var(--sop-bubble-bg)"
                          fillOpacity="0.4"
                          stroke="var(--sop-green)"
                          strokeOpacity="0.34"
                          strokeWidth="1"
                        />
                        <path
                          d="M7.2 8.2 A 3.4 3.4 0 0 1 10.6 6.2"
                          fill="none"
                          stroke="var(--sop-green)"
                          strokeOpacity="0.45"
                          strokeWidth="0.9"
                          strokeLinecap="round"
                        />
                      </pattern>

                      <pattern
                        id="sop-flute-refined"
                        width="8"
                        height="16"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M2 0 C5 4, 5 12, 2 16"
                          fill="none"
                          stroke="var(--sop-kraft-stroke)"
                          strokeOpacity="0.4"
                          strokeWidth="1.1"
                        />
                      </pattern>
                    </defs>

                    <rect
                      x="0"
                      y="0"
                      width="480"
                      height="340"
                      fill="url(#sop-studio-glow)"
                    />

                    <line
                      x1="56"
                      y1="298"
                      x2="424"
                      y2="298"
                      stroke="var(--sop-grid)"
                      strokeWidth="1.4"
                    />
                    <ellipse
                      cx="240"
                      cy="298"
                      rx="82"
                      ry="5.5"
                      fill="var(--sop-ink)"
                      fillOpacity="0.07"
                    />

                    {/* Lapis 04: selimut bubble wrap melingkari kardus */}
                    <m.g
                      initial={false}
                      animate={{ opacity: showBubbleProof ? 1 : 0 }}
                      transition={stepTransition}
                    >
                      <rect
                        x="96"
                        y="40"
                        width="288"
                        height="258"
                        rx="22"
                        fill="url(#sop-bubble-refined)"
                        stroke="var(--sop-green)"
                        strokeOpacity="0.72"
                        strokeWidth="1.6"
                        strokeDasharray="6 4"
                      />
                      <rect
                        x="102"
                        y="46"
                        width="276"
                        height="246"
                        rx="18"
                        fill="none"
                        stroke="var(--sop-green)"
                        strokeOpacity="0.28"
                        strokeWidth="1"
                      />
                    </m.g>

                    {/* Lapis 03: sabuk kardus melingkar + lakban atas bawah */}
                    <m.g
                      initial={false}
                      animate={{ opacity: showWrapBox ? 1 : 0 }}
                      transition={stepTransition}
                    >
                      <rect
                        x="118"
                        y="60"
                        width="244"
                        height="226"
                        rx="10"
                        fill="var(--sop-kraft)"
                        fillOpacity="0.34"
                        stroke="var(--sop-kraft-stroke)"
                        strokeWidth="1.9"
                      />
                      <line
                        x1="120"
                        y1="88"
                        x2="360"
                        y2="88"
                        stroke="var(--sop-kraft-stroke)"
                        strokeOpacity="0.42"
                        strokeWidth="1.2"
                        strokeDasharray="5 4"
                      />
                      <line
                        x1="120"
                        y1="258"
                        x2="360"
                        y2="258"
                        stroke="var(--sop-kraft-stroke)"
                        strokeOpacity="0.42"
                        strokeWidth="1.2"
                        strokeDasharray="5 4"
                      />
                      <path
                        d="M126 68 L136 78 M354 68 L344 78 M126 278 L136 268 M354 278 L344 268"
                        fill="none"
                        stroke="var(--sop-kraft-stroke)"
                        strokeOpacity="0.48"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </m.g>

                    <m.g
                      initial={false}
                      animate={{
                        opacity: showWrapBox ? 1 : 0,
                        y: reduceMotion ? 0 : showWrapBox ? 0 : -8,
                      }}
                      transition={stepTransition}
                    >
                      <path
                        d="M188 53 H292 L296 67 H184 Z"
                        fill="var(--sop-amber)"
                        fillOpacity="0.88"
                        stroke="var(--sop-kraft-stroke)"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="202"
                        y1="60"
                        x2="278"
                        y2="60"
                        stroke="var(--sop-bg)"
                        strokeOpacity="0.45"
                        strokeWidth="1"
                        strokeDasharray="10 6"
                      />
                    </m.g>
                    <m.g
                      initial={false}
                      animate={{
                        opacity: showWrapBox ? 1 : 0,
                        y: reduceMotion ? 0 : showWrapBox ? 0 : 8,
                      }}
                      transition={stepTransition}
                    >
                      <path
                        d="M202 280 H278 L281 290 H199 Z"
                        fill="var(--sop-amber)"
                        fillOpacity="0.82"
                        stroke="var(--sop-kraft-stroke)"
                        strokeWidth="1.1"
                        strokeLinejoin="round"
                      />
                    </m.g>

                    {/* Lapis 02: kardus pelindung kiri & kanan */}
                    <m.g
                      initial={false}
                      animate={{
                        opacity: showSideShields ? 1 : 0,
                        x: reduceMotion ? 0 : showSideShields ? 0 : -28,
                      }}
                      transition={stepTransition}
                    >
                      <rect
                        x="136"
                        y="82"
                        width="22"
                        height="192"
                        rx="4"
                        fill="var(--sop-kraft-strong)"
                        fillOpacity="0.62"
                        stroke="var(--sop-kraft-stroke)"
                        strokeWidth="1.6"
                      />
                      <rect
                        x="139"
                        y="86"
                        width="16"
                        height="184"
                        rx="2"
                        fill="url(#sop-flute-refined)"
                      />
                      <line
                        x1="158"
                        y1="104"
                        x2="158"
                        y2="252"
                        stroke="var(--sop-ink)"
                        strokeOpacity="0.24"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                    </m.g>
                    <m.g
                      initial={false}
                      animate={{
                        opacity: showSideShields ? 1 : 0,
                        x: reduceMotion ? 0 : showSideShields ? 0 : 28,
                      }}
                      transition={stepTransition}
                    >
                      <rect
                        x="322"
                        y="82"
                        width="22"
                        height="192"
                        rx="4"
                        fill="var(--sop-kraft-strong)"
                        fillOpacity="0.62"
                        stroke="var(--sop-kraft-stroke)"
                        strokeWidth="1.6"
                      />
                      <rect
                        x="325"
                        y="86"
                        width="16"
                        height="184"
                        rx="2"
                        fill="url(#sop-flute-refined)"
                      />
                      <line
                        x1="322"
                        y1="104"
                        x2="322"
                        y2="252"
                        stroke="var(--sop-ink)"
                        strokeOpacity="0.24"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                    </m.g>

                    <m.g
                      initial={false}
                      animate={{ opacity: showClampArrows ? 1 : 0 }}
                      transition={stepTransition}
                    >
                      <path
                        d="M108 178 H129 M123 172 L129.5 178 L123 184"
                        fill="none"
                        stroke="var(--sop-green)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M372 178 H351 M357 172 L350.5 178 L357 184"
                        fill="none"
                        stroke="var(--sop-green)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </m.g>

                    {/* Kemasan utama standing pouch Cimoring */}
                    <g>
                      <path
                        d="M178 86 H302 L311 268 C311 275 305 280 298 280 H182 C175 280 169 275 169 268 Z"
                        fill="var(--sop-bg)"
                        stroke="var(--sop-ink)"
                        strokeWidth="1.85"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M178 86 H302 L303 106 H177 Z"
                        fill="var(--sop-card)"
                        fillOpacity="0.72"
                      />
                      <line
                        x1="184"
                        y1="112"
                        x2="177"
                        y2="262"
                        stroke="var(--sop-border)"
                        strokeOpacity="0.35"
                        strokeWidth="1"
                      />
                      <line
                        x1="296"
                        y1="112"
                        x2="303"
                        y2="262"
                        stroke="var(--sop-border)"
                        strokeOpacity="0.35"
                        strokeWidth="1"
                      />
                      <path
                        d="M177 268 Q240 257 303 268"
                        fill="none"
                        stroke="var(--sop-border)"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M177 107 L182 109.5 L177 112 M303 107 L298 109.5 L303 112"
                        fill="none"
                        stroke="var(--sop-ink)"
                        strokeWidth="1.35"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <rect
                        x="192"
                        y="120"
                        width="96"
                        height="38"
                        rx="7"
                        fill="var(--sop-card)"
                        stroke="var(--sop-border)"
                        strokeWidth="1.2"
                      />
                      <g
                        fill="none"
                        stroke="var(--sop-kraft-stroke)"
                        strokeOpacity="0.7"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      >
                        <path d="M204 146 C203 135, 215 129, 224 134 C232 138, 228 150, 216 151 C209 152, 205 149, 204 146 Z" />
                        <path d="M227 142 C228 131, 241 127, 250 133 C257 138, 253 150, 241 151 C233 151, 226 147, 227 142 Z" />
                        <path d="M252 145 C254 134, 266 130, 274 136 C280 141, 276 151, 265 151 C258 151, 251 149, 252 145 Z" />
                      </g>
                      <circle
                        cx="215"
                        cy="141"
                        r="1.5"
                        fill="#C83E2B"
                        fillOpacity="0.75"
                      />
                      <circle
                        cx="240"
                        cy="139"
                        r="1.4"
                        fill="#C83E2B"
                        fillOpacity="0.7"
                      />
                      <circle
                        cx="264"
                        cy="142"
                        r="1.5"
                        fill="#C83E2B"
                        fillOpacity="0.75"
                      />
                      <circle
                        cx="229"
                        cy="146"
                        r="1.1"
                        fill="var(--sop-kraft-stroke)"
                        fillOpacity="0.6"
                      />

                      <rect
                        x="192"
                        y="168"
                        width="96"
                        height="80"
                        rx="7"
                        fill="var(--sop-bg)"
                        stroke="var(--sop-border)"
                        strokeWidth="1.15"
                      />
                      <line
                        x1="204"
                        y1="178"
                        x2="276"
                        y2="178"
                        stroke="var(--sop-grid)"
                        strokeWidth="1"
                      />
                      <path
                        d="M235 186 C237 182, 243 182, 245 186 C243 189, 237 189, 235 186 Z"
                        fill="#C83E2B"
                        fillOpacity="0.85"
                      />
                      <text
                        x="240"
                        y="207"
                        textAnchor="middle"
                        fontFamily="Georgia, serif"
                        fontSize="13.5"
                        fontWeight="700"
                        letterSpacing="0.8"
                        fill="var(--sop-ink)"
                      >
                        CIMORING
                      </text>
                      <text
                        x="240"
                        y="223"
                        textAnchor="middle"
                        fontFamily="sans-serif"
                        fontSize="8.5"
                        fontWeight="600"
                        letterSpacing="1.1"
                        fill="var(--sop-muted)"
                      >
                        HALAL · PIRT
                      </text>
                      <line
                        x1="214"
                        y1="231"
                        x2="266"
                        y2="231"
                        stroke="var(--sop-grid)"
                        strokeWidth="1"
                      />
                      <text
                        x="240"
                        y="241"
                        textAnchor="middle"
                        fontFamily="sans-serif"
                        fontSize="7"
                        fontWeight="600"
                        letterSpacing="0.9"
                        fill="var(--sop-muted)"
                      >
                        SEJAK 2017
                      </text>
                    </g>

                    {/* Lapis 01: jalur segel panas di bibir pouch */}
                    <g>
                      <line
                        x1="179"
                        y1="92.5"
                        x2="301"
                        y2="92.5"
                        stroke="var(--sop-green)"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <line
                        x1="179"
                        y1="96"
                        x2="301"
                        y2="96"
                        stroke="var(--sop-green)"
                        strokeOpacity="0.45"
                        strokeWidth="3.2"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="179"
                        y1="99.5"
                        x2="301"
                        y2="99.5"
                        stroke="var(--sop-green)"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Lapis 01: kepala impulse sealer */}
                    <m.g
                      initial={false}
                      animate={{
                        opacity: showSealer ? 1 : 0,
                        y: reduceMotion ? 0 : showSealer ? 0 : -18,
                      }}
                      transition={stepTransition}
                    >
                      <g
                        stroke="#C83E2B"
                        strokeOpacity="0.55"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        fill="none"
                      >
                        <path d="M204 51 C202 47, 206 44, 204 40" />
                        <path d="M240 49 C238 45, 242 42, 240 38" />
                        <path d="M276 51 C274 47, 278 44, 276 40" />
                      </g>

                      <path
                        d="M212 58 V53 C212 51.3 213.3 50 215 50 H265 C266.7 50 268 51.3 268 53 V58"
                        fill="none"
                        stroke="var(--sop-ink)"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <rect
                        x="160"
                        y="58"
                        width="160"
                        height="24"
                        rx="6"
                        fill="var(--sop-bg)"
                        stroke="var(--sop-ink)"
                        strokeWidth="1.7"
                      />
                      <rect
                        x="176"
                        y="82"
                        width="128"
                        height="3.5"
                        rx="1.5"
                        fill="#C83E2B"
                      />
                      <circle cx="177" cy="70" r="3" fill="#C83E2B" />
                      <text
                        x="244"
                        y="73.5"
                        textAnchor="middle"
                        fontFamily="sans-serif"
                        fontSize="9.5"
                        fontWeight="700"
                        letterSpacing="1.1"
                        fill="var(--sop-ink)"
                      >
                        IMPULSE SEALER
                      </text>
                    </m.g>

                    {/* Lapis 04: bingkai kamera & stempel foto bukti siap kirim */}
                    <m.g
                      initial={false}
                      animate={{ opacity: showBubbleProof ? 1 : 0 }}
                      transition={stepTransition}
                      fill="none"
                      stroke="var(--sop-green)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M82 54 V34 H102" />
                      <path d="M378 34 H398 V54" />
                      <path d="M82 286 V306 H102" />
                      <path d="M378 306 H398 V286" />
                    </m.g>

                    <m.g
                      initial={false}
                      animate={{
                        opacity: showBubbleProof ? 1 : 0,
                        y: reduceMotion ? 0 : showBubbleProof ? 0 : 6,
                      }}
                      transition={stepTransition}
                    >
                      <rect
                        x="226"
                        y="265"
                        width="188"
                        height="34"
                        rx="17"
                        fill="#1F4E3D"
                      />
                      <circle
                        cx="246"
                        cy="282"
                        r="8.5"
                        fill="#FFFFFF"
                        fillOpacity="0.18"
                      />
                      <path
                        d="M242.4 282.3 L245 284.8 L250.2 279.4"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <text
                        x="332"
                        y="285.5"
                        textAnchor="middle"
                        fontFamily="sans-serif"
                        fontSize="9.5"
                        fontWeight="700"
                        letterSpacing="0.7"
                        fill="#FFFFFF"
                      >
                        SIAP KIRIM · FOTO BUKTI
                      </text>
                    </m.g>
                  </svg>
                </div>
              </div>
            </div>

            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label="Tahap SOP kemasan empat lapis"
              className="divide-y divide-subtle border-y border-subtle md:col-span-6 lg:col-span-5"
            >
              {PACKING_LAYERS.map((layer, idx) => {
                const active = sopBeat === idx;
                return (
                  <div key={layer.step} className="relative overflow-hidden">
                    <AnimatePresence initial={false}>
                      {active && (
                        <m.span
                          key={`sop-rail-${idx}`}
                          initial={
                            reduceMotion
                              ? { opacity: 1 }
                              : { opacity: 0, scaleY: 0 }
                          }
                          animate={{ opacity: 1, scaleY: 1 }}
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scaleY: 0 }
                          }
                          transition={{ duration: 0.24, ease: EASE.out }}
                          style={{ transformOrigin: "top" }}
                          className="absolute bottom-3.5 left-0 top-3.5 w-[3px] rounded-full bg-[var(--sop-green)]"
                          aria-hidden="true"
                        />
                      )}
                    </AnimatePresence>

                    <button
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      id={`sop-tab-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="sop-stage-panel"
                      tabIndex={active ? 0 : -1}
                      onClick={() => handleSelectBeat(idx)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className="group flex min-h-12 w-full items-baseline gap-3.5 rounded-lg py-4 pl-4 pr-2 text-left transition-colors"
                    >
                      <span
                        className={`w-6 shrink-0 text-xs font-semibold tabular-nums transition-colors ${
                          active
                            ? "text-forest"
                            : "text-muted group-hover:text-ink"
                        }`}
                      >
                        {layer.step}
                      </span>
                      <span
                        className={`font-display text-lg font-bold leading-snug tracking-[-0.01em] transition-colors sm:text-xl ${
                          active
                            ? "text-ink"
                            : "text-muted group-hover:text-ink"
                        }`}
                      >
                        {layer.title}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {active && (
                        <m.div
                          key={`sop-desc-${layer.step}`}
                          initial={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={
                            reduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, height: "auto" }
                          }
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={TRANSITION.panelIn}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 pl-[54px] pr-2">
                            <p className="text-sm leading-relaxed text-muted">
                              {layer.detail}
                            </p>
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
