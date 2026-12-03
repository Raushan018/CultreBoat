export const socialCategories = ["All", "Fashion", "Accessories", "Lifestyle", "Beauty", "Food", "Decor/Home", "Creative"] as const;
export type SocialCategory = typeof socialCategories[number];
export const socialBrands = [
  ["52 North Studio", "Lifestyle", "hotel"],
  ["Aashna Atelier", "Fashion", "fashion"],
  ["Amara Gems", "Accessories", "still"],
  ["Amirah Label", "Fashion", "fashion"],
  ["Blush & Bloom", "Beauty", "design"],
  ["Buta Collective", "Fashion", "fashion"],
  ["Daylight Eyewear", "Accessories", "still"],
  ["Dawn Coffee", "Food", "food"],
  ["Echo Living", "Decor/Home", "hotel"],
  ["Form & Field", "Creative", "studio"],
  ["Gulabi Studio", "Fashion", "fashion"],
  ["House of Haze", "Lifestyle", "hotel"],
  ["Ivory Ritual", "Beauty", "design"],
  ["Juniper Table", "Food", "food"],
  ["Kora Objects", "Decor/Home", "still"],
  ["Lune Jewellery", "Accessories", "still"],
  ["Muse Society", "Creative", "studio"],
  ["Noor Couture", "Fashion", "fashion"],
  ["Olive & Oak", "Decor/Home", "hotel"],
  ["Petal Skin", "Beauty", "design"],
].map(([name, category, image]) => ({ name, category: category as Exclude<SocialCategory, "All">, image: `/images/${image}.webp` }));
export type SocialBrand = typeof socialBrands[number];
// Deliberately shared by all twenty sample entries.
export const dummySocialProject = {
  heading: "A story worth sharing.",
  overview: "This is dummy project information for a sample social media collaboration. It shows how a brand story can become a consistent, engaging presence across Instagram and other social channels. The same example information is used for every brand in this collection.",
  brief: "Create a distinctive social presence that introduces the brand, brings its personality to life and builds a connection with its audience.",
  approach: "Pair an editorial visual direction with thoughtful copy, a monthly content calendar and a mix of product stories, behind-the-scenes moments and community-led content.",
  deliverables: ["Social media strategy", "Monthly content calendar", "Art direction & photography", "Reels, stories & static posts", "Copywriting & community management", "Monthly performance reporting"]
};
