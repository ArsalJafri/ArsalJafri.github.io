/**
 * Site-wide settings and defaults. The name and menu labels are normally set in Obsidian
 * (Portfolio/Site.md); the values here are used when that note leaves them blank.
 * Leave a link as an empty string to hide it everywhere.
 */
export const SITE = {
  name: 'Arsal Jafri',
  tagline: 'I build software across systems, AI, and hardware, and write about what I learn.',
  description:
    'Projects and writing by Arsal Jafri, a Computer Science student at the University of Houston building across systems, AI, and hardware.',
  links: {
    github: 'https://github.com/ArsalJafri',
    linkedin: 'https://www.linkedin.com/in/syed-arsal-jafri/',
    email: 'arsaljafri@gmail.com',
  },
} as const;

export const NAV = [
  { key: 'projects', href: '/projects', label: 'Projects' },
  { key: 'writing', href: '/writing', label: 'Writing' },
  { key: 'about', href: '/about', label: 'About' },
] as const;
