import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="max-w-2xl mx-auto my-12 p-8 rounded-xl bg-white border border-black text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#ee5782]/20 border border-black flex items-center justify-center mx-auto text-black">
            <AlertTriangle className="w-6 h-6 text-[#ee5782]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-black">Dashboard View Interrupted</h3>
            <p className="text-xs text-[#555555] mt-1">
              A view formatting issue occurred. Your session and data remain safe.
            </p>
          </div>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            className="px-5 py-2.5 rounded-full bg-black hover:bg-[#6ca2fc] hover:text-black text-white text-xs font-bold transition-all inline-flex items-center gap-2 border border-black"
          >
            <RotateCw className="w-4 h-4" />
            Reload Portal
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
