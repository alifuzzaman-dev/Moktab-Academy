import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  isPermissionError: boolean;
  isQuotaError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      message: '',
      isPermissionError: false,
      isQuotaError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const raw = error?.message || 'An unexpected error occurred.';
    let parsedMsg = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        parsedMsg = `${parsed.error}${parsed.path ? ` (path: ${parsed.path})` : ''}`;
      }
    } catch {
      // Plain error message
    }

    const lower = parsedMsg.toLowerCase();
    return {
      hasError: true,
      message: parsedMsg,
      isPermissionError:
        lower.includes('missing or insufficient permissions') ||
        lower.includes('permission_denied'),
      isQuotaError: lower.includes('quota exceeded'),
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('MoktabAcademy ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#EEF3F0] dark:bg-[#050E0B]">
          <div className="surface-3d max-w-lg w-full rounded-3xl p-7 text-center border border-amber-500/30">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-emerald-950 dark:text-emerald-100">
              {this.state.isQuotaError
                ? 'Daily Database Quota Reached'
                : this.state.isPermissionError
                ? 'Access Permission Needed'
                : 'Something Interrupted the Classroom'}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed break-words">
              {this.state.isQuotaError
                ? 'The free-tier Firestore daily quota has been reached and resets at midnight Pacific time.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({
                  hasError: false,
                  message: '',
                  isPermissionError: false,
                  isQuotaError: false,
                });
                window.location.reload();
              }}
              className="btn-3d-emerald mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload MoktabAcademy</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
