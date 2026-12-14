import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { commitVault, convertNote, pushVault, slugify, sync } from './obsidian.mjs';

const links = new Map([
  ['spatial shopping assistant', '/projects/spatial-shopping-assistant'],
  ['first post', '/writing/first-post'],
]);

test('slugify turns note names into URL slugs', () => {
  assert.equal(slugify('Spatial Shopping Assistant'), 'spatial-shopping-assistant');
  assert.equal(slugify("What I learned: D1 & Workers!"), 'what-i-learned-d1-workers');
  assert.equal(slugify('Café notes'), 'cafe-notes');
});

test('image embeds point at public/images/<slug>', () => {
  const { text, images } = convertNote('![[room scan.png]]\n![[diagram.svg|The flow]]\n![[photo.jpg|300]]', {
    slug: 'post',
    links,
  });
  assert.equal(
    text,
    '![](/images/post/room%20scan.png)\n![The flow](/images/post/diagram.svg)\n![](/images/post/photo.jpg)',
  );
  assert.deepEqual(images, ['room scan.png', 'diagram.svg', 'photo.jpg']);
});

test('wikilinks become links to published notes, plain text otherwise', () => {
  const { text } = convertNote('See [[Spatial Shopping Assistant]], [[First Post|my first post]] and [[Private idea]].', {
    slug: 'x',
    links,
  });
  assert.equal(
    text,
    'See [Spatial Shopping Assistant](/projects/spatial-shopping-assistant), [my first post](/writing/first-post) and Private idea.',
  );
});

test('project wikilink in frontmatter becomes the project id', () => {
  const { text } = convertNote('---\ntitle: A\nproject: "[[Spatial Shopping Assistant]]"\n---\nBody', { slug: 'a', links });
  assert.match(text, /^project: spatial-shopping-assistant$/m);
});

test('blank frontmatter fields are dropped, block lists kept', () => {
  const { text } = convertNote('---\ntitle: A\nrepo: \ntags:\n  - web\ndemo:\n---\nkey:\n', { slug: 'a', links });
  assert.equal(text, '---\ntitle: A\ntags:\n  - web\n---\nkey:\n');
});

test('sync mirrors the vault and skips templates', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  const vault = path.join(tmp, 'vault');
  const root = path.join(tmp, 'site');
  fs.mkdirSync(path.join(vault, 'Projects'), { recursive: true });
  fs.mkdirSync(path.join(vault, 'Writing'), { recursive: true });
  fs.mkdirSync(path.join(vault, 'Templates'), { recursive: true });
  fs.mkdirSync(path.join(vault, 'Attachments'), { recursive: true });
  fs.mkdirSync(path.join(root, 'src/content/projects'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src/content/projects/old.md'), 'stale');
  fs.writeFileSync(path.join(vault, 'Projects/My Project.md'), 'project');
  fs.writeFileSync(path.join(vault, 'Writing/Hello World.md'), '![[pic.png]] [[My Project]]');
  fs.writeFileSync(path.join(vault, 'Templates/Post.md'), 'template');
  fs.writeFileSync(path.join(vault, 'Attachments/pic.png'), 'png');

  sync({ vault, root, log: () => {} });

  assert.deepEqual(fs.readdirSync(path.join(root, 'src/content/projects')), ['my-project.md']);
  assert.equal(
    fs.readFileSync(path.join(root, 'src/content/posts/hello-world.md'), 'utf8'),
    '![](/images/hello-world/pic.png) [My Project](/projects/my-project)',
  );
  assert.ok(fs.existsSync(path.join(root, 'public/images/hello-world/pic.png')));
});

test('sync refuses a missing embedded image', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  const vault = path.join(tmp, 'vault');
  fs.mkdirSync(path.join(vault, 'Writing'), { recursive: true });
  fs.writeFileSync(path.join(vault, 'Writing/A.md'), '![[nope.png]]');
  assert.throws(() => sync({ vault, root: path.join(tmp, 'site'), log: () => {} }), /nope\.png/);
});

