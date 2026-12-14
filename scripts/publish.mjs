/**
 * npm run sync     copy the Obsidian folder into the site (preview with `npm run dev`)
 * npm run publish  copy, build to validate, commit the notes in the vault and push it to its
 *                  backup, commit the content here, push (the site deploys)
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { commitVault, defaultVault, pushVault, sync } from './obsidian.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = ['src/content', 'public/images'];
const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { cwd: root, stdio: 'inherit', ...opts });
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

const vault = defaultVault();
try {
  sync({ vault, root });
} catch (error) {
  console.error(`\n${error.message}`);
  process.exit(1);
}

if (process.argv[2] !== '--publish') process.exit(0);

if (git('branch', '--show-current') !== 'main') {
  console.error('Not on main; switch branches before publishing.');
  process.exit(1);
}

if (!fs.existsSync(path.join(root, 'node_modules'))) run('npm', ['ci', '--silent']);

console.log('\nBuilding to check every note…');
try {
  run('npx', ['astro', 'build'], { stdio: ['ignore', 'ignore', 'inherit'] });
} catch {
  console.error('\nBuild failed: fix the note named above in Obsidian, then publish again. Nothing was pushed.');
  process.exit(1);
}

commitVault(vault);
try {
  pushVault(vault);
} catch {
  console.error('\nThe vault push failed (see above). Nothing was pushed to the site; publish again once it is fixed.');
  process.exit(1);
}

// A folder may not exist (no images yet) or may have just been emptied: pass git only the
// paths it can match, on disk or already tracked, or it rejects the whole command.
const paths = CONTENT.filter(
  (p) => fs.existsSync(path.join(root, p)) || git('ls-files', '--', p) !== '',
);
git('add', '--all', '--', ...paths);
const changed = git('diff', '--cached', '--name-status', '--', ...paths);
if (changed) {
  console.log(`\n${changed}\n`);
  run('git', ['commit', '--quiet', '-m', 'Publish from Obsidian', '--', ...paths]);
}

// Also push commits made outside Obsidian (site code changes) that are waiting to go live.
run('git', ['fetch', '--quiet']);
if (git('rev-list', '--count', '@{upstream}..HEAD') === '0') {
  console.log('Nothing changed since the last publish. If the site looks old, refresh with Cmd+Shift+R.');
  process.exit(0);
}
run('git', ['push', '--quiet']);
console.log('Pushed. The site updates in a minute or two: https://arsaljafri.github.io');
