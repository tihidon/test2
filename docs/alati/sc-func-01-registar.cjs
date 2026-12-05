#!/usr/bin/env node
// SC-FUNC-01: read-only AST inventory of the actual source, never execute game code.
// The same historical generator now supports ES modules and isolated inline HTML.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const acorn = require('acorn');
const walk = require('acorn-walk');

const root = path.resolve(__dirname, '../..');
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const fnTypes = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const scopeTypes = new Set(['Program', 'BlockStatement', 'CatchClause', 'ForStatement', 'ForInStatement', 'ForOfStatement', ...fnTypes]);
const esc = value => String(value).replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');
const compact = value => value.replace(/\s+/g, ' ').trim();

function listRuntimeSources(dir, recursive = true) {
  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
    .flatMap(entry => {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) return recursive ? listRuntimeSources(file) : [];
      if (/\.(mjs|html)$/.test(entry.name)) return [file];
      if (/\.(js|cjs|jsx|ts|tsx)$/.test(entry.name)) throw new Error('Unregistered runtime source type: ' + file);
      return [];
    });
}

function sourceUnits(file, source, group) {
  if (!file.endsWith('.html')) return [{ file, id: file, source, group, offset: 0, type: 'module' }];
  const units = [];
  const scripts = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  const executable = new Set(['', 'text/javascript', 'application/javascript', 'module']);
  for (const match of source.matchAll(scripts)) {
    const attrs = match[1];
    const type = (/\btype\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? '').toLowerCase().trim();
    if (!executable.has(type) || /\bsrc\s*=/i.test(attrs)) continue;
    const offset = source.slice(0, match.index + match[0].indexOf('>') + 1).split('\n').length - 1;
    units.push({ file, id: file + '#script@' + (offset + 1), source: match[2], group, offset, type: type === 'module' ? 'module' : 'script' });
  }
  return units;
}

function bindingNames(pattern) {
  if (!pattern) return [];
  if (pattern.type === 'Identifier') return [pattern.name];
  if (pattern.type === 'RestElement') return bindingNames(pattern.argument);
  if (pattern.type === 'AssignmentPattern') return bindingNames(pattern.left);
  if (pattern.type === 'ArrayPattern') return pattern.elements.flatMap(bindingNames);
  if (pattern.type === 'ObjectPattern') return pattern.properties.flatMap(p => bindingNames(p.type === 'RestElement' ? p.argument : p.value));
  return [];
}

function propertyName(node) {
  if (!node.computed && node.key?.type === 'Identifier') return node.key.name;
  if (node.key?.type === 'Literal') return String(node.key.value);
  return null;
}

function functionName(node, ancestors) {
  const parent = ancestors.at(-2);
  if (node.id?.name) return node.id.name;
  if (parent?.type === 'VariableDeclarator' && parent.id.type === 'Identifier') return parent.id.name;
  if (parent?.type === 'Property' || parent?.type === 'MethodDefinition') return propertyName(parent) ?? '<computed>';
  if (parent?.type === 'AssignmentExpression') return '<assigned>';
  return '<callback>';
}

function syntaxHash(node) {
  const clean = JSON.stringify({ params: node.params, body: node.body, async: node.async, generator: node.generator },
    (key, value) => ['start', 'end', 'loc', 'raw'].includes(key) ? undefined : typeof value === 'bigint' ? String(value) : value);
  return digest(clean);
}

