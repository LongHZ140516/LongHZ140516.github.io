import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Code,
  Cube,
  EnvelopeSimple,
  Eye,
  GithubLogo,
  GlobeSimple,
  GraduationCap,
  ImageSquare,
  MusicNotesSimple,
  Quotes,
  Robot,
  Student,
  TelevisionSimple,
  XLogo,
  type Icon,
} from "@phosphor-icons/react";
import { Opening } from "./components/Opening";
import { Collage } from "./components/collage/Collage";
import { BlogCard } from "./components/BlogCard";
import { InterestGallery } from "./components/InterestGallery";
import { PaginatedGrid } from "./components/PaginatedGrid";
import { ProjectCard } from "./components/ProjectCard";
import { PublicationPoster } from "./components/PublicationPoster";
import { RecentUpdates } from "./components/RecentUpdates";
import { SiteHeader } from "./components/SiteHeader";
import { useResponsivePageSize } from "./components/useResponsivePageSize";
import { blogSlugFromPath, blogPageFromSearch } from "./content/blogUtils";
import { collectionRouteFromPath } from "./content/collectionUtils";
import { assetUrl, initialsForName } from "./content/contentUtils";
import { siteContent } from "./content/loadContent";
import type {
  ProfileNote,
  ResearchInterest,
  SocialKind,
  SocialLink,
} from "./content/types";

const { profile, publications, projects, blogs, interests } = siteContent;
const [firstName, ...familyName] = profile.name.split(" ");

const BlogArticlePage = lazy(() => import("./components/BlogArticlePage"));
const CollectionGalleryPage = lazy(
  () => import("./components/CollectionGalleryPage"),
);

const socialIcons = {
  scholar: GraduationCap,
  github: GithubLogo,
  email: EnvelopeSimple,
  x: XLogo,
  bilibili: TelevisionSimple,
  music: MusicNotesSimple,
  website: GlobeSimple,
} satisfies Record<SocialKind, Icon>;

const researchIcons = {
  cube: Cube,
  eye: Eye,
  image: ImageSquare,
  agent: Robot,
} satisfies Record<ResearchInterest["icon"], Icon>;

const profileNoteIcons = {
  education: Student,
  development: Code,
  culture: MusicNotesSimple,
} satisfies Record<ProfileNote["icon"], Icon>;

function InlineIcon({
  component: IconComponent,
  size = 17,
}: {
  component: Icon;
  size?: number;
}) {
  return <IconComponent size={size} weight="regular" aria-hidden="true" />;
}

function externalLinkAttributes(href: string) {
  return href.startsWith("mailto:")
    ? {}
    : { target: "_blank" as const, rel: "noreferrer" };
}

function SocialIconLink({ social }: { social: SocialLink }) {
  return (
    <a
      className="social-icon-link"
      href={social.href}
      {...externalLinkAttributes(social.href)}
      aria-label={social.label}
    >
      <InlineIcon component={socialIcons[social.kind]} size={20} />
      <span className="social-icon-tooltip" aria-hidden="true">
        {social.label}
      </span>
    </a>
  );
}

