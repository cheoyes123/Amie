import React, { useId } from 'react';
import { PASTEL_COLORS } from '../constants/theme';

export default function LofiRoomSvg({
  completedCount = 0,
  isAllClear = false,
  rugColor = 'blue',
  secondaryColor = 'peach',
  animate = true,
  className = 'w-full h-auto',
}) {
  const uid = useId().replace(/:/g, '');
  const rugPalette = PASTEL_COLORS[rugColor] || PASTEL_COLORS.blue;
  const accentPalette = PASTEL_COLORS[secondaryColor] || PASTEL_COLORS.peach;

  const hasStage1 = completedCount >= 1;
  const hasStage2 = completedCount >= 2;
  const hasStage3 = completedCount >= 3;
  const hasAllClear = isAllClear && completedCount > 0;

  const popClass = animate ? 'animate-item-pop' : '';

  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} select-none`}
    >
      <defs>
        <linearGradient id={`${uid}-daySky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="65%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#FEF9C3" />
        </linearGradient>

        <linearGradient id={`${uid}-nightSky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="52%" stopColor="#7E22CE" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#F9A8D4" />
        </linearGradient>

        <linearGradient id={`${uid}-sunbeam`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
        </linearGradient>

        <radialGradient id={`${uid}-lampGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.82" />
          <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${uid}-bulbGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </radialGradient>

        <clipPath id={`${uid}-winClip`}>
          <rect x="44" y="34" width="106" height="82" rx="4" />
        </clipPath>
      </defs>

      {/* Room Walls & Floor */}
      <rect
        x="0"
        y="0"
        width="320"
        height="164"
        fill={hasStage3 ? '#ECE6DF' : '#FAF6EE'}
      />
      {/* Left perspective subtle shading wall */}
      <polygon
        points="0,0 26,18 26,164 0,180"
        fill={hasStage3 ? '#E2DBD2' : '#F3EDE1'}
      />
      {/* Baseboard */}
      <rect
        x="26"
        y="156"
        width="294"
        height="8"
        fill={hasStage3 ? '#D6CDC1' : '#EAE0D0'}
      />

      {/* Warm Oak Wood Plank Floor */}
      <polygon
        points="0,180 26,164 320,164 320,240 0,240"
        fill={hasStage3 ? '#D4BA98' : '#E9D3B4'}
      />
      <g stroke={hasStage3 ? '#C2A580' : '#D9BE99'} strokeWidth="1">
        <line x1="0" y1="184" x2="320" y2="184" />
        <line x1="0" y1="204" x2="320" y2="204" />
        <line x1="0" y1="224" x2="320" y2="224" />
        <line x1="78" y1="164" x2="62" y2="184" />
        <line x1="196" y1="164" x2="190" y2="184" />
        <line x1="128" y1="184" x2="114" y2="204" />
        <line x1="252" y1="184" x2="246" y2="204" />
        <line x1="68" y1="204" x2="54" y2="224" />
        <line x1="184" y1="204" x2="176" y2="224" />
      </g>

      {/* Window Frame & Sky */}
      <g>
        {/* Outer wood frame */}
        <rect
          x="39"
          y="29"
          width="116"
          height="92"
          rx="6"
          fill="#D6B48C"
          stroke="#6B5344"
          strokeWidth="1.5"
        />
        {/* Sky inside window */}
        <g clipPath={`url(#${uid}-winClip)`}>
          <rect
            x="44"
            y="34"
            width="106"
            height="82"
            fill={hasStage3 ? `url(#${uid}-nightSky)` : `url(#${uid}-daySky)`}
          />

          {/* Day sky clouds */}
          {!hasStage3 && (
            <g opacity="0.9">
              <path
                d="M55 62 C55 56 62 53 67 55 C70 49 80 49 83 55 C88 55 91 59 90 64 L57 64 Z"
                fill="#FFFFFF"
              />
              <path
                d="M108 49 C108 45 113 43 117 45 C119 41 126 41 128 45 C132 45 134 48 133 51 L110 51 Z"
                fill="#FFFFFF"
              />
            </g>
          )}

          {/* Stage 3+: Twilight Crescent Moon & Stars */}
          {hasStage3 && (
            <g>
              {/* Crescent moon */}
              <path
                d="M126 44 A11 11 0 1 0 137 60 A8.5 8.5 0 1 1 126 44 Z"
                fill="#FEF08A"
              />
              {/* Twinkling stars */}
              <circle
                cx="62"
                cy="47"
                r="1.5"
                fill="#FEF9C3"
                className={animate ? 'animate-star-twinkle' : ''}
              />
              <circle
                cx="86"
                cy="56"
                r="1.2"
                fill="#FFFFFF"
                className={animate ? 'animate-star-twinkle-delay' : ''}
              />
              <circle
                cx="104"
                cy="44"
                r="1.6"
                fill="#FEF08A"
                className={animate ? 'animate-star-twinkle' : ''}
              />
              <circle cx="71" cy="74" r="1.1" fill="#FDE68A" opacity="0.8" />
              <circle cx="136" cy="76" r="1.2" fill="#FFFFFF" opacity="0.75" />

              {/* Distant cozy roofline silhouette */}
              <path
                d="M42 116 L42 102 L58 94 L74 102 L74 108 L95 98 L116 108 L116 100 L135 92 L152 102 L152 116 Z"
                fill="#1E1B4B"
                opacity="0.45"
              />

              {/* All Clear: Shooting Star across night sky */}
              {hasAllClear && (
                <g className={animate ? 'animate-shooting-star' : ''}>
                  <line
                    x1="126"
                    y1="40"
                    x2="142"
                    y2="30"
                    stroke="#FEF9C3"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="126" cy="40" r="2.2" fill="#FFFFFF" />
                </g>
              )}
            </g>
          )}
        </g>

        {/* Window cross mullions */}
        <line x1="97" y1="34" x2="97" y2="116" stroke="#6B5344" strokeWidth="2.2" />
        <line x1="44" y1="75" x2="150" y2="75" stroke="#6B5344" strokeWidth="2.2" />
        {/* Window sill */}
        <rect
          x="35"
          y="119"
          width="124"
          height="6"
          rx="2"
          fill="#E5C9A3"
          stroke="#6B5344"
          strokeWidth="1.3"
        />
      </g>

      {/* Morning Sunlight Beams when < 3 completed */}
      {!hasStage3 && (
        <polygon
          points="44,125 150,125 198,218 68,218"
          fill={`url(#${uid}-sunbeam)`}
          className="pointer-events-none"
        />
      )}

      {/* Stage 100% ALL CLEAR: Wall String Fairy Lights (알전구 가랜드) */}
      {hasAllClear && (
        <g className={popClass}>
          <path
            d="M30 18 Q95 36 165 20 Q235 34 306 16"
            stroke="#57534E"
            strokeWidth="1.3"
            fill="none"
          />
          {[
            { x: 52, y: 24 },
            { x: 84, y: 28 },
            { x: 118, y: 27 },
            { x: 152, y: 22 },
            { x: 188, y: 25 },
            { x: 224, y: 27 },
            { x: 260, y: 24 },
            { x: 292, y: 19 },
          ].map((b, idx) => (
            <g key={idx}>
              <circle cx={b.x} cy={b.y + 4} r="9" fill={`url(#${uid}-bulbGlow)`} />
              <line
                x1={b.x}
                y1={b.y}
                x2={b.x}
                y2={b.y + 3}
                stroke="#57534E"
                strokeWidth="1"
              />
              <circle
                cx={b.x}
                cy={b.y + 5}
                r="3.2"
                fill="#FEF08A"
                stroke="#D97706"
                strokeWidth="0.9"
              />
            </g>
          ))}
        </g>
      )}

      {/* Stage 2+: Warm Desk Lamp Glow Layer (under desk items for cozy wash) */}
      {hasStage2 && (
        <circle
          cx="250"
          cy="104"
          r={hasStage3 ? 72 : 54}
          fill={`url(#${uid}-lampGlow)`}
          className="pointer-events-none"
        />
      )}

      {/* Minimalist Oak Desk & Cozy Chair (Always present) */}
      <g>
        {/* Minimalist round-back chair tucked on left of desk */}
        <rect
          x="166"
          y="108"
          width="30"
          height="22"
          rx="8"
          fill={accentPalette.bg}
          stroke="#5C4B3E"
          strokeWidth="1.5"
        />
        <line x1="172" y1="130" x2="170" y2="170" stroke="#5C4B3E" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="190" y1="130" x2="192" y2="170" stroke="#5C4B3E" strokeWidth="2.2" strokeLinecap="round" />

        {/* Desk legs */}
        <line x1="160" y1="134" x2="156" y2="176" stroke="#6B5344" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="274" y1="134" x2="278" y2="176" stroke="#6B5344" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="174" y1="134" x2="172" y2="168" stroke="#8C6D56" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="260" y1="134" x2="262" y2="168" stroke="#8C6D56" strokeWidth="2.4" strokeLinecap="round" />

        {/* Desk tabletop */}
        <rect
          x="150"
          y="124"
          width="136"
          height="11"
          rx="4"
          fill="#DFBE97"
          stroke="#6B5344"
          strokeWidth="1.6"
        />
        {/* Subtle drawer detail */}
        <rect
          x="160"
          y="135"
          width="48"
          height="10"
          rx="2"
          fill="#D4AF84"
          stroke="#6B5344"
          strokeWidth="1.2"
        />
        <circle cx="184" cy="140" r="1.4" fill="#6B5344" />
      </g>

      {/* STAGE 1+: Cozy Pastel Circular Rug + Monstera & Cactus Pots */}
      {hasStage1 && (
        <g className={popClass}>
          {/* Circular Pastel Rug */}
          <ellipse
            cx="116"
            cy="202"
            rx="62"
            ry="22"
            fill={rugPalette.bg}
            stroke={rugPalette.accent}
            strokeWidth="1.8"
          />
          <ellipse
            cx="116"
            cy="202"
            rx="48"
            ry="15.5"
            fill="none"
            stroke={rugPalette.border}
            strokeWidth="2"
            strokeDasharray="4 3"
          />

          {/* Left Monstera Plant in Pot */}
          <g>
            {/* Leaves */}
            <path
              d="M44 150 C31 144 26 130 35 122 C43 125 46 138 46 150 Z"
              fill="#86EFAC"
              stroke="#3F6212"
              strokeWidth="1.4"
            />
            <path
              d="M48 148 C48 132 58 118 68 124 C70 135 60 144 48 148 Z"
              fill="#4ADE80"
              stroke="#3F6212"
              strokeWidth="1.4"
            />
            <path
              d="M46 146 C38 134 38 117 48 115 C55 120 53 136 46 146 Z"
              fill="#DCFCE7"
              stroke="#3F6212"
              strokeWidth="1.4"
            />
            {/* Pot */}
            <polygon
              points="35,148 59,148 55,172 39,172"
              fill="#FDBA74"
              stroke="#6B5344"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <rect
              x="33"
              y="145"
              width="28"
              height="5"
              rx="2"
              fill="#FED7AA"
              stroke="#6B5344"
              strokeWidth="1.4"
            />
          </g>

          {/* Right Cute Cactus Plant */}
          <g>
            {/* Cactus body */}
            <rect
              x="284"
              y="144"
              width="13"
              height="26"
              rx="6.5"
              fill="#86EFAC"
              stroke="#3F6212"
              strokeWidth="1.4"
            />
            {/* Side arm */}
            <path
              d="M284 158 C277 158 277 150 281 149"
              stroke="#3F6212"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M284 158 C277 158 277 150 281 149"
              stroke="#86EFAC"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Tiny flower on cactus */}
            <circle cx="290.5" cy="143" r="2.6" fill="#FDA4AF" />
            {/* Pot */}
            <polygon
              points="280,168 301,168 298,186 283,186"
              fill="#E9D5FF"
              stroke="#6B5344"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* STAGE 2+: Mug, Open Laptop & Glowing Desk Lamp */}
      {hasStage2 && (
        <g className={popClass}>
          {/* Cute Mug with Warm Steam */}
          <g>
            <path
              d="M170 109 Q168 105 171 102"
              stroke="#A8A29E"
              strokeWidth="1.3"
              strokeLinecap="round"
              className={animate ? 'animate-steam' : ''}
            />
            <path
              d="M175 108 Q173 104 176 101"
              stroke="#A8A29E"
              strokeWidth="1.3"
              strokeLinecap="round"
              className={animate ? 'animate-steam' : ''}
            />
            <rect
              x="167"
              y="113"
              width="12"
              height="11"
              rx="2.5"
              fill="#FFEDD5"
              stroke="#6B5344"
              strokeWidth="1.4"
            />
            <path
              d="M179 116 C182.5 116 182.5 121 179 121"
              stroke="#6B5344"
              strokeWidth="1.4"
              fill="none"
            />
          </g>

          {/* Open Laptop */}
          <g>
            <polygon
              points="194,100 227,100 224,121 197,121"
              fill="#FFFFFF"
              stroke="#52525B"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Screen soft pastel glow */}
            <rect
              x="198"
              y="103"
              width="25"
              height="14"
              rx="1.5"
              fill={hasStage3 ? '#E0F2FE' : '#EFF6FF'}
            />
            {/* Keyboard base */}
            <polygon
              points="192,121 229,121 232,124 189,124"
              fill="#E4E4E7"
              stroke="#52525B"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>

          {/* Desk Lamp (Turned ON!) */}
          <g>
            {/* Base */}
            <ellipse
              cx="256"
              cy="122.5"
              rx="10"
              ry="2.5"
              fill="#6B5344"
            />
            {/* Stand neck */}
            <path
              d="M256 122 L261 103 L249 95"
              stroke="#52525B"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Warm yellow lamp shade */}
            <polygon
              points="238,104 256,104 252,90 242,90"
              fill="#FEF08A"
              stroke="#854D0E"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Glowing bulb hint */}
            <ellipse cx="247" cy="105" rx="4" ry="2" fill="#FACC15" />
          </g>
        </g>
      )}

      {/* STAGE 3+: Loafing Cat Sleeping Peacefully on the Rug */}
      {hasStage3 && (
        <g className={popClass}>
          <g className={animate ? 'animate-cat-breathe' : ''}>
            {/* Shadow under cat */}
            <ellipse cx="116" cy="206" rx="22" ry="5" fill="#171717" opacity="0.1" />
            {/* Curled tail */}
            <path
              d="M135 202 C145 201 147 192 140 190"
              stroke="#78350F"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M135 202 C145 201 147 192 140 190"
              stroke="#FDE68A"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Loaf body */}
            <path
              d="M96 198 C96 184 106 179 120 179 C133 179 138 186 138 198 C138 204 132 206 117 206 C102 206 96 204 96 198 Z"
              fill="#FEF3C7"
              stroke="#78350F"
              strokeWidth="1.6"
            />
            {/* Warm peach calico patch */}
            <path
              d="M118 180 C126 180 132 184 133 190 C126 192 120 187 118 180 Z"
              fill="#FDBA74"
              opacity="0.85"
            />
            {/* Cat head */}
            <circle
              cx="104"
              cy="189"
              r="10.5"
              fill="#FEF3C7"
              stroke="#78350F"
              strokeWidth="1.6"
            />
            {/* Cat ears */}
            <path
              d="M96 183 L94 174 L101 179 Z"
              fill="#FDBA74"
              stroke="#78350F"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M107 179 L113 174 L112 183 Z"
              fill="#FEF3C7"
              stroke="#78350F"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Sleepy closed eyes */}
            <path
              d="M98.5 189 Q100.5 191 102.5 189"
              stroke="#78350F"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M105.5 189 Q107.5 191 109.5 189"
              stroke="#78350F"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Rosy blush */}
            <ellipse cx="97" cy="192" rx="2" ry="1.2" fill="#FDA4AF" />
            <ellipse cx="111" cy="192" rx="2" ry="1.2" fill="#FDA4AF" />
            {/* Tiny Zzz */}
            <text
              x="85"
              y="175"
              fill="#78716C"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="monospace"
            >
              z
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}
