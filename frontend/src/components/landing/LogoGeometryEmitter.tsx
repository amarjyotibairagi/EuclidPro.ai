"use client";

export default function LogoGeometryEmitter() {
  const ORIGIN = { x: 0, y: 0 };
  const LOGO_RADIUS = 250;
  const CIRCUM_RADIUS = LOGO_RADIUS * 1.12;
  const OFFSET_RADIUS = CIRCUM_RADIUS * 1.22;

  const pointOnCircle = (angleDeg: number, radius = OFFSET_RADIUS) => {
    const angle = (angleDeg * Math.PI) / 180;
    return {
      x: ORIGIN.x + Math.cos(angle) * radius,
      y: ORIGIN.y + Math.sin(angle) * radius
    };
  };

  const curvePath = (
    start: ReturnType<typeof pointOnCircle>,
    controlA: { x: number; y: number },
    controlB: { x: number; y: number },
    end: { x: number; y: number }
  ) => `M${start.x.toFixed(1)} ${start.y.toFixed(1)} C${controlA.x} ${controlA.y} ${controlB.x} ${controlB.y} ${end.x} ${end.y}`;

  const startPoints = [-62, -36, -10, 20, 48].map((angle) => pointOnCircle(angle));

  const rayPaths = [
    curvePath(startPoints[0], { x: 260, y: -224 }, { x: 430, y: -222 }, { x: 740, y: -170 }),
    curvePath(startPoints[1], { x: 300, y: -138 }, { x: 468, y: -108 }, { x: 752, y: -28 }),
    curvePath(startPoints[2], { x: 320, y: -30 }, { x: 500, y: 48 }, { x: 760, y: 146 }),
    curvePath(startPoints[3], { x: 320, y: 116 }, { x: 510, y: -62 }, { x: 756, y: -118 }),
    curvePath(startPoints[4], { x: 286, y: 228 }, { x: 486, y: 252 }, { x: 748, y: 178 })
  ];

  const connectorPaths = [
    `M${startPoints[1].x.toFixed(1)} ${startPoints[1].y.toFixed(1)} L286 -42 L484 -56 L626 24 L706 -28`,
    `M${startPoints[4].x.toFixed(1)} ${startPoints[4].y.toFixed(1)} L286 -42 L484 -56 L596 -128 L696 -116`,
    `M${startPoints[3].x.toFixed(1)} ${startPoints[3].y.toFixed(1)} L430 74 L626 24 L708 118`,
    `M${startPoints[0].x.toFixed(1)} ${startPoints[0].y.toFixed(1)} L316 -120 L502 -48 L596 -128 L740 -170`
  ];

  const nodes = [
    ...startPoints.map((point, index) => [point.x, point.y, index === 0 ? 3.8 : 3] as const),
    [286, -42, 3.3],
    [484, -56, 2.7],
    [626, 24, 3.1],
    [706, -28, 2.5],
    [430, 74, 2.5],
    [708, 118, 2.4],
    [740, -170, 2.6]
  ];

  return (
    <svg
      className="logo-geometry-emitter"
      viewBox="-750 -750 1500 1500"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="geometryRayGradient" x1="9%" x2="100%" y1="50%" y2="50%">
          <stop offset="0%" stopColor="#f9e49b" stopOpacity="0.52" />
          <stop offset="28%" stopColor="#9beaf8" stopOpacity="0.24" />
          <stop offset="72%" stopColor="#45d2e8" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#45d2e8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="geometryConnectorGradient" x1="10%" x2="100%" y1="50%" y2="50%">
          <stop offset="0%" stopColor="#f9e49b" stopOpacity="0.2" />
          <stop offset="58%" stopColor="#9beaf8" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#9beaf8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="geometryNodeGlow">
          <stop offset="0%" stopColor="#fff7cf" stopOpacity="0.72" />
          <stop offset="42%" stopColor="#f9e49b" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#9beaf8" stopOpacity="0" />
        </radialGradient>
        <filter id="geometrySoftGlow" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className="geometry-rays" filter="url(#geometrySoftGlow)">
        {rayPaths.map((path) => (
          <path key={path} className="geometry-ray" d={path} stroke="url(#geometryRayGradient)" />
        ))}
      </g>

      <g className="geometry-connectors">
        {connectorPaths.map((path) => (
          <path key={path} className="geometry-connector" d={path} stroke="url(#geometryConnectorGradient)" />
        ))}
      </g>

      <g className="geometry-nodes">
        {nodes.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="url(#geometryNodeGlow)" />
        ))}
      </g>
    </svg>
  );
}
