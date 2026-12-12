/**
 * Fallbacks for Portfolio/Site.md in Obsidian, which normally sets the name, menu labels,
 * description and contact links; a value here is used only when that note leaves it blank.
 */
export const SITE = {
  name: 'Arsal Jafri',
  tagline: 'I build software across systems, AI, and hardware, and write about what I learn.',
  description:
    'Projects and writing by Arsal Jafri, a Computer Science major at the University of Houston building across systems, AI, and hardware.',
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
