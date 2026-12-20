import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, FileText, FolderKanban, Image, Mail } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/hooks/usePageMeta";

const quickLinks = [
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Resume", href: "/resume", icon: FileText },
  { label: "Gallery", href: "/gallery", icon: Image },
  { label: "Contact", href: "/contact", icon: Mail },
];

const NotFound = () => {
  const location = useLocation();

  usePageMeta({
    title: "Page Not Found",
    description: "The page you are looking for does not exist.",
    path: location.pathname,
    noIndex: true,
  });

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <div className="w-full max-w-2xl mx-auto px-6 flex-1 flex flex-col">
          <Navigation />

          <main className="flex-1 flex flex-col justify-center py-12 sm:py-16">
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                  Error 404
                </p>
                <h1 className="text-3xl sm:text-4xl font-serif font-semibold tracking-tight">
                  Page not found
                </h1>
                <p className="text-muted-foreground leading-relaxed max-w-md">
                  Sorry, I couldn't find{" "}
                  <code className="text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-foreground break-all">
                    {location.pathname}
                  </code>
                  . It may have been moved, renamed, or never existed.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="sm" className="gap-2">
                  <Link to="/">
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Home</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="gap-2">
                  <Link to="/projects">
                    <span>Explore Projects</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="pt-6 border-t border-border">
                <p className="text-xs text-muted-foreground mb-3">Or jump directly to</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {quickLinks.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="flex items-center gap-2 p-3 rounded-lg bg-secondary/40 hover:bg-secondary border border-border/60 text-sm text-foreground transition-colors"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </PageTransition>
  );
};

export default NotFound;
