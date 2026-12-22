import { useId, type ReactNode } from "react";

// The Path's scene (design refresh, items 10 and 14): one sky, the same hills
// and road in every step, lamps along the way, and the step's landmark where the
// road leads. Code-drawn so it's crisp at any size; Dave's illustrated
// landmarks can later drop into the same spot. Static: no motion, and no text
// sits on it. Colours are the --scene-* tokens (tokens.css).

const fill = (token: string) => ({ fill: `var(--${token})` });
const stroke = (token: string, width: number) => ({ stroke: `var(--${token})`, strokeWidth: width, fill: "none" });

// Lamps, nearest first. The ones you've lit glow; the rest wait along the road.
const LAMPS: [number, number][] = [
  [104, 236],
  [252, 282],
  [184, 190],
  [318, 232],
  [262, 165],
  [314, 198],
  [326, 150],
  [360, 172],
];

function Lamp({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  // Further up the road reads smaller.
  const s = 0.55 + ((y - 140) / 160) * 0.65;
  return (
    <g>
      {lit && <circle cx={x} cy={y - 16 * s} r={13 * s} style={{ ...fill("scene-lamp"), opacity: 0.35 }} />}
      <line x1={x} y1={y} x2={x} y2={y - 14 * s} style={stroke("scene-post", 2.4 * s)} strokeLinecap="round" />
      <circle cx={x} cy={y - 16 * s} r={4.4 * s} style={fill(lit ? "scene-lamp" : "scene-lamp-off")} />
    </g>
  );
}

const LANDMARKS: Record<string, ReactNode> = {
  // A gate to set out through.
  ready: (
    <g>
      <line x1={338} y1={146} x2={338} y2={86} style={stroke("scene-wood", 6)} strokeLinecap="round" />
      <line x1={402} y1={146} x2={402} y2={86} style={stroke("scene-wood", 6)} strokeLinecap="round" />
      <path d="M330 92 Q370 62 410 92" style={stroke("scene-wood", 6)} strokeLinecap="round" />
      <rect x={352} y={92} width={36} height={14} rx={3} style={fill("app-honey")} />
    </g>
  ),
  // A signpost where the road splits.
  going: (
    <g>
      <path d="M290 150 C 330 140, 360 132, 372 128 C 400 120, 440 118, 480 116" style={stroke("scene-road", 5)} />
      <line x1={372} y1={150} x2={372} y2={66} style={stroke("scene-wood", 5)} strokeLinecap="round" />
      <path d="M338 76 h34 v14 h-34 l-9 -7z" style={fill("app-honey")} />
      <path d="M372 96 h34 l9 7 -9 7 h-34z" style={fill("scene-rose")} />
    </g>
  ),
  // A storehouse.
  money: (
    <g>
      <rect x={342} y={96} width={56} height={50} style={fill("scene-rose")} />
      <path d="M332 99 L370 66 L408 99z" style={fill("ta-claret")} />
      <rect x={362} y={118} width={16} height={28} style={fill("app-honey")} />
      <circle cx={370} cy={86} r={5} style={fill("app-honey")} />
      <ellipse cx={420} cy={140} rx={12} ry={8} style={fill("app-honey")} />
    </g>
  ),
  // A table under a tree.
  family: (
    <g>
      <line x1={418} y1={150} x2={418} y2={92} style={stroke("scene-wood", 6)} />
      <circle cx={408} cy={80} r={22} style={fill("scene-leaf")} />
      <circle cx={428} cy={92} r={16} style={fill("scene-leaf-deep")} />
      <rect x={336} y={112} width={64} height={7} rx={2} style={fill("app-honey")} />
      <line x1={344} y1={119} x2={344} y2={146} style={stroke("scene-wood", 4)} />
      <line x1={392} y1={119} x2={392} y2={146} style={stroke("scene-wood", 4)} />
      <path d="M326 100 V146 M326 124 H336 M336 124 V146" style={stroke("ta-claret", 4)} strokeLinecap="round" />
      <path d="M410 100 V146 M410 124 H400 M400 124 V146" style={stroke("ta-claret", 4)} strokeLinecap="round" />
      <circle cx={356} cy={108} r={4} style={fill("ta-white")} />
      <circle cx={380} cy={108} r={4} style={fill("ta-white")} />
    </g>
  ),
  // A rose arbour.
  sex: (
    <g>
      <ellipse cx={330} cy={142} rx={18} ry={10} style={fill("scene-leaf")} />
      <ellipse cx={412} cy={142} rx={18} ry={10} style={fill("scene-leaf")} />
      <path d="M338 148 V108 A33 33 0 0 1 404 108 V148" style={stroke("scene-leaf-deep", 7)} />
      {[
        [338, 112],
        [344, 88],
        [360, 77],
        [382, 77],
        [398, 88],
        [404, 112],
        [338, 132],
        [404, 132],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} style={fill(i % 2 ? "app-honey" : "scene-rose")} />
      ))}
    </g>
  ),
  // A bridge over a stream.
  trust: (
    <g>
      <path d="M270 142 C 330 126, 400 150, 480 132" style={stroke("scene-water", 14)} strokeLinecap="round" />
      <path d="M344 142 Q370 112 396 142" style={stroke("ta-claret", 7)} strokeLinecap="round" />
      <path d="M318 132 l9 -28 l9 28z" style={fill("scene-leaf-deep")} />
      <path d="M428 128 l8 -24 l8 24z" style={fill("scene-leaf-deep")} />
    </g>
  ),
  // A chapel on the hill.
  faith: (
    <g>
      <ellipse cx={370} cy={148} rx={64} ry={14} style={fill("scene-hill-mid")} />
      <rect x={350} y={102} width={40} height={42} style={{ ...fill("ta-white"), stroke: "var(--ta-claret)", strokeWidth: 3 }} />
      <path d="M344 104 L370 82 L396 104z" style={fill("ta-claret")} />
      <rect x={364} y={122} width={12} height={22} rx={6} style={fill("app-honey")} />
      <line x1={370} y1={82} x2={370} y2={58} style={stroke("app-honey", 4)} />
      <line x1={361} y1={67} x2={379} y2={67} style={stroke("app-honey", 4)} />
    </g>
  ),
  // Sunrise over the sea.
  future: (
    <g>
      <path d="M352 122 A22 22 0 0 1 396 122z" style={fill("app-honey")} />
      {[-60, -30, 0, 30, 60].map((a) => (
        <line
          key={a}
          x1={374 + Math.sin((a * Math.PI) / 180) * 30}
          y1={122 - Math.cos((a * Math.PI) / 180) * 30}
          x2={374 + Math.sin((a * Math.PI) / 180) * 42}
          y2={122 - Math.cos((a * Math.PI) / 180) * 42}
          style={stroke("app-honey", 3)}
          strokeLinecap="round"
        />
      ))}
      <rect x={290} y={122} width={190} height={24} style={fill("scene-water")} />
      <line x1={320} y1={132} x2={350} y2={132} style={stroke("ta-white", 2)} strokeLinecap="round" />
      <line x1={400} y1={138} x2={440} y2={138} style={stroke("ta-white", 2)} strokeLinecap="round" />
    </g>
  ),
  // The peak, with the mark's gold bar.
  "big-issues": (
    <g>
      <path d="M296 150 L370 54 L444 150z" style={fill("scene-peak")} />
      <path d="M352 77 L370 54 L388 77 L379 72 L370 80 L361 72z" style={fill("ta-white")} />
      <rect x={350} y={30} width={40} height={8} rx={4} style={fill("ta-honey")} />
    </g>
  ),
  // A bench under a tree.
  us: (
    <g>
      <line x1={404} y1={150} x2={404} y2={92} style={stroke("scene-wood", 6)} />
      <circle cx={394} cy={78} r={24} style={fill("scene-leaf")} />
      <circle cx={416} cy={90} r={17} style={fill("scene-leaf-deep")} />
      <rect x={326} y={124} width={62} height={6} rx={2} style={fill("app-honey")} />
      <rect x={326} y={110} width={62} height={5} rx={2} style={fill("app-honey")} />
      <path d="M332 108 V148 M382 108 V148" style={stroke("scene-wood", 4)} strokeLinecap="round" />
    </g>
  ),
  // Stepping stones across a stream.
  conflict: (
    <g>
      <path d="M262 146 C 320 118, 410 142, 480 112" style={stroke("scene-water", 24)} strokeLinecap="round" />
      <ellipse cx={334} cy={142} rx={13} ry={5} style={fill("scene-rose")} />
      <ellipse cx={358} cy={133} rx={12} ry={5} style={fill("app-honey")} />
      <ellipse cx={382} cy={125} rx={11} ry={4.5} style={fill("scene-rose")} />
      <ellipse cx={404} cy={116} rx={10} ry={4} style={fill("app-honey")} />
      <path d="M316 132 l8 -26 l8 26z M424 108 l8 -26 l8 26z" style={fill("scene-leaf-deep")} />
    </g>
  ),
  // An open book on a stone.
  beliefs: (
    <g>
      <path d="M338 150 L344 118 H396 L402 150z" style={fill("scene-peak")} />
      <path d="M370 112 C 356 100, 340 100, 328 106 V80 C 340 74, 356 74, 370 86z" style={{ ...fill("ta-white"), stroke: "var(--ta-claret)", strokeWidth: 3 }} strokeLinejoin="round" />
      <path d="M370 112 C 384 100, 400 100, 412 106 V80 C 400 74, 384 74, 370 86z" style={{ ...fill("ta-white"), stroke: "var(--ta-claret)", strokeWidth: 3 }} strokeLinejoin="round" />
      <path d="M338 87 C 346 84, 354 85, 361 89 M338 95 C 346 92, 354 93, 361 97 M379 89 C 386 85, 394 84, 402 87 M379 97 C 386 93, 394 92, 402 95" style={stroke("app-honey", 2)} strokeLinecap="round" />
    </g>
  ),
  // A windmill.
  roles: (
    <g>
      <path d="M352 150 L358 98 H382 L388 150z" style={fill("ta-white")} />
      <path d="M354 100 Q370 78 386 100z" style={fill("ta-claret")} />
      <rect x={363} y={128} width={14} height={22} rx={7} style={fill("app-honey")} />
      {[20, 110, 200, 290].map((a) => (
        <g key={a} transform={`rotate(${a} 370 94)`}>
          <line x1={370} y1={94} x2={370} y2={54} style={stroke("scene-wood", 3)} strokeLinecap="round" />
          <rect x={371} y={56} width={9} height={28} rx={1} style={fill("scene-rose")} />
        </g>
      ))}
      <circle cx={370} cy={94} r={4} style={fill("app-honey")} />
    </g>
  ),
  // A house with its lights on.
  home: (
    <g>
      <rect x={386} y={70} width={10} height={22} style={fill("scene-wood")} />
      <rect x={336} y={102} width={68} height={48} style={{ ...fill("ta-white"), stroke: "var(--ta-claret)", strokeWidth: 3 }} />
      <path d="M326 105 L370 70 L414 105z" style={fill("ta-claret")} />
      <rect x={362} y={122} width={16} height={28} style={fill("scene-rose")} />
      <rect x={344} y={114} width={12} height={12} style={fill("app-honey")} />
      <rect x={384} y={114} width={12} height={12} style={fill("app-honey")} />
    </g>
  ),
  // A swing in a tree.
  children: (
    <g>
      <path d="M406 150 V86 M406 96 H338" style={stroke("scene-wood", 6)} strokeLinecap="round" />
      <circle cx={404} cy={72} r={24} style={fill("scene-leaf")} />
      <circle cx={372} cy={82} r={17} style={fill("scene-leaf-deep")} />
      <circle cx={342} cy={88} r={12} style={fill("scene-leaf")} />
      <path d="M346 98 V134 M368 98 V134" style={stroke("ta-claret", 2)} />
      <rect x={340} y={133} width={34} height={6} rx={2} style={fill("app-honey")} />
    </g>
  ),
  // A young tree and a watering can.
  raising: (
    <g>
      <ellipse cx={352} cy={148} rx={28} ry={7} style={fill("scene-wood")} />
      <line x1={352} y1={146} x2={352} y2={92} style={stroke("scene-leaf-deep", 5)} strokeLinecap="round" />
      <path d="M352 112 C 336 110, 328 100, 328 88 C 344 88, 352 98, 352 112z" style={fill("scene-leaf")} />
      <path d="M352 100 C 368 98, 376 88, 376 74 C 360 74, 352 86, 352 100z" style={fill("scene-leaf")} />
      <path d="M396 118 H426 L422 148 H400z" style={fill("app-honey")} />
      <path d="M398 126 L382 112 M426 122 Q440 126 424 142" style={stroke("app-honey", 4)} strokeLinecap="round" />
    </g>
  ),
  // A campfire with two logs to sit on.
  sharing: (
    <g>
      <path d="M354 148 L386 138 M386 148 L354 138" style={stroke("scene-wood", 6)} strokeLinecap="round" />
      <path d="M370 142 C 350 138, 352 116, 366 104 C 366 114, 374 112, 372 96 C 390 108, 392 136, 370 142z" style={fill("app-honey")} />
      <path d="M370 140 C 361 137, 362 126, 369 119 C 370 126, 378 126, 377 131 C 377 136, 375 139, 370 140z" style={fill("ta-white")} />
      <rect x={304} y={138} width={36} height={11} rx={5.5} style={fill("scene-wood")} />
      <rect x={400} y={138} width={36} height={11} rx={5.5} style={fill("scene-wood")} />
    </g>
  ),
  // A bench at the lookout.
  lookout: (
    <g>
      <circle cx={440} cy={58} r={16} style={fill("scene-sun")} />
      <rect x={316} y={134} width={108} height={6} style={fill("scene-wood")} />
      <line x1={322} y1={140} x2={322} y2={152} style={stroke("scene-wood", 4)} />
      <line x1={418} y1={140} x2={418} y2={152} style={stroke("scene-wood", 4)} />
      <line x1={318} y1={118} x2={422} y2={118} style={stroke("scene-wood", 3)} />
      <rect x={350} y={98} width={40} height={6} rx={2} style={fill("app-honey")} />
      <rect x={350} y={112} width={40} height={6} rx={2} style={fill("app-honey")} />
      <line x1={354} y1={118} x2={354} y2={134} style={stroke("ta-claret", 3)} />
      <line x1={386} y1={118} x2={386} y2={134} style={stroke("ta-claret", 3)} />
    </g>
  ),
};

