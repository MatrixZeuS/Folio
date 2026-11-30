import type { CoverColor, CuratedPageSection } from '../types/book';
import { toRoman } from './libraryLogic';

const coverCache = new Map<string, string>();
const pageCache = new Map<string, string>();

const COVER_PALETTES: Record<
  CoverColor,
  { base: string; dark: string; light: string; gold: string; goldSoft: string }
> = {
  navy: {
    base: '#1B2838',
    dark: '#0E1722',
    light: '#2A3D54',
    gold: '#D6B46A',
    goldSoft: 'rgba(214, 180, 106, 0.45)',
  },
  forest: {
    base: '#304C3A',
    dark: '#1C2F23',
    light: '#3E624B',
    gold: '#D6B46A',
    goldSoft: 'rgba(214, 180, 106, 0.45)',
  },
  oxblood: {
    base: '#6B252B',
    dark: '#421418',
    light: '#863138',
    gold: '#D6B46A',
    goldSoft: 'rgba(214, 180, 106, 0.48)',
  },
  espresso: {
    base: '#2B1B12',
    dark: '#160D08',
    light: '#3D271A',
    gold: '#C59B4B',
    goldSoft: 'rgba(197, 155, 75, 0.45)',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawLeatherGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number
): void {
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 900; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.6 + rand() * 1.4;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, r, r);
  }
}

