import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const toasterSpy = vi.fn();

vi.mock('sonner', () => ({
	Toaster: (props: Record<string, unknown>) => {
		toasterSpy(props);
		return null;
	},
}));

vi.mock('~/theme', () => ({
	theme: {
		colors: {
			error: 'var(--colors-error)',
			info: 'var(--colors-info)',
			success: 'var(--colors-success)',
			warning: 'var(--colors-warning)',
		},
	},
}));

import { NotificationContainer } from './NotificationContainer';

describe('NotificationContainer', () => {
	it('defaults theme to system and forwards explicit theme mode to Toaster', () => {
		toasterSpy.mockClear();
		const { rerender } = render(<NotificationContainer />);

		expect(toasterSpy).toHaveBeenLastCalledWith(
			expect.objectContaining({ theme: 'system', position: 'bottom-right' }),
		);

		rerender(<NotificationContainer theme="dark" />);

		expect(toasterSpy).toHaveBeenLastCalledWith(
			expect.objectContaining({ theme: 'dark' }),
		);
	});
});
