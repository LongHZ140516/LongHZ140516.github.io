import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { blogHref } from "../content/blogUtils";
import {
  filterBlogs,
  filterProjects,
  filterPublications,
} from "../content/collectionUtils";
import { thumbnailUrl } from "../content/contentUtils";
import { siteContent } from "../content/loadContent";

const { blogs, projects, publications } = siteContent;

function getResults(query: string) {
  const filter = { query, topic: "" };
  return [
    ...filterPublications(publications, { ...filter, year: "" }).map(
      (paper) => ({
        href: paper.paperUrl,
        title: paper.title,
        image: paper.image,
        meta: paper.venue,
      }),
    ),
    ...filterProjects(projects, filter).map((project) => ({
      href: project.link,
      title: project.name,
      image: project.image,
      meta: "Project",
    })),
    ...filterBlogs(blogs, { ...filter, category: "" }).map((post) => ({
      href: blogHref(post.slug),
      title: post.title,
      image: post.cover,
      meta: post.category,
    })),
  ];
}

export function SiteSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const results = open ? getResults(query) : [];
  const modifier =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform)
      ? "⌘"
      : "Ctrl ";

  useEffect(() => {
    const el = dialog.current!;
    if (open) {
      el.showModal();
      input.current?.focus();
    } else {
      el.close();
      setQuery("");
    }
  }, [open]);

  useEffect(() => {
    const toggle = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", toggle);
    return () => window.removeEventListener("keydown", toggle);
  }, []);

  function navigate(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (!["Enter", "ArrowDown", "ArrowUp"].includes(event.key)) return;
    const links = Array.from(event.currentTarget.querySelectorAll("a"));
    if (!links.length || event.target instanceof HTMLButtonElement) return;
    if (event.key === "Enter" && event.target === input.current) {
      event.preventDefault();
      links[0].click();
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const index = links.findIndex((link) => link === event.target);
    const next = index + (event.key === "ArrowDown" ? 1 : -1);
    (links[next] ?? input.current)?.focus();
  }

  return (
    <>
      <button
        className="icon-button search-trigger"
        type="button"
        aria-label={`Search site (${modifier}K)`}
        aria-keyshortcuts="Meta+k Control+k"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <MagnifyingGlass size={18} aria-hidden="true" />
        <kbd>{modifier}K</kbd>
      </button>
      <dialog
        className="site-search"
        ref={dialog}
        aria-label="Search site"
        onKeyDown={navigate}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="search-content">
          <div className="search-heading">
            <h2>Search</h2>
            <span aria-hidden="true" />
            <button
              type="button"
              className="icon-button"
              aria-label="Close search"
              onClick={() => setOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="search-input">
            <MagnifyingGlass size={20} aria-hidden="true" />
            <input
              ref={input}
              type="search"
              placeholder="Title, author or topic"
              aria-label="Search papers, projects and posts"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <kbd>Esc</kbd>
          </div>
          <p role="status">
            {results.length === 0
              ? "No matches. Try a title, author or topic."
              : query.trim()
                ? `${results.length} result${results.length === 1 ? "" : "s"}`
                : "Publications, projects and posts"}
          </p>
          <div className="search-results" key={query}>
            {results.map(({ href, image, title, meta }) => {
              const external = href.startsWith("https://");
              const Arrow = external ? ArrowUpRight : ArrowRight;
              return (
                <a
                  key={href}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noreferrer" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {image && (
                    <img
                      src={thumbnailUrl(image)}
                      alt=""
                      width="76"
                      height="44"
                      loading="lazy"
                    />
                  )}
                  <span>
                    <small>{meta}</small>
                    {title}
                  </span>
                  <Arrow aria-hidden="true" size={17} />
                </a>
              );
            })}
          </div>
        </div>
      </dialog>
    </>
  );
}
