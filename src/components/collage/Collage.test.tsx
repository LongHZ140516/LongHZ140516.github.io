import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Collage } from "./Collage";

describe("interest collage", () => {
  it("renders artwork and a working gallery link before WebGL loads", () => {
    const html = renderToStaticMarkup(<Collage />);
    expect(html).toContain('src="/assets/collage/anime.webp"');
    expect(html).toContain('href="#picks-anime"');
    expect(html).toContain("Kana Arima");
    for (const name of ["crt", "half", "closed", "blink", "wink"]) {
      expect(existsSync(`public/assets/collage/kana-${name}.webp`)).toBe(true);
    }
    expect(existsSync("public/assets/collage/orbit.webp")).toBe(true);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  });

  it("has a matching still and gallery for each channel", () => {
    for (const id of ["anime", "kpop", "games"]) {
      expect(existsSync(`public/assets/collage/${id}.webp`)).toBe(true);
      expect(existsSync(`src/content/interests/${id}.md`)).toBe(true);
    }
  });
});
