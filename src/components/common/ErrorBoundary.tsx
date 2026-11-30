import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Bakeaholic UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF7F9] px-6 text-center text-[#33201E]">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CC117B]">
            Bakeaholic Studio
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-bold">
            Something went unexpectedly wrong.
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#33201E]/75">
            {this.state.errorMessage || 'Please reload the page to continue.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-[#CC117B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8C1556]"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