export default function App() {
  const [topic, setTopic] = useState<ResearchInterest | null>(null);
  const papers = topic
    ? publications.filter((paper) =>
        paper.tags.some((tag) => topic.tags.includes(tag)),
      )
    : publications;
  const primarySocials = profile.socials.filter((social) => social.primary);
  const publicationPageSize = useResponsivePageSize(
    "--publication-columns",
    "--publication-rows",
    12,
  );
  const projectPageSize = useResponsivePageSize(
    "--project-columns",
    "--project-rows",
    3,
  );
  const blogPageSize = useResponsivePageSize(
    "--blog-columns",
    "--blog-rows",
    3,
  );
  const blogSlug = blogSlugFromPath(window.location.pathname);
  const collectionRoute = collectionRouteFromPath(window.location.pathname);
  const blogPost = blogs.find((post) => post.slug === blogSlug);
  const isBlogPage = blogSlug !== null;
  const isCollectionPage = collectionRoute !== null;
  const isHomePage = !isBlogPage && !isCollectionPage;
  const homeBlogPage = blogPageFromSearch(window.location.search);

  useEffect(() => {
    if (!isHomePage || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("printed");
          observer.unobserve(target);
        }
      },
      { threshold: 0.15 },
    );
    const headings = document.querySelectorAll(
      ".section-heading h2, .interest-label, .profile-detail h2, .news-heading h2",
    );
    headings.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [isHomePage]);

  useLayoutEffect(() => {
    if (!isHomePage || !window.location.hash) {
      return;
    }

    const target = document.getElementById(window.location.hash.slice(1));

    if (!target) {
      return;
    }

    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    target.scrollIntoView({ block: "start" });
    const frame = window.requestAnimationFrame(() => {
      root.style.scrollBehavior = previousScrollBehavior;
    });

    return () => {
      window.cancelAnimationFrame(frame);
      root.style.scrollBehavior = previousScrollBehavior;
    };
  }, [homeBlogPage, isHomePage]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader
        name={profile.name}
        navigationRoot={isHomePage ? "" : "/"}
        topHref={
          isBlogPage
            ? "#article-top"
            : isCollectionPage
              ? "#archive-top"
              : "#about"
        }
      />

      <main id="main">
        {isBlogPage ? (
          <Suspense
            fallback={
              <section
                className="article-route-loading page-shell"
                aria-label="Loading article page"
              >
                <span />
                <span />
                <span />
              </section>
            }
          >
            <BlogArticlePage
              post={blogPost}
              posts={blogs}
              returnSearch={window.location.search}
              slug={blogSlug}
            />
          </Suspense>
        ) : collectionRoute ? (
          <Suspense
            fallback={
              <section
                className="article-route-loading page-shell"
                aria-label="Loading archive page"
              >
                <span />
                <span />
                <span />
              </section>
            }
          >
            <CollectionGalleryPage
              blogs={blogs}
              highlightedAuthor={profile.name}
              kind={collectionRoute}
              projects={projects}
              publications={publications}
            />
          </Suspense>
        ) : (
          <>
            <section className="hero page-shell" id="about">
              <div className="hero-intro">
                <div className="intro-id">
                  <img
                    src={assetUrl(profile.avatar)}
                    alt={profile.avatarAlt}
                    width="64"
                    height="64"
                    fetchPriority="high"
                  />
                  <div>
                    <p className="eyebrow">{profile.role}</p>
                    <p className="intro-alias">
                      {profile.alias} <span>/</span> {profile.location}
                    </p>
                  </div>
                </div>
                <h1 aria-label={profile.name}>
                  <span className="given">
                    {firstName}
                    <Opening alias={profile.alias} name={profile.name} />
                  </span>{" "}
                  <span className="family">{familyName.join(" ")}</span>
                </h1>
                <p className="hero-bio">{profile.bio}</p>
                <div className="hero-controls">
                  <div className="hero-actions">
                    <a
                      className="button button--primary"
                      href="#publications"
                      onClick={() => setTopic(null)}
                    >
                      Publications
                      <ArrowDown
                        size={17}
                        weight="regular"
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      className="button button--secondary"
                      href={
                        profile.socials.find((item) => item.kind === "email")
                          ?.href
                      }
                    >
                      Email
                      <EnvelopeSimple
                        size={17}
                        weight="regular"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                  <nav className="hero-socials" aria-label="Profile links">
                    {primarySocials.map((social) => (
                      <SocialIconLink key={social.label} social={social} />
                    ))}
                  </nav>
                </div>
              </div>
              <Collage />
            </section>

            <RecentUpdates items={profile.news} />

            <section
              className="profile-detail page-shell"
              aria-label="About me"
            >
              <div className="hero-about">
                <Quotes aria-hidden="true" size={32} weight="fill" />
                <h2>{profile.aboutHeading}</h2>
                <p>{profile.aboutBody}</p>
              </div>

              <div className="hero-focus">
                <h2>Research interests</h2>
                <div className="focus-grid">
                  {profile.researchInterests.map((interest) => (
                    <a
                      className="focus-item"
                      key={interest.label}
                      href="#publications"
                      onClick={() => setTopic(interest)}
                      aria-label={`Show publications on ${interest.label}`}
                    >
                      <span className="focus-icon">
                        <InlineIcon component={researchIcons[interest.icon]} />
                      </span>
                      {interest.label}
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
              <div className="hero-affiliations">
                <h2>Education &amp; experience</h2>
                {profile.affiliations.map((item) => (
                  <article
                    key={`${item.organization}-${item.role}-${item.period}`}
                  >
                    <div className="affiliation-logo" aria-hidden="true">
                      {item.logo ? (
                        <img src={assetUrl(item.logo)} alt="" />
                      ) : item.kind === "education" ? (
                        <Student size={22} weight="regular" />
                      ) : (
                        <Briefcase size={22} weight="regular" />
                      )}
                    </div>
                    <div>
                      <div className="affiliation-heading">
                        <h3>{item.organization}</h3>
                        <time>{item.period}</time>
                      </div>
                      <p>{item.role}</p>
                      {item.mentors?.length ? (
                        <p className="affiliation-mentors">
                          <span className="mentor-label">
                            {item.mentorLabel ?? "Mentors"}:
                          </span>{" "}
                          {item.mentors.map((mentor, index) => (
                            <span
                              className="affiliation-mentor-item"
                              key={mentor.name}
                            >
                              {index > 0 ? ", " : ""}
                              {mentor.href ? (
                                <a
                                  href={mentor.href}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {mentor.name}
                                </a>
                              ) : (
                                mentor.name
                              )}
                            </span>
                          ))}
                        </p>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
              <div className="profile-notes" aria-label="Personal notes">
                {profile.profileNotes.map((note) => (
                  <p className="profile-note" key={note.text}>
                    <span className="profile-note__icon">
                      <InlineIcon
                        component={profileNoteIcons[note.icon]}
                        size={15}
                      />
                    </span>
                    <span>{note.text}</span>
                  </p>
                ))}
              </div>
            </section>

            <section
              className="publication-section page-shell"
              id="publications"
            >
              <div className="section-heading section-heading--with-action">
                <div>
                  <h2>Publications</h2>
                  <p>
                    Peer-reviewed and preprint work across 3D vision, image
                    generation, visual reasoning, and remote sensing.
                  </p>
                </div>
                <a className="section-archive-link" href="/publications/">
                  View archive
                  <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                </a>
              </div>
              <div
                className="paper-filters"
                role="group"
                aria-label="Filter publications"
              >
                <button
                  type="button"
                  aria-pressed={!topic}
                  onClick={() => setTopic(null)}
                >
                  All ({publications.length})
                </button>
                {profile.researchInterests.map((interest) => (
                  <button
                    type="button"
                    key={interest.label}
                    aria-pressed={interest === topic}
                    onClick={() => setTopic(interest)}
                  >
                    {interest.label}
                  </button>
                ))}
              </div>
              <span className="sr-only" role="status">
                {papers.length} publications
              </span>
              {!papers.length && (
                <p>
                  No papers in this area yet. Select All to see the full
                  collection.
                </p>
              )}
              <PaginatedGrid
                key={topic?.label ?? "all"}
                ariaLabel="Publication pages"
                className="publication-grid"
                getKey={(publication) => publication.slug}
                itemLabel="publications"
                items={papers}
                pageSize={publicationPageSize}
                renderItem={(publication) => (
                  <PublicationPoster
                    publication={publication}
                    highlightedAuthor={profile.name}
                  />
                )}
              />
            </section>

            <section className="project-section page-shell" id="projects">
              <div className="section-heading section-heading--with-action">
                <div>
                  <h2>Projects</h2>
                  <p>
                    Open-source tools and experiments that turn research
                    workflows into reusable systems.
                  </p>
                </div>
                <a className="section-archive-link" href="/projects/">
                  View archive
                  <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                </a>
              </div>
              <PaginatedGrid
                ariaLabel="Project pages"
                className="project-grid"
                getKey={(project) => project.slug}
                itemLabel="projects"
                items={projects}
                pageSize={projectPageSize}
                renderItem={(project) => <ProjectCard project={project} />}
              />
            </section>

            <section className="blog-section page-shell" id="blog">
              <div className="section-heading section-heading--with-action">
                <div>
                  <h2>Blog</h2>
                  <p>
                    Notes on research, building, and the ideas that become
                    clearer through writing.
                  </p>
                </div>
                <a className="section-archive-link" href="/blog/">
                  View archive
                  <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                </a>
              </div>
              <PaginatedGrid
                ariaLabel="Blog pages"
                className="blog-grid"
                getKey={(post) => post.slug}
                itemLabel="articles"
                initialPage={homeBlogPage}
                items={blogs}
                pageSize={blogPageSize}
                renderItem={(post, { page }) => (
                  <BlogCard post={post} returnPage={page} />
                )}
              />
            </section>

            <section className="interest-section page-shell" id="interests">
              <div className="section-heading">
                <h2>Interests</h2>
                <p>
                  A visual shelf of the animation, music, and games I return to.
                </p>
              </div>
              <div className="interest-gallery">
                {interests.map((interest) => (
                  <InterestGallery key={interest.slug} interest={interest} />
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="page-shell footer-layout">
          <div className="footer-identity">
            <span className="brand-monogram" aria-hidden="true">
              {initialsForName(profile.name)}
            </span>
            <p>
              {profile.name}. {profile.footerBio}
            </p>
          </div>
          <nav className="footer-links" aria-label="Footer links">
            {profile.socials.map((social) => (
              <SocialIconLink key={social.label} social={social} />
            ))}
          </nav>
          <a
            className="social-icon-link footer-top-link"
            href={
              isBlogPage
                ? "#article-top"
                : isCollectionPage
                  ? "#archive-top"
                  : "#about"
            }
            aria-label="Back to top"
          >
            <ArrowUp size={17} weight="regular" aria-hidden="true" />
            <span className="social-icon-tooltip" aria-hidden="true">
              Back to top
            </span>
          </a>
        </div>
      </footer>
    </>
  );
}
