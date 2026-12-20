import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let readable = 'An unexpected issue interrupted this view.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error) readable = parsed.error;
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-lg p-8 text-center">
            <AlertTriangle className="w-8 h-8 text-[#DC2626] mx-auto mb-4" aria-hidden="true" />
            <h1 className="text-xl font-semibold text-[#0F172A] mb-2">Something went wrong</h1>
            <p className="text-sm text-[#475569] mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F4C81] text-white text-sm font-medium rounded-md hover:bg-[#0B3A63] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
