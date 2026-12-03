#!/usr/bin/env node
/**
 * AHIG UI — gerador de componente padronizado.
 *
 * Uso:
 *   npm run generate:component -- --name=ahig-toolbar --category=navigation
 *   npm run generate:component -- --name=ahig-toolbar --category=navigation --dry-run
 *
 * O script cria o componente + spec e registra o export no barrel público.
 * Depois de gerar, implemente a API e rode:
 *   npm run check:rules && npm run build && npm run test:ci
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS_DIR = join(ROOT, 'src', 'app', 'components', 'ahig');
const BARREL = join(COMPONENTS_DIR, 'index.ts');

const args = process.argv.slice(2);
const getArg = (name) => {
  const prefix = `--${name}=`;
  const found = args.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : null;
};

const name = getArg('name');
const category = getArg('category');
const dryRun = args.includes('--dry-run');

if (!name || !category) {
  console.error(
    'Uso: npm run generate:component -- --name=ahig-<nome> --category=<categoria> [--dry-run]',
  );
  process.exit(1);
}

if (!/^ahig-[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  console.error(`Nome inválido: "${name}". Use kebab-case com prefixo ahig-, ex.: ahig-toolbar.`);
  process.exit(1);
}

if (!/^[a-z][a-z0-9-]*$/.test(category)) {
  console.error(`Categoria inválida: "${category}". Use kebab-case, ex.: navigation, feedback.`);
  process.exit(1);
}

const baseName = name
  .replace(/^ahig-/, '')
  .split('-')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(' ');
const className = 'Ahig' + baseName.replace(/ /g, '') + 'Component';

const directory = join(COMPONENTS_DIR, category);
const componentPath = join(directory, `${name}.component.ts`);
const specPath = join(directory, `${name}.component.spec.ts`);

if (existsSync(componentPath)) {
  console.error(`Componente já existe: ${componentPath}`);
  process.exit(1);
}

const componentSource = `import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

/**
 * AHIG ${baseName} — descreva aqui o contrato público.
 *
 * Regras: tokens --ahig-*, SSR-safe, acessibilidade obrigatória, sem Material.
 * Leia docs/COMPONENT_GUIDE.md e docs/TAILWIND.md antes de implementar.
 */
@Component({
  selector: '${name}',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <div
      class="${name}"
      role="group"
      [attr.aria-label]="ariaLabel()"
      ahigGlass="surface-card"
      ahigSpotlight
    >
      <ng-content />
    </div>
  \`,
  styles: \`
    :host {
      display: block;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
    }

    /* Reset local: não dependa de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .${name} {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-gap-tight);
      padding: var(--ahig-pad-card);
      border-radius: var(--ahig-radius-card);
    }
  \`,
})
export class ${className} {
  /** Nome acessível do grupo; obrigatório quando não há título visível. */
  readonly ariaLabel = input<string | null>(null);
}
`;

const specSource = `import { TestBed } from '@angular/core/testing';
import { ${className} } from './${name}.component';

describe('${className}', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [${className}],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(${className});
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should expose an accessible name', async () => {
    const fixture = TestBed.createComponent(${className});
    fixture.componentRef.setInput('ariaLabel', 'Exemplo');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[aria-label="Exemplo"]')).toBeTruthy();
  });
});
`;

const exportLine = `export * from './${category}/${name}.component';`;
const barrelText = readFileSync(BARREL, 'utf8');
const updatedBarrel = barrelText.includes(exportLine) ? barrelText : `${barrelText.trimEnd()}\n${exportLine}\n`;

if (dryRun) {
  console.log(`--- ${componentPath} ---\n${componentSource}`);
  console.log(`--- ${specPath} ---\n${specSource}`);
  console.log(`--- ${BARREL} (append) ---\n${exportLine}`);
  process.exit(0);
}

mkdirSync(directory, { recursive: true });
writeFileSync(componentPath, componentSource, 'utf8');
writeFileSync(specPath, specSource, 'utf8');
writeFileSync(BARREL, updatedBarrel, 'utf8');

console.log(`✅ Componente criado: ${componentPath}`);
console.log(`✅ Spec criada: ${specPath}`);
console.log(`✅ Export adicionado ao barrel: ${exportLine}`);
console.log(`
Próximos passos:
  1. Defina a API (inputs/outputs/model) e o template.
  2. Use apenas tokens --ahig-*; nada de cor literal, Material ou Tailwind interno.
  3. Cubra teclado, foco, ARIA e reduced-motion.
  4. Adicione a demo em src/app/features/showcase.
  5. Atualize docs/COMPONENTS.md.
  6. Rode: npm run check:rules && npm run build && npm run test:ci
`);
