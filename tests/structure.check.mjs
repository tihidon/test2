import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { SourceTextModule } from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = ['index.html', 'privacy.html', 'delete-account.html', ...['src', 'tests'].flatMap(directory =>
  readdirSync(path.join(root, directory), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(mjs|css|py)$/.test(entry.name))
    .map(entry => path.relative(root, path.join(entry.parentPath, entry.name))),
)];

const sources = new Map(files.map(file => [file, readFileSync(path.join(root, file), 'utf8')]));

// Keep basic formatting consistent without reformatting unrelated files.
test('source files use LF, a final newline and no tabs or trailing whitespace', () => {
  for (const [file, source] of sources) {
    assert.ok(source.endsWith('\n'), `${file} is missing the final newline`);
    assert.doesNotMatch(source, /[\r\t]| +$/m, file);
  }
});

// Parse static imports and keep game rules independent from UI and storage.
test('module boundaries are acyclic and point to existing files', () => {
  const allowed = {
    app: new Set(['game', 'storage', 'ui']),
    game: new Set(['game']),
    storage: new Set(['game', 'storage']),
    ui: new Set(['game', 'ui']),
  };
  const layer = file => file === 'src/app.mjs' ? 'app' : file.split(path.sep)[1];
  const dependencies = new Map();
  for (const [file, source] of sources) {
    if (!file.startsWith('src/') || !file.endsWith('.mjs')) continue;
    assert.ok(allowed[layer(file)], `Unknown source layer: ${file}`);
    const { moduleRequests } = new SourceTextModule(source);
    dependencies.set(file, moduleRequests.map(({ specifier }) => {
      assert.ok(specifier.startsWith('.'), `${file} imports an unsupported module: ${specifier}`);
      const target = path.normalize(path.join(path.dirname(file), specifier));
      assert.ok(sources.has(target) && target.startsWith('src/') && target.endsWith('.mjs'),
        `${file} imports a missing or invalid game module: ${target}`);
      assert.ok(allowed[layer(file)].has(layer(target)), `${file} may not import ${target}`);
      return target;
    }));
  }

  const visited = new Set();
  const active = new Set();
  function visit(file) {
    assert.ok(!active.has(file), `Circular dependency: ${[...active, file].join(' -> ')}`);
    if (visited.has(file)) return;
    active.add(file);
    for (const target of dependencies.get(file)) visit(target);
    active.delete(file);
    visited.add(file);
  }
  for (const file of dependencies.keys()) visit(file);
});

// Detect known competing owners without treating textual similarity as semantic proof.
test('clock and visual scheduling keep one owner for the audited operations', () => {
  const rules = [
    { pattern: /\bDate\.now\s*\(/g, owner: 'src/game/clock.mjs', count: 1 },
    { pattern: /\bperformance\.now\s*\(/g, owner: 'src/game/clock.mjs', count: 2 },
    { pattern: /\bsetTimeout\s*\(/g, owner: 'src/app.mjs', count: 1 },
    { pattern: /\bsetInterval\s*\(/g, owner: 'src/app.mjs', count: 1 },
    { pattern: /\breadyAt\s*-\s*now\b/g, owner: 'src/game/clock.mjs', count: 1 },
  ];
  const modules = [...sources].filter(([file]) => file.startsWith('src/') && file.endsWith('.mjs'));
  for (const { pattern, owner, count } of rules) {
    const sites = modules.flatMap(([file, source]) => Array.from(source.matchAll(pattern), () => file));
    assert.deepEqual(sites, Array(count).fill(owner), String(pattern));
  }
});
