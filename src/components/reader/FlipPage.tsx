import type { BookRecord, CoverColor } from '../../types/book';
import { generateBookCoverDataUrl } from '../../utils/canvasBookGenerator';
import { toRoman } from '../../utils/libraryLogic';

const HARDCOVER_HEX: Record<CoverColor, string> = {
  navy: '#1B2838',
  forest: '#304C3A',
  oxblood: '#6B252B',
  espresso: '#2B1B12',
};

export function createFrontHardcoverElement(book: BookRecord): HTMLElement {
  const el = document.createElement('div');
  el.className = 'folio-hardcover-surface relative w-full h-full overflow-hidden flex items-center justify-center';
  el.setAttribute('data-density', 'hard');
  el.style.backgroundColor = HARDCOVER_HEX[book.coverColor] || '#6B252B';

  const coverUrl = generateBookCoverDataUrl({
    bookId: book.bookId,
    title: book.title,
    author: book.author,
    publicationYear: book.publicationYear,
    coverColor: book.coverColor,
    genre: book.genre,
  });

  if (coverUrl) {
    const img = document.createElement('img');
    img.src = coverUrl;
    img.alt = `${book.title} hardcover front`;
    img.className = 'w-full h-full object-cover pointer-events-none select-none';
    el.appendChild(img);
  } else {
    const fallback = document.createElement('div');
    fallback.className = 'p-6 text-center text-[#F2E6D0] font-display italic text-2xl';
    fallback.textContent = book.title;
    el.appendChild(fallback);
  }

  return el;
}

export function createBackHardcoverElement(book: BookRecord): HTMLElement {
  const el = document.createElement('div');
  el.className = 'folio-hardcover-surface relative w-full h-full flex flex-col items-center justify-center p-8 text-center';
  el.setAttribute('data-density', 'hard');
  el.style.backgroundColor = HARDCOVER_HEX[book.coverColor] || '#6B252B';

  el.innerHTML = `
    <div style="border: 1.5px solid rgba(214,180,106,0.65); width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box;">
      <div style="width: 52px; height: 52px; border-radius: 9999px; border: 1px solid #C59B4B; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; color: #D6B46A; font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; font-size: 20px;">
        Ex
      </div>
      <p style="font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; color: #F2E6D0; font-size: 20px; margin: 0 0 8px 0;">Finis Voluminis</p>
      <p style="font-family: 'Courier Prime', monospace; color: #D6B46A; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; margin: 0;">The Antiquarian Folio</p>
    </div>
  `;

  return el;
}

export function createEndpaperElement(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'folio-page-surface relative w-full h-full flex flex-col items-center justify-center p-8';
  el.setAttribute('data-density', 'soft');
  el.innerHTML = `
    <div style="border: 1px solid rgba(140,102,40,0.3); width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
      <span style="font-family: 'Courier Prime', monospace; font-size: 11px; letter-spacing: 0.14em; color: rgba(102,94,76,0.65); text-transform: uppercase;">
        Archival Endpaper
      </span>
    </div>
  `;
  return el;
}

export interface PageDomSlot {
  pageNumber: number;
  root: HTMLElement;
  img: HTMLImageElement;
  loader: HTMLElement;
  errorBox: HTMLElement;
  retryBtn: HTMLButtonElement;
  textureOverlay?: HTMLElement;
}

export function createInnerFolioSlot(
  pageNumber: number,
  initialSrc?: string,
  options: {
    isPdf?: boolean;
    singlePage?: boolean;
    paperTexture?: boolean;
  } = {}
): PageDomSlot {
  const { isPdf = false, singlePage = false, paperTexture = true } = options;

  const root = document.createElement('div');
  root.className = `folio-page-surface relative w-full h-full overflow-hidden flex items-center justify-center${
    isPdf ? ' folio-page-surface--pdf' : ''
  }${singlePage ? ' folio-page-surface--single' : ''}`;
  root.setAttribute('data-density', 'soft');
  root.setAttribute('data-folio-page', String(pageNumber));

  const img = document.createElement('img');
  img.alt = `Folio ${toRoman(pageNumber)} (Page ${pageNumber})`;
  img.decoding = 'sync';
  img.className = `w-full h-full object-contain pointer-events-none select-none transition-opacity duration-200${
    isPdf ? ' folio-pdf-img' : ''
  }`;
  if (initialSrc) {
    img.src = initialSrc;
    img.style.opacity = '1';
  } else {
    img.style.opacity = '0';
  }

  let textureOverlay: HTMLElement | undefined;
  if (isPdf) {
    textureOverlay = document.createElement('div');
    textureOverlay.className = 'folio-paper-texture';
    textureOverlay.setAttribute('aria-hidden', 'true');
    textureOverlay.setAttribute('data-paper-texture', 'true');
    textureOverlay.style.display = paperTexture ? 'block' : 'none';
  }

  const loader = document.createElement('div');
  loader.className =
    'absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center pointer-events-none';
  loader.style.display = initialSrc ? 'none' : 'flex';
  loader.innerHTML = `
    <span style="font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; font-size: 22px; color: #3B2A1E;">
      Folio ${toRoman(pageNumber)}
    </span>
    <span style="font-family: 'Courier Prime', monospace; font-size: 11px; letter-spacing: 0.1em; color: #8C6628; text-transform: uppercase;">
      Illuminating Parchment...
    </span>
  `;

  const errorBox = document.createElement('div');
  errorBox.className =
    'absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#F2E6D0]';
  errorBox.style.display = 'none';

  const errText = document.createElement('p');
  errText.textContent = `Unable to render Folio ${toRoman(pageNumber)}.`;
  errText.style.cssText =
    'font-family: "Crimson Text", Georgia, serif; color: #6B252B; font-size: 16px; margin: 0;';

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.textContent = 'Retry Folio';
  retryBtn.style.cssText =
    'padding: 6px 14px; border-radius: 4px; background: #C59B4B; color: #211810; border: 1px solid #8C6628; font-family: "Cormorant Garamond", Georgia, serif; font-weight: 700; font-size: 14px; cursor: pointer;';

  errorBox.appendChild(errText);
  errorBox.appendChild(retryBtn);

  root.appendChild(img);
  if (textureOverlay) {
    root.appendChild(textureOverlay);
  }
  root.appendChild(loader);
  root.appendChild(errorBox);

  return {
    pageNumber,
    root,
    img,
    loader,
    errorBox,
    retryBtn,
    textureOverlay,
  };
}
