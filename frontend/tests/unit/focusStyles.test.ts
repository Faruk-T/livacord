import { describe, expect, it } from 'vitest';
import { listSourceFiles } from './support/sourceFiles';

const styles = listSourceFiles('src/presentation/styles', ['.css']);

/** Returns every CSS rule as `{ selector, body }`, ignoring comments. */
function cssRules(content: string): { selector: string; body: string }[] {
  const withoutComments = content.replace(/\/\*[\s\S]*?\*\//g, '');
  const matches = [...withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  return matches.map(([, selector = '', body = '']) => ({ selector: selector.trim(), body }));
}

describe('focus styles', () => {
  it('draws a visible global focus ring for keyboard users', () => {
    const base = styles.find((file) => file.path.endsWith('base.css'));
    const rules = cssRules(base?.content ?? '');
    const ring = rules.find((rule) => rule.selector === ':focus-visible');
    expect(ring?.body).toMatch(/outline:\s*2px solid/);
  });

  it('only removes the outline where a component draws its own focus ring', () => {
    // uxigl Input renders its own ring, so hiding the browser outline on its <input> is safe.
    const allowed = ['.lc-auth-form input:focus-visible'];
    const offenders = styles.flatMap((file) =>
      cssRules(file.content)
        .filter((rule) => /outline:\s*(none|0)\b/.test(rule.body))
        .filter((rule) => !allowed.includes(rule.selector))
        .map((rule) => `${file.path}: ${rule.selector}`),
    );
    expect(offenders).toEqual([]);
  });
});
