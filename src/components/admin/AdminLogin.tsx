import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";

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
  return (
    <PageTransition>
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full flex-grow flex flex-col justify-center items-center py-12 sm:py-20">
          <div className="w-full max-w-md bg-secondary/30 border border-border p-5 sm:p-8 rounded-xl shadow-xl backdrop-blur-sm">
            <div className="flex flex-col items-center gap-2 mb-6">
              <div className="p-3 bg-primary/10 rounded-full text-primary">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold">Admin Dashboard Log In</h1>
              <p className="text-sm text-muted-foreground text-center">
                Sign in to access your portfolio control panel.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="text-xs font-semibold text-muted-foreground mb-1 block"
                >
                  Email Address
                </label>
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  placeholder="karan@example.com"
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="admin-password"
                  className="text-xs font-semibold text-muted-foreground mb-1 block"
                >
                  Password
                </label>
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <Button type="submit" className="w-full mt-2" disabled={authLoading}>
                {authLoading ? "Authenticating..." : "Access Admin Panel"}
              </Button>
            </form>
          </div>
        </div>
        <div className="w-full max-w-2xl mx-auto px-6">
          <Footer />
        </div>
      </div>
    </PageTransition>
  );
};

export default AdminLogin;
