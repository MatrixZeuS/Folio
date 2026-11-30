import type { CoverColor } from '../../types/book';

interface CoverCustomizerProps {
  title: string;
  onTitleChange: (val: string) => void;
  author: string;
  onAuthorChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  coverColor: CoverColor;
  onCoverColorChange: (color: CoverColor) => void;
  previewDataUrl?: string;
}

const SWATCHES: Array<{ id: CoverColor; label: string; dotClass: string }> = [
  { id: 'oxblood', label: 'Oxblood', dotClass: 'bg-[#6B252B]' },
  { id: 'forest', label: 'Forest', dotClass: 'bg-[#304C3A]' },
  { id: 'navy', label: 'Navy', dotClass: 'bg-[#1B2838]' },
  { id: 'espresso', label: 'Espresso', dotClass: 'bg-[#2B1B12]' },
];

export function CoverCustomizer({
  title,
  onTitleChange,
  author,
  onAuthorChange,
  description,
  onDescriptionChange,
  coverColor,
  onCoverColorChange,
  previewDataUrl,
}: CoverCustomizerProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        {previewDataUrl !== undefined && (
          <div className="w-20 shrink-0 space-y-1.5 text-center">
            {previewDataUrl ? (
              <img
                src={previewDataUrl}
                alt="Cover preview"
                className="w-20 h-28 object-cover rounded-[6px] shadow-md border border-[#E6E4E0] bg-[#FAF9F7]"
              />
            ) : (
              <div className="w-20 h-28 rounded-[6px] border border-[#E6E4E0] bg-[#FAF9F7] flex items-center justify-center p-2 text-center">
                <span className="font-headline text-xs text-[#6E6E6E]">
                  Cover preview
                </span>
              </div>
            )}
            <p className="font-label text-[11px] text-[#595959]">Cover preview</p>
          </div>
        )}

        <div className="flex-1 space-y-3 min-w-0">
          <label className="block">
            <span className="block font-label text-xs font-medium text-[#171717] mb-1">
              Book title
            </span>
            <input
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Letters from a Stoic"
              className="w-full rounded-xl border border-[#E6E4E0] bg-[#FAF9F7] px-3 py-2 font-body text-sm text-[#171717] placeholder:text-[#6E6E6E] focus:border-[#171717] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="block font-label text-xs font-medium text-[#171717] mb-1">
              Author
            </span>
            <input
              type="text"
              required
              maxLength={150}
              value={author}
              onChange={(e) => onAuthorChange(e.target.value)}
              placeholder="Lucius Annaeus Seneca"
              className="w-full rounded-xl border border-[#E6E4E0] bg-[#FAF9F7] px-3 py-2 font-body text-sm text-[#171717] placeholder:text-[#6E6E6E] focus:border-[#171717] focus:outline-none"
            />
          </label>
        </div>
      </div>

      <label className="block">
        <span className="block font-label text-xs font-medium text-[#171717] mb-1">
          Notes (optional)
        </span>
        <textarea
          rows={2}
          maxLength={1000}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Brief synopsis or edition notes..."
          className="w-full rounded-xl border border-[#E6E4E0] bg-[#FAF9F7] px-3 py-2 font-body text-sm text-[#171717] placeholder:text-[#6E6E6E] focus:border-[#171717] focus:outline-none resize-none"
        />
      </label>

      <fieldset className="space-y-2">
        <legend className="font-label text-xs font-medium text-[#171717]">
          Binding Tone
        </legend>
        <div className="flex flex-wrap gap-2">
          {SWATCHES.map((swatch) => {
            const active = coverColor === swatch.id;
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => onCoverColorChange(swatch.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-label text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-[#FFFFFF]'
                    : 'bg-[#F3F3F3] text-[#595959] hover:bg-[#EAE8E4] hover:text-[#171717]'
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-full ${swatch.dotClass} border border-white/40`}
                  aria-hidden="true"
                />
                <span>{swatch.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
