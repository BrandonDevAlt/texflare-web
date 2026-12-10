import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const srcDir = resolve(import.meta.dirname);
const modulesDir = join(srcDir, 'modules');
const sharedDir = join(srcDir, 'shared');

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (path.includes(`${sep}generated`)) {
      return [];
    }
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

function importsOf(file: string): string[] {
  const source = readFileSync(file, 'utf8');
  const pattern = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
  return [...source.matchAll(pattern)].map((match) => match[1] ?? '');
}

/** Absolute path an import points to inside src, or undefined if it is a package. */
function resolveImport(file: string, specifier: string): string | undefined {
  if (specifier.startsWith('@/')) {
    return join(srcDir, specifier.slice(2));
  }
  if (specifier.startsWith('.')) {
    return resolve(file, '..', specifier);
  }
  return undefined;
}

function moduleOf(path: string): string | undefined {
  const rel = relative(modulesDir, path);
  return rel.startsWith('..') ? undefined : rel.split(sep)[0];
}

describe('architecture (ADR-0005)', () => {
  it('a module does not import another module', () => {
    const violations = listFiles(modulesDir).flatMap((file) => {
      const own = moduleOf(file);
      return importsOf(file)
        .map((specifier) => ({
          specifier,
          target: resolveImport(file, specifier),
        }))
        .filter(({ target }) => {
          const other = target ? moduleOf(target) : undefined;
          return other !== undefined && other !== own;
        })
        .map(({ specifier }) => `${relative(srcDir, file)} -> ${specifier}`);
    });
    expect(violations).toEqual([]);
  });

  it('shared does not import from modules', () => {
    const violations = listFiles(sharedDir).flatMap((file) =>
      importsOf(file)
        .filter((specifier) => {
          const target = resolveImport(file, specifier);
          return target !== undefined && moduleOf(target) !== undefined;
        })
        .map((specifier) => `${relative(srcDir, file)} -> ${specifier}`),
    );
    expect(violations).toEqual([]);
  });
});
