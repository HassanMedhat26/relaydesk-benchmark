import { mkdir, readdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const app = new URL('../src/app/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
await mkdir(dist, { recursive: true });
for (const entry of await readdir(app)) {
  if (!entry.endsWith('.ts')) continue;
  const source = await readFile(new URL(entry, app), 'utf8');
  const compiled = stripTypeScriptTypes(source).replace(
    /(from\s+['"]\.\/[^'"]+)\.ts(['"])/g, '$1.js$2',
  );
  await writeFile(new URL(entry.replace(/\.ts$/, '.js'), dist), compiled);
}
for (const entry of ['index.html', 'style.css']) {
  await copyFile(new URL(entry, app), new URL(entry, dist));
}
