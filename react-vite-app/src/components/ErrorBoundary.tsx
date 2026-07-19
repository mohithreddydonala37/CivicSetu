import React from 'react';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  sectionName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error(
      `[ErrorBoundary${this.props.sectionName ? ` - ${this.props.sectionName}` : ''}] Caught error:`,
      error,
      errorInfo
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="backdrop-blur-xl bg-red-500/20 border-2 border-red-500/40 rounded-2xl shadow-2xl p-8 text-center">
            <p className="text-red-300 font-semibold mb-2">
              ⚠️ {this.props.sectionName || 'Component'} Error
            </p>
            <p className="text-red-200 text-sm font-mono break-words">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <p className="text-red-300/60 text-xs mt-3">
              Check browser console for more details
            </p>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
