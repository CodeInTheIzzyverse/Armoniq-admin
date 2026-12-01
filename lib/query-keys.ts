export const QUERY_KEYS = {
	auth: {
		all: ['auth'] as const,
		me: () => [...QUERY_KEYS.auth.all, 'me'] as const,
	},
	dashboard: {
		all: ['dashboard'] as const,
		summary: () => [...QUERY_KEYS.dashboard.all, 'summary'] as const,
		orders: () => [...QUERY_KEYS.dashboard.all, 'orders'] as const,
		products: () => [...QUERY_KEYS.dashboard.all, 'products'] as const,
		categories: () => [...QUERY_KEYS.dashboard.all, 'categories'] as const,
		users: () => [...QUERY_KEYS.dashboard.all, 'users'] as const,
	},
	products: {
		all: ['products'] as const,
		list: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.products.all, 'list', params ?? {}] as const,
		detail: (id: string) => [...QUERY_KEYS.products.all, 'detail', id] as const,
	},
	categories: {
		all: ['categories'] as const,
		list: () => [...QUERY_KEYS.categories.all, 'list'] as const,
		allSubcategories: () =>
			[...QUERY_KEYS.categories.all, 'subcategories', 'all'] as const,
		subcategories: (categoryId: string) =>
			[...QUERY_KEYS.categories.all, 'subcategories', categoryId] as const,
	},
	orders: {
		all: ['orders'] as const,
		list: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.orders.all, 'list', params ?? {}] as const,
		detail: (id: string) => [...QUERY_KEYS.orders.all, 'detail', id] as const,
	},
	users: {
		all: ['users'] as const,
		list: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.users.all, 'list', params ?? {}] as const,
		detail: (id: string) => [...QUERY_KEYS.users.all, 'detail', id] as const,
		addresses: (id: string) =>
			[...QUERY_KEYS.users.all, 'addresses', id] as const,
		orders: (id: string) =>
			[...QUERY_KEYS.users.all, 'orders', id] as const,
		loginAttempts: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.users.all, 'login-attempts', params ?? {}] as const,
	},
	banners: {
		all: ['banners'] as const,
		list: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.banners.all, 'list', params ?? {}] as const,
	},
	slides: {
		all: ['slides'] as const,
		list: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.slides.all, 'list', params ?? {}] as const,
	},
	reviews: {
		all: ['reviews'] as const,
		list: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.reviews.all, 'list', params ?? {}] as const,
	},
	blog: {
		all: ['blog'] as const,
		list: (params?: Record<string, unknown>) =>
			[...QUERY_KEYS.blog.all, 'list', params ?? {}] as const,
		detail: (id: string) => [...QUERY_KEYS.blog.all, 'detail', id] as const,
	},
	settings: {
		all: ['settings'] as const,
		store: () => [...QUERY_KEYS.settings.all, 'store'] as const,
	},
} as const;
