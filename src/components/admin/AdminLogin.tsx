import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import Navigation from "@/components/Navigation";
import PageTransition from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminLoginProps {
  email: string;
  password: string;
  authLoading: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const AdminLogin = ({
  email,
  password,
  authLoading,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AdminLoginProps) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <div className="w-full max-w-2xl mx-auto px-6 flex-1 flex flex-col">
          <Navigation />

          <main className="flex-1 flex flex-col justify-center items-center py-12 sm:py-16">
            <div className="w-full max-w-sm space-y-6 text-left">
              <div className="space-y-3">
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                  Admin Access
                </p>
                <h1 className="text-3xl sm:text-4xl font-serif font-semibold tracking-tight">
                  Sign in
                </h1>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  Enter your credentials to manage projects, resume details, and messages.
                </p>
              </div>

              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-email"
                    className="text-xs font-medium text-foreground"
                  >
                    Email
                  </label>
                  <Input
                    id="admin-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-password"
                    className="text-xs font-medium text-foreground"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => onPasswordChange(e.target.value)}
                      autoComplete="current-password"
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <Button type="submit" size="sm" className="w-full gap-2" disabled={authLoading}>
                    {authLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <span>Sign in</span>
                    )}
                  </Button>
                </div>
              </form>

              <div className="pt-6 border-t border-border">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                >
                  <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                  <span>Back to Home</span>
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    </PageTransition>
  );
};

export default AdminLogin;
