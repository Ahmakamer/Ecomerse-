import { useLocation } from "wouter";

export default function Footer() {
  const [, setLocation] = useLocation();

  return (
    <footer className="mt-auto border-t border-border/40 bg-gradient-to-b from-primary/5 via-background to-background backdrop-blur-sm">
      <div className="container mx-auto px-4 py-8 md:py-6">
        <nav className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8">
          <button
            className="text-sm md:text-base text-muted-foreground/90 hover:text-primary transition-colors py-2 md:py-0 hover:scale-105 transform duration-200"
            onClick={() => setLocation("/contact")}
          >
            Contact
          </button>
          <button
            className="text-sm md:text-base text-muted-foreground/90 hover:text-primary transition-colors py-2 md:py-0 hover:scale-105 transform duration-200"
            onClick={() => setLocation("/about")}
          >
            About Us
          </button>
          <button
            className="text-sm md:text-base text-muted-foreground/90 hover:text-primary transition-colors py-2 md:py-0 hover:scale-105 transform duration-200"
            onClick={() => setLocation("/terms")}
          >
            Terms of Use
          </button>
          <button
            className="text-sm md:text-base text-muted-foreground/90 hover:text-primary transition-colors py-2 md:py-0 hover:scale-105 transform duration-200"
            onClick={() => setLocation("/privacy")}
          >
            Privacy Policy
          </button>
        </nav>
        <div className="mt-6 text-center text-xs text-muted-foreground/75">
          © {new Date().getFullYear()} Ahmuko. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