function drawCoverEmblem(
  ctx: CanvasRenderingContext2D,
  bookId: string,
  coverColor: CoverColor,
  cx: number,
  cy: number,
  radius: number,
  gold: string
): void {
  ctx.save();
  ctx.strokeStyle = gold;
  ctx.fillStyle = gold;
  ctx.lineWidth = 1.6;

  // Outer medallion rings
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 6, 0, Math.PI * 2);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  if (bookId.includes('celestial') || coverColor === 'navy') {
    // Armillary / constellation star chart
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 0.72, radius * 0.34, Math.PI / 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 0.72, radius * 0.34, -Math.PI / 6, 0, Math.PI * 2);
    ctx.stroke();
    // 8-point compass star
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? radius * 0.52 : radius * 0.24;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    }
    ctx.stroke();
    // Small constellation dots
    const stars = [
      [-18, -22],
      [20, -14],
      [-24, 15],
      [16, 22],
    ];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(cx + sx, cy + sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (bookId.includes('botanical') || coverColor === 'forest') {
    // Symmetrical botanical sprig
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + radius * 0.65);
    ctx.quadraticCurveTo(cx - 4, cy, cx, cy - radius * 0.62);
    ctx.stroke();
    for (let i = -2; i <= 2; i += 1) {
      if (i === 0) continue;
      const ly = cy + i * 11;
      const dir = i % 2 === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(cx, ly);
      ctx.quadraticCurveTo(cx + dir * 24, ly - 10, cx + dir * 28, ly - 20);
      ctx.quadraticCurveTo(cx + dir * 10, ly - 16, cx, ly);
      ctx.stroke();
    }
    // Blossom crown
    for (let a = 0; a < 5; a += 1) {
      const ang = (a * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(ang) * 9,
        cy - radius * 0.56 + Math.sin(ang) * 9,
        5,
        3,
        ang,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
  } else if (bookId.includes('clockwork') || coverColor === 'oxblood') {
    // Interlocking horology gears
    const drawGear = (gx: number, gy: number, r: number, teeth: number) => {
      ctx.beginPath();
      for (let i = 0; i < teeth; i += 1) {
        const a1 = (i * Math.PI * 2) / teeth;
        const a2 = ((i + 0.45) * Math.PI * 2) / teeth;
        const a3 = ((i + 0.55) * Math.PI * 2) / teeth;
        const a4 = ((i + 0.95) * Math.PI * 2) / teeth;
        const rIn = r * 0.78;
        if (i === 0) ctx.moveTo(gx + Math.cos(a1) * rIn, gy + Math.sin(a1) * rIn);
        ctx.lineTo(gx + Math.cos(a1) * r, gy + Math.sin(a1) * r);
        ctx.lineTo(gx + Math.cos(a2) * r, gy + Math.sin(a2) * r);
        ctx.lineTo(gx + Math.cos(a3) * rIn, gy + Math.sin(a3) * rIn);
        ctx.lineTo(gx + Math.cos(a4) * rIn, gy + Math.sin(a4) * rIn);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx, gy, r * 0.32, 0, Math.PI * 2);
      ctx.stroke();
    };
    drawGear(cx - 10, cy + 6, radius * 0.48, 12);
    drawGear(cx + 18, cy - 16, radius * 0.3, 9);
  } else {
    // Gothic Raven & Crescent Arch
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 14, 14, 0.4, Math.PI * 1.65);
    ctx.stroke();
    // Stylized raven silhouette perched on branch
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy + 20);
    ctx.lineTo(cx + 26, cy + 20);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 6, cy + 20);
    ctx.quadraticCurveTo(cx - 14, cy + 2, cx - 4, cy - 12);
    ctx.quadraticCurveTo(cx + 4, cy - 18, cx + 15, cy - 14); // beak
    ctx.lineTo(cx + 7, cy - 9);
    ctx.quadraticCurveTo(cx + 14, cy + 4, cx + 2, cy + 20);
    ctx.lineTo(cx - 18, cy + 32); // tail
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function generateBookCoverDataUrl(params: {
  bookId: string;
  title: string;
  author: string;
  publicationYear?: string;
  coverColor: CoverColor;
  genre?: string;
}): string {
  const key = `${params.bookId}|${params.title}|${params.author}|${params.coverColor}|${params.publicationYear || ''}`;
  const cached = coverCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';

  const width = 360;
  const height = 500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palette = COVER_PALETTES[params.coverColor] || COVER_PALETTES.oxblood;

  // Leather gradient background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, palette.light);
  bg.addColorStop(0.45, palette.base);
  bg.addColorStop(1, palette.dark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  drawLeatherGrain(ctx, width, height, params.title.length * 97 + 13);

  // Left spine shadow & raised cord ribs
  const spineGrad = ctx.createLinearGradient(0, 0, 32, 0);
  spineGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
  spineGrad.addColorStop(0.55, 'rgba(255,255,255,0.08)');
  spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 32, height);

  for (const ry of [70, 155, 245, 335, 420]) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(2, ry, 24, 5);
    ctx.fillStyle = palette.goldSoft;
    ctx.fillRect(3, ry + 1, 22, 1.5);
  }

  // Outer gold tooling border
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 22, width - 62, height - 44);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = palette.goldSoft;
  ctx.strokeRect(47, 29, width - 76, height - 58);

  // Brass corner flourishes
  const corners: Array<[number, number, number, number]> = [
    [40, 22, 1, 1],
    [width - 22, 22, -1, 1],
    [40, height - 22, 1, -1],
    [width - 22, height - 22, -1, -1],
  ];
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 1.8;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 18);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 18, cy);
    ctx.stroke();
  }

  // Top year / genre inscription
  ctx.fillStyle = palette.gold;
  ctx.textAlign = 'center';
  ctx.font = '600 12px "Courier Prime", monospace';
  const kicker = [params.publicationYear, params.genre?.toUpperCase()]
    .filter(Boolean)
    .join(' · ') || 'ARCHIVAL FOLIO';
  ctx.fillText(kicker.slice(0, 34), width / 2 + 9, 60);

  // Central gilded emblem
  drawCoverEmblem(ctx, params.bookId, params.coverColor, width / 2 + 9, 148, 50, palette.gold);

  // Title text
  ctx.fillStyle = '#F2E6D0';
  ctx.font = 'italic 700 26px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapCanvasText(ctx, params.title, width - 110).slice(0, 4);
  let y = 242;
  for (const line of titleLines) {
    ctx.fillText(line, width / 2 + 9, y);
    y += 32;
  }

  // Ornamental divider
  ctx.strokeStyle = palette.goldSoft;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 48, y + 8);
  ctx.lineTo(width / 2 + 66, y + 8);
  ctx.stroke();

  // Author
  ctx.fillStyle = palette.gold;
  ctx.font = 'italic 500 17px "Crimson Text", Georgia, serif';
  const authorLines = wrapCanvasText(ctx, params.author, width - 110).slice(0, 2);
  let ay = y + 36;
  for (const line of authorLines) {
    ctx.fillText(line, width / 2 + 9, ay);
    ay += 22;
  }

  // Bottom Ex-Libris seal
  ctx.fillStyle = palette.goldSoft;
  ctx.font = '400 10px "Courier Prime", monospace';
  ctx.fillText('THE ANTIQUARIAN FOLIO', width / 2 + 9, height - 46);

  const url = canvas.toDataURL('image/png');
  coverCache.set(key, url);
  return url;
}

