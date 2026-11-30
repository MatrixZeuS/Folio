export type ShelfPlankVariant = 'peach' | 'blue' | 'sage' | 'pink';

interface ShelfPlankProps {
  variant?: ShelfPlankVariant;
}

const VARIANT_CLASSES: Record<ShelfPlankVariant, string> = {
  peach: 'shelf-plank-peach',
  blue: 'shelf-plank-blue',
  sage: 'shelf-plank-sage',
  pink: 'shelf-plank-pink',
};

export function ShelfPlank({ variant = 'peach' }: ShelfPlankProps) {
  return (
    <div
      className={`relative z-20 -mt-8 sm:-mt-9 h-9 sm:h-10 w-full rounded-2xl ${VARIANT_CLASSES[variant]} backdrop-blur-[1.5px] border border-[#FFFFFF]/60 shadow-sm flex items-center justify-between px-3 sm:px-3.5 pointer-events-none`}
      aria-hidden="true"
    >
      <span className="w-2 h-2 rounded-full bg-[#6E6E6E]/75 shadow-inner" />
      <span className="w-2 h-2 rounded-full bg-[#6E6E6E]/75 shadow-inner" />
    </div>
  );
}
