import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected error occurred.' };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDF9F7] flex items-center justify-center px-6 py-20 text-center">
          <div className="max-w-md space-y-5">
            <h1 className="text-3xl font-serif text-[#54162B]">Something went wrong</h1>
            <p className="text-sm text-[#694955] leading-relaxed">
              We encountered an unexpected issue while rendering this view. Please refresh or return to the boutique home page.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#/';
              }}
              className="px-6 py-2.5 bg-[#54162B] text-white text-sm font-medium rounded-full hover:bg-[#6D1F3A] transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
