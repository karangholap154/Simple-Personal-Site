import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { Activity, ArrowLeft, Briefcase, GraduationCap, LogOut, Mail } from "lucide-react";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import AdminLogin from "@/components/admin/AdminLogin";
import MessagesTab from "@/components/admin/MessagesTab";
import ProjectsTab from "@/components/admin/ProjectsTab";
import NowStatusTab from "@/components/admin/NowStatusTab";
import ResumeTab from "@/components/admin/ResumeTab";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Admin = () => {
  usePageMeta({
    title: "Admin",
    description: "Portfolio control panel.",
    path: "/admin",
    noIndex: true,
  });

  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || searchParams.get("redirectTo");

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("messages");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
      if (session && redirectPath && redirectPath.startsWith("/")) {
        navigate(redirectPath, { replace: true });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
      if (session && redirectPath && redirectPath.startsWith("/")) {
        navigate(redirectPath, { replace: true });
      }
    });

    return () => subscription.unsubscribe();
  }, [redirectPath, navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast({ title: "Logged in successfully!" });
      if (redirectPath && redirectPath.startsWith("/")) {
        navigate(redirectPath, { replace: true });
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast({
        title: "Authentication failed",
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({ title: "Logged out successfully" });
  };

  if (!session) {
    return (
      <AdminLogin
        email={email}
        password={password}
        authLoading={authLoading}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={handleAuth}
      />
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 w-full py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8 border-b border-border pb-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <Link
                  to="/"
                  className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors group"
                >
                  <ArrowLeft
                    size={13}
                    className="group-hover:-translate-x-0.5 transition-transform"
                  />
                  <span>Back to Site</span>
                </Link>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                <span>⚙️</span>
                <span className="truncate">Portfolio Control Panel</span>
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                Signed in as:{" "}
                <span className="text-foreground/80 font-mono">{session.user.email}</span>
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="flex items-center gap-1.5 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
              <TabsList className="bg-secondary/40 w-max sm:w-full justify-start border border-border p-1 gap-1 h-auto flex-nowrap">
                <TabsTrigger
                  value="messages"
                  className="flex items-center gap-1.5 shrink-0 text-xs sm:text-sm py-1.5 px-3"
                >
                  <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Messages</span>
                </TabsTrigger>
                <TabsTrigger
                  value="projects"
                  className="flex items-center gap-1.5 shrink-0 text-xs sm:text-sm py-1.5 px-3"
                >
                  <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Projects</span>
                </TabsTrigger>
                <TabsTrigger
                  value="now"
                  className="flex items-center gap-1.5 shrink-0 text-xs sm:text-sm py-1.5 px-3"
                >
                  <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500 shrink-0" />
                  <span>Now Status</span>
                </TabsTrigger>
                <TabsTrigger
                  value="resume"
                  className="flex items-center gap-1.5 shrink-0 text-xs sm:text-sm py-1.5 px-3"
                >
                  <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Resume Sections</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="messages" className="outline-none">
              <MessagesTab />
            </TabsContent>

            <TabsContent value="projects" className="outline-none">
              <ProjectsTab />
            </TabsContent>

            <TabsContent value="now" className="outline-none">
              <NowStatusTab />
            </TabsContent>

            <TabsContent value="resume" className="outline-none">
              <ResumeTab />
            </TabsContent>
          </Tabs>
        </div>
        <div className="w-full max-w-2xl mx-auto px-6">
          <Footer />
        </div>
      </div>
    </PageTransition>
  );
};

export default Admin;