function inspectUnit(unit) {
  unit.ast = acorn.parse(unit.source, { ecmaVersion: 'latest', sourceType: unit.type, locations: true, allowHashBang: true });
  unit.ancestors = new Map();
  unit.scopes = new Map();
  unit.functions = new Map();
  unit.exports = new Map();
  unit.calls = [];
  unit.returns = new Map();
  unit.line = node => node.loc.start.line + unit.offset;
  unit.location = node => 'L' + unit.line(node) + ':' + (node.loc.start.column + 1);
  unit.snippet = node => compact(unit.source.slice(node.start, node.end));

  walk.fullAncestor(unit.ast, (node, _state, chain) => {
    const ancestors = chain.slice();
    unit.ancestors.set(node, ancestors);
    if (scopeTypes.has(node.type)) unit.scopes.set(node, new Map());
    if (fnTypes.has(node.type)) {
      const name = functionName(node, ancestors);
      const scopes = ancestors.slice(0, -1).filter(parent => fnTypes.has(parent.type))
        .map(parent => functionName(parent, unit.ancestors.get(parent) ?? ancestors.slice(0, ancestors.indexOf(parent) + 1)));
      const qualified = [...scopes, name].join('.');
      unit.functions.set(node, {
        unit, node, name, qualified,
        id: unit.id + '::' + qualified + '@' + unit.location(node),
        line: unit.line(node),
        end: node.loc.end.line + unit.offset,
        params: node.params.map(unit.snippet).join(', '),
        hash: syntaxHash(node),
        calls: [], refs: [],
      });
    }
    if (node.type === 'CallExpression' || node.type === 'NewExpression') unit.calls.push(node);
    if (node.type === 'ReturnStatement') {
      const owner = ancestors.slice(0, -1).findLast(parent => fnTypes.has(parent.type));
      if (owner) {
        if (!unit.returns.has(owner)) unit.returns.set(owner, []);
        unit.returns.get(owner).push(node.argument);
      }
    }
  });
  // Bind lexical names before resolving references; shadowed parameters are deliberately dynamic.
  function bind(chain, pattern, value, functionScope = false) {
    const scope = chain.findLast(node => unit.scopes.has(node) &&
      (!functionScope || node.type === 'Program' || fnTypes.has(node.type)));
    if (!scope) throw new Error('No scope for ' + unit.id);
    for (const name of bindingNames(pattern)) unit.scopes.get(scope).set(name, value);
  }

  for (const [node, ancestors] of unit.ancestors) {
    if (fnTypes.has(node.type)) {
      if (node.type === 'FunctionDeclaration' && node.id) {
        bind(ancestors.slice(0, -1), node.id, { node });
      }
      for (const parameter of node.params) bind(ancestors, parameter, {});
      if (node.type === 'FunctionExpression' && node.id) bind(ancestors, node.id, { node });
    } else if (node.type === 'VariableDeclaration') {
      for (const declaration of node.declarations) {
        bind(ancestors, declaration.id,
          node.kind === 'const' && declaration.id.type === 'Identifier' ? { node: declaration.init } : {},
          node.kind === 'var');
      }
    } else if (node.type === 'ImportDeclaration') {
      for (const specifier of node.specifiers) {
        bind(ancestors, specifier.local, {
          source: node.source.value,
          imported: specifier.imported?.name ?? (specifier.type === 'ImportDefaultSpecifier' ? 'default' : '*'),
        });
      }
    } else if (node.type === 'CatchClause') {
      bind(ancestors, node.param, {});
    } else if (node.type === 'ClassDeclaration' && node.id) {
      bind(ancestors, node.id, {});
    }
  }
  for (const node of unit.ast.body) {
    if (node.type === 'ExportNamedDeclaration') {
      const declaration = node.declaration;
      if (declaration?.id?.name) unit.exports.set(declaration.id.name, { node: declaration });
      for (const item of declaration?.declarations ?? []) {
        for (const name of bindingNames(item.id)) unit.exports.set(name, { local: name });
      }
      for (const item of node.specifiers) {
        unit.exports.set(item.exported.name ?? item.exported.value,
          node.source ? { source: node.source.value, imported: item.local.name } : { local: item.local.name });
      }
    } else if (node.type === 'ExportDefaultDeclaration') {
      unit.exports.set('default', { node: node.declaration });
    }
  }
  return unit;
}

