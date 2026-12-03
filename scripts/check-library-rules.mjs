#!/usr/bin/env node
/**
 * AHIG UI — gate de regras da biblioteca.
 *
 * Roda sem dependências externas:
 *   node scripts/check-library-rules.mjs
 *   node scripts/check-library-rules.mjs --strict   (warnings viram erro)
 *
 * Saída: erros e avisos agrupados por arquivo. Exit code 1 se houver erro
 * (ou warning em modo --strict).
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src', 'app');
const COMPONENTS_DIR = join(SRC, 'components', 'ahig');
const BARREL = join(COMPONENTS_DIR, 'index.ts');
const PUBLIC_API = join(SRC, 'public-api.ts');
const STRICT = process.argv.includes('--strict');

const errors = [];
const warnings = [];

const rel = (file) => relative(ROOT, file);

/** Remove comentários de linha e bloco (heurística suficiente para regras). */
function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');
}

function walk(dir, predicate = () => true) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...walk(full, predicate));
    } else if (predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

function add(list, file, line, message) {
  list.push({ file: rel(file), line, message });
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

// -----------------------------------------------------------------------------
// 1. Componentes: selector, OnPush, template/styles, imports proibidos
// -----------------------------------------------------------------------------
const componentFiles = walk(COMPONENTS_DIR, (f) => f.endsWith('.component.ts'));
const barrelText = readFileSync(BARREL, 'utf8');

for (const file of componentFiles) {
  const raw = readFileSync(file, 'utf8');
  const code = stripComments(raw);

  const selector = code.match(/selector\s*:\s*'([^']+)'/);
  if (!selector) {
    add(errors, file, 1, "componente sem 'selector' declarado");
  } else if (!/^ahig-[a-z0-9]+(-[a-z0-9]+)*$/.test(selector[1])) {
    add(errors, file, 1, `selector "${selector[1]}" deve seguir o padrão "ahig-<nome>"`);
  }

  if (!/changeDetection\s*:\s*ChangeDetectionStrategy\.OnPush/.test(code)) {
    add(errors, file, 1, 'componente deve usar ChangeDetectionStrategy.OnPush');
  }

  const classMatch = code.match(/export\s+class\s+(\w+)/);
  if (!classMatch) {
    add(errors, file, 1, 'componente sem export class');
  } else if (!/^Ahig[A-Z0-9]\w*Component$/.test(classMatch[1])) {
    add(errors, file, 1, `classe "${classMatch[1]}" deve seguir o padrão Ahig<Nome>Component`);
  }

  if (!/(template\s*:|templateUrl\s*:)/.test(code)) {
    add(errors, file, 1, 'componente sem template/templateUrl');
  }
  if (!/(styles\s*:|styleUrl\s*:)/.test(code)) {
    add(errors, file, 1, 'componente sem styles/styleUrl');
  }

  if (/standalone\s*:\s*false/.test(code)) {
    add(errors, file, 1, 'componente deve ser standalone (padrão Angular 22)');
  }

  if (/from\s+['"]@angular\/material/.test(code)) {
    add(errors, file, 1, '@angular/material é proibido no core da biblioteca (apenas demo)');
  }

  if (/from\s+['"]@angular\/animations/.test(code)) {
    add(errors, file, 1, '@angular/animations é proibido (use GSAP + View Transitions)');
  }

  if (/::ng-deep/.test(code)) {
    add(errors, file, 1, '::ng-deep é proibido');
  }
  if (/ViewEncapsulation\.None/.test(code)) {
    add(errors, file, 1, 'ViewEncapsulation.None é proibido');
  }

  // Cores literais em estilos de componente.
  const colorPattern = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/g;
  let match;
  while ((match = colorPattern.exec(code)) !== null) {
    add(errors, file, lineOf(code, match.index), `cor literal "${match[0]}" — use tokens --ahig-*`);
  }

  // API legada por decorators.
  for (const [pattern, message] of [
    [/@Input\s*\(/, '@Input() decorator — use input()/model()'],
    [/@Output\s*\(/, '@Output() decorator — use output()'],
    [/@ViewChild\s*\(/, '@ViewChild() decorator — use viewChild()'],
  ]) {
    if (pattern.test(code)) add(warnings, file, 1, message);
  }

  if (/!important/.test(code)) {
    add(warnings, file, 1, '!important em componente — prefira especificidade/`@layer`');
  }

  if (/queueMicrotask\s*\(/.test(code)) {
    add(warnings, file, 1, 'queueMicrotask não garante render em zoneless — use afterNextRender/afterRenderEffect');
  }

  // Export no barrel.
  const exportPath = './' + relative(COMPONENTS_DIR, file).replace(/\\/g, '/').replace(/\.ts$/, '');
  if (!barrelText.includes(`'${exportPath}'`)) {
    add(errors, file, 1, `componente não exportado no barrel: adicione export * from '${exportPath}';`);
  }
}

// -----------------------------------------------------------------------------
// 2. Core: APIs de browser cruas e Material
// -----------------------------------------------------------------------------
const coreFiles = walk(join(SRC, 'core'), (f) => f.endsWith('.ts'));

for (const file of coreFiles) {
  const code = stripComments(readFileSync(file, 'utf8'));

  const barePatterns = [
    [/(?<![\w.$])window\./, 'window. cru — use DOCUMENT/defaultView + isPlatformBrowser'],
    [/(?<![\w.$])document\./, 'document. cru — injete DOCUMENT'],
    [/(?<![\w.?$])localStorage\b/, 'localStorage cru — use DOCUMENT.defaultView + guarda'],
    [/(?<![\w.?$])matchMedia\b/, 'matchMedia cru — use DOCUMENT.defaultView + guarda'],
    [
      /(?<![\w.?$])requestAnimationFrame\b/,
      'requestAnimationFrame cru — use defaultView + guarda',
    ],
    [/(?<![\w.?$])IntersectionObserver\b/, 'IntersectionObserver cru — guarde no browser'],
  ];

  for (const [pattern, message] of barePatterns) {
    const match = pattern.exec(code);
    if (match) add(errors, file, lineOf(code, match.index), message);
  }

  if (/from\s+['"]@angular\/material/.test(code)) {
    add(errors, file, 1, '@angular/material é proibido no core');
  }
}

// -----------------------------------------------------------------------------
// 3. API pública
// -----------------------------------------------------------------------------
for (const domain of ['./components/ahig', './core/glass', './core/animations', './core/router']) {
  const publicApi = readFileSync(PUBLIC_API, 'utf8');
  if (!publicApi.includes(`'${domain}'`)) {
    add(errors, PUBLIC_API, 1, `public-api.ts não exporta o domínio ${domain}`);
  }
}

const domainBarrels = [
  join(SRC, 'core', 'glass', 'index.ts'),
  join(SRC, 'core', 'animations', 'index.ts'),
  join(SRC, 'core', 'router', 'index.ts'),
];
for (const barrel of domainBarrels) {
  const dir = dirname(barrel);
  const files = readdirSync(dir).filter(
    (f) => f.endsWith('.ts') && f !== 'index.ts' && !f.endsWith('.spec.ts'),
  );
  const text = readFileSync(barrel, 'utf8');
  for (const file of files) {
    const exportPath = './' + file.replace(/\.ts$/, '');
    if (!text.includes(`'${exportPath}'`)) {
      add(errors, barrel, 1, `arquivo público não exportado: ${exportPath}`);
    }
  }
}

// -----------------------------------------------------------------------------
// 4. Regras específicas do repositório
// -----------------------------------------------------------------------------
const allTs = walk(SRC, (f) => f.endsWith('.ts'));
for (const file of allTs) {
  const code = stripComments(readFileSync(file, 'utf8'));
  if (/from\s+['"]@angular\/animations/.test(code)) {
    add(errors, file, 1, '@angular/animations é proibido em todo o repositório');
  }
}

// A biblioteca nunca pode depender do playground/demo.
const libraryFiles = [
  ...walk(join(SRC, 'components'), (f) => f.endsWith('.ts')),
  ...coreFiles,
  PUBLIC_API,
];
for (const file of libraryFiles) {
  const code = stripComments(readFileSync(file, 'utf8'));
  if (/from\s+['"][^'"]*\/demo\//.test(code) || /from\s+['"][^'"]*demo\//.test(code)) {
    add(errors, file, 1, 'código de biblioteca não pode importar do playground/demo');
  }
}

// -----------------------------------------------------------------------------
// 5. Relatório
// -----------------------------------------------------------------------------
const group = (list) => {
  const map = new Map();
  for (const item of list) {
    if (!map.has(item.file)) map.set(item.file, []);
    map.get(item.file).push(item);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
};

const print = (title, list) => {
  if (list.length === 0) return;
  console.log(`\n${title} (${list.length})`);
  for (const [file, items] of group(list)) {
    console.log(`  ${file}`);
    for (const item of items) {
      console.log(`    ${item.line}: ${item.message}`);
    }
  }
};

console.log('AHIG UI — library rules');
console.log(`  componentes: ${componentFiles.length} | arquivos core: ${coreFiles.length}`);

print('ERROS', errors);
print('AVISOS', warnings);

const failed = errors.length > 0 || (STRICT && warnings.length > 0);
if (!failed) {
  console.log('\n✅ Regras da biblioteca OK.');
}
console.log(
  `\n${errors.length} erro(s), ${warnings.length} aviso(s)${STRICT ? ' (strict)' : ''}.`,
);

process.exit(failed ? 1 : 0);
