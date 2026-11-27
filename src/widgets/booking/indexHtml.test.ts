import { describe, expect, it } from "vitest";
import {
  prepareBookingIndexHtml,
  stripRuntimeCrossOrigin,
  stripSameOriginCrossorigin,
} from "./indexHtml";

const built = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <script type="module" crossorigin src="/assets/index-CsCfgzPx.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-Df79dxTK.css">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;

describe("stripSameOriginCrossorigin", () => {
  it("drops crossorigin from the page script and stylesheet", () => {
    const html = stripSameOriginCrossorigin(built);
    expect(html).toContain('src="/assets/index-CsCfgzPx.js"');
    expect(html).toContain('href="/assets/index-Df79dxTK.css"');
    expect(html).not.toMatch(/<(script|link)\b[^>]*\scrossorigin/i);
  });

  it("leaves an image tag alone", () => {
    const html = stripSameOriginCrossorigin(
      '<img crossorigin src="/assets/cert-abc.jpg">'
    );
    expect(html).toContain("<img crossorigin");
  });
});

describe("prepareBookingIndexHtml", () => {
  it("keeps the hashed script name and adds no cache script", () => {
    const html = prepareBookingIndexHtml(built);
    expect(html).toContain('src="/assets/index-CsCfgzPx.js"');
    expect(html).toContain('href="/assets/index-Df79dxTK.css"');
    expect(html).not.toMatch(/<(script|link)\b[^>]*\scrossorigin/i);
    expect(html).not.toContain("bk-build");
    expect(html).not.toContain("bk-fresh-check");
    expect(html).not.toContain("version.json");
    expect(html).not.toMatch(/cache-control/i);
  });
});

describe("stripRuntimeCrossOrigin", () => {
  it("drops the CORS flag Vite adds when it preloads the script", () => {
    const source =
      'j.rel=re?"stylesheet":Of,re||(j.as="script"),j.crossOrigin="",j.href=X';
    expect(stripRuntimeCrossOrigin(source)).toBe(
      'j.rel=re?"stylesheet":Of,re||(j.as="script"),j.href=X'
    );
  });
});
