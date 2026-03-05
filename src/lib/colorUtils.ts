import chroma from 'chroma-js';

export interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
  name: string;
  tailwind: string | null;
  cssVar: string;
  contrastWhite: string;
  contrastBlack: string;
  onLight: 'dark' | 'light';
  shades: string[];
  tints: string[];
}

const TAILWIND_SHADES: Record<string, Record<number, string>> = {
  slate: { 50:'#f8fafc',100:'#f1f5f9',200:'#e2e8f0',300:'#cbd5e1',400:'#94a3b8',500:'#64748b',600:'#475569',700:'#334155',800:'#1e293b',900:'#0f172a',950:'#020617' },
  gray:  { 50:'#f9fafb',100:'#f3f4f6',200:'#e5e7eb',300:'#d1d5db',400:'#9ca3af',500:'#6b7280',600:'#4b5563',700:'#374151',800:'#1f2937',900:'#111827',950:'#030712' },
  zinc:  { 50:'#fafafa',100:'#f4f4f5',200:'#e4e4e7',300:'#d4d4d8',400:'#a1a1aa',500:'#71717a',600:'#52525b',700:'#3f3f46',800:'#27272a',900:'#18181b',950:'#09090b' },
  red:   { 50:'#fef2f2',100:'#fee2e2',200:'#fecaca',300:'#fca5a5',400:'#f87171',500:'#ef4444',600:'#dc2626',700:'#b91c1c',800:'#991b1b',900:'#7f1d1d',950:'#450a0a' },
  orange:{ 50:'#fff7ed',100:'#ffedd5',200:'#fed7aa',300:'#fdba74',400:'#fb923c',500:'#f97316',600:'#ea580c',700:'#c2410c',800:'#9a3412',900:'#7c2d12',950:'#431407' },
  amber: { 50:'#fffbeb',100:'#fef3c7',200:'#fde68a',300:'#fcd34d',400:'#fbbf24',500:'#f59e0b',600:'#d97706',700:'#b45309',800:'#92400e',900:'#78350f',950:'#451a03' },
  yellow:{ 50:'#fefce8',100:'#fef9c3',200:'#fef08a',300:'#fde047',400:'#facc15',500:'#eab308',600:'#ca8a04',700:'#a16207',800:'#854d0e',900:'#713f12',950:'#422006' },
  lime:  { 50:'#f7fee7',100:'#ecfccb',200:'#d9f99d',300:'#bef264',400:'#a3e635',500:'#84cc16',600:'#65a30d',700:'#4d7c0f',800:'#3f6212',900:'#365314',950:'#1a2e05' },
  green: { 50:'#f0fdf4',100:'#dcfce7',200:'#bbf7d0',300:'#86efac',400:'#4ade80',500:'#22c55e',600:'#16a34a',700:'#15803d',800:'#166534',900:'#14532d',950:'#052e16' },
  teal:  { 50:'#f0fdfa',100:'#ccfbf1',200:'#99f6e4',300:'#5eead4',400:'#2dd4bf',500:'#14b8a6',600:'#0d9488',700:'#0f766e',800:'#115e59',900:'#134e4a',950:'#042f2e' },
  blue:  { 50:'#eff6ff',100:'#dbeafe',200:'#bfdbfe',300:'#93c5fd',400:'#60a5fa',500:'#3b82f6',600:'#2563eb',700:'#1d4ed8',800:'#1e40af',900:'#1e3a8a',950:'#172554' },
  indigo:{ 50:'#eef2ff',100:'#e0e7ff',200:'#c7d2fe',300:'#a5b4fc',400:'#818cf8',500:'#6366f1',600:'#4f46e5',700:'#4338ca',800:'#3730a3',900:'#312e81',950:'#1e1b4b' },
  violet:{ 50:'#f5f3ff',100:'#ede9fe',200:'#ddd6fe',300:'#c4b5fd',400:'#a78bfa',500:'#8b5cf6',600:'#7c3aed',700:'#6d28d9',800:'#5b21b6',900:'#4c1d95',950:'#2e1065' },
  pink:  { 50:'#fdf2f8',100:'#fce7f3',200:'#fbcfe8',300:'#f9a8d4',400:'#f472b6',500:'#ec4899',600:'#db2777',700:'#be185d',800:'#9d174d',900:'#831843',950:'#500724' },
  rose:  { 50:'#fff1f2',100:'#ffe4e6',200:'#fecdd3',300:'#fda4af',400:'#fb7185',500:'#f43f5e',600:'#e11d48',700:'#be123c',800:'#9f1239',900:'#881337',950:'#4c0519' },
};

