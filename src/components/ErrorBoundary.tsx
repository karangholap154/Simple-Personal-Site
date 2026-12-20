import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    isChunkError: false,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const message = error.message || "";
    const isChunkError =
      /loading chunk|failed to fetch dynamically imported module|importing a module script failed/i.test(
        message,
      );

    return { hasError: true, isChunkError };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Unhandled application error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, isChunkError: false });
    window.location.href = "/";
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-xl border border-border bg-secondary/30 p-6 text-center space-y-4">
          <div className="w-11 h-11 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-serif font-semibold">
              {this.state.isChunkError
                ? "A newer version is available"
                : "Something went wrong"}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {this.state.isChunkError
                ? "The page failed to load updated assets. Reload to fetch the latest version."
                : "An unexpected error occurred while rendering this page."}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            <Button onClick={this.handleReload} size="sm" className="gap-2">
              <RotateCw className="h-3.5 w-3.5" />
              Reload page
            </Button>
            <Button onClick={this.handleGoHome} variant="outline" size="sm">
              Go home
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
