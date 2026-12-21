import { useEffect, useRef, useState } from "react";
import { ArrowLineUp, List, Moon, Sun, X } from "@phosphor-icons/react";
import { initialsForName } from "../content/contentUtils";
import { SiteSearch } from "./SiteSearch";
import type { Theme } from "../content/types";

const navigation = [
  { label: "About", href: "#about" },
  { label: "Publications", href: "#publications" },
  { label: "Projects", href: "#projects" },
  { label: "Blog", href: "#blog" },
  { label: "Interests", href: "#interests" },
];

function getInitialTheme(): Theme {
  if (typeof document !== "undefined") {
    const savedTheme = document.documentElement.dataset.theme;

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
  }

  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

interface SiteHeaderProps {
  name: string;
  navigationRoot?: string;
  topHref?: string;
}

export function SiteHeader({
  name,
  navigationRoot = "",
  topHref = "#about",
}: SiteHeaderProps) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuButton = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(() => {
    if (!navigationRoot) return "#about";
    return "#" + window.location.pathname.split("/")[1];
  });

  useEffect(() => {
    if (navigationRoot) return;
    const sections = navigation.flatMap(({ href }) =>
      Array.from(document.querySelectorAll(href)),
    );
    let observer: IntersectionObserver;
    function trackSections() {
      observer?.disconnect();
      // The active section is the last one to pass the reading line under the header.
      const line = Math.min(150, window.innerHeight / 3);
      observer = new IntersectionObserver(
        () => {
          const current = sections.filter(
            (section) => section.getBoundingClientRect().top <= line,
          );
          setActive("#" + (current.at(-1)?.id ?? "about"));
        },
        { rootMargin: `0px 0px ${line - window.innerHeight}px 0px` },
      );
      sections.forEach((section) => observer.observe(section));
    }
    trackSections();
    window.addEventListener("resize", trackSections);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", trackSections);
    };
  }, [navigationRoot]);

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const syncTheme = () => setTheme(getInitialTheme());
    system.addEventListener("change", syncTheme);
    return () => system.removeEventListener("change", syncTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);

    try {
      localStorage.setItem("portfolio-theme", nextTheme);
    } catch {
      // The chosen theme still applies when storage is unavailable.
    }
  };

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (menuOpen && event.key === "Escape") {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <a
        className="brand-mark"
        href={navigationRoot || "#about"}
        onClick={() => setMenuOpen(false)}
      >
        <span className="brand-monogram">{initialsForName(name)}</span>{" "}
        <span className="brand-name">{name}</span>
        <span className="sr-only"> home</span>
      </a>

      <nav className="desktop-nav" aria-label="Primary navigation">
        {navigation.map((item) => (
          <a
            key={item.href}
            href={`${navigationRoot}${item.href}`}
            aria-current={active === item.href ? "location" : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="header-actions">
        {navigationRoot && (
          <a
            className="icon-button"
            href={topHref}
            aria-label="Back to top"
            title="Back to top"
          >
            <ArrowLineUp size={19} aria-hidden="true" />
          </a>
        )}
        <SiteSearch />
        <button
          className="icon-button"
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
        >
          {theme === "light" ? (
            <Moon size={19} weight="regular" aria-hidden="true" />
          ) : (
            <Sun size={19} weight="regular" aria-hidden="true" />
          )}
        </button>
        <button
          ref={menuButton}
          className="icon-button menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((current) => !current)}
        >
          {menuOpen ? (
            <X size={20} weight="regular" aria-hidden="true" />
          ) : (
            <List size={20} weight="regular" aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        id="mobile-navigation"
        inert={!menuOpen}
        className={`mobile-nav${menuOpen ? " mobile-nav--open" : ""}`}
        aria-label="Mobile navigation"
      >
        {navigation.map((item) => (
          <a
            key={item.href}
            href={`${navigationRoot}${item.href}`}
            aria-current={active === item.href ? "location" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
