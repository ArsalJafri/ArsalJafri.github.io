import { getEntry } from 'astro:content';
import { NAV, SITE } from '../site.config';

type Section = (typeof NAV)[number]['key'];

/** Name and menu labels from Portfolio/Site.md in Obsidian, falling back to site.config.ts. */
export async function getSite() {
  const data = (await getEntry('site', 'site'))?.data ?? {};
  const label = (key: Section) => data[key] || NAV.find((item) => item.key === key)!.label;
  return {
    name: data.name || SITE.name,
    label,
    nav: NAV.map((item) => ({ href: item.href, label: label(item.key) })),
  };
}
