export default function ColomboSkylineSvg() {
  return (
    <svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="colombo-skyline-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lotusShaftGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D9EDE4" stopOpacity="0.46" />
          <stop offset="55%" stopColor="#8FB9A8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#087F5B" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id="lotusCrownGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D9EDE4" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#087F5B" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id="towerGlassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8FB9A8" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0.48" />
        </linearGradient>
        <linearGradient id="ridgeBackGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#087F5B" stopOpacity="0.32" />
          <stop offset="50%" stopColor="#064E3B" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#087F5B" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="ridgeMidGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#063D32" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="ridgeFrontGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#042C24" stopOpacity="0.86" />
          <stop offset="50%" stopColor="#063D32" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#042C24" stopOpacity="0.88" />
        </linearGradient>
      </defs>

      {/* Architectural atmospheric arcs behind Nelum Kuluna */}
      <circle cx="268" cy="112" r="96" stroke="#D9EDE4" strokeOpacity="0.09" strokeWidth="1" />
      <circle cx="268" cy="112" r="148" stroke="#8FB9A8" strokeOpacity="0.07" strokeWidth="1" strokeDasharray="5 7" />
      <path
        d="M0 320 Q 420 215 860 285 T 1440 250"
        stroke="#D9EDE4"
        strokeOpacity="0.08"
        strokeWidth="1.2"
      />

      {/* Minimalist Colombo City Skyline spanning across the background */}
      <g opacity="0.75">
        {/* Far left towers */}
        <rect x="44" y="272" width="38" height="106" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="92" y="238" width="44" height="140" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="146" y="258" width="34" height="120" rx="2" fill="#064E3B" fillOpacity="0.46" />

        {/* Central Colombo towers (Twin-inspired & modern waterfront high-rises) */}
        <rect x="358" y="226" width="42" height="152" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="368" y="212" width="22" height="14" rx="1" fill="#8FB9A8" fillOpacity="0.18" />
        <rect x="410" y="246" width="34" height="132" rx="2" fill="#064E3B" fillOpacity="0.45" />
        <rect x="462" y="198" width="32" height="180" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="500" y="208" width="32" height="170" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="546" y="252" width="46" height="126" rx="2" fill="#064E3B" fillOpacity="0.42" />
        <rect x="606" y="236" width="38" height="142" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="656" y="264" width="52" height="114" rx="2" fill="#064E3B" fillOpacity="0.38" />

        {/* Subtle Sri Lankan inspired pitched pavilion / colonnade silhouette */}
        <path
          d="M724 314 L768 294 L812 314 L806 318 L730 318 Z"
          fill="#8FB9A8"
          fillOpacity="0.22"
          stroke="#D9EDE4"
          strokeOpacity="0.18"
          strokeWidth="0.9"
        />
        <rect x="734" y="318" width="68" height="44" fill="#064E3B" fillOpacity="0.44" />
        <line x1="748" y1="322" x2="748" y2="358" stroke="#D9EDE4" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="768" y1="322" x2="768" y2="358" stroke="#D9EDE4" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="788" y1="322" x2="788" y2="358" stroke="#D9EDE4" strokeOpacity="0.16" strokeWidth="1" />

        {/* Right-side skyline visible softly behind the glass card */}
        <rect x="844" y="232" width="44" height="146" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="900" y="254" width="36" height="124" rx="2" fill="#064E3B" fillOpacity="0.4" />
        <rect x="948" y="210" width="48" height="168" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="1008" y="242" width="38" height="136" rx="2" fill="#064E3B" fillOpacity="0.44" />
        <rect x="1058" y="220" width="42" height="158" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="1114" y="258" width="50" height="120" rx="2" fill="#064E3B" fillOpacity="0.38" />
        <rect x="1178" y="228" width="40" height="150" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="1232" y="248" width="46" height="130" rx="2" fill="#064E3B" fillOpacity="0.4" />
        <rect x="1292" y="218" width="44" height="160" rx="2" fill="url(#towerGlassGrad)" />
        <rect x="1348" y="256" width="52" height="122" rx="2" fill="#064E3B" fillOpacity="0.38" />

        {/* Architectural window line art */}
        <line x1="108" y1="250" x2="108" y2="335" stroke="#D9EDE4" strokeOpacity="0.14" strokeWidth="1" />
        <line x1="120" y1="250" x2="120" y2="335" stroke="#D9EDE4" strokeOpacity="0.14" strokeWidth="1" />
        <line x1="474" y1="210" x2="474" y2="335" stroke="#D9EDE4" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="482" y1="210" x2="482" y2="335" stroke="#D9EDE4" strokeOpacity="0.12" strokeWidth="1" />
        <line x1="514" y1="220" x2="514" y2="335" stroke="#D9EDE4" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="966" y1="224" x2="966" y2="335" stroke="#D9EDE4" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="978" y1="224" x2="978" y2="335" stroke="#D9EDE4" strokeOpacity="0.12" strokeWidth="1" />
        <line x1="1076" y1="234" x2="1076" y2="335" stroke="#D9EDE4" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="1310" y1="232" x2="1310" y2="335" stroke="#D9EDE4" strokeOpacity="0.15" strokeWidth="1" />
      </g>

      {/* Prominent Nelum Kuluna (Colombo Lotus Tower) on Left Side */}
      <g>
        {/* Spire & Beacon */}
        <line
          x1="268"
          y1="14"
          x2="268"
          y2="78"
          stroke="#D9EDE4"
          strokeOpacity="0.65"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="268" cy="14" r="3" fill="#D9EDE4" fillOpacity="0.78" />
        <circle cx="268" cy="14" r="7" stroke="#D9EDE4" strokeOpacity="0.25" strokeWidth="1" />

        {/* Upper spire collar */}
        <path d="M261 78 L275 78 L279 96 L257 96 Z" fill="url(#lotusCrownGrad)" />

        {/* Lotus Bud Crown */}
        <path
          d="M268 86 C247 100 238 122 245 141 C251 153 285 153 291 141 C298 122 289 100 268 86 Z"
          fill="url(#lotusCrownGrad)"
          stroke="#D9EDE4"
          strokeOpacity="0.46"
          strokeWidth="1.2"
        />
        {/* Delicate lotus petal geometry */}
        <path d="M268 88 C258 106 256 127 259 147" stroke="#D9EDE4" strokeOpacity="0.34" strokeWidth="1" />
        <path d="M268 88 C278 106 280 127 277 147" stroke="#D9EDE4" strokeOpacity="0.34" strokeWidth="1" />
        <path d="M244 122 C256 118 280 118 292 122" stroke="#D9EDE4" strokeOpacity="0.26" strokeWidth="0.9" />
        <path d="M246 134 C258 131 278 131 290 134" stroke="#D9EDE4" strokeOpacity="0.24" strokeWidth="0.9" />

        {/* Observation deck calyx */}
        <path
          d="M249 147 L287 147 L280 160 L256 160 Z"
          fill="#8FB9A8"
          fillOpacity="0.32"
          stroke="#D9EDE4"
          strokeOpacity="0.3"
          strokeWidth="0.9"
        />

        {/* Slender tapered tower shaft */}
        <path d="M261 160 L275 160 L281 312 L255 312 Z" fill="url(#lotusShaftGrad)" />
        <line x1="268" y1="160" x2="268" y2="312" stroke="#D9EDE4" strokeOpacity="0.25" strokeWidth="1" />

        {/* Flared lotus-leaf base */}
        <path
          d="M255 312 L281 312 L305 362 L231 362 Z"
          fill="#087F5B"
          fillOpacity="0.48"
          stroke="#8FB9A8"
          strokeOpacity="0.34"
          strokeWidth="1.1"
        />
        <path d="M268 314 L250 360" stroke="#D9EDE4" strokeOpacity="0.16" strokeWidth="0.9" />
        <path d="M268 314 L286 360" stroke="#D9EDE4" strokeOpacity="0.16" strokeWidth="0.9" />
      </g>

      {/* Distant landscape curve */}
      <path
        d="M0 342 C190 308 390 362 640 326 C890 290 1160 344 1440 314 L1440 420 L0 420 Z"
        fill="url(#ridgeBackGrad)"
      />

      {/* Midground landscape curve */}
      <path
        d="M0 362 C250 342 480 384 780 348 C1040 318 1240 356 1440 338 L1440 420 L0 420 Z"
        fill="url(#ridgeMidGrad)"
      />

      {/* Sri Lankan Coconut Palms & Tropical Trees */}
      <g>
        {/* Left coconut palm pair */}
        <path d="M126 366 Q130 322 118 294" stroke="#8FB9A8" strokeOpacity="0.36" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M118 294 C100 288 89 294 84 303" stroke="#8FB9A8" strokeOpacity="0.36" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M118 294 C105 278 92 276 82 284" stroke="#8FB9A8" strokeOpacity="0.36" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M118 294 C122 276 136 274 146 282" stroke="#8FB9A8" strokeOpacity="0.36" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M118 294 C134 287 146 293 151 303" stroke="#8FB9A8" strokeOpacity="0.34" strokeWidth="1.5" strokeLinecap="round" />

        <path d="M148 368 Q154 334 162 312" stroke="#8FB9A8" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
        <path d="M162 312 C148 304 139 308 135 316" stroke="#8FB9A8" strokeOpacity="0.28" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M162 312 C164 297 175 296 184 303" stroke="#8FB9A8" strokeOpacity="0.28" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M162 312 C176 308 186 314 189 322" stroke="#8FB9A8" strokeOpacity="0.26" strokeWidth="1.4" strokeLinecap="round" />

        {/* Right coastal coconut palm */}
        <path d="M1324 358 Q1318 318 1330 290" stroke="#8FB9A8" strokeOpacity="0.34" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M1330 290 C1314 284 1303 290 1299 299" stroke="#8FB9A8" strokeOpacity="0.32" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M1330 290 C1324 274 1312 272 1303 279" stroke="#8FB9A8" strokeOpacity="0.32" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M1330 290 C1344 276 1357 278 1364 287" stroke="#8FB9A8" strokeOpacity="0.32" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M1330 290 C1348 287 1358 295 1362 304" stroke="#8FB9A8" strokeOpacity="0.3" strokeWidth="1.4" strokeLinecap="round" />

        {/* Minimal tropical tree canopies */}
        <path d="M36 368 C36 346 54 338 64 348 C74 338 90 347 86 368 Z" fill="#087F5B" fillOpacity="0.42" />
        <path d="M402 366 C402 345 418 337 428 347 C437 338 452 348 448 366 Z" fill="#087F5B" fillOpacity="0.38" />
        <path d="M626 362 C626 342 642 335 650 344 C658 336 672 344 669 362 Z" fill="#087F5B" fillOpacity="0.34" />
        <path d="M1196 356 C1196 336 1212 329 1220 338 C1229 330 1244 339 1240 356 Z" fill="#087F5B" fillOpacity="0.34" />
      </g>

      {/* Foreground Promenade Landscape Curve */}
      <path
        d="M0 384 C290 364 560 398 890 374 C1120 356 1290 368 1440 362 L1440 420 L0 420 Z"
        fill="url(#ridgeFrontGrad)"
      />

      {/* Small Sri Lankan Tuk-Tuk Silhouette on the Promenade */}
      <g transform="translate(534, 344)">
        {/* Canopy roof & rear cab */}
        <path
          d="M6 18 L10 5 C11 2 14 1 18 1 L36 1 C40 1 42 4 44 10 L49 18 L52 24 C52 26 50 28 48 28 L8 28 C5 28 4 26 4 23 Z"
          fill="#087F5B"
          fillOpacity="0.72"
          stroke="#8FB9A8"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        {/* Windshield opening */}
        <path d="M35 4 L41 4 L45 13 L35 13 Z" fill="#063D32" fillOpacity="0.85" />
        {/* Side passenger opening */}
        <path d="M14 5 L30 5 L30 14 L12 14 Z" fill="#063D32" fillOpacity="0.75" />
        {/* Wheels */}
        <circle cx="14" cy="29" r="4.5" fill="#042C24" stroke="#8FB9A8" strokeOpacity="0.65" strokeWidth="1.2" />
        <circle cx="44" cy="29" r="4.5" fill="#042C24" stroke="#8FB9A8" strokeOpacity="0.65" strokeWidth="1.2" />
      </g>

      {/* Modern Smart Waste Bin 1 (Left-Center Promenade) with Recycling Symbol */}
      <g transform="translate(340, 336)">
        <rect x="3" y="0" width="24" height="5" rx="2" fill="#D9EDE4" fillOpacity="0.48" />
        <rect
          x="4"
          y="6"
          width="22"
          height="30"
          rx="3.5"
          fill="#087F5B"
          fillOpacity="0.78"
          stroke="#8FB9A8"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <rect x="8" y="10" width="14" height="3" rx="1.5" fill="#063D32" />
        {/* Minimalist recycling triangle */}
        <path
          d="M15 17 L19 24 H11 Z"
          stroke="#D9EDE4"
          strokeOpacity="0.82"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <circle cx="15" cy="30" r="1.4" fill="#D9EDE4" fillOpacity="0.88" />
      </g>

      {/* Modern Smart Waste Bin 2 (Right Promenade, softly seen through glass) */}
      <g transform="translate(1152, 326)" opacity="0.85">
        <rect x="3" y="0" width="22" height="4.5" rx="2" fill="#D9EDE4" fillOpacity="0.44" />
        <rect
          x="4"
          y="5.5"
          width="20"
          height="28"
          rx="3"
          fill="#087F5B"
          fillOpacity="0.72"
          stroke="#8FB9A8"
          strokeOpacity="0.58"
          strokeWidth="1"
        />
        <rect x="8" y="9" width="12" height="2.6" rx="1.3" fill="#063D32" />
        <path
          d="M14 15.5 L17.5 21.5 H10.5 Z"
          stroke="#D9EDE4"
          strokeOpacity="0.76"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
