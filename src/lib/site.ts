import { getEntry } from 'astro:content';
import { NAV, SITE } from '../site.config';

type Section = (typeof NAV)[number]['key'];

/** Name, menu labels, description and contact links from Portfolio/Site.md in Obsidian, falling back to site.config.ts. */
export async function getSite() {
  const data = (await getEntry('site', 'site'))?.data ?? {};
  const label = (key: Section) => data[key] || NAV.find((item) => item.key === key)!.label;
  return {
    name: data.name || SITE.name,
    description: data.description || SITE.description,
    links: {
      github: data.github || SITE.links.github,
      linkedin: data.linkedin || SITE.links.linkedin,
      email: data.email || SITE.links.email,
    },
    label,
    nav: NAV.map((item) => ({ href: item.href, label: label(item.key) })),
  };
}
