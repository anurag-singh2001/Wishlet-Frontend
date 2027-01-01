import React from "react";
import { hasDevanagari, splitRuns } from "./devanagari";
import type { StoryFontWeight } from "./fonts";
import type { HindiShaper } from "./hindi-shaper";

interface StoryTextStyle {
  /** First family of the text around the Hindi. */
  family: string;
  weight: StoryFontWeight;
  size: number;
  lineHeight: number;
  color: string;
  /** Width of the text area: a longer Hindi word cannot break, so it is drawn smaller. */
  maxWidth: number;
  /** "left" for a left-aligned card; lines are centred otherwise. */
  align?: "center" | "left";
}

/** Room around a word, in font sizes, for marks that reach past the line. */
const PAD = 0.5;

function HindiRun({
  text,
  shaper,
  style: { family, weight, size, lineHeight, color, maxWidth },
}: {
  text: string;
  shaper: HindiShaper;
  style: StoryTextStyle;
}): React.ReactElement {
  const run = shaper.shape(text, size, weight);
  const pad = Math.round(size * PAD);
  const fit = Math.min(1, maxWidth / run.width);
  const width = Math.ceil(run.width * fit) + pad * 2;
  const height = Math.round(size * lineHeight) + pad * 2;
  const y = pad + shaper.baseline(family, size, lineHeight);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g fill="${color}" transform="translate(${pad} ${y}) scale(${fit})">${run.svg}</g></svg>`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`data:image/svg+xml,${encodeURIComponent(svg)}`}
      alt=""
      width={width}
      height={height}
      style={{ margin: -pad }}
    />
  );
}

/**
 * Text for a share image. Without Hindi letters it is the plain string. With them, each word is
 * its own box so lines still wrap, and the Hindi parts are drawn as joined shapes.
 */
export function storyText(
  text: string,
  shaper: HindiShaper | undefined,
  style: StoryTextStyle,
): React.ReactNode {
  if (!shaper || !hasDevanagari(text)) return text;
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      {text.split("\n").map((line, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: style.align === "left" ? "flex-start" : "center",
            columnGap: Math.round(style.size * 0.25),
            minHeight: Math.round(style.size * style.lineHeight),
          }}
        >
          {line
            .split(/\s+/)
            .filter(Boolean)
            .map((word, j) => (
              <div key={j} style={{ display: "flex" }}>
                {splitRuns(word).map((run, k) =>
                  hasDevanagari(run) ? (
                    <HindiRun key={k} text={run} shaper={shaper} style={style} />
                  ) : (
                    <span key={k}>{run}</span>
                  ),
                )}
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}