function drawVintageIllustration(
  ctx: CanvasRenderingContext2D,
  type: NonNullable<CuratedPageSection['illustrationType']>,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  // Warm aged plate frame
  ctx.fillStyle = '#E6D6B8';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8C6628';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(59, 42, 30, 0.35)';
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);

  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.strokeStyle = '#3B2A1E';
  ctx.fillStyle = '#3B2A1E';
  ctx.lineWidth = 1.2;

  switch (type) {
    case 'celestial-sphere':
    case 'astrolabe': {
      const r = Math.min(w, h) * 0.36;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.38, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.38, r, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      // Meridian crosshairs
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.12, cy);
      ctx.lineTo(cx + r * 1.12, cy);
      ctx.moveTo(cx, cy - r * 1.12);
      ctx.lineTo(cx, cy + r * 1.12);
      ctx.stroke();
      break;
    }
    case 'constellation-map':
    case 'planetary-orbits': {
      const r = Math.min(w, h) * 0.38;
      ctx.fillStyle = '#241B14';
      ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
      ctx.strokeStyle = '#C59B4B';
      ctx.fillStyle = '#F2E6D0';
      for (let ring = 1; ring <= 3; ring += 1) {
        ctx.beginPath();
        ctx.arc(cx, cy, (r * ring) / 3, 0, Math.PI * 2);
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      const pts: Array<[number, number]> = [
        [-65, -28],
        [-34, -18],
        [-10, -3],
        [18, -8],
        [24, 18],
        [54, 12],
        [52, -16],
      ];
      ctx.beginPath();
      pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(cx + px, cy + py);
        else ctx.lineTo(cx + px, cy + py);
      });
      ctx.lineWidth = 1;
      ctx.stroke();
      for (const [px, py] of pts) {
        ctx.beginPath();
        ctx.arc(cx + px, cy + py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'lunar-phases': {
      const phases = [-0.8, -0.35, 0, 0.45, 0.85];
      phases.forEach((p, idx) => {
        const px = x + ((idx + 1) * w) / 6;
        const r = 18;
        ctx.beginPath();
        ctx.arc(px, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, cy, r - 1, -Math.PI / 2, Math.PI / 2, p < 0);
        ctx.fillStyle = 'rgba(59, 42, 30, 0.75)';
        ctx.fill();
      });
      break;
    }
    case 'botanical-belladonna':
    case 'botanical-foxglove':
    case 'botanical-fern':
    case 'botanical-mandrake': {
      // Main curved stem
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, y + h - 18);
      ctx.quadraticCurveTo(cx - 14, cy, cx + 6, y + 20);
      ctx.stroke();
      // Leaves & bell blossoms
      for (let i = 0; i < 6; i += 1) {
        const ly = y + h - 32 - i * 20;
        const side = i % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(cx - 2, ly);
        ctx.quadraticCurveTo(cx + side * 38, ly - 10, cx + side * 48, ly - 22);
        ctx.quadraticCurveTo(cx + side * 20, ly - 20, cx - 2, ly);
        ctx.stroke();
        // Venation
        ctx.beginPath();
        ctx.moveTo(cx - 2, ly);
        ctx.lineTo(cx + side * 34, ly - 17);
        ctx.stroke();
      }
      // Bellflower / specimen bloom at top
      ctx.fillStyle = 'rgba(138, 40, 34, 0.25)';
      ctx.beginPath();
      ctx.moveTo(cx + 6, y + 22);
      ctx.quadraticCurveTo(cx + 26, y + 36, cx + 18, y + 52);
      ctx.lineTo(cx - 6, y + 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'apothecary-still': {
      // Copper alembic retort
      ctx.beginPath();
      ctx.arc(cx - 34, cy + 16, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 8);
      ctx.quadraticCurveTo(cx + 12, cy - 36, cx + 44, cy + 16);
      ctx.stroke();
      ctx.strokeRect(cx + 28, cy + 16, 34, 28);
      break;
    }
    case 'clockwork-escapement':
    case 'gear-train':
    case 'automaton-blueprint': {
      const drawToothedWheel = (gx: number, gy: number, r: number, teeth: number) => {
        ctx.beginPath();
        for (let i = 0; i < teeth; i += 1) {
          const a = (i * Math.PI * 2) / teeth;
          const b = ((i + 0.5) * Math.PI * 2) / teeth;
          ctx.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r);
          ctx.lineTo(gx + Math.cos(b) * (r - 6), gy + Math.sin(b) * (r - 6));
        }
        ctx.closePath();
        ctx.stroke();
        for (let s = 0; s < 4; s += 1) {
          const sa = (s * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx + Math.cos(sa) * (r - 8), gy + Math.sin(sa) * (r - 8));
          ctx.stroke();
        }
      };
      drawToothedWheel(cx - 32, cy + 6, 42, 16);
      drawToothedWheel(cx + 30, cy - 12, 28, 12);
      // Anchor pallet above
      ctx.beginPath();
      ctx.moveTo(cx - 54, cy - 42);
      ctx.quadraticCurveTo(cx - 32, cy - 58, cx - 10, cy - 42);
      ctx.stroke();
      break;
    }
    case 'pendulum-diagram': {
      ctx.beginPath();
      ctx.moveTo(cx, y + 16);
      ctx.lineTo(cx, y + h - 36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 8, y + 16);
      ctx.lineTo(cx - 8, y + h - 36);
      ctx.moveTo(cx + 8, y + 16);
      ctx.lineTo(cx + 8, y + h - 36);
      ctx.stroke();
      ctx.fillStyle = '#C59B4B';
      ctx.beginPath();
      ctx.arc(cx, y + h - 32, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'raven-arch':
    case 'manor-moon': {
      ctx.fillStyle = '#241B14';
      ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
      ctx.strokeStyle = '#C59B4B';
      ctx.fillStyle = '#F2E6D0';
      // Gothic pointed arch
      ctx.beginPath();
      ctx.moveTo(cx - 46, y + h - 14);
      ctx.lineTo(cx - 46, cy);
      ctx.quadraticCurveTo(cx - 46, y + 20, cx, y + 14);
      ctx.quadraticCurveTo(cx + 46, y + 20, cx + 46, cy);
      ctx.lineTo(cx + 46, y + h - 14);
      ctx.stroke();
      // Moon
      ctx.beginPath();
      ctx.arc(cx + 16, cy - 22, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241B14';
      ctx.beginPath();
      ctx.arc(cx + 22, cy - 24, 12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'candle-skull':
    case 'quill-parchment': {
      // Brass candlestick & flame
      ctx.strokeRect(cx - 10, cy - 10, 20, 48);
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 38);
      ctx.lineTo(cx + 24, cy + 38);
      ctx.stroke();
      ctx.fillStyle = '#C59B4B';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 26, 6, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function generateCuratedPageDataUrl(params: {
  bookId: string;
  pageNumber: number;
  totalPages: number;
  bookTitle: string;
  section: CuratedPageSection;
  /** 'aged' = vintage parchment (original look); 'clean' = neutral paper so CSS textures read clearly. */
  tone?: 'aged' | 'clean';
}): string {
  const tone = params.tone ?? 'aged';
  const aged = tone === 'aged';
  const key = `${params.bookId}|p${params.pageNumber}|${tone}`;
  const cached = pageCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';

  const width = 560;
  const height = 760;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (aged) {
    // Warm parchment base
    const pGrad = ctx.createRadialGradient(width / 2, height / 2, 40, width / 2, height / 2, width * 0.85);
    pGrad.addColorStop(0, '#F5EBD8');
    pGrad.addColorStop(0.75, '#EFE1C6');
    pGrad.addColorStop(1, '#DECAA6');
    ctx.fillStyle = pGrad;
  } else {
    ctx.fillStyle = '#FBF9F4';
  }
  ctx.fillRect(0, 0, width, height);

  // Subtle cotton-rag flecks
  let s = params.pageNumber * 7919 + params.bookId.length * 101;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; aged && i < 650; i += 1) {
    const fx = rand() * width;
    const fy = rand() * height;
    ctx.fillStyle = rand() > 0.3 ? 'rgba(102, 94, 76, 0.06)' : 'rgba(140, 102, 40, 0.08)';
    ctx.fillRect(fx, fy, 1.4, 1.4);
  }

  // Ornamental border
  ctx.strokeStyle = 'rgba(140, 102, 40, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, width - 48, height - 48);
  ctx.strokeStyle = 'rgba(140, 102, 40, 0.22)';
  ctx.strokeRect(29, 29, width - 58, height - 58);

  // Running header
  ctx.fillStyle = '#665E4C';
  ctx.font = '400 10.5px "Courier Prime", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(params.bookTitle.toUpperCase().slice(0, 44), 44, 52);
  ctx.textAlign = 'right';
  ctx.fillText(`FOL. ${toRoman(params.pageNumber)}`, width - 44, 52);

  ctx.strokeStyle = 'rgba(102, 94, 76, 0.3)';
  ctx.beginPath();
  ctx.moveTo(44, 60);
  ctx.lineTo(width - 44, 60);
  ctx.stroke();

  let cursorY = 96;

  // Chapter heading
  if (params.section.chapterTitle) {
    ctx.fillStyle = '#3B2A1E';
    ctx.textAlign = 'center';
    ctx.font = 'italic 700 24px "Cormorant Garamond", Georgia, serif';
    const titleLines = wrapCanvasText(ctx, params.section.chapterTitle, width - 104);
    for (const line of titleLines) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += 28;
    }
  }

  if (params.section.subtitle) {
    ctx.fillStyle = '#8C6628';
    ctx.textAlign = 'center';
    ctx.font = '400 11px "Courier Prime", monospace';
    ctx.fillText(params.section.subtitle, width / 2, cursorY + 2);
    cursorY += 22;
  }

  // Divider ornament
  ctx.strokeStyle = 'rgba(140, 102, 40, 0.55)';
  ctx.beginPath();
  ctx.moveTo(width / 2 - 70, cursorY);
  ctx.lineTo(width / 2 + 70, cursorY);
  ctx.stroke();
  cursorY += 22;

  // Illustration plate if present
  if (params.section.illustrationType) {
    const plateH = 172;
    drawVintageIllustration(ctx, params.section.illustrationType, 52, cursorY, width - 104, plateH);
    cursorY += plateH + 16;
    if (params.section.illustrationCaption) {
      ctx.fillStyle = '#665E4C';
      ctx.textAlign = 'center';
      ctx.font = '400 10.5px "Courier Prime", monospace';
      ctx.fillText(params.section.illustrationCaption, width / 2, cursorY);
      cursorY += 24;
    }
  }

  // Body paragraphs with Drop Cap on first paragraph
  ctx.textAlign = 'left';
  params.section.bodyParagraphs.forEach((para, idx) => {
    if (cursorY > height - 96) return;

    if (idx === 0 && para.length > 1) {
      const firstChar = para[0];
      const rest = para.slice(1);
      // Engraved drop-cap square
      ctx.fillStyle = aged ? '#E3D0AE' : '#F1EBE1';
      ctx.fillRect(46, cursorY - 12, 42, 44);
      ctx.strokeStyle = '#8C6628';
      ctx.lineWidth = 1;
      ctx.strokeRect(46, cursorY - 12, 42, 44);

      ctx.fillStyle = '#8A2822';
      ctx.font = 'bold 34px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(firstChar, 67, cursorY + 22);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2B1B12';
      ctx.font = '400 17.5px "Crimson Text", Georgia, serif';

      // First two lines wrap beside drop cap
      const words = rest.split(/\s+/);
      let wordIdx = 0;
      for (let lineSlot = 0; lineSlot < 2 && wordIdx < words.length; lineSlot += 1) {
        let line = '';
        while (wordIdx < words.length) {
          const cand = line ? `${line} ${words[wordIdx]}` : words[wordIdx];
          if (ctx.measureText(cand).width > width - 144 && line) break;
          line = cand;
          wordIdx += 1;
        }
        ctx.fillText(line, 98, cursorY + 4 + lineSlot * 24);
      }
      cursorY += 52;

      const remainingText = words.slice(wordIdx).join(' ');
      if (remainingText) {
        const lines = wrapCanvasText(ctx, remainingText, width - 92);
        for (const line of lines) {
          if (cursorY > height - 88) break;
          ctx.fillText(line, 46, cursorY);
          cursorY += 24;
        }
      }
      cursorY += 12;
    } else {
      ctx.fillStyle = '#2B1B12';
      ctx.font = '400 17.5px "Crimson Text", Georgia, serif';
      const lines = wrapCanvasText(ctx, para, width - 92);
      for (const line of lines) {
        if (cursorY > height - 88) break;
        ctx.fillText(line, 46, cursorY);
        cursorY += 24;
      }
      cursorY += 12;
    }
  });

  // Marginalia box if room
  if (params.section.marginalia && cursorY < height - 110) {
    ctx.fillStyle = aged ? '#E8D9BC' : '#F4EFE7';
    ctx.fillRect(48, cursorY, width - 96, 56);
    ctx.strokeStyle = '#8A2822';
    ctx.lineWidth = 1;
    ctx.strokeRect(48, cursorY, width - 96, 56);

    ctx.fillStyle = '#3B2A1E';
    ctx.font = 'italic 400 15px "Crimson Text", Georgia, serif';
    const mLines = wrapCanvasText(ctx, params.section.marginalia, width - 118).slice(0, 2);
    mLines.forEach((ml, i) => {
      ctx.fillText(ml, 60, cursorY + 22 + i * 20);
    });
  }

  // Footer
  ctx.strokeStyle = 'rgba(102, 94, 76, 0.25)';
  ctx.beginPath();
  ctx.moveTo(44, height - 56);
  ctx.lineTo(width - 44, height - 56);
  ctx.stroke();

  ctx.fillStyle = '#665E4C';
  ctx.font = '400 11px "Courier Prime", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('THE ANTIQUARIAN ARCHIVE', 46, height - 38);
  ctx.textAlign = 'right';
  ctx.fillText(`${toRoman(params.pageNumber)} / ${toRoman(params.totalPages)}`, width - 46, height - 38);

  const url = canvas.toDataURL('image/png');
  pageCache.set(key, url);
  return url;
}
