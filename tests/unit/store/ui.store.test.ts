import { beforeEach, describe, expect, it } from 'vitest';
import { useUiStore } from '@/store/ui.store';

describe('useUiStore', () => {
	beforeEach(() => {
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],
		});
	});

	it('toggles sidebar and mobile drawer states', () => {
		useUiStore.getState().toggleSidebar();
		expect(useUiStore.getState().sidebarCollapsed).toBe(true);

		useUiStore.getState().setSidebarCollapsed(false);
		expect(useUiStore.getState().sidebarCollapsed).toBe(false);

		useUiStore.getState().openMobileDrawer();
		expect(useUiStore.getState().mobileDrawerOpen).toBe(true);

		useUiStore.getState().closeMobileDrawer();
		expect(useUiStore.getState().mobileDrawerOpen).toBe(false);

		useUiStore.getState().toggleMobileDrawer();
		expect(useUiStore.getState().mobileDrawerOpen).toBe(true);
	});

	it('cycles theme modes and manages toast queue', () => {
		expect(useUiStore.getState().theme).toBe('system');
		useUiStore.getState().cycleTheme();
		expect(useUiStore.getState().theme).toBe('light');
		useUiStore.getState().cycleTheme();
		expect(useUiStore.getState().theme).toBe('dark');
		useUiStore.getState().cycleTheme();
		expect(useUiStore.getState().theme).toBe('system');

		useUiStore.getState().setTheme('dark');
		expect(useUiStore.getState().theme).toBe('dark');

		const id = useUiStore.getState().addToast({
			title: 'Saved',
			description: 'Changes persisted.',
			variant: 'success',
		});
		expect(useUiStore.getState().toasts).toHaveLength(1);

		useUiStore.getState().removeToast(id);
		expect(useUiStore.getState().toasts).toHaveLength(0);

		useUiStore.getState().addToast({ title: 'A', variant: 'info' });
		useUiStore.getState().clearToasts();
		expect(useUiStore.getState().toasts).toHaveLength(0);
	});
});
