import { Mail, Github, Linkedin, Instagram, Coffee } from "lucide-react";
import { Link } from "react-router-dom";
import signatureImage from "@/assets/signature.png";
import { PROFILE, XIcon } from "@/data/profile";

const Footer = () => {
  return (
    <footer className="py-8 border-t border-border mt-8 space-y-5">
      {/* Secondary Quick Links */}
      <div className="flex flex-wrap items-center justify-between gap-y-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-4 flex-wrap">
          <Link
            to="/private-academy"
            className="hover:text-foreground transition-colors"
          >
            Private Academy
          </Link>
          <span className="text-border">•</span>
          <Link
            to="/support"
            className="hover:text-foreground transition-colors flex items-center gap-1"
          >
            <span>Support</span>
            <Coffee size={12} className="text-amber-500" />
          </Link>
        </div>

        <span className="text-xs text-muted-foreground/80">
          © {new Date().getFullYear()} Karan Gholap
        </span>
      </div>

      {/* Main footer line */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <img 
          src={signatureImage} 
          alt="Karan Signature" 
          className="h-8 sm:h-9 opacity-80 dark:invert"
        />
        <div className="flex items-center gap-4 sm:gap-5 flex-wrap justify-center">
          <a
            href={`mailto:${PROFILE.email}`}
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label="Email"
          >
            <Mail size={18} />
          </a>
          <a
            href={PROFILE.social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label="GitHub"
          >
            <Github size={18} />
          </a>
          <a
            href={PROFILE.social.x}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label="X (Twitter)"
          >
            <XIcon size={18} />
          </a>
          <a
            href={PROFILE.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label="LinkedIn"
          >
            <Linkedin size={18} />
          </a>
          <a
            href={PROFILE.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label="Instagram"
          >
            <Instagram size={18} />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