test('Pages holds only Home and About, which link to / and /about', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  const vault = path.join(tmp, 'vault');
  const root = path.join(tmp, 'site');
  fs.mkdirSync(path.join(vault, 'Pages'), { recursive: true });
  fs.mkdirSync(path.join(vault, 'Writing'), { recursive: true });
  fs.writeFileSync(path.join(vault, 'Pages/Home.md'), 'home');
  fs.writeFileSync(path.join(vault, 'Pages/About.md'), 'about');
  fs.writeFileSync(path.join(vault, 'Writing/Post.md'), '[[About|about me]]');
  sync({ vault, root, log: () => {} });
  assert.deepEqual(fs.readdirSync(path.join(root, 'src/content/pages')).sort(), ['about.md', 'home.md']);
  assert.equal(fs.readFileSync(path.join(root, 'src/content/posts/post.md'), 'utf8'), '[about me](/about)');

  fs.writeFileSync(path.join(vault, 'Pages/Contact.md'), 'x');
  assert.throws(() => sync({ vault, root, log: () => {} }), /only holds Home and About/);
});

test('Site.md is copied with blank fields dropped, and removed when deleted', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  const vault = path.join(tmp, 'vault');
  const root = path.join(tmp, 'site');
  fs.mkdirSync(vault, { recursive: true });
  fs.writeFileSync(path.join(vault, 'Site.md'), '---\nname: Me\nabout: \n---\n');
  sync({ vault, root, log: () => {} });
  const out = path.join(root, 'src/content/site/site.md');
  assert.equal(fs.readFileSync(out, 'utf8'), '---\nname: Me\n---\n');
  fs.rmSync(path.join(vault, 'Site.md'));
  sync({ vault, root, log: () => {} });
  assert.ok(!fs.existsSync(out));
});

test('commitVault commits only the portfolio folder, and skips a folder outside git', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  const git = (...args) => execFileSync('git', ['-C', tmp, ...args], { encoding: 'utf8' }).trim();
  const vault = path.join(tmp, 'Portfolio');
  fs.mkdirSync(path.join(vault, 'Pages'), { recursive: true });
  git('init', '-q');
  git('config', 'user.email', 't@t');
  git('config', 'user.name', 't');
  fs.writeFileSync(path.join(vault, 'Pages/Home.md'), 'old');
  fs.writeFileSync(path.join(tmp, 'Other.md'), 'old');
  git('add', '--all');
  git('commit', '-q', '-m', 'start');

  fs.writeFileSync(path.join(vault, 'Pages/Home.md'), 'new');
  fs.writeFileSync(path.join(vault, 'Site.md'), 'new note');
  fs.writeFileSync(path.join(tmp, 'Other.md'), 'edited elsewhere');
  assert.equal(commitVault(vault, () => {}), true);
  assert.equal(git('status', '--short'), 'M Other.md');
  assert.equal(git('show', '--format=', '--name-only', 'HEAD'), 'Portfolio/Pages/Home.md\nPortfolio/Site.md');

  assert.equal(commitVault(vault, () => {}), false);

  const loose = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  assert.equal(commitVault(loose, () => {}), false);
});

test('pushVault pushes waiting vault commits, and skips a vault with no remote', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  const remote = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-remote-'));
  const git = (...args) => execFileSync('git', ['-C', tmp, ...args], { encoding: 'utf8' }).trim();
  const vault = path.join(tmp, 'Portfolio');
  fs.mkdirSync(vault);
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 't@t');
  git('config', 'user.name', 't');
  fs.writeFileSync(path.join(vault, 'Site.md'), 'old');
  git('add', '--all');
  git('commit', '-q', '-m', 'start');

  assert.equal(pushVault(vault, () => {}), false);

  execFileSync('git', ['init', '-q', '--bare', remote]);
  git('remote', 'add', 'origin', remote);
  git('push', '-q', '-u', 'origin', 'main');
  assert.equal(pushVault(vault, () => {}), false);

  fs.writeFileSync(path.join(vault, 'Site.md'), 'new');
  commitVault(vault, () => {});
  assert.equal(pushVault(vault, () => {}), true);
  assert.equal(
    execFileSync('git', ['-C', remote, 'rev-parse', 'main'], { encoding: 'utf8' }).trim(),
    git('rev-parse', 'HEAD'),
  );
});
