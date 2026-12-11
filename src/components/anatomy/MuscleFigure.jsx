import { cn } from "@/lib/utils";

/**
 * Faceless anatomical figure (front & back views) with visible muscle fibres.
 * Targeted muscles are filled royal violet with a gold outline; secondary
 * muscles sit at a lighter tint. Every region can be interactive.
 */

const BASE = "#F9F7FF";
const BASE_STROKE = "#E4DEF8";

function ellipse(cx, cy, rx, ry, rotate = 0) {
  return (p) => (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      transform={rotate ? `rotate(${rotate} ${cx} ${cy})` : undefined}
      {...p}
    />
  );
}

function path(d) {
  return (p) => <path d={d} {...p} />;
}

const FRONT = [
  {
    id: "shoulders",
    label: "Shoulders",
    shapes: [ellipse(104, 152, 23, 27, -12), ellipse(216, 152, 23, 27, 12)],
  },
  {
    id: "chest",
    label: "Chest",
    shapes: [
      path(
        "M160 130 C142 127 122 134 116 151 C110 170 121 190 139 197 C149 201 158 195 159 184 Z",
      ),
      path(
        "M160 130 C178 127 198 134 204 151 C210 170 199 190 181 197 C171 201 162 195 161 184 Z",
      ),
    ],
  },
  {
    id: "abs",
    label: "Core",
    shapes: [
      path(
        "M139 203 C134 231 136 263 141 293 C146 301 174 301 179 293 C184 263 186 231 181 203 C173 196 147 196 139 203 Z",
      ),
    ],
  },
  {
    id: "obliques",
    label: "Obliques",
    shapes: [
      path("M133 208 C125 232 125 260 130 286 C136 292 140 287 139 279 L137 208 Z"),
      path("M187 208 C195 232 195 260 190 286 C184 292 180 287 181 279 L183 208 Z"),
    ],
  },
  {
    id: "biceps",
    label: "Biceps",
    shapes: [ellipse(99, 198, 15, 39, -8), ellipse(221, 198, 15, 39, 8)],
  },
  {
    id: "forearms",
    label: "Forearms",
    shapes: [ellipse(86, 296, 14, 48, -6), ellipse(234, 296, 14, 48, 6)],
  },
  {
    id: "quads",
    label: "Quads",
    shapes: [ellipse(133, 398, 25, 66, -3), ellipse(187, 398, 25, 66, 3)],
  },
];

const BACK = [
  {
    id: "back",
    label: "Back",
    shapes: [
      path(
        "M160 121 C140 121 121 127 112 143 C124 154 142 158 160 158 C178 158 196 154 208 143 C199 127 180 121 160 121 Z",
      ),
      path(
        "M158 152 C140 154 124 166 120 188 C118 212 127 238 139 260 C147 268 157 260 158 246 Z",
      ),
      path(
        "M162 152 C180 154 196 166 200 188 C202 212 193 238 181 260 C173 268 163 260 162 246 Z",
      ),
      path("M149 252 C145 272 145 294 149 312 C153 316 157 312 157 304 L155 252 Z"),
      path("M171 252 C175 272 175 294 171 312 C167 316 163 312 163 304 L165 252 Z"),
    ],
  },
  {
    id: "triceps",
    label: "Triceps",
    shapes: [ellipse(99, 202, 15, 41, -8), ellipse(221, 202, 15, 41, 8)],
  },
  {
    id: "glutes",
    label: "Glutes",
    shapes: [ellipse(142, 352, 27, 31, -7), ellipse(178, 352, 27, 31, 7)],
  },
  {
    id: "hamstrings",
    label: "Hamstrings",
    shapes: [ellipse(133, 416, 25, 62, -3), ellipse(187, 416, 25, 62, 3)],
  },
  {
    id: "calves",
    label: "Calves",
    shapes: [ellipse(128, 522, 18, 45, -3), ellipse(192, 522, 18, 45, 3)],
  },
];

function styleFor(id, { primary, secondary, selected, hover }) {
  if (selected === id || hover === id) {
    return {
      fill: "#7A4DFF",
      stroke: "#F2B531",
      width: 2.4,
      fiber: "url(#nfFiberActive)",
      glow: true,
    };
  }
  if (primary.includes(id)) {
    return {
      fill: "#7A4DFF",
      stroke: "#F2B531",
      width: 2,
      fiber: "url(#nfFiberActive)",
      glow: true,
    };
  }
  if (secondary.includes(id)) {
    return {
      fill: "rgba(122,77,255,0.38)",
      stroke: "#B7A6FF",
      width: 1.2,
      fiber: "url(#nfFiberActive)",
      glow: false,
    };
  }
  return {
    fill: "#EFEAFB",
    stroke: "#D9D1F3",
    width: 1.2,
    fiber: "url(#nfFiberNeutral)",
    glow: false,
  };
}

