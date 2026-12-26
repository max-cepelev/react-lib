import { endFileScope, setFileScope } from '@vanilla-extract/css/fileScope';
import { describe, expect, it, vi } from 'vitest';

const capturedStyles: Array<{
	selector: string;
	rule: Record<string, unknown>;
}> = [];

vi.mock('@vanilla-extract/css', async (importOriginal) => {
	const actual = await importOriginal<typeof import('@vanilla-extract/css')>();
	return {
		...actual,
		createGlobalTheme: vi.fn(),
		globalStyle: vi.fn((selector: string, rule: Record<string, unknown>) => {
			capturedStyles.push({ selector, rule });
		}),
	};
});

setFileScope('src/theme/theme.css.ts', '@max-ts/kit');
const { theme } = await import('./theme.css');
endFileScope();

describe('theme contract and dark mode CSS rules', () => {
	it('exposes foreground.destructive alongside existing color tokens', () => {
		expect(theme.colors.foreground.primary).toBe(
			'var(--colors-foreground-primary)',
		);
		expect(theme.colors.foreground.secondary).toBe(
			'var(--colors-foreground-secondary)',
		);
		expect(theme.colors.foreground.destructive).toBe(
			'var(--colors-foreground-destructive)',
		);
	});

	it('registers dark selector, light selector, and prefers-color-scheme fallback rules', () => {
		const selectors = capturedStyles.map(({ selector }) => selector);

		expect(selectors).toContain(':root');
		expect(selectors).toContain(':root:not(.light):not([data-theme="light"])');
		expect(selectors).toContain('.light, [data-theme="light"]');
		expect(selectors).toContain('.dark, [data-theme="dark"]');

		const darkRule = capturedStyles.find(
			({ selector }) => selector === '.dark, [data-theme="dark"]',
		);
		expect(darkRule?.rule).toMatchObject({
			colorScheme: 'dark',
			vars: expect.objectContaining({
				[theme.colors.background.paper]: 'oklch(0.15 0.01 265)',
				[theme.colors.foreground.destructive]: 'oklch(0.98 0.003 264)',
			}),
		});
	});
});
