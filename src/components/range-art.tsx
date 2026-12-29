/** Drawn stand-ins for the three home page panels, used until a category has its own photo in the dashboard. */
function Clock() {
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <>
      <defs>
        <radialGradient id="ra-glow">
          <stop offset=".62" stopColor="#ffd98a" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ra-wood" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8d5a34" />
          <stop offset="1" stopColor="#54311a" />
        </linearGradient>
      </defs>
      <circle cx="150" cy="150" r="150" fill="url(#ra-glow)" />
      <circle cx="150" cy="150" r="112" fill="url(#ra-wood)" />
      <circle cx="150" cy="150" r="98" fill="none" stroke="#3d2312" strokeOpacity=".5" strokeWidth="1.5" />
      <g stroke="#f3dfb4" strokeWidth="4" strokeLinecap="round">
        {ticks.map((a) => (
          <path key={a} d={a % 90 === 0 ? "M150 58v18" : "M150 60v9"} transform={`rotate(${a} 150 150)`} />
        ))}
      </g>
      <g stroke="#f7ead0" strokeLinecap="round">
        <path d="M150 150 112 118" strokeWidth="7" />
        <path d="M150 150l44-54" strokeWidth="5" />
      </g>
      <circle cx="150" cy="150" r="7" fill="#f7ead0" />
    </>
  );
}

function Frame() {
  return (
    <>
      <defs>
        <linearGradient id="ra-gold" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#e6c67c" />
          <stop offset=".5" stopColor="#b98d3a" />
          <stop offset="1" stopColor="#ecd08c" />
        </linearGradient>
        <linearGradient id="ra-acrylic" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#2b2f31" />
          <stop offset="1" stopColor="#0f1213" />
        </linearGradient>
      </defs>
      <path d="M50 22h212v278H50z" fill="#0b3a3a" opacity=".14" />
      <path d="M42 10h212v290H42z" fill="url(#ra-acrylic)" />
      <g fill="none" stroke="url(#ra-gold)">
        <path d="M56 24h184v276M56 24v276" strokeWidth="3" />
        <circle cx="148" cy="150" r="72" strokeWidth="3" />
        <circle cx="148" cy="150" r="58" strokeWidth="1.5" />
        <path d="M107 109h82v82h-82z" strokeWidth="3" />
        <path d="M107 109h82v82h-82z" strokeWidth="3" transform="rotate(45 148 150)" />
        <circle cx="148" cy="150" r="24" strokeWidth="3" />
      </g>
      <path d="M42 10h96L42 210z" fill="#fff" opacity=".09" />
      <g fill="#c8cdd0">
        <circle cx="54" cy="22" r="4" />
        <circle cx="242" cy="22" r="4" />
      </g>
    </>
  );
}

function Light() {
  return (
    <>
      <defs>
        <radialGradient id="ra-warm">
          <stop stopColor="#ffc961" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffc961" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ra-shade" x1="0" x2="1">
          <stop stopColor="#3a3a38" />
          <stop offset=".45" stopColor="#6a6a66" />
          <stop offset="1" stopColor="#262625" />
        </linearGradient>
      </defs>
      <ellipse cx="150" cy="78" rx="120" ry="100" fill="url(#ra-warm)" />
      <ellipse cx="150" cy="256" rx="120" ry="90" fill="url(#ra-warm)" />
      <path d="M112 96h76v140h-76z" fill="url(#ra-shade)" />
      <ellipse cx="150" cy="96" rx="38" ry="10" fill="#fff1c9" />
      <path d="M112 236a38 10 0 0 0 76 0" fill="#fff1c9" />
      <circle cx="150" cy="168" r="9" fill="#1b1b1a" />
      <circle cx="150" cy="168" r="4" fill="#8c2f22" />
    </>
  );
}

/** Matched on the name, so a category never shows a drawing of something it doesn't sell. */
const ART = [
  { match: /clock/i, Art: Clock },
  { match: /\b(light|lamp|lantern)/i, Art: Light },
  { match: /\b(art|calligraphy|frame|islamic)/i, Art: Frame },
];

export function RangeArt({ title }: { title: string }) {
  const Art = ART.find(({ match }) => match.test(title))?.Art;
  if (!Art) return null;
  return (
    <svg className="range-art" viewBox="0 0 300 300" aria-hidden="true">
      <Art />
    </svg>
  );
}
