/**
 * Mirror the Obsidian portfolio folder into the site's content.
 *
 *   Portfolio/Projects/*.md  -> src/content/projects/<slug>.md
 *   Portfolio/Writing/*.md   -> src/content/posts/<slug>.md
 *   Portfolio/Pages/{Home,About}.md -> src/content/pages/
 *   Portfolio/Site.md        -> src/content/site/site.md
 *   images embedded in them  -> public/images/<slug>/
 *
 * The vault is the source of truth: those three destinations are rewritten on every run.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PAGE_ROUTES = { home: '/', about: '/about' };
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|avif)$/i;

export const slugify = (name) =>
  name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Every .md file under dir, skipping dot-folders. */
function listNotes(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.')) return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listNotes(full);
    return entry.name.endsWith('.md') ? [full] : [];
  });
}

/** Map of file name -> absolute path for every file in the vault folder, for resolving embeds. */
function indexFiles(dir, index = new Map()) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) indexFiles(full, index);
    else if (!index.has(entry.name)) index.set(entry.name, full);
  }
  return index;
}

/**
 * Convert Obsidian syntax in one note.
 * links: Map of lower-cased note name -> site URL.
 * Returns the new text and the image file names it embeds.
 */
export function convertNote(text, { slug, links }) {
  const images = [];
  const url = (name) => links.get(name.trim().toLowerCase());

  // Drop frontmatter fields left blank from a template (`repo:` with nothing after it).
  text = text.replace(/^---\n([\s\S]*?)\n---/, (_, fm) => {
    const lines = fm.split('\n');
    const kept = lines.filter((line, i) => !/^[\w-]+:\s*$/.test(line) || /^\s+-/.test(lines[i + 1] ?? ''));
    return `---\n${kept.join('\n')}\n---`;
  });

  // Frontmatter `project: "[[Name]]"` -> project id.
  text = text.replace(/^(project:\s*)["']?\[\[([^\]|]+)(?:\|[^\]]*)?\]\]["']?\s*$/m, (_, key, name) => {
    return `${key}${slugify(name)}`;
  });

  // ![[image.png]] or ![[image.png|alt text]]
  text = text.replace(/!\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g, (match, file, alt) => {
    const name = path.basename(file.trim());
    if (!IMAGE_EXT.test(name)) return match;
    images.push(name);
    const label = alt && !/^\d+(x\d+)?$/.test(alt) ? alt : '';
    return `![${label}](/images/${slug}/${encodeURI(name)})`;
  });

  // [[Note]] or [[Note|text]] -> link if the note is published, plain text otherwise.
  text = text.replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (_, name, label) => {
    const shown = label ?? name.trim();
    const href = url(name);
    return href ? `[${shown}](${href})` : shown;
  });

  return { text, images };
}

export function sync({ vault, root, log = console.log }) {
  if (!fs.existsSync(vault)) throw new Error(`Obsidian folder not found: ${vault}`);

  const sources = [
    { dir: path.join(vault, 'Projects'), dest: path.join(root, 'src/content/projects'), base: '/projects' },
    { dir: path.join(vault, 'Writing'), dest: path.join(root, 'src/content/posts'), base: '/writing' },
    { dir: path.join(vault, 'Pages'), dest: path.join(root, 'src/content/pages'), base: '' },
  ];
  const imagesDir = path.join(root, 'public/images');
  const files = indexFiles(vault);

  const notes = sources.flatMap((source) =>
    listNotes(source.dir).map((file) => {
      const name = path.basename(file, '.md');
      return { ...source, file, name, slug: slugify(name) };
    }),
  );

  for (const note of notes) {
    if (note.base === '' && !(note.slug in PAGE_ROUTES)) {
      throw new Error(`Pages/ only holds Home and About; move "${note.name}" to Writing/ or Projects/.`);
    }
  }

  const seen = new Map();
  for (const note of notes) {
    const key = `${note.dest}/${note.slug}`;
    if (seen.has(key)) throw new Error(`Two notes map to the same URL: "${seen.get(key)}" and "${note.file}"`);
    seen.set(key, note.file);
  }

  const url = (n) => (n.base === '' ? PAGE_ROUTES[n.slug] : `${n.base}/${n.slug}`);
  const links = new Map(notes.map((n) => [n.name.toLowerCase(), url(n)]));

  for (const { dest } of sources) {
    fs.rmSync(dest, { recursive: true, force: true });
    fs.mkdirSync(dest, { recursive: true });
  }
  fs.rmSync(imagesDir, { recursive: true, force: true });

  const siteDir = path.join(root, 'src/content/site');
  fs.rmSync(siteDir, { recursive: true, force: true });
  const siteNote = path.join(vault, 'Site.md');
  if (fs.existsSync(siteNote)) {
    fs.mkdirSync(siteDir, { recursive: true });
    fs.writeFileSync(path.join(siteDir, 'site.md'), convertNote(fs.readFileSync(siteNote, 'utf8'), { slug: 'site', links: new Map() }).text);
  }

  const missing = [];
  for (const note of notes) {
    const { text, images } = convertNote(fs.readFileSync(note.file, 'utf8'), { slug: note.slug, links });
    fs.writeFileSync(path.join(note.dest, `${note.slug}.md`), text);
    for (const image of images) {
      const src = files.get(image);
      if (!src) {
        missing.push(`${image} (in ${note.name})`);
        continue;
      }
      fs.mkdirSync(path.join(imagesDir, note.slug), { recursive: true });
      fs.copyFileSync(src, path.join(imagesDir, note.slug, image));
    }
  }
  if (missing.length) throw new Error(`Embedded images not found in the vault:\n  ${missing.join('\n  ')}`);

  log(`Synced ${notes.length} notes from ${vault}`);
  return notes;
}

export const defaultVault = () =>
  process.env.PORTFOLIO_VAULT || path.join(os.homedir(), 'Documents/Obsidian/Portfolio');

/**
 * Commit the portfolio folder in the vault's own git history, so the vault records what was
 * published. Only that folder is committed; returns false when the vault is not a git repo or
 * nothing changed.
 */
export function commitVault(dir, log = console.log) {
  const git = (...args) =>
    execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    git('rev-parse', '--is-inside-work-tree');
  } catch {
    return false;
  }
  git('add', '--all', '--', '.');
  if (!git('diff', '--cached', '--name-only', '--', '.')) return false;
  git('commit', '--quiet', '-m', 'Portfolio: publish to the site', '--', '.');
  log('Saved the published notes in the vault history.');
  return true;
}

// The vault's remote is its off-machine backup, so push whatever it has waiting, not only the
// commit above. A vault with no upstream is skipped; a failed push throws.
export function pushVault(dir, log = console.log) {
  const git = (...args) =>
    execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    git('rev-parse', '--abbrev-ref', '@{upstream}');
  } catch {
    return false;
  }
  git('fetch', '--quiet');
  if (git('rev-list', '--count', '@{upstream}..HEAD') === '0') return false;
  execFileSync('git', ['-C', dir, 'push', '--quiet'], { stdio: 'inherit' });
  log('Pushed the vault to its backup.');
  return true;
}