function analyse(inputs) {
  const units = inputs.map(inspectUnit);
  const byFile = new Map(units.filter(unit => !unit.file.endsWith('.html')).map(unit => [unit.file, unit]));

  function lookup(unit, name, chain) {
    for (let i = chain.length - 1; i >= 0; i -= 1) {
      const bindings = unit.scopes.get(chain[i]);
      if (bindings?.has(name)) return bindings.get(name);
    }
    return null;
  }

  function resolveBinding(unit, binding, chain, depth) {
    if (!binding || depth > 20) return null;
    if (binding.source) {
      if (!binding.source.startsWith('.')) return null;
      const file = path.posix.normalize(path.posix.join(path.posix.dirname(unit.file), binding.source));
      const imported = byFile.get(file);
      if (!imported) return null;
      if (binding.imported === '*') return { namespace: imported };
      return resolveBinding(imported, imported.exports.get(binding.imported), [imported.ast], depth + 1);
    }
    if (binding.local) return resolveBinding(unit, lookup(unit, binding.local, [unit.ast]), [unit.ast], depth + 1);
    return resolve(unit, binding.node, depth + 1, chain);
  }

  function resolve(unit, node, depth = 0, fallback = [unit.ast]) {
    if (!node || depth > 20) return null;
    if (unit.functions.has(node)) return { fn: unit.functions.get(node) };
    const chain = unit.ancestors.get(node) ?? fallback;
    if (node.type === 'Identifier') return resolveBinding(unit, lookup(unit, node.name, chain), chain, depth + 1);
    if (node.type === 'ObjectExpression') return { unit, properties: node.properties };
    if (node.type === 'MemberExpression') {
      const owner = resolve(unit, node.object, depth + 1);
      const name = node.computed ? node.property.type === 'Literal' ? String(node.property.value) : null : node.property.name;
      if (name === null) return null;
      if (owner?.namespace) return resolveBinding(owner.namespace, owner.namespace.exports.get(name), [owner.namespace.ast], depth + 1);
      const property = owner?.properties?.find(item => propertyName(item) === name);
      return property ? resolve(owner.unit, property.value, depth + 1) : null;
    }
    if (node.type === 'CallExpression') {
      const fn = resolve(unit, node.callee, depth + 1)?.fn;
      if (!fn) return null;
      const values = fn.node.body.type === 'BlockStatement' ? fn.unit.returns.get(fn.node) ?? [] : [fn.node.body];
      if (values.length === 1) return resolve(fn.unit, values[0], depth + 1);
    }
    return null;
  }

  function callbackRefs(unit, expression, label) {
    const target = resolve(unit, expression)?.fn;
    if (target) return [{ label, target }];
    if (expression.type === 'ObjectExpression') {
      return expression.properties.filter(p => p.type === 'Property')
        .flatMap(p => callbackRefs(unit, p.value, label + '.' + (propertyName(p) ?? '?')));
    }
    return [];
  }

  const functions = units.flatMap(unit => [...unit.functions.values()]).sort((a, b) =>
    a.unit.id < b.unit.id ? -1 : a.unit.id > b.unit.id ? 1 : a.node.start - b.node.start);
  const calls = [];
  for (const unit of units) {
    for (const node of unit.calls.sort((a, b) => a.start - b.start)) {
      const ownerNode = unit.ancestors.get(node).slice(0, -1).findLast(parent => fnTypes.has(parent.type));
      const owner = ownerNode ? unit.functions.get(ownerNode) : null;
      const target = resolve(unit, node.callee)?.fn ?? null;
      const callbacks = node.arguments.flatMap((argument, i) => callbackRefs(unit, argument, 'arg' + (i + 1)));
      const entry = {
        unit, owner, target, callbacks, location: unit.location(node),
        callee: unit.snippet(node.callee), type: node.type,
      };
      if (owner) owner.calls.push(entry);
      if (target) target.refs.push({ owner, unit, location: entry.location, role: 'call' });
      for (const callback of callbacks) {
        callback.target.refs.push({ owner, unit, location: entry.location, role: callback.label });
      }
      calls.push(entry);
    }
  }

  // Exact AST-body matches are candidates, not proof of identical lexical responsibilities.
  const byHash = new Map();
  for (const fn of functions) {
    const key = fn.unit.group + ':' + fn.hash;
    if (!byHash.has(key)) byHash.set(key, []);
    byHash.get(key).push(fn);
  }
  const clones = [...byHash.values()].filter(group => group.length > 1).map(group => ({
    id: digest(group[0].hash + '\n' + group.map(fn => fn.id).sort().join('\n')).slice(0, 20),
    functions: group,
  })).sort((a, b) => a.id.localeCompare(b.id, 'en'));
  return { units, functions, calls, clones };
}

