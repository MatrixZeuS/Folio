import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected archival fault occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Antiquarian Folio ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = `Archive access error (${parsed.operationType || 'read'}): ${parsed.error}`;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div className="min-h-screen bg-[#1C120C] text-[#F2E6D0] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-lg bg-[#2B1B12] border border-[#8C6628] p-8 flex flex-col items-center text-center gap-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-[#8A2822] border border-[#C59B4B] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-[#F2E6D0]" aria-hidden="true" />
            </div>
            <h1 className="font-headline text-3xl italic text-[#F2E6D0]">
              The Ledger Encountered a Fault
            </h1>
            <p className="font-body text-base text-[#BAA79E] break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.assign('/library');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#C59B4B] text-[#211810] font-label font-semibold cursor-pointer hover:bg-[#D6B46A]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Return to Library
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
