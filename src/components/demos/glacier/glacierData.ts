export interface ShaderControls {
  frostDensity: number;
  iorRim: number;
  rotationSpeed: number;
  wireframe: boolean;
}

export interface MonolithSpec {
  id: 'cryo' | 'shader' | 'archive';
  index: string;
  code: string;
  title: string;
  subtitle: string;
  stationIndex: number;
  position: [number, number, number];
  orbitRadius: number;
  orbitElevation: number;
  geometryType: 'cryo' | 'prism' | 'octa';
  specs: { label: string; value: string }[];
  description: string;
  defaults: ShaderControls;
  accentHex: string;
}

export interface StationSpec {
  index: string;
  id: string;
  shortLabel: string;
  title: string;
  caption: string;
  altitudeLabel: string;
  progress: number;
  monolithId?: 'cryo' | 'shader' | 'archive';
}

export const STATIONS: StationSpec[] = [
  {
    index: '01',
    id: 'sanctuary',
    shortLabel: 'SANCTUARY',
    title: 'ICE SANCTUARY',
    caption: 'Procedural geodesic refuge suspended at the head of a frozen glacial corridor.',
    altitudeLabel: '2,400M',
    progress: 0.0,
  },
  {
    index: '02',
    id: 'cryo',
    shortLabel: 'CRYO ENGINE',
    title: 'CRYO ENGINE',
    caption: 'Faceted crystalline shell with real-time Fresnel refraction and counter-rotating obsidian core.',
    altitudeLabel: '1,820M',
    progress: 0.34,
    monolithId: 'cryo',
  },
  {
    index: '03',
    id: 'shader',
    shortLabel: 'SHADER CORE',
    title: 'SHADER CORE',
    caption: 'Iridescent glacial prism dispersing cold arctic light across nested gyroscopic rings.',
    altitudeLabel: '1,140M',
    progress: 0.67,
    monolithId: 'shader',
  },
  {
    index: '04',
    id: 'archive',
    shortLabel: 'ARCHIVE',
    title: 'SPATIAL ARCHIVE',
    caption: 'Double-pyramid crystalline monolith marking the descent toward the arctic horizon.',
    altitudeLabel: '0,420M',
    progress: 0.96,
    monolithId: 'archive',
  },
];

export const MONOLITHS: MonolithSpec[] = [
  {
    id: 'cryo',
    index: '01',
    code: '01 // CRYO ENGINE',
    title: 'CRYO ENGINE',
    subtitle: 'REFRACTIVE CRYSTAL SHELL · OBSIDIAN LATTICE',
    stationIndex: 1,
    position: [-3.2, 2.3, -12],
    orbitRadius: 5.4,
    orbitElevation: 0.7,
    geometryType: 'cryo',
    description:
      'Beveled glacial dodecahedron driven by procedural 3D frost-vein refraction, Fresnel rim dispersion, and a counter-rotating dark core.',
    specs: [
      { label: 'SHADER', value: 'GLSL_CRYO_V4' },
      { label: 'IOR BASE', value: '1.31 ICE' },
      { label: 'TOPOLOGY', value: 'BEVEL + ICO CORE' },
      { label: 'TEMP', value: '-42.8 °C' },
    ],
    defaults: {
      frostDensity: 0.58,
      iorRim: 1.35,
      rotationSpeed: 0.65,
      wireframe: false,
    },
    accentHex: '#d8f0ff',
  },
  {
    id: 'shader',
    index: '02',
    code: '02 // SHADER CORE',
    title: 'SHADER CORE',
    subtitle: 'IRIDESCENT PRISM · GYROSCOPIC RINGS',
    stationIndex: 2,
    position: [3.4, 2.6, -26],
    orbitRadius: 5.8,
    orbitElevation: 0.85,
    geometryType: 'prism',
    description:
      'Elongated crystalline prism computing live spectral ice-dispersion along sharp facets with nested counter-orbiting precision rings.',
    specs: [
      { label: 'SHADER', value: 'GLSL_DISPERSION' },
      { label: 'SPECTRUM', value: 'ARCTIC CYAN/ICE' },
      { label: 'TOPOLOGY', value: 'PRISM + 2 RINGS' },
      { label: 'TEMP', value: '-58.4 °C' },
    ],
    defaults: {
      frostDensity: 0.45,
      iorRim: 1.65,
      rotationSpeed: 0.8,
      wireframe: false,
    },
    accentHex: '#c4e6ff',
  },
  {
    id: 'archive',
    index: '03',
    code: '03 // SPATIAL ARCHIVE',
    title: 'SPATIAL ARCHIVE',
    subtitle: 'OCTAHEDRON MONOLITH · ORBITAL SHARDS',
    stationIndex: 3,
    position: [-2.4, 2.8, -40],
    orbitRadius: 6.0,
    orbitElevation: 0.9,
    geometryType: 'octa',
    description:
      'Sculpted double-pyramid ice artifact housing an illuminated internal crystalline lattice surrounded by zero-gravity frost shards.',
    specs: [
      { label: 'SHADER', value: 'GLSL_ARCHIVE_03' },
      { label: 'LATTICE', value: 'EMISSIVE CORE' },
      { label: 'TOPOLOGY', value: 'OCTA + 18 SHARDS' },
      { label: 'TEMP', value: '-71.0 °C' },
    ],
    defaults: {
      frostDensity: 0.72,
      iorRim: 1.5,
      rotationSpeed: 0.55,
      wireframe: false,
    },
    accentHex: '#e2f4ff',
  },
];

// Precision-framed camera spline: Sanctuary (0%) -> Cryo Engine (34%) -> Shader Core (67%) -> Spatial Archive & Horizon (96-100%)
export const CAMERA_PATH_POINTS: [number, number, number][] = [
  [0.0, 3.2, 11.4],   // 0.00 — Wide establishing view of Ice Sanctuary
  [2.1, 3.5, 4.2],    // 0.16 — Sweeping around Sanctuary dome
  [2.2, 3.1, -4.4],   // 0.34 — Heroic full framing of Monolith 01 (Cryo Engine)
  [0.4, 3.1, -11.5],  // 0.50 — Passing Cryo Engine into valley curve
  [-1.9, 3.2, -18.2], // 0.67 — Heroic full framing of Monolith 02 (Shader Core)
  [-0.5, 3.3, -25.8], // 0.82 — Gliding past Shader Core
  [1.9, 3.4, -31.8],  // 0.95 — Heroic framing of Monolith 03 (Spatial Archive) + Horizon
  [1.4, 3.8, -33.2],  // 1.00 — Final glacial overlook with Archive & arctic horizon
];

export const CAMERA_LOOK_POINTS: [number, number, number][] = [
  [0.0, 1.55, 2.0],   // Look at Sanctuary dome
  [-0.8, 1.9, -4.5],  // Glide down valley
  [-2.4, 2.25, -12.0],// Frame Cryo Engine cleanly in center-left
  [0.8, 2.2, -19.5],  // Transition toward Shader Core
  [2.6, 2.55, -26.0], // Frame Shader Core cleanly in center-right
  [0.0, 2.4, -33.5],  // Transition toward Archive
  [-1.7, 2.7, -40.5], // Frame Spatial Archive against distant mountain horizon
  [-1.2, 2.8, -46.0], // Final horizon gaze with Archive in foreground
];
