import React from "react";
import { stickerHeights } from "../custom/drawings/stickers";
import type { CustomTheme } from "../custom/theme";
import { stickerImage } from "./custom-canvas-sticker";

interface ImageStickersProps {
  theme: CustomTheme;
  colours: { accent: string; soft: string };
  /** Height of the chosen sticker at the middle size. */
  height: number;
  maxWidth: number;
  /** Distance of the corner stickers from the edges. */
  inset: number;
}

const picture = (image: ReturnType<typeof stickerImage>, key: number): React.ReactElement => (
  // eslint-disable-next-line @next/next/no-img-element
  <img key={key} src={image.src} alt="" width={image.width} height={image.height} />
);

function images({ theme, colours, height, maxWidth }: ImageStickersProps): React.ReactElement[] {
  return stickerHeights(theme.sticker, theme.stickerPlace, height, maxWidth, 24).map((h, i) =>
    picture(stickerImage(theme.sticker, colours, h), i),
  );
}

/** One sticker or a row of three, above the heading of a share image. */
export function ImageStickerRow(props: ImageStickersProps): React.ReactElement {
  return <div style={{ display: "flex", alignItems: "center", gap: 24 }}>{images(props)}</div>;
}

/** The four corner stickers of a share image. */
export function imageCorners(
  props: ImageStickersProps,
  /** The reveal stage of the story video. */
  style?: React.CSSProperties,
): React.ReactElement[] {
  const { inset } = props;
  const places: React.CSSProperties[] = [
    { left: inset, top: inset },
    { right: inset, top: inset },
    { left: inset, bottom: inset },
    { right: inset, bottom: inset },
  ];
  return images(props).map((image, i) => (
    <div key={i} style={{ position: "absolute", display: "flex", ...places[i], ...style }}>
      {image}
    </div>
  ));
}
