import { AlertTriangle, RotateCcw, RefreshCw } from "lucide-react";
import { Component, ReactNode } from "react";
import { isDynamicImportError, recoverFromChunkError } from "@/lib/retryDynamicImport";

interface Props { children: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ModuleErrorBoundary extends Component<Props, State> {
  constructor(props: Props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  goBack = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.assign("/");
  };
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="flex min-h-[50vh] items-center justify-center bg-background p-6" role="alert">
        <section className="w-full max-w-lg rounded-2xl border border-destructive/30 bg-card p-6 text-center shadow-lg">
          <AlertTriangle className="mx-auto mb-3 text-destructive" size={36} />
          <h2 className="mb-2 text-xl font-semibold">This module could not open</h2>
          <p className="mb-5 text-sm text-muted-foreground">The rest of PacinPlay is still available. Go back and try another module.</p>
          <button type="button" onClick={this.goBack} className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground">Back</button>
          {this.state.error && <p className="mt-4 break-words text-xs text-muted-foreground">{this.state.error.message}</p>}
        </section>
      </main>
    );
  }
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    if (isDynamicImportError(error)) void recoverFromChunkError();
  }

  hardReload = async () => {
    try {
      window.sessionStorage.removeItem("pacinplay:chunk-recovery-attempt");
      if ("caches" in window) await Promise.all((await caches.keys()).map((name) => caches.delete(name)));
    } finally {
      const url = new URL(window.location.href);
      url.searchParams.set("v", `manual-${Date.now()}`);
      window.location.replace(url.toString());
    }
  };

  render() {
    if (this.state.hasError) {
      const chunkError = isDynamicImportError(this.state.error);
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-8">
          <div className="flex w-full max-w-2xl flex-col items-center p-8 text-center">
            <AlertTriangle size={48} className="mb-6 flex-shrink-0 text-destructive" />
            <h2 className="mb-4 text-xl">{chunkError ? "New version available" : "An unexpected error occurred."}</h2>
            <div className="mb-6 w-full overflow-auto rounded bg-muted p-4 text-left">
              <pre className="whitespace-break-spaces text-sm text-muted-foreground">{chunkError ? "This module did not load from the cached version." : this.state.error?.stack}</pre>
            </div>
            <button type="button" onClick={() => void this.hardReload()} className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:opacity-90">
              {chunkError ? <RefreshCw size={16} /> : <RotateCcw size={16} />}
              {chunkError ? "Tap to load fresh version" : "Reload Page"}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
