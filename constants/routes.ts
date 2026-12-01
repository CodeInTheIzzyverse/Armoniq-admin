import type { NavGroup } from '@/types/navigation.types';

export const APP_ROUTES = {
	HOME: '/',
	LOGIN: '/login',
	UNAUTHORIZED: '/unauthorized',
	DASHBOARD: '/dashboard',
	PRODUCTS: '/products',
	PRODUCTS_NEW: '/products/new',
	CATEGORIES: '/categories',
	ORDERS: '/orders',
	USERS: '/users',
	BANNERS: '/banners',
	SLIDES: '/slides',
	BLOG: '/blog',
	BLOG_NEW: '/blog/new',
	SETTINGS: '/settings',
} as const;

export const PUBLIC_ROUTES: readonly string[] = [
	APP_ROUTES.LOGIN,
	APP_ROUTES.UNAUTHORIZED,
];

export const API_ENDPOINTS = {
	AUTH: {
		LOGIN: '/auth/login',
		LOGOUT: '/auth/logout',
		REFRESH: '/auth/refresh',
	},
	USERS: {
		ME: '/users/me',
		BASE: '/users',
	},
	HEALTH: '/health',
	PRODUCTS: '/products',
	CATEGORIES: '/categories',
	ORDERS: '/orders',
	BANNERS: '/banners',
	SLIDES: '/slides',
	BLOG: '/blog',
	SETTINGS: '/store-settings',
} as const;

export const ADMIN_NAV_GROUPS: readonly NavGroup[] = [
	{
		id: 'overview',
		label: 'Overview',
		items: [
			{
				id: 'dashboard',
				label: 'Dashboard',
				href: APP_ROUTES.DASHBOARD,
				icon: 'dashboard',
				description: 'Key metrics, sales trends, and recent activity',
			},
		],
	},
	{
		id: 'commerce',
		label: 'Commerce',
		items: [
			{
				id: 'products',
				label: 'Products',
				href: APP_ROUTES.PRODUCTS,
				icon: 'products',
				description: 'Musical instruments catalog & inventory',
			},
			{
				id: 'categories',
				label: 'Categories',
				href: APP_ROUTES.CATEGORIES,
				icon: 'categories',
				description: 'Categories and subcategories hierarchy',
			},
			{
				id: 'orders',
				label: 'Orders',
				href: APP_ROUTES.ORDERS,
				icon: 'orders',
				description: 'Order processing, status, and tracking',
			},
			{
				id: 'users',
				label: 'Users',
				href: APP_ROUTES.USERS,
				icon: 'users',
				description: 'Customers, roles, and account management',
			},
		],
	},
	{
		id: 'content',
		label: 'Content & Marketing',
		items: [
			{
				id: 'banners',
				label: 'Banners',
				href: APP_ROUTES.BANNERS,
				icon: 'banners',
				description: 'Promotional store banners',
			},
			{
				id: 'slides',
				label: 'Home Slides',
				href: APP_ROUTES.SLIDES,
				icon: 'slides',
				description: 'Hero carousel slides and CTAs',
			},
			{
				id: 'blog',
				label: 'Blog Posts',
				href: APP_ROUTES.BLOG,
				icon: 'blog',
				description: 'Editorial articles and publishing status',
			},
		],
	},
	{
		id: 'system',
		label: 'Storefront',
		items: [
			{
				id: 'settings',
				label: 'Store Settings',
				href: APP_ROUTES.SETTINGS,
				icon: 'settings',
				description: 'Branding, logos, contact info, and social links',
			},
		],
	},
] as const;

export function getPageMetaByPathname(pathname: string): {
	title: string;
	description: string;
} {
	for (const group of ADMIN_NAV_GROUPS) {
		for (const item of group.items) {
			if (
				pathname === item.href ||
				(item.href !== '/' && pathname.startsWith(`${item.href}/`))
			) {
				return {
					title: item.label,
					description: item.description ?? '',
				};
			}
		}
	}

	return {
		title: 'Admin Console',
		description: 'Armoniq Store Administration',
	};
}
