export type NavIconKey =
	| 'dashboard'
	| 'products'
	| 'categories'
	| 'orders'
	| 'users'
	| 'banners'
	| 'slides'
	| 'blog'
	| 'settings';

export interface NavItem {
	id: string;
	label: string;
	href: string;
	icon: NavIconKey;
	badge?: string;
	description?: string;
}

export interface NavGroup {
	id: string;
	label: string;
	items: NavItem[];
}
