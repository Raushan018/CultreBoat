interface Asset {
  src: string;
  alt: string;
}
export const assets: Record<string, Asset> = {
  fashion: {
    src: "/images/fashion.webp",
    alt: "Fashion study in saturated red and orange",
  },
  object: {
    src: "/images/still.webp",
    alt: "Sculptural chrome form against blue",
  },
  food: { src: "/images/food.webp", alt: "Aperitif still life with citrus" },
  detail: {
    src: "/images/design.webp",
    alt: "An editorial study in green print and paper",
  },
  hotel: {
    src: "/images/hotel.webp",
    alt: "Warm terracotta hospitality interior",
  },
  studio: {
    src: "/images/studio.webp",
    alt: "Hands reviewing print proofs on a studio table",
  },
};