function readProject() {
  const relative = file => path.relative(root, file).split(path.sep).join('/');
  const files = [
    ...listRuntimeSources(root, false).map(file => ({
      file: relative(file), group: path.basename(file) === 'index.html' || file.endsWith('.mjs') ? 'production' : 'public',
    })),
    ...listRuntimeSources(path.join(root, 'src')).map(file => ({ file: relative(file), group: 'production' })),
    ...listRuntimeSources(path.join(root, 'lab')).map(file => ({ file: relative(file), group: 'lab' })),
  ];
  return files.map(item => ({ ...item, source: fs.readFileSync(path.join(root, item.file), 'utf8') }));
}

function report(files, result) {
  const lines = [
    '<!-- Generated by docs/alati/sc-func-01-registar.cjs --test2; do not edit (SC-F08). -->',
    '# SC-FUNC-01 — test2 function and call inventory',
    '',
    'Scope: root HTML and ES modules, src runtime and isolated LAB sources. Public information pages are separate. Tests/tools are not runtime.',
    'Direct lexical/import and single-return factory bindings are resolved statically. A question mark is an unresolved or external call, not proof of an unused function. Callback references are registration candidates, not measured invocations.',
    'Exact AST body matches preserve identifiers and operators; they require review, not automatic deletion. Semantic equivalents with different syntax require SC-REND-01 / SSOT review.',
    '',
    '| Scope | Files | Functions (all, including anonymous) | Call sites | Resolved targets | Callback references |',
    '|---|---:|---:|---:|---:|---:|',
  ];
  for (const group of [...new Set(files.map(file => file.group))]) {
    const calls = result.calls.filter(call => call.unit.group === group);
    lines.push('| ' + group + ' | ' + files.filter(file => file.group === group).length + ' | ' +
      result.functions.filter(fn => fn.unit.group === group).length + ' | ' + calls.length + ' | ' +
      calls.filter(call => call.target).length + ' | ' + calls.reduce((n, call) => n + call.callbacks.length, 0) + ' |');
  }
  lines.push('', '## Source identity (SHA-256)', '', '| File | Hash |', '|---|---|');
  for (const file of files) lines.push('| ' + file.file + ' | ' + digest(file.source) + ' |');
  lines.push('', '## Exact-body review candidates', '', '| Review ID | Scope | Function locations |', '|---|---|---|');
  for (const clone of result.clones) {
    lines.push('| ' + clone.id + ' | ' + clone.functions[0].unit.group + ' | ' + clone.functions.map(fn => esc(fn.id)).join('; ') + ' |');
  }
  if (!result.clones.length) lines.push('| None | - | - |');
  for (const unit of result.units) {
    lines.push('', '## ' + unit.id, '', '| Function (qualified) | Lines | Parameters | Incoming resolved calls / callbacks |', '|---|---|---|---:|');
    for (const fn of result.functions.filter(fn => fn.unit === unit)) {
      lines.push('| ' + esc(fn.qualified) + '@' + unit.location(fn.node) + ' | ' + fn.line + '-' + fn.end + ' | ' +
        esc(fn.params || '-') + ' | ' + fn.refs.filter(ref => ref.role === 'call').length + ' / ' +
        fn.refs.filter(ref => ref.role !== 'call').length + ' |');
    }
    lines.push('', '| Caller | Site | Callee expression | Resolved target or ? | Callback references |', '|---|---|---|---|---|');
    for (const call of result.calls.filter(call => call.unit === unit)) {
      lines.push('| ' + esc(call.owner ? call.owner.qualified + '@' + unit.location(call.owner.node) : '<module>') + ' | ' +
        call.location + ' | ' + esc(call.callee) + ' | ' + esc(call.target?.id ?? '?') + ' | ' +
        call.callbacks.map(callback => callback.label + ': ' + esc(callback.target.id)).join('; ') + ' |');
    }
  }
  return lines.join('\n') + '\n';
}

