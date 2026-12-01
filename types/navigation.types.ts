import type { AdminPermission } from '@/constants/permissions';

export type NavIconKey =
	| 'dashboard'
	| 'products'
	| 'categories'
	| 'orders'
	| 'users'
	| 'reviews'
	| 'banners'
	| 'slides'
	| 'blog'
	| 'settings';

export interface NavItem {
	id: string;
	label: string;
	href: string;
	icon: NavIconKey;
	requiredPermission?: AdminPermission;
	badge?: string;
	description?: string;
}

export interface NavGroup {
	id: string;
	label: string;
	items: NavItem[];
}