function findClosestTailwind(hex: string): string | null {
  try {
    const input = chroma(hex);
    let closestName: string | null = null;
    let closestShade: number | null = null;
    let minDelta = Infinity;

    for (const [name, shades] of Object.entries(TAILWIND_SHADES)) {
      for (const [shade, shadeHex] of Object.entries(shades)) {
        const delta = chroma.deltaE(input, chroma(shadeHex));
        if (delta < minDelta) {
          minDelta = delta;
          closestName = name;
          closestShade = Number(shade);
        }
      }
    }

    if (closestName && closestShade !== null && minDelta < 20) {
      return `${closestName}-${closestShade}`;
    }
    return null;
  } catch {
    return null;
  }
}

// Very basic color name approximation using hue + lightness
function approximateColorName(hex: string): string {
  try {
    const c = chroma(hex);
    const [h, s, l] = c.hsl();
    const lightness = l * 100;
    const saturation = s * 100;

    if (lightness > 95) return 'White';
    if (lightness < 8) return 'Black';
    if (saturation < 8) {
      if (lightness < 25) return 'Dark Gray';
      if (lightness < 50) return 'Gray';
      if (lightness < 75) return 'Silver';
      return 'Light Gray';
    }

    const hue = ((h ?? 0) + 360) % 360;
    let hueName = '';
    if (hue < 15 || hue >= 345) hueName = 'Red';
    else if (hue < 30) hueName = 'Red-Orange';
    else if (hue < 45) hueName = 'Orange';
    else if (hue < 65) hueName = 'Yellow';
    else if (hue < 80) hueName = 'Yellow-Green';
    else if (hue < 150) hueName = 'Green';
    else if (hue < 170) hueName = 'Teal';
    else if (hue < 200) hueName = 'Cyan';
    else if (hue < 240) hueName = 'Blue';
    else if (hue < 270) hueName = 'Indigo';
    else if (hue < 300) hueName = 'Purple';
    else if (hue < 330) hueName = 'Pink';
    else hueName = 'Rose';

    if (lightness < 25) return `Dark ${hueName}`;
    if (lightness > 75) return `Light ${hueName}`;
    if (saturation < 30) return `Muted ${hueName}`;
    return hueName;
  } catch {
    return 'Unknown';
  }
}

export function parseColor(input: string): ColorInfo | null {
  try {
    const c = chroma(input.trim());
    const hex = c.hex();
    const [r, g, b] = c.rgb();
    const [h, s, l] = c.hsl();

    const rgb = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    const hue = Math.round((h ?? 0) % 360);
    const hsl = `hsl(${hue}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;

    const cssVarName = `--color-${approximateColorName(hex).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`;
    const cssVar = `${cssVarName}: ${hex};`;

    const contrastWhite = chroma.contrast(c, 'white').toFixed(2);
    const contrastBlack = chroma.contrast(c, 'black').toFixed(2);
    const onLight = chroma.contrast(c, 'white') < chroma.contrast(c, 'black') ? 'dark' : 'light';

    // Generate 5 shades (darker) and 5 tints (lighter)
    const shades = [0.85, 0.7, 0.55, 0.4, 0.25].map(f =>
      chroma.mix(hex, '#000000', 1 - f, 'lab').hex()
    );
    const tints = [0.85, 0.7, 0.55, 0.4, 0.25].map(f =>
      chroma.mix(hex, '#ffffff', 1 - f, 'lab').hex()
    );

    return {
      hex,
      rgb,
      hsl,
      name: approximateColorName(hex),
      tailwind: findClosestTailwind(hex),
      cssVar,
      contrastWhite,
      contrastBlack,
      onLight,
      shades,
      tints,
    };
  } catch {
    return null;
  }
}
