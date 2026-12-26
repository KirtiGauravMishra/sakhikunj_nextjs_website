/** The site's fixed pictures. Staff replace them in the CRM under the same key; these ship with the site and stand in until then. */
export const SITE_IMAGES = {
  "packaging-family": "/visuals/packaging-family.webp",
  "eight-petals-grove": "/visuals/eight-petals-grove.webp",
  "studio-mala": "/renders/tulsi-kanthi-mala.webp",
  "studio-poshak": "/renders/gulal-zari-poshak.webp",
  "studio-gift-set": "/renders/ashtagandh-gift-set.webp",
  "shared-link": "/kunj/hero/og.jpg",
} as const;
export type SiteImage = keyof typeof SITE_IMAGES;
