declare module 'page-flip' {
  export type SizeType = 'fixed' | 'stretch';
  export type FlipCorner = 'top' | 'bottom';
  export type FlipDirection = 'forward' | 'back';
  export type PageOrientation = 'portrait' | 'landscape';
  export type PageState = 'read' | 'flipping' | 'user_fold' | 'fold_corner';

  export interface PageFlipSettings {
    startPage?: number;
    size?: SizeType;
    width: number;
    height: number;
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    swipeDistance?: number;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
  }

  export interface WidgetEvent<T = unknown> {
    data: T;
    object: PageFlip;
  }

  export class PageFlip {
    constructor(htmlDestElement: HTMLElement, setting: PageFlipSettings);
    loadFromHTML(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    loadFromImages(images: string[]): void;
    updateFromHtml(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    updateFromImages(images: string[]): void;
    destroy(): void;
    update(): void;
    clear(): void;
    turnToPrevPage(): void;
    turnToNextPage(): void;
    turnToPage(pageNum: number): void;
    flipNext(corner?: FlipCorner): void;
    flipPrev(corner?: FlipCorner): void;
    flip(pageNum: number, corner?: FlipCorner): void;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    getOrientation(): PageOrientation;
    getState(): PageState;
    on(eventName: 'flip', callback: (e: WidgetEvent<number>) => void): this;
    on(
      eventName: 'changeOrientation',
      callback: (e: WidgetEvent<PageOrientation>) => void
    ): this;
    on(eventName: 'changeState', callback: (e: WidgetEvent<PageState>) => void): this;
    on(
      eventName: 'init',
      callback: (e: WidgetEvent<{ page: number; mode: PageOrientation }>) => void
    ): this;
    on(
      eventName: 'update',
      callback: (e: WidgetEvent<{ page: number; mode: PageOrientation }>) => void
    ): this;
    off(eventName: string): void;
  }
}
