import { describe, expect, it } from 'vitest';
import {
	ADMIN_PERMISSIONS,
	hasAdminAccess,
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
	});

	it('resolves page metadata for known and nested routes', () => {
		expect(getPageMetaByPathname('/products').title).toBe('Products');
		expect(getPageMetaByPathname('/products/new').title).toBe('Products');
		expect(getPageMetaByPathname('/unknown-path').title).toBe(
			'Admin Console',
		);
		expect(BRAND.adminName).toBe('Armoniq Admin');
	});
});
