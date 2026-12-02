import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import type { NavGroup } from '@/types/navigation.types';

export const APP_ROUTES = {
	HOME: '/',
	LOGIN: '/login',
	VERIFY_EMAIL: '/verify-email',
	FORGOT_PASSWORD: '/forgot-password',
	RESET_PASSWORD: '/reset-password',
	UNAUTHORIZED: '/unauthorized',
	DASHBOARD: '/dashboard',
	PRODUCTS: '/products',
	PRODUCTS_NEW: '/products/new',
	CATEGORIES: '/categories',
	ORDERS: '/orders',
	USERS: '/users',
	REVIEWS: '/reviews',
	BANNERS: '/banners',
	SLIDES: '/slides',
	BLOG: '/blog',
	BLOG_NEW: '/blog/new',
	SETTINGS: '/settings',
} as const;

export const PUBLIC_ROUTES: readonly string[] = [
	APP_ROUTES.LOGIN,
	APP_ROUTES.VERIFY_EMAIL,
	APP_ROUTES.FORGOT_PASSWORD,
	APP_ROUTES.RESET_PASSWORD,
	APP_ROUTES.UNAUTHORIZED,
];

export const API_ENDPOINTS = {
	AUTH: {
		LOGIN: '/auth/login',
		LOGOUT: '/auth/logout',
		REFRESH: '/auth/refresh',
		VERIFY_EMAIL: '/auth/verify-email',
		RESEND_VERIFICATION: '/auth/resend-verification',
		FORGOT_PASSWORD: '/auth/forgot-password',
		RESET_PASSWORD: '/auth/reset-password',
	},
	USERS: {
		ME: '/users/me',
		BASE: '/users',
	},
	HEALTH: '/health',
	PRODUCTS: '/products',
	PRODUCTS_FEATURED: '/products/featured',
	CATEGORIES: '/categories',
	SUBCATEGORIES_ALL: '/categories/subcategories/all',
	ORDERS: '/orders',
	ORDERS_ADMIN: '/orders/admin',
	MEDIA: {
		BASE: '/media',
		SIGNATURE: '/media/signature',
		DETAILS: '/media/details',
	},
	BANNERS: '/banners',
	SLIDES: '/slides',
	REVIEWS: '/reviews',
	BLOG: '/blog',
	BLOG_ADMIN: '/blog/admin',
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
				requiredPermission: ADMIN_PERMISSIONS.DASHBOARD_VIEW,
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
				requiredPermission: ADMIN_PERMISSIONS.PRODUCTS_MANAGE,
				description: 'Musical instruments catalog & inventory',
			},
			{
				id: 'categories',
				label: 'Categories',
				href: APP_ROUTES.CATEGORIES,
				icon: 'categories',
				requiredPermission: ADMIN_PERMISSIONS.CATEGORIES_MANAGE,
				description: 'Categories and subcategories hierarchy',
			},
			{
				id: 'orders',
				label: 'Orders',
				href: APP_ROUTES.ORDERS,
				icon: 'orders',
				requiredPermission: ADMIN_PERMISSIONS.ORDERS_MANAGE,
				description: 'Order processing, status, and tracking',
			},
			{
				id: 'users',
				label: 'Users',
				href: APP_ROUTES.USERS,
				icon: 'users',
				requiredPermission: ADMIN_PERMISSIONS.USERS_MANAGE,
				description: 'Customers, roles, and account management',
			},
			{
				id: 'reviews',
				label: 'Reviews',
				href: APP_ROUTES.REVIEWS,
				icon: 'reviews',
				requiredPermission: ADMIN_PERMISSIONS.REVIEWS_MODERATE,
				description: 'Product ratings, customer feedback, and moderation',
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
				requiredPermission: ADMIN_PERMISSIONS.BANNERS_MANAGE,
				description: 'Promotional store banners',
			},
			{
				id: 'slides',
				label: 'Home Slides',
				href: APP_ROUTES.SLIDES,
				icon: 'slides',
				requiredPermission: ADMIN_PERMISSIONS.SLIDES_MANAGE,
				description: 'Hero carousel slides and CTAs',
			},
			{
				id: 'blog',
				label: 'Blog Posts',
				href: APP_ROUTES.BLOG,
				icon: 'blog',
				requiredPermission: ADMIN_PERMISSIONS.BLOG_MANAGE,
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
				requiredPermission: ADMIN_PERMISSIONS.SETTINGS_MANAGE,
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
