#!/usr/bin/env node
/**
 * Keeps the MediCare+ design tokens identical in every front end.
 *
 * The canonical files live in packages/shared/design-tokens/: tokens.css (the
 * variables), home.css (the home page and page banner sections) and
 * experience.css (the shared refinement layer and journey
 * components). Each app receives a copy so that neither Vite nor Next.js has to resolve
 * CSS across package boundaries (which keeps both builds simple and fast).
 *
 * Usage:
 *   node scripts/sync-design-tokens.mjs           # copy the tokens
 *   node scripts/sync-design-tokens.mjs --check   # fail if a copy is stale
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const sourceDir = join(root, 'packages', 'shared', 'design-tokens');
// Order does not matter here; each app decides its own import order.
const files = [
  'tokens.css',
  // Component and page styles shared by both storefronts. The React app
  // originally owned them; they live here so the Next.js app renders the
  // same catalogue, cart, order and footer components.
  'components.css',
  'sections.css',
  'catalog.css',
  'animations.css',
  'auth.css',
  'prescriptions.css',
  'cart.css',
  'orders.css',
  'home.css',
  'experience.css',
];

const targetDirs = [
  join(root, 'apps', 'react-app', 'src', 'styles'),
  join(root, 'apps', 'next-app', 'app'),
];

const checkOnly = process.argv.includes('--check');

const banner = (target) =>
  `/* GENERATED FILE — do not edit directly.\n   Source: packages/shared/design-tokens/tokens.css\n   Target: ${relative(root, target).replace(/\\/g, '/')}\n   Run \`npm run design:tokens\` after changing the source file. */\n\n`;

const main = async () => {
  const failures = [];

  const jobs = [];
  for (const file of files) {
    const sourceCss = await readFile(join(sourceDir, file), 'utf8');
    for (const dir of targetDirs) {
      jobs.push({ file, sourceCss, target: join(dir, file) });
    }
  }

  for (const { file, sourceCss, target } of jobs) {
    const expected = banner(file, target) + sourceCss;
    const current = await readFile(target, 'utf8').catch(() => null);

    if (current === expected) {
      console.log(`✓ up to date  ${relative(root, target)}`);
      continue;
    }

    if (checkOnly) {
      failures.push(relative(root, target));
      console.error(`✗ stale       ${relative(root, target)}`);
      continue;
    }

    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, expected, 'utf8');
    console.log(`→ synced      ${relative(root, target)}`);
  }

  if (failures.length > 0) {
    console.error(`\nDesign tokens are out of sync: ${failures.join(', ')}`);
    console.error('Run `npm run design:tokens` and commit the result.');
    process.exitCode = 1;
  }
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
