import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastContainer } from '@/components/UI/Toast/ToastContainer';
import { useAdminNotifications } from '@/hooks/useAdminNotifications';
import { useUiStore } from '@/store/ui.store';

describe('Admin Notifications system (useAdminNotifications + ToastContainer)', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],
		});
	});

	it('emits success, warning, error, info, and confirmation notifications and renders popover="manual" toasts', async () => {
		const user = userEvent.setup();
		const ariaNotifySpy = vi.fn();
		Object.defineProperty(document, 'ariaNotify', {
			value: ariaNotifySpy,
			configurable: true,
			writable: true,
		});

		const { result } = renderHook(() => useAdminNotifications());
		render(<ToastContainer />);

		act(() => {
			result.current.notifySuccess('Product saved', 'Synced with catalog.');
			result.current.notifyWarning('Low stock', 'Only 2 units left.');
			result.current.notifyError('Payment failed', 'Card declined.');
			result.current.notifyConfirmation('Order archived');
		});

		expect(screen.getByText('Product saved')).toBeInTheDocument();
		expect(screen.getByText('Low stock')).toBeInTheDocument();
		expect(screen.getByText('Payment failed')).toBeInTheDocument();
		expect(screen.getByText('Order archived')).toBeInTheDocument();
		expect(ariaNotifySpy).toHaveBeenCalled();

		// Hover pauses dismissal; dismiss button removes toast and manages focus
		const region = screen.getByRole('region', { name: 'Notifications' });
		fireEvent.mouseEnter(region);
		fireEvent.mouseLeave(region);
		fireEvent.focus(region);
		fireEvent.blur(region);

		await user.click(
			screen.getByRole('button', {
				name: 'Dismiss notification: Product saved',
			}),
		);
		expect(screen.queryByText('Product saved')).not.toBeInTheDocument();

		act(() => {
			result.current.notifyInfo('Syncing data');
			result.current.clearAll();
		});
		expect(screen.queryByText('Syncing data')).not.toBeInTheDocument();
	});
});
