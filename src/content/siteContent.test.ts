import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "./frontmatter";
import type { BlogPost, Interest, Profile, Publication } from "./types";

const contentRoot = join(process.cwd(), "src/content");

function readMarkdown<T>(path: string): T {
  return parseFrontmatter<T>(readFileSync(path, "utf8")).data;
}

function markdownCount(directory: string): number {
  return readdirSync(join(contentRoot, directory)).filter((file) =>
    file.endsWith(".md"),
  ).length;
}

function readMarkdownDirectory<T>(directory: string): T[] {
  return readdirSync(join(contentRoot, directory))
    .filter((file) => file.endsWith(".md"))
    .map((file) => readMarkdown<T>(join(contentRoot, directory, file)));
}

describe("site content", () => {
  it("keeps the requested academic collections populated", () => {
    expect(markdownCount("publications")).toBeGreaterThanOrEqual(12);
    expect(markdownCount("projects")).toBeGreaterThanOrEqual(3);
  });

  it("preserves the latest publication and acceptance metadata", () => {
    const publications = readMarkdownDirectory<Publication>("publications");

    expect(publications).toContainEqual(
      expect.objectContaining({
        title: "GenClaw: Code-Driven Agentic Image Generation",
        venue: "ICLR 2027",
        openReviewUrl: "https://openreview.net/forum?id=ZYd6gDOSER",
        paperUrl: "https://arxiv.org/abs/2605.30248",
        githubUrl: "https://github.com/yejy53/GenClaw",
      }),
    );
    expect(publications).toContainEqual(
      expect.objectContaining({
        title: "Editable Visual Design",
        venue: "arXiv 2026",
        paperUrl: "https://arxiv.org/abs/2609.04034",
        githubUrl: "https://github.com/yejy53/Editable-Design",
        date: "2026-09-03",
      }),
    );
    expect(publications).toContainEqual(
      expect.objectContaining({
        title:
          "Harnessing the Power of Synthetic Data for Improved Image Generation",
        venue: "AAAI 2027",
        openReviewUrl: "https://openreview.net/forum?id=JMomrtda3S",
        paperUrl: "https://arxiv.org/abs/2508.09987",
      }),
    );
    const { news } = readMarkdown<Profile>(
      join(contentRoot, "profile/about.md"),
    );
    for (const item of news.filter((entry) => entry.venue)) {
      const venue = [item.venue, item.distinction].filter(Boolean).join(" ");
      expect(publications).toContainEqual(
        expect.objectContaining({ title: item.title, venue }),
      );
    }
    for (const publication of publications.filter(
      (paper) => paper.openReviewUrl,
    )) {
      expect(news).toContainEqual(
        expect.objectContaining({
          title: publication.title,
          venue: publication.venue,
          href: publication.openReviewUrl,
        }),
      );
    }
    expect(
      publications.find((publication) =>
        publication.title.startsWith("Mind-Brush:"),
      )?.venue,
    ).toBe("SIGGRAPH Asia 2026");
    expect(
      publications.find((publication) =>
        publication.title.startsWith("RealGen:"),
      )?.venue,
    ).toBe("ECCV 2026 Oral");
  });

  it("links each research interest to papers using tags from the collection", () => {
    const { researchInterests } = readMarkdown<Profile>(
      join(contentRoot, "profile/about.md"),
    );
    const publications = readMarkdownDirectory<Publication>("publications");
    const tags = new Set(publications.flatMap((paper) => paper.tags));

    for (const interest of researchInterests) {
      expect(interest.tags.length).toBeGreaterThan(0);
      expect(interest.tags.every((tag) => tags.has(tag))).toBe(true);
    }
  });

  it("shows the Tencent internship timeline", () => {
    const profile = readMarkdown<Profile>(
      join(contentRoot, "profile/about.md"),
    );

    expect(profile.affiliations).toContainEqual(
      expect.objectContaining({
        kind: "work",
        organization: "Tencent Hunyuan LLM",
        role: "Research Intern",
        period: "2026.08 - Present",
      }),
    );
    expect(profile.affiliations).toContainEqual(
      expect.objectContaining({
        kind: "work",
        organization: "Tencent Hunyuan3D",
        period: "2026.05 - 2026.08",
        mentors: expect.arrayContaining([
          expect.objectContaining({
            name: "Yang Li",
            href: "https://yang-l1.github.io/",
          }),
          expect.objectContaining({ name: "Chunchao Guo" }),
        ]),
      }),
    );
    expect(profile.affiliations).toContainEqual(
      expect.objectContaining({
        organization: "Sun Yat-sen University",
        role: "M.S. in Remote Sensing Science and Technology",
        mentors: [
          {
            name: "Yiping Chen",
            href: "https://scholar.google.com/citations?user=e9lv2fUAAAAJ&hl=en",
          },
        ],
      }),
    );
  });

  it("keeps email as a single hero action and exposes useful profile links", () => {
    const profile = readMarkdown<Profile>(
      join(contentRoot, "profile/about.md"),
    );

    expect(profile.profileNotes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ icon: "education" }),
        expect.objectContaining({ icon: "development" }),
        expect.objectContaining({ icon: "culture" }),
      ]),
    );
    expect(profile.aboutHeading).toBe("Words mean nothing without action.");
    expect(profile.aboutBody).toContain(
      "never let reflection become an excuse for inaction",
    );
    expect(
      profile.socials.find((social) => social.kind === "email")?.primary,
    ).not.toBe(true);
    expect(profile.socials).toContainEqual(
      expect.objectContaining({
        kind: "website",
        href: "https://serein-six.vercel.app/about",
        primary: true,
      }),
    );
    expect(profile.socials).toContainEqual(
      expect.objectContaining({
        kind: "music",
        href: "https://music.163.com/#/user/home?id=305616045",
        primary: true,
      }),
    );
  });

  it("loads scalable interest galleries from Markdown", () => {
    const interests = readMarkdownDirectory<Interest>("interests");
    const itemCounts = Object.fromEntries(
      interests.map((interest) => [interest.name, interest.items.length]),
    );

    expect(Object.keys(itemCounts)).toEqual(
      expect.arrayContaining(["Anime", "K-pop", "Games"]),
    );

    const imageSources = interests.flatMap((interest) =>
      interest.items.map((item) => item.image),
    );

    for (const interest of interests) {
      expect(interest.duration).toBeGreaterThan(0);
      expect(interest.items.length).toBeGreaterThan(0);
      expect(
        interest.items.every(
          (item) =>
            item.image.startsWith("https://") ||
            item.image.startsWith("local:"),
        ),
      ).toBe(true);
    }

    expect(imageSources.some((image) => image.startsWith("local:"))).toBe(true);
    for (const image of imageSources.filter((source) =>
      source.startsWith("local:"),
    )) {
      expect(
        existsSync(
          join(
            process.cwd(),
            "src/assets/interests",
            image.slice("local:".length),
          ),
        ),
      ).toBe(true);
    }
  });

  it("keeps blog articles portable and their local figures available", () => {
    type BlogFrontmatter = Omit<BlogPost, "slug" | "readingMinutes">;
    const blogDirectory = join(contentRoot, "blogs");
    const filenames = readdirSync(blogDirectory).filter((file) =>
      file.endsWith(".md"),
    );

    expect(filenames.length).toBeGreaterThan(0);

    for (const filename of filenames) {
      expect(filename).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/);
      const source = readFileSync(join(blogDirectory, filename), "utf8");
      const article = parseFrontmatter<BlogFrontmatter>(source);

      expect(article.data.title).toBeTruthy();
      expect(article.data.summary).toBeTruthy();
      expect(article.data.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.data.tags.length).toBeGreaterThan(0);
      expect(article.body).toMatch(/^\S/);

      const localFigurePaths = Array.from(
        article.body.matchAll(/!\[[^\]]*\]\((\/assets\/[^)\s]+)\)/g),
        (match) => match[1],
      );

      for (const figurePath of localFigurePaths) {
        expect(
          existsSync(join(process.cwd(), "public", figurePath.slice(1))),
        ).toBe(true);
      }

      if (article.data.cover?.startsWith("/assets/")) {
        expect(
          existsSync(
            join(process.cwd(), "public", article.data.cover.slice(1)),
          ),
        ).toBe(true);
      }
    }
  });
});
