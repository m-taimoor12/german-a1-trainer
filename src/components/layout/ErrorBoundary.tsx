import { Component, type ErrorInfo, type ReactNode } from 'react';

/** Shows a friendly screen instead of a blank page if something crashes. Progress stays saved. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Wortweg crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-dvh place-items-center bg-paper px-6 text-center dark:bg-paper-dark">
        <div className="max-w-md">
          <p className="text-5xl" aria-hidden>🙈</p>
          <h1 className="mt-4 text-3xl font-semibold">Hoppla! Something went wrong.</h1>
          <p className="mt-2 text-ink-500 dark:text-ink-300">Your progress is saved. Reload the page to continue learning.</p>
          <button
            type="button"
            onClick={() => {
              window.location.hash = '#/';
              window.location.reload();
            }}
            className="mt-6 h-11 rounded-xl bg-ink-900 px-5 font-semibold text-paper dark:bg-paper dark:text-ink-900"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }
}
