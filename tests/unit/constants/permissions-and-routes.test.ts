import { describe, expect, it } from 'vitest';
import {
	ADMIN_PERMISSIONS,
	getPermissionsForRole,
	getRoutePermission,
	hasAdminAccess,
	hasAllPermissions,
	hasAnyPermission,
	hasPermission,
} from '@/constants/permissions';
import { getPageMetaByPathname } from '@/constants/routes';
import { BRAND } from '@/constants/brand';

describe('permissions, routes, and brand constants', () => {
	it('evaluates admin access and permissions strictly by role', () => {
		expect(hasAdminAccess('ADMIN')).toBe(true);
		expect(hasAdminAccess('CLIENT')).toBe(false);
		expect(hasAdminAccess(null)).toBe(false);

		expect(hasPermission('ADMIN', ADMIN_PERMISSIONS.PRODUCTS_MANAGE)).toBe(
			true,
		);
		expect(hasPermission('CLIENT', ADMIN_PERMISSIONS.PRODUCTS_MANAGE)).toBe(
			false,
		);
		expect(hasPermission(undefined, ADMIN_PERMISSIONS.ORDERS_MANAGE)).toBe(
			false,
		);

		expect(getPermissionsForRole('ADMIN').length).toBeGreaterThan(0);
		expect(getPermissionsForRole('CLIENT')).toEqual([]);
		expect(getPermissionsForRole(null)).toEqual([]);

		expect(
			hasAnyPermission('ADMIN', [
				ADMIN_PERMISSIONS.PRODUCTS_MANAGE,
				ADMIN_PERMISSIONS.ORDERS_MANAGE,
			]),
		).toBe(true);
		expect(
			hasAnyPermission('CLIENT', [ADMIN_PERMISSIONS.PRODUCTS_MANAGE]),
		).toBe(false);

		expect(
			hasAllPermissions('ADMIN', [
				ADMIN_PERMISSIONS.DASHBOARD_VIEW,
				ADMIN_PERMISSIONS.SETTINGS_MANAGE,
			]),
		).toBe(true);
		expect(
			hasAllPermissions('CLIENT', [ADMIN_PERMISSIONS.DASHBOARD_VIEW]),
		).toBe(false);
	});

	it('resolves route permissions and page metadata for known and nested routes', () => {
		expect(getRoutePermission('/products')).toBe(
			ADMIN_PERMISSIONS.PRODUCTS_MANAGE,
		);
		expect(getRoutePermission('/products/123/edit')).toBe(
			ADMIN_PERMISSIONS.PRODUCTS_MANAGE,
		);
		expect(getRoutePermission('/settings')).toBe(
			ADMIN_PERMISSIONS.SETTINGS_MANAGE,
		);
		expect(getRoutePermission('/unknown-path')).toBeUndefined();

		expect(getPageMetaByPathname('/products').title).toBe('Products');
		expect(getPageMetaByPathname('/products/new').title).toBe('Products');
		expect(getPageMetaByPathname('/unknown-path').title).toBe(
			'Admin Console',
		);
		expect(BRAND.adminName).toBe('Armoniq Admin');
	});
});
