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

export function hasAdminAccess(role?: UserRole | null): boolean {
	if (!role) {
		return false;
	}
	return ADMIN_ROLES.includes(role);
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
