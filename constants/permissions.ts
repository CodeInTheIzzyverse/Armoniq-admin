import type { UserRole } from '@/types/auth.types';

export const ADMIN_ROLES: readonly UserRole[] = ['ADMIN'] as const;

export const ADMIN_PERMISSIONS = {
	DASHBOARD_VIEW: 'dashboard:view',
	PRODUCTS_MANAGE: 'products:manage',
	CATEGORIES_MANAGE: 'categories:manage',
	ORDERS_MANAGE: 'orders:manage',
	USERS_MANAGE: 'users:manage',
	REVIEWS_MODERATE: 'reviews:moderate',
	BANNERS_MANAGE: 'banners:manage',
	SLIDES_MANAGE: 'slides:manage',
	BLOG_MANAGE: 'blog:manage',
	SETTINGS_MANAGE: 'settings:manage',
} as const;

export type AdminPermission =
	(typeof ADMIN_PERMISSIONS)[keyof typeof ADMIN_PERMISSIONS];

const ROLE_PERMISSIONS_MAP: Record<UserRole, readonly AdminPermission[]> = {
	ADMIN: Object.values(ADMIN_PERMISSIONS),
	CLIENT: [],
};

export const ROUTE_PERMISSIONS: ReadonlyArray<{
	prefix: string;
	permission: AdminPermission;
}> = [
	{ prefix: '/dashboard', permission: ADMIN_PERMISSIONS.DASHBOARD_VIEW },
	{ prefix: '/products', permission: ADMIN_PERMISSIONS.PRODUCTS_MANAGE },
	{ prefix: '/categories', permission: ADMIN_PERMISSIONS.CATEGORIES_MANAGE },
	{ prefix: '/orders', permission: ADMIN_PERMISSIONS.ORDERS_MANAGE },
	{ prefix: '/users', permission: ADMIN_PERMISSIONS.USERS_MANAGE },
	{ prefix: '/reviews', permission: ADMIN_PERMISSIONS.REVIEWS_MODERATE },
	{ prefix: '/banners', permission: ADMIN_PERMISSIONS.BANNERS_MANAGE },
	{ prefix: '/slides', permission: ADMIN_PERMISSIONS.SLIDES_MANAGE },
	{ prefix: '/blog', permission: ADMIN_PERMISSIONS.BLOG_MANAGE },
	{ prefix: '/settings', permission: ADMIN_PERMISSIONS.SETTINGS_MANAGE },
];

export function hasAdminAccess(role?: UserRole | null): boolean {
	if (!role) {
		return false;
	}
	return ADMIN_ROLES.includes(role);
}

export function getPermissionsForRole(
	role?: UserRole | null,
): readonly AdminPermission[] {
	if (!role) {
		return [];
	}
	return ROLE_PERMISSIONS_MAP[role] ?? [];
}

export function hasPermission(
	role: UserRole | undefined | null,
	permission: AdminPermission,
): boolean {
	if (!role) {
		return false;
	}
	return ROLE_PERMISSIONS_MAP[role].includes(permission);
}

export function hasAnyPermission(
	role: UserRole | undefined | null,
	permissions: readonly AdminPermission[],
): boolean {
	if (!role || permissions.length === 0) {
		return false;
	}
	return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(
	role: UserRole | undefined | null,
	permissions: readonly AdminPermission[],
): boolean {
	if (!role) {
		return false;
	}
	return permissions.every((permission) => hasPermission(role, permission));
}

export function getRoutePermission(pathname: string): AdminPermission | undefined {
	const match = ROUTE_PERMISSIONS.find(
		({ prefix }) =>
			pathname === prefix || pathname.startsWith(`${prefix}/`),
	);
	return match?.permission;
}
