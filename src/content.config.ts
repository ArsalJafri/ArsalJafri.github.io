import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    status: z.enum(['in-progress', 'shipped']),
    repo: z.url().optional(),
    demo: z.url().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    order: z.number(),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    kind: z.enum(['write-up', 'note']),
    tags: z.array(z.string()).default([]),
    project: reference('projects').optional(),
    draft: z.boolean().default(false),
  }),
});

/** Home (tagline + intro) and About: the prose around the generated parts of those pages. */
const pages = defineCollection({
  loader: glob({ pattern: '{home,about}.md', base: './src/content/pages' }),
  schema: z.object({
    tagline: z.string().optional(),
  }),
});

/** Site.md: the name, menu labels, site description and contact links. Blank fields fall back to site.config.ts. */
const site = defineCollection({
  loader: glob({ pattern: 'site.md', base: './src/content/site' }),
  schema: z.object({
    name: z.string().optional(),
    projects: z.string().optional(),
    writing: z.string().optional(),
    about: z.string().optional(),
    description: z.string().optional(),
    github: z.string().optional(),
    linkedin: z.string().optional(),
    email: z.string().optional(),
  }),
});

export const collections = { projects, posts, pages, site };