function Group({ muscle, state, onSelect, onHover, interactive }) {
  const s = styleFor(muscle.id, state);
  const active = state.selected === muscle.id || state.hover === muscle.id;
  const handlers = interactive
    ? {
        role: "button",
        tabIndex: 0,
        "aria-label": muscle.label,
        onClick: () => onSelect?.(muscle.id),
        onMouseEnter: () => onHover?.(muscle.id),
        onMouseLeave: () => onHover?.(null),
        onFocus: () => onHover?.(muscle.id),
        onBlur: () => onHover?.(null),
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect?.(muscle.id);
          }
        },
        className: "cursor-pointer outline-none",
      }
    : {};

  return (
    <g {...handlers} className={cn(handlers.className, active && "muscle-pulse")}>
      {muscle.shapes.map((shape, i) => (
        <g key={i}>
          {shape({
            fill: s.fill,
            stroke: s.stroke,
            strokeWidth: s.width,
            strokeLinejoin: "round",
            filter: s.glow ? "url(#nfMuscleGlow)" : undefined,
            style: { transition: "fill 400ms ease, stroke 400ms ease" },
          })}
          {shape({ fill: s.fiber, stroke: "none", pointerEvents: "none" })}
        </g>
      ))}
    </g>
  );
}

export default function MuscleFigure({
  view = "front",
  primary = [],
  secondary = [],
  selected = null,
  hover = null,
  onSelect,
  onHover,
  interactive = false,
  className,
}) {
  const groups = view === "back" ? BACK : FRONT;
  const state = { primary, secondary, selected, hover };

  return (
    <svg
      viewBox="0 0 320 640"
      className={cn("block h-full w-full", className)}
      role={interactive ? "group" : "img"}
      aria-label={`${view} view anatomical muscle figure`}
    >
      <defs>
        <pattern id="nfFiberNeutral" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(91,86,144,0.20)" strokeWidth="1" />
        </pattern>
        <pattern id="nfFiberActive" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(255,255,255,0.42)" strokeWidth="1" />
        </pattern>
        <filter id="nfMuscleGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="7" floodColor="#7A4DFF" floodOpacity="0.55" />
        </filter>
        <linearGradient id="nfSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor={BASE} />
          <stop offset="100%" stopColor="#F1ECFD" />
        </linearGradient>
        <radialGradient id="nfHalo" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#EDE7FF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#EDE7FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="160" cy="330" rx="128" ry="240" fill="url(#nfHalo)" />

      {/* skin layer */}
      <g fill="url(#nfSkin)" stroke={BASE_STROKE} strokeWidth="1.6" strokeLinejoin="round">
        <path d="M160 8 C182 8 196 26 196 50 C196 67 190 81 179 89 C173 94 166 97 160 97 C154 97 147 94 141 89 C130 81 124 67 124 50 C124 26 138 8 160 8 Z" />
        <path d="M147 88 C147 108 145 116 140 126 L180 126 C175 116 173 108 173 88 Z" />
        <path d="M160 118 C136 118 112 124 100 140 C92 152 94 178 100 206 C106 232 112 258 114 284 C116 302 112 318 108 336 L212 336 C208 318 204 302 206 284 C208 258 214 232 220 206 C226 178 228 152 220 140 C208 124 184 118 160 118 Z" />
        <path d="M108 148 L92 246" stroke="url(#nfSkin)" strokeWidth="40" strokeLinecap="round" />
        <path d="M212 148 L228 246" stroke="url(#nfSkin)" strokeWidth="40" strokeLinecap="round" />
        <path d="M92 246 L80 340" stroke="url(#nfSkin)" strokeWidth="30" strokeLinecap="round" />
        <path d="M228 246 L240 340" stroke="url(#nfSkin)" strokeWidth="30" strokeLinecap="round" />
        <ellipse cx="78" cy="362" rx="13" ry="19" transform="rotate(-6 78 362)" />
        <ellipse cx="242" cy="362" rx="13" ry="19" transform="rotate(6 242 362)" />
        <path d="M136 332 L130 472" stroke="url(#nfSkin)" strokeWidth="56" strokeLinecap="round" />
        <path d="M184 332 L190 472" stroke="url(#nfSkin)" strokeWidth="56" strokeLinecap="round" />
        <path d="M130 472 L126 590" stroke="url(#nfSkin)" strokeWidth="34" strokeLinecap="round" />
        <path d="M190 472 L194 590" stroke="url(#nfSkin)" strokeWidth="34" strokeLinecap="round" />
        <ellipse cx="123" cy="604" rx="18" ry="10" />
        <ellipse cx="197" cy="604" rx="18" ry="10" />
      </g>

      {groups.map((m) => (
        <Group
          key={m.id}
          muscle={m}
          state={state}
          interactive={interactive}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}

      {/* anatomical landmarks: sternum, linea alba, tendon lines */}
      {view === "front" ? (
        <g stroke="rgba(122,77,255,0.22)" strokeWidth="1.1" fill="none" pointerEvents="none">
          <path d="M160 132 L160 196" />
          <path d="M143 232 L177 232" />
          <path d="M141 258 L179 258" />
          <path d="M143 282 L177 282" />
        </g>
      ) : (
        <g stroke="rgba(122,77,255,0.22)" strokeWidth="1.1" fill="none" pointerEvents="none">
          <path d="M160 158 L160 312" />
          <path d="M120 176 C132 196 138 220 140 244" />
          <path d="M200 176 C188 196 182 220 180 244" />
        </g>
      )}
    </svg>
  );
}