export const SCENE_KEYS = Object.keys(LANDMARKS);

/** One landmark on its own, drawn around (370, 110) in scene units: the map
 *  places each one on its stretch of road. */
export const Landmark = ({ stepKey }: { stepKey: string }) => <>{LANDMARKS[stepKey]}</>;

export function PathScene({
  stepKey,
  lit,
  label,
  className,
}: {
  /** The step whose landmark the road leads to (path.json key). */
  stepKey: string;
  /** How many steps you've walked: that many lamps glow. */
  lit: number;
  /** What a screen reader hears ("Step 4, Beliefs"). */
  label: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 480 308" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--scene-sky-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--scene-sky-bot)" }} />
        </linearGradient>
        <radialGradient id={`sun${id}`}>
          <stop offset="0" style={{ stopColor: "var(--scene-sun)", stopOpacity: 0.9 }} />
          <stop offset="1" style={{ stopColor: "var(--scene-sun)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <rect width={480} height={308} fill={`url(#sky${id})`} />
      <circle cx={372} cy={78} r={120} fill={`url(#sun${id})`} />
      <path d="M0 150 C 80 112, 160 122, 240 136 S 400 108, 480 122 V308 H0z" style={fill("scene-hill-far")} />
      {LANDMARKS[stepKey]}
      <path d="M0 202 C 90 172, 200 178, 300 192 S 420 166, 480 178 V308 H0z" style={fill("scene-hill-mid")} />
      <path d="M0 254 C 100 228, 200 238, 300 248 S 420 232, 480 240 V308 H0z" style={fill("scene-hill-near")} />
      <path d="M86 308 C 150 236, 270 204, 362 150 L374 153 C 300 212, 236 252, 236 308z" style={fill("scene-road")} />
      <path d="M162 308 C 214 244, 300 204, 368 152" style={{ ...stroke("app-honey", 2.4), strokeDasharray: "7 8" }} />
      {LAMPS.map(([x, y], i) => (
        <Lamp key={i} x={x} y={y} lit={i < lit} />
      ))}
    </svg>
  );
}
