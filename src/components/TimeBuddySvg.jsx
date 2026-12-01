import React from 'react';
import { PASTEL_COLORS } from '../constants/theme';

export function getBuddyStage(completionRate) {
  if (completionRate <= 0) return 0;
  if (completionRate < 50) return 1;
  if (completionRate < 100) return 2;
  return 3;
}

export default function TimeBuddySvg({
  stage = 0,
  primaryColor = 'blue',
  secondaryColor = 'peach',
  size = 116,
  animate = true,
}) {
  const primary = PASTEL_COLORS[primaryColor] || PASTEL_COLORS.blue;
  const secondary = PASTEL_COLORS[secondaryColor] || PASTEL_COLORS.peach;
  const strokeInk = '#3F3F46';

  const bounceClass =
    animate && (stage === 2 || stage === 3) ? 'animate-buddy-bounce' : '';

  return (
    <svg
      width={size}
      height={Math.round(size * 0.86)}
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="overflow-visible select-none"
    >
      {/* Stage 3 Aura Glow & Twinkling Star Particles */}
      {stage === 3 && (
        <g>
          <circle cx="70" cy="68" r="46" fill={primary.bg} opacity="0.55" />
          {/* Top-left 4-point star */}
          <path
            d="M22 34 L24.5 40.5 L31 43 L24.5 45.5 L22 52 L19.5 45.5 L13 43 L19.5 40.5 Z"
            fill="#FACC15"
            className={animate ? 'animate-star-twinkle' : ''}
          />
          {/* Top-right 4-point star */}
          <path
            d="M118 30 L120 35.5 L125.5 37.5 L120 39.5 L118 45 L116 39.5 L110.5 37.5 L116 35.5 Z"
            fill="#FACC15"
            className={animate ? 'animate-star-twinkle-delay' : ''}
          />
          {/* Bottom-left sparkle dot */}
          <circle
            cx="26"
            cy="88"
            r="3"
            fill={secondary.accent}
            className={animate ? 'animate-star-twinkle-delay' : ''}
          />
          {/* Bottom-right sparkle */}
          <path
            d="M115 78 L116.8 82.2 L121 84 L116.8 85.8 L115 90 L113.2 85.8 L109 84 L113.2 82.2 Z"
            fill={primary.accent}
            className={animate ? 'animate-star-twinkle' : ''}
          />
        </g>
      )}

      {/* Main Character Group */}
      <g className={bounceClass}>
        {/* STAGE 0: Dashed Baby Cloud Silhouette */}
        {stage === 0 && (
          <g>
            <path
              d="M42 88 C30 88 23 79 25 68 C26 59 33 53 41 53 C44 41 56 33 70 33 C84 33 96 41 99 53 C107 53 114 59 115 68 C117 79 110 88 98 88 Z"
              fill="#FAFAFA"
              stroke="#A1A1AA"
              strokeWidth="2.2"
              strokeDasharray="4.5 4.5"
              strokeLinejoin="round"
            />
            {/* Sleepy closed eyes */}
            <path
              d="M54 66 Q58 69 62 66"
              stroke="#A1A1AA"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M78 66 Q82 69 86 66"
              stroke="#A1A1AA"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Tiny Zzz */}
            <text
              x="101"
              y="39"
              fill="#A1A1AA"
              fontSize="10"
              fontWeight="600"
              fontFamily="monospace"
            >
              zZ
            </text>
          </g>
        )}

        {/* STAGE 1: Pastel Filled Cloud with Shiny Eyes & Rosy Cheeks */}
        {stage === 1 && (
          <g>
            {/* Soft drop shadow */}
            <ellipse cx="70" cy="96" rx="34" ry="5" fill="#171717" opacity="0.06" />
            <path
              d="M42 88 C30 88 23 79 25 68 C26 59 33 53 41 53 C44 41 56 33 70 33 C84 33 96 41 99 53 C107 53 114 59 115 68 C117 79 110 88 98 88 Z"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Shiny eyes */}
            <circle cx="57" cy="64" r="3.6" fill="#1F2937" />
            <circle cx="58.3" cy="62.7" r="1.2" fill="#FFFFFF" />
            <circle cx="83" cy="64" r="3.6" fill="#1F2937" />
            <circle cx="84.3" cy="62.7" r="1.2" fill="#FFFFFF" />
            {/* Rosy cheeks */}
            <ellipse cx="48" cy="70" rx="4.5" ry="2.6" fill="#FDA4AF" opacity="0.75" />
            <ellipse cx="92" cy="70" rx="4.5" ry="2.6" fill="#FDA4AF" opacity="0.75" />
            {/* Tiny smile */}
            <path
              d="M66 69 Q70 73 74 69"
              stroke={strokeInk}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* STAGE 2: Ears, Fluffy Tail, Little Paws & Secondary Pastel Scarf/Ribbon */}
        {stage === 2 && (
          <g>
            <ellipse cx="70" cy="99" rx="36" ry="5.5" fill="#171717" opacity="0.07" />
            {/* Fluffy curled tail */}
            <path
              d="M106 78 C118 76 123 64 115 59 C110 56 106 62 108 67"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Cute Ears emerging from cloud */}
            <path
              d="M44 48 L39 27 C38.5 24 42 23 44.5 25 L57 38"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M44.5 41 L42 30 L51.5 38 Z" fill="#FECDD3" opacity="0.85" />

            <path
              d="M96 48 L101 27 C101.5 24 98 23 95.5 25 L83 38"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M95.5 41 L98 30 L88.5 38 Z" fill="#FECDD3" opacity="0.85" />

            {/* Cloud Body */}
            <path
              d="M42 88 C30 88 23 79 25 68 C26 59 33 53 41 53 C44 41 56 35 70 35 C84 35 96 41 99 53 C107 53 114 59 115 68 C117 79 110 88 98 88 Z"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {/* Scarf / Ribbon in 2nd completed event color */}
            <path
              d="M46 80 Q70 86 94 80 L92 86 Q70 92 48 86 Z"
              fill={secondary.accent}
              stroke={strokeInk}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Little ribbon bow */}
            <circle
              cx="70"
              cy="84"
              r="3.2"
              fill={secondary.bg}
              stroke={strokeInk}
              strokeWidth="1.6"
            />
            <path
              d="M66.5 84 L59 80 L59 88 Z"
              fill={secondary.bg}
              stroke={strokeInk}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M73.5 84 L81 80 L81 88 Z"
              fill={secondary.bg}
              stroke={strokeInk}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Tiny stubby paws */}
            <ellipse
              cx="53"
              cy="91"
              rx="6"
              ry="4"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2"
            />
            <ellipse
              cx="87"
              cy="91"
              rx="6"
              ry="4"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2"
            />

            {/* Shiny eyes & blush */}
            <circle cx="57" cy="62" r="3.6" fill="#1F2937" />
            <circle cx="58.3" cy="60.7" r="1.2" fill="#FFFFFF" />
            <circle cx="83" cy="62" r="3.6" fill="#1F2937" />
            <circle cx="84.3" cy="60.7" r="1.2" fill="#FFFFFF" />
            <ellipse cx="48" cy="68" rx="4.5" ry="2.6" fill="#FDA4AF" opacity="0.8" />
            <ellipse cx="92" cy="68" rx="4.5" ry="2.6" fill="#FDA4AF" opacity="0.8" />
            <path
              d="M65 67 Q67.5 70 70 67 Q72.5 70 75 67"
              stroke={strokeInk}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* STAGE 3: Complete Pastel Animal Character + Star Crown + Happy Smile */}
        {stage === 3 && (
          <g>
            <ellipse cx="70" cy="102" rx="34" ry="5.5" fill="#171717" opacity="0.08" />

            {/* Wagging fluffy tail */}
            <path
              d="M101 82 C116 78 122 62 113 56 C107 53 103 61 106 67"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Cat/Pet Ears */}
            <path
              d="M44 50 L38 27 C37.5 23.5 41.5 22.5 44.5 25 L58 39"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M44.5 42 L41.5 29.5 L52 38.5 Z" fill="#FECDD3" />

            <path
              d="M96 50 L102 27 C102.5 23.5 98.5 22.5 95.5 25 L82 39"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M95.5 42 L98.5 29.5 L88 38.5 Z" fill="#FECDD3" />

            {/* Complete rounded chubby animal body (cloud shell shed!) */}
            <path
              d="M36 74 C36 50 50 37 70 37 C90 37 104 50 104 74 C104 89 92 94 70 94 C48 94 36 89 36 74 Z"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {/* Soft belly patch */}
            <ellipse cx="70" cy="81" rx="18" ry="10" fill="#FFFFFF" opacity="0.65" />

            {/* Ribbon Scarf */}
            <path
              d="M44 73 Q70 80 96 73 L95 79 Q70 85 45 79 Z"
              fill={secondary.accent}
              stroke={strokeInk}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle
              cx="70"
              cy="77"
              r="3.2"
              fill={secondary.bg}
              stroke={strokeInk}
              strokeWidth="1.6"
            />
            <path
              d="M66.5 77 L59 73.5 L59 80.5 Z"
              fill={secondary.bg}
              stroke={strokeInk}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M73.5 77 L81 73.5 L81 80.5 Z"
              fill={secondary.bg}
              stroke={strokeInk}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Paws */}
            <ellipse
              cx="52"
              cy="94"
              rx="6.5"
              ry="4.2"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.1"
            />
            <ellipse
              cx="88"
              cy="94"
              rx="6.5"
              ry="4.2"
              fill={primary.bg}
              stroke={strokeInk}
              strokeWidth="2.1"
            />

            {/* Sparkling Little Star Crown on Head */}
            <path
              d="M58 36 L60 23 L66 29 L70 19 L74 29 L80 23 L82 36 Z"
              fill="#FEF08A"
              stroke="#D97706"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="70" cy="17" r="2.2" fill="#FACC15" />

            {/* Happy Beaming Eyes (^ ◡ ^) */}
            <path
              d="M52 58 Q56 53 60 58"
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M80 58 Q84 53 88 58"
              stroke={strokeInk}
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Big Rosy Blush */}
            <ellipse cx="47" cy="63" rx="5" ry="2.8" fill="#FDA4AF" opacity="0.85" />
            <ellipse cx="93" cy="63" rx="5" ry="2.8" fill="#FDA4AF" opacity="0.85" />

            {/* Happy Open Smile */}
            <path
              d="M65 62 Q70 69 75 62 Z"
              fill="#FB7185"
              stroke={strokeInk}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
