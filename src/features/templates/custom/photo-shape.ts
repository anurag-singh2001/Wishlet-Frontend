import type { PhotoShapeId } from "./theme";

interface PhotoShape {
  /** Tailwind classes of the paper frame and the picture on the card. */
  frame: string;
  picture: string;
}

export const PHOTO_SHAPES: Record<PhotoShapeId, PhotoShape> = {
  square: { frame: "rounded-[20px] p-2.5", picture: "rounded-xl" },
  circle: { frame: "rounded-full p-2.5", picture: "rounded-full" },
  polaroid: { frame: "rounded-[4px] p-3 pb-12", picture: "rounded-[2px]" },
  // Percentages: a "full" radius would make the browser shrink the bottom corners to nothing.
  arch: {
    frame: "rounded-t-[50%] rounded-b-[20px] p-2.5",
    picture: "rounded-t-[50%] rounded-b-xl",
  },
};
