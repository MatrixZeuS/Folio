interface FolioMarkProps {
  className?: string;
  title?: string;
}

/**
 * The Antiquarian Folio mark. Dark strokes use `currentColor`, so the logo
 * follows the text colour (e.g. `text-ink`) and adapts to light/dark themes.
 * Static files live in /public/logo.
 */
export function FolioMark({ className = 'h-8 w-auto', title }: FolioMarkProps) {
  return (
    <svg
      viewBox="30 20 700 545"
      fill="none"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d="M388 212C455 125 560 96 655 92V384C565 386 480 412 400 455H388Z" fill="#C7D6C6" />
      <path d="M384 278A31 31 0 0 1 446 278V470H384Z" fill="#B7C9B6" />
      <path d="M428 440H490V552L459 532L428 552Z" fill="#B7C9B6" />
      <path
        d="M105 35C245 30 330 66 382 145V280A33 33 0 0 0 316 280V432C250 410 175 404 105 406Z"
        fill="currentColor"
      />
      <path d="M380 147C440 75 545 46 655 42" stroke="currentColor" strokeWidth="28" />
      <path d="M655 385C560 390 455 440 383 512" stroke="currentColor" strokeWidth="28" />
      <path
        d="M60 92V452C190 448 300 476 376 528C392 514 410 502 428 494"
        stroke="currentColor"
        strokeWidth="30"
        strokeLinejoin="round"
      />
      <path d="M700 92V463C640 461 570 461 510 467" stroke="currentColor" strokeWidth="30" />
    </svg>
  );
}
