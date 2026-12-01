import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/hooks/usePermissions';
import { useAuthStore } from '@/store/auth.store';

describe('usePermissions', () => {
	beforeEach(() => {
		useAuthStore.setState({
			user: null,
			status: 'idle',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
	});

	it('returns all permissions for ADMIN users', () => {
		useAuthStore.getState().setSession({
			id: 'admin-1',
			firstName: 'Admin',
			lastName: 'User',
			email: 'admin@armoniq.com',
			role: 'ADMIN',
		});

		const { result } = renderHook(() => usePermissions());

		expect(result.current.isAdmin).toBe(true);
		expect(result.current.role).toBe('ADMIN');
		expect(result.current.can(ADMIN_PERMISSIONS.PRODUCTS_MANAGE)).toBe(true);
		expect(
			result.current.canAny([
				ADMIN_PERMISSIONS.ORDERS_MANAGE,
				ADMIN_PERMISSIONS.BLOG_MANAGE,
			]),
		).toBe(true);
		expect(
			result.current.canAll([
				ADMIN_PERMISSIONS.DASHBOARD_VIEW,
				ADMIN_PERMISSIONS.SETTINGS_MANAGE,
			]),
		).toBe(true);
	});

	it('returns no permissions for CLIENT or unauthenticated users', () => {
		useAuthStore.getState().setSession({
			id: 'client-1',
			firstName: 'Client',
			lastName: 'User',
			email: 'client@armoniq.com',
			role: 'CLIENT',
		});

		const { result } = renderHook(() => usePermissions());

		expect(result.current.isAdmin).toBe(false);
		expect(result.current.permissions).toEqual([]);
		expect(result.current.can(ADMIN_PERMISSIONS.DASHBOARD_VIEW)).toBe(false);
		expect(result.current.canAny([ADMIN_PERMISSIONS.DASHBOARD_VIEW])).toBe(
			false,
		);
		expect(result.current.canAll([ADMIN_PERMISSIONS.DASHBOARD_VIEW])).toBe(
			false,
		);
	});
});
