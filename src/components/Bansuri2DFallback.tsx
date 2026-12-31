import React from 'react';
import { getActiveNoteHoleIndex, type BlowingStrength, type HoleState } from '../utils/sargamParser';

interface Bansuri2DFallbackProps {
  holes: [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState];
  blowing: BlowingStrength;
  isPlaying: boolean;
  isRest: boolean;
  isLeftHanded: boolean;
  showHoleNumbers: boolean;
  swaraLabel?: string;
  activeSwara?: string;
}

const AIR_COLORS: Record<BlowingStrength, string> = {
  soft: '#0284c7',
  medium: '#d97706',
  strong: '#ea580c',
};

// Authentic 7-hole spacing: H4 & H5 near (40), H6 far (84), H7 offset on side between red & green threads (678)
const HOLE_XS = [292, 350, 406, 486, 526, 610, 678];
const BLOW_X = 148;
const BODY_Y = 92;

export const Bansuri2DFallback: React.FC<Bansuri2DFallbackProps> = ({
  holes,
  blowing,
  isPlaying,
  isRest,
  isLeftHanded,
  showHoleNumbers,
  swaraLabel,
  activeSwara,
}) => {
  const airColor = AIR_COLORS[blowing];
  const mapX = (x: number) => (isLeftHanded ? 820 - x : x);
  const activeHoleIdx = !isRest && activeSwara ? getActiveNoteHoleIndex(holes, activeSwara) : null;

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[radial-gradient(ellipse_at_center,#fffdf9_0%,#f4ede1_66%,#ebe1d0_100%)] select-none overflow-hidden px-2 sm:px-4 py-4">
      <svg
        viewBox="0 0 820 200"
        className="w-full max-w-[820px] h-auto drop-shadow-[0_14px_22px_rgba(92,66,40,0.2)]"
        role="img"
        aria-label={
          swaraLabel
            ? `2D Bansuri fingering diagram for ${swaraLabel}`
            : '2D Interactive Bansuri fingering diagram'
        }
      >
        <defs>
          <linearGradient id="bambooBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e5be78" />
            <stop offset="22%" stopColor="#c89246" />
            <stop offset="56%" stopColor="#a96e2c" />
            <stop offset="86%" stopColor="#774819" />
            <stop offset="100%" stopColor="#4c2c10" />
          </linearGradient>
          <linearGradient id="corkCapGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7b5839" />
            <stop offset="100%" stopColor="#3c2614" />
          </linearGradient>
          <radialGradient id="airGlowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={airColor} stopOpacity={isRest ? 0.08 : 0.72} />
            <stop offset="55%" stopColor={airColor} stopOpacity={isRest ? 0.02 : 0.25} />
            <stop offset="100%" stopColor={airColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="410" cy="148" rx="348" ry="12" fill="rgba(92,66,40,0.16)" />

        {/* Bamboo Tube */}
        <rect
          x="66"
          y={BODY_Y - 22}
          width="688"
          height="44"
          rx="12"
          fill="url(#bambooBodyGrad)"
          stroke="#5c3614"
          strokeWidth="1.2"
        />

        {/* Subtle longitudinal bamboo sheen */}
        <rect x="76" y={BODY_Y - 16} width="668" height="6" rx="3" fill="rgba(255,244,210,0.22)" />
        <rect x="76" y={BODY_Y - 2} width="668" height="2" rx="1" fill="rgba(82,45,12,0.18)" />
        <rect x="76" y={BODY_Y + 9} width="668" height="2.5" rx="1.2" fill="rgba(64,34,8,0.22)" />

        {/* Cork cap & dark bore opening */}
        {!isLeftHanded ? (
          <>
            <rect x="54" y={BODY_Y - 21} width="18" height="42" rx="5" fill="url(#corkCapGrad)" stroke="#2e1d0f" />
            <ellipse cx="754" cy={BODY_Y} rx="8" ry="20" fill="#2b1709" stroke="#d5a662" strokeWidth="1.5" />
            <ellipse cx="755" cy={BODY_Y} rx="5" ry="15" fill="#120904" />
          </>
        ) : (
          <>
            <rect x="748" y={BODY_Y - 21} width="18" height="42" rx="5" fill="url(#corkCapGrad)" stroke="#2e1d0f" />
            <ellipse cx="66" cy={BODY_Y} rx="8" ry="20" fill="#2b1709" stroke="#d5a662" strokeWidth="1.5" />
            <ellipse cx="65" cy={BODY_Y} rx="5" ry="15" fill="#120904" />
          </>
        )}

        {/* Raised Bamboo Nodes */}
        {[220, 452, 732].map((nx) => (
          <g key={nx}>
            <rect x={mapX(nx) - 3} y={BODY_Y - 23} width="6" height="46" rx="2" fill="#8b5a23" opacity="0.55" />
            <line
              x1={mapX(nx)}
              y1={BODY_Y - 23}
              x2={mapX(nx)}
              y2={BODY_Y + 23}
              stroke="#4d2c0e"
              strokeWidth="1.2"
              opacity="0.7"
            />
          </g>
        ))}

        {/* Traditional Silk Thread Bindings (Dhaga) */}
        {[
          { x: 96, w: 14, c: '#6b1d2f' },
          { x: 112, w: 4, c: '#c99a3e' },
          { x: 192, w: 12, c: '#1b4d3e' },
          { x: 206, w: 4, c: '#c99a3e' },
          { x: 244, w: 10, c: '#6b1d2f' },
          { x: 448, w: 11, c: '#1b4d3e' },
          { x: 461, w: 4, c: '#c99a3e' },
          { x: 636, w: 12, c: '#6b1d2f' },
          { x: 650, w: 4, c: '#c99a3e' },
          { x: 704, w: 4, c: '#c99a3e' },
          { x: 710, w: 12, c: '#1b4d3e' },
        ].map((b, i) => (
          <rect
            key={i}
            x={isLeftHanded ? 820 - b.x - b.w : b.x}
            y={BODY_Y - 22.5}
            width={b.w}
            height="45"
            rx="1.5"
            fill={b.c}
            stroke="rgba(0,0,0,0.35)"
            strokeWidth="0.6"
          />
        ))}

        {/* Blowing pressure airflow aura (only while note is actively blowing) */}
        {isPlaying && !isRest && (() => {
          const cx = mapX(BLOW_X);
          const streamCount = blowing === 'strong' ? 3 : blowing === 'medium' ? 2 : 1;
          const auraR = blowing === 'strong' ? 46 : blowing === 'medium' ? 36 : 26;
          const lineLen = blowing === 'strong' ? 44 : blowing === 'medium' ? 32 : 20;
          const offsets = streamCount === 3 ? [-9, 0, 9] : streamCount === 2 ? [-5, 5] : [0];
          return (
            <g>
              <circle cx={cx} cy={BODY_Y - 14} r={auraR} fill="url(#airGlowGrad)" />
              <ellipse
                cx={cx}
                cy={BODY_Y}
                rx="18"
                ry="13"
                fill="none"
                stroke={airColor}
                strokeWidth={blowing === 'strong' ? 2.6 : blowing === 'medium' ? 2 : 1.4}
                opacity={blowing === 'strong' ? 0.92 : blowing === 'medium' ? 0.78 : 0.6}
              />
              {offsets.map((dx, i) => (
                <path
                  key={i}
                  d={`M ${cx + dx} ${BODY_Y - 8} Q ${cx + dx * 1.4} ${BODY_Y - 8 - lineLen * 0.55} ${cx + dx * 1.8} ${BODY_Y - 8 - lineLen}`}
                  fill="none"
                  stroke={airColor}
                  strokeWidth={blowing === 'strong' ? 2.2 : blowing === 'medium' ? 1.8 : 1.4}
                  strokeLinecap="round"
                  opacity={blowing === 'strong' ? 0.85 : blowing === 'medium' ? 0.68 : 0.52}
                />
              ))}
            </g>
          );
        })()}

        {/* Blow hole (embouchure) */}
        <ellipse
          cx={mapX(BLOW_X)}
          cy={BODY_Y}
          rx="13.5"
          ry="9.5"
          fill="#2d190b"
          stroke="#e8c383"
          strokeWidth="1.5"
        />
        <ellipse cx={mapX(BLOW_X)} cy={BODY_Y + 0.5} rx="10.5" ry="7" fill="#0d0704" />
        <text
          x={mapX(BLOW_X)}
          y={BODY_Y + 42}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="600"
          fill="#57534e"
        >
          Blow
        </text>

        {/* 7 Finger Holes (Hole 7 offset on front side for Mandra Ma pinky) */}
        {HOLE_XS.map((rawX, idx) => {
          const cx = mapX(rawX);
          const cy = idx === 6 ? BODY_Y + 13 : BODY_Y;
          const state = holes[idx];
          const holeR = idx === 6 ? 10.2 : 11.5;
          const clipId = `hole-half-clip-${idx}`;
          const padOffsetX = 0;
          const padY = state === 0 ? cy - 38 : state === 0.5 ? cy - holeR * 0.92 : cy;

          return (
            <g key={idx}>
              <defs>
                <clipPath id={clipId}>
                  <rect
                    x={cx - holeR - 2}
                    y={cy}
                    width={holeR * 2 + 4}
                    height={holeR + 2}
                  />
                </clipPath>
              </defs>

              {/* Recessed hole opening */}
              <circle cx={cx} cy={cy} r={holeR + 2} fill="#3f240e" stroke="#e4be7e" strokeWidth="1.2" />
              <circle cx={cx} cy={cy} r={holeR} fill="#0b0603" />

              {/* Half-hole amber glow edge on uncovered lower half */}
              {state === 0.5 && (
                <path
                  d={`M ${cx - holeR - 3} ${cy} A ${holeR + 3} ${holeR + 3} 0 0 0 ${cx + holeR + 3} ${cy}`}
                  fill="none"
                  stroke="#ea580c"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              )}

              {/* Closed warm rim highlight */}
              {state === 1 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={holeR + 4}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="2.4"
                  opacity="0.92"
                />
              )}

              {/* Stylized finger pad */}
              <g style={{ transition: 'transform 160ms ease-out' }}>
                <circle
                  cx={cx + padOffsetX}
                  cy={padY}
                  r={state === 0 ? 7.5 : holeR - 0.5}
                  fill={
                    state === 1
                      ? '#b45309'
                      : state === 0.5
                      ? '#d97706'
                      : 'rgba(100,116,139,0.22)'
                  }
                  stroke={
                    state === 1
                      ? '#fef3c7'
                      : state === 0.5
                      ? '#ffedd5'
                      : 'rgba(71,85,105,0.45)'
                  }
                  strokeWidth="1.5"
                  opacity={state === 0 ? 0.7 : 0.96}
                />
                {state === 0.5 && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={holeR - 0.5}
                    fill="#0b0603"
                    clipPath={`url(#${clipId})`}
                    opacity="0.18"
                  />
                )}
              </g>

              {/* State caption under flute */}
              <text
                x={cx}
                y={BODY_Y + 42}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={state === 1 ? '#9a3412' : state === 0.5 ? '#c2410c' : '#64748b'}
              >
                {state === 1 ? 'C' : state === 0.5 ? '½' : 'O'}
              </text>

              {/* Optional floating hole number */}
              {showHoleNumbers && (
                <g>
                  <circle cx={cx} cy={BODY_Y - 52} r="10.5" fill="#ffffff" stroke="#b45309" strokeWidth="1.4" />
                  <text
                    x={cx}
                    y={BODY_Y - 48}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#1c1917"
                  >
                    {idx + 1}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Active Note pointer badge floating directly above the finger/hole being played */}
        {!isRest && activeSwara && (() => {
          const isAllOpen = activeHoleIdx === null;
          const isSide = activeHoleIdx === 6;
          const isHalf = activeHoleIdx !== null && holes[activeHoleIdx] === 0.5;
          const isVented = activeSwara === "P'" && holes[0] === 0;
          const noteX = isAllOpen ? mapX(410) : mapX(HOLE_XS[activeHoleIdx]);
          const noteBaseY = showHoleNumbers ? BODY_Y - 70 : BODY_Y - 50;
          const subHint = isAllOpen
            ? 'ALL OPEN'
            : isVented
            ? 'OPEN H1'
            : isHalf
            ? 'HALF'
            : isSide
            ? 'PINKY'
            : '';
          const badgeW = subHint ? 84 : 42;
          const badgeH = 26;
          const fill = blowing === 'soft' ? '#0369a1' : blowing === 'strong' ? '#ea580c' : '#d97706';

          return (
            <g transform={`translate(${noteX}, ${noteBaseY})`}>
              <rect
                x={-badgeW / 2}
                y={-badgeH - 6}
                width={badgeW}
                height={badgeH}
                rx="9"
                fill={fill}
              />
              <polygon points="-6,-6 6,-6 0,1" fill={fill} />
              <text
                x={subHint ? -18 : 0}
                y={-15}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fontFamily="monospace"
                fill="#ffffff"
              >
                {activeSwara}
              </text>
              {subHint && (
                <text
                  x="14"
                  y={-15.5}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="rgba(255,255,255,0.92)"
                >
                  {subHint}
                </text>
              )}
            </g>
          );
        })()}
      </svg>
    </div>
  );
};