function verifyInventory(output, saved, cloneIds, reviewed) {
  assert.ok(saved === output, 'Stale function inventory: regenerate before review. Actual SHA-256 ' + digest(saved) + '; expected ' + digest(output));
  assert.deepEqual([...reviewed].sort(), [...cloneIds].sort(),
    'New or changed exact-body match: review responsibilities; remove duplicate or document justified exception.');
}

function selfTest() {
  const sample = analyse([
    { file: 'src/a.mjs', id: 'src/a.mjs', group: 'production', offset: 0, type: 'module',
      source: 'export function f(x){return x+1;} export function g(x){return x+1;} export function factory(){return {go(x){return f(x);}};}' },
    { file: 'src/b.mjs', id: 'src/b.mjs', group: 'production', offset: 0, type: 'module',
      source: 'import {f as alias,factory} from "./a.mjs"; const view=factory(); alias(1); view.go(2); function shadow(alias){alias(3);} window.addEventListener("x",alias);' },
  ]);
  const find = name => sample.calls.find(call => call.callee === name && !call.owner);
  assert.equal(find('alias').target.name, 'f');
  assert.equal(find('view.go').target.name, 'go');
  assert.equal(sample.calls.find(call => call.owner?.name === 'shadow').target, null);
  assert.equal(find('window.addEventListener').callbacks[0].target.name, 'f');
  assert.equal(sample.clones.length, 1);
  assert.deepEqual(sample.clones[0].functions.map(fn => fn.name), ['f', 'g']);
  assert.throws(() => analyse([{ file: 'bad.mjs', id: 'bad.mjs', group: 'production', offset: 0, type: 'module', source: 'function {' }]));
  verifyInventory('same', 'same', ['a'], ['a']);
  assert.throws(() => verifyInventory('new', 'old', [], []), /Stale function inventory/);
  assert.throws(() => verifyInventory('same', 'same', ['a', 'b'], ['a']), /New or changed exact-body match/);
  console.log('SC-FUNC-01 parser, import alias, factory, shadow, callback, clone and rejection controls passed.');
}

function main() {
  if (process.argv[2] === '--self-test') return selfTest();
  const project = process.argv[2] === '--test2';
  if (!project && !process.argv[2]) throw new Error('Usage: sc-func-01-registar.cjs --test2 [--check] | --self-test | index.html');
  const files = project ? readProject() : [{
    file: process.argv[2], group: 'historical', source: fs.readFileSync(process.argv[2], 'utf8'),
  }];
  const result = analyse(files.flatMap(file => sourceUnits(file.file, file.source, file.group)));
  const output = report(files, result);
  if (process.argv.includes('--check')) {
    const register = path.join(root, 'docs/tehnika/standardi/SC-FUNC-01-TEST2-REGISTAR.md');
    const saved = fs.readFileSync(register, 'utf8');
    const standard = fs.readFileSync(path.join(root, 'docs/tehnika/standardi/SC-FUNC-01-REGISTAR-FUNKCIJA-I-POZIVA.md'), 'utf8');
    const reviewed = [...standard.matchAll(/^<!-- SC-FUNC-REVIEW: ([a-f0-9]{20}) -->$/gm)].map(match => match[1]).sort();
    verifyInventory(output, saved, result.clones.map(clone => clone.id), reviewed);
    console.log('SC-FUNC-01 inventory and exact-body review gate passed.');
  } else {
    process.stdout.write(output);
  }
}

if (require.main === module) {
  try { main(); } catch (error) { console.error(error.stack); process.exitCode = 1; }
}
