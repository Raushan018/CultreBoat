export const site = {
  name: "Studio Current",
  origin:
    import.meta.env.VITE_SITE_ORIGIN ||
    "https://studio-current-fieldnotes.goodmockingbird32.chatgpt.site",
  email: "",
  socials: [] as { label: string; url: string }[],
  team: [] as { name: string; role: string }[],
  endpoint: import.meta.env.VITE_ENQUIRY_ENDPOINT || "",
};
export const filters = [
  "All",
  "Branding",
  "Campaigns",
  "Digital",
  "Social",
] as const;
export type Category = (typeof filters)[number];
export interface Project {
  slug: string;
  name: string;
  industry: string;
  categories: Category[];
  services: string[];
  image: string;
  second: string;
  brief: string;
  challenge: string;
  approach: string;
  deliverables: string[];
}
export const projects: Project[] = [
  {
    slug: "aftershift",
    name: "Aftershift",
    industry: "Fashion",
    categories: ["Campaigns", "Social"],
    services: ["Creative direction", "Campaign"],
    image: "fashion",
    second: "detail",
    brief:
      "Imagine a fashion label built around the hours after work. Give its first collection a visual voice.",
    challenge:
      "Express the energy of movement in a campaign that also works as a single still.",
    approach:
      "A punch of colour and an off-axis crop bring street-level energy into a precise editorial system.",
    deliverables: ["Campaign concept", "Art direction", "Social cutdowns"],
  },
  {
    slug: "soft-form",
    name: "Soft Form",
    industry: "Objects & interiors",
    categories: ["Branding", "Digital"],
    services: ["Brand identity", "Digital design"],
    image: "object",
    second: "studio",
    brief: "Build an identity for a collection of sculptural everyday objects.",
    challenge: "Give tactile pieces a distinct presence on a flat screen.",
    approach:
      "Quiet backdrops, close crops and a restrained wordmark allow silhouette and surface to lead.",
    deliverables: ["Positioning", "Identity toolkit", "Digital art direction"],
  },
  {
    slug: "table-theory",
    name: "Table Theory",
    industry: "Food & hospitality",
    categories: ["Branding", "Campaigns"],
    services: ["Brand strategy", "Communications"],
    image: "food",
    second: "object",
    brief: "Create a neighbourhood dining concept centred on the shared table.",
    challenge:
      "Translate the warmth of a meal into a recognisable identity before the first booking.",
    approach:
      "A generous typographic scale meets ingredient-led imagery and a conversational editorial voice.",
    deliverables: ["Brand narrative", "Menu direction", "Launch press kit"],
  },
  {
    slug: "still-hours",
    name: "Still Hours",
    industry: "Lifestyle",
    categories: ["Digital", "Social"],
    services: ["Content strategy", "Social"],
    image: "detail",
    second: "fashion",
    brief:
      "Develop a content concept about the small rituals that shape a day.",
    challenge:
      "Build a recognisable rhythm across formats while leaving room for spontaneous stories.",
    approach:
      "Pair intimate details with short observations. A repeatable sequence of wide shots and close-ups gives each story a pace.",
    deliverables: ["Editorial pillars", "Content calendar", "Social templates"],
  },
];
export const services = [
  {
    id: "strategy",
    short: "Strategy",
    title: "Brand strategy & identity",
    value:
      "Find the idea your brand can own, then give it a voice people recognise.",
    items: [
      "Positioning and audience definition",
      "Naming and verbal identity",
      "Brand architecture",
    ],
    process:
      "We map your landscape, agree a positioning territory and turn it into a practical brand brief.",
    related: 1,
  },
  {
    id: "design",
    short: "Design",
    title: "Creative direction & design",
    value:
      "Turn a point of view into a visual world that travels across every touchpoint.",
    items: [
      "Visual identity systems",
      "Campaign art direction",
      "Digital and print design",
    ],
    process:
      "We explore visual territories, develop the chosen direction and build the tools your team needs.",
    related: 0,
  },
  {
    id: "pr",
    short: "PR",
    title: "PR & communications",
    value:
      "Shape the story, find its audience and plan the right moment to share it.",
    items: ["Press narratives", "Media kits and messaging", "Launch planning"],
    process:
      "We define the angle, prepare editorial materials and build a focused communications plan.",
    related: 2,
  },
  {
    id: "social",
    short: "Social",
    title: "Social media & content",
    value:
      "Give your brand an editorial rhythm that feels native to its channels.",
    items: ["Channel strategy", "Content production", "Editorial calendars"],
    process:
      "We identify content pillars, prototype formats and deliver a calendar with production-ready assets.",
    related: 3,
  },
];
export const processSteps = [
  [
    "Decode the brand",
    "Brand positioning & strategy that defines who the brand is and who it speaks to.",
  ],
  [
    "Shape the identity",
    "Brand identity, visual vocabulary and tone of voice that carry the story consistently.",
  ],
  [
    "Create across media",
    "Print & digital design, campaigns and collaterals built from one brand system.",
  ],
  [
    "Amplify and grow",
    "Content creation & management, influencer collaboration and creative consultancy to build retention.",
  ],
];
export const about = {
  people: ["Marketers", "Copywriters", "Thinkers", "Social media enthusiasts", "Visual designers"],
  photos: [
    { src: "/images/about/behind-the-scenes-01.webp", width: 1600, height: 1067,
      alt: "Behind the scenes at Culture Boat: the team filming a fashion campaign" },
    { src: "/images/about/behind-the-scenes-02.webp", width: 900, height: 1600,
      alt: "Behind the scenes at Culture Boat: a stylist preparing a model for a shoot" },
    { src: "/images/about/behind-the-scenes-03.webp", width: 1066, height: 1600,
      alt: "Behind the scenes at Culture Boat: a crew member setting up a studio light" },
  ],
  socials: [
    { label: "Facebook", url: "https://www.facebook.com/CultreBoat/" },
    { label: "Instagram", url: "https://www.instagram.com/cultreboat/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/cultre-boat" },
  ],
};
