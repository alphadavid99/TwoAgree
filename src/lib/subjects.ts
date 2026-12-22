// The topics grouped by subject (design refresh, item 11). Order within a
// group is the display order on Conversations, and "a good next one" on Home
// prefers the same group. The groups themselves aren't shown.
export const SUBJECTS: { key: string; slugs: string[] }[] = [
  { key: "light", slugs: ["fun", "everyday-life"] },
  { key: "two", slugs: ["us", "right-now", "getting-married"] },
  { key: "you", slugs: ["character", "family", "feelings-stress", "hopes"] },
  { key: "life", slugs: ["work-money", "marriage-roles", "children"] },
  { key: "faith", slugs: ["faith", "beliefs", "big-issues"] },
  { key: "deeper", slugs: ["love-sex"] },
];
