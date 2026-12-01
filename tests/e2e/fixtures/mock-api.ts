import type { Page, Route } from '@playwright/test';

export interface MockApiState {
	authenticated: boolean;
	userRole: 'ADMIN' | 'CLIENT';
	storeName: string;
	products: Array<{
		id: string;
		name: string;
		slug: string;
		description: string;
		price: number;
		stock: number;
		categoryId: string;
		isFeatured: boolean;
		isActive: boolean;
		rating: number;
		reviewCount: number;
		images: Array<{
			url: string;
			publicId: string;
			alt: string;
			order: number;
		}>;
		specifications: Record<string, string>;
		createdAt: string;
		updatedAt: string;
	}>;
	orders: Array<{
		id: string;
		userId: string;
		customer: {
			id: string;
			firstName: string;
			lastName: string;
			email: string;
			phone: string;
		};
		items: Array<{
			productId: string;
			name: string;
			price: number;
			quantity: number;
		}>;
		subtotal: number;
		shippingCost: number;
		tax: number;
		total: number;
		status: string;
		paymentStatus: string;
		paymentMethod: string;
		trackingNumber?: string;
		shippingCarrier?: string;
		shippingAddress: {
			name: string;
			street: string;
			city: string;
			state: string;
			zipCode: string;
			country: string;
		};
		createdAt: string;
		updatedAt: string;
	}>;
	reviews: Array<{
		id: string;
		userId: string;
		productId: string;
		productName: string;
		rating: number;
		title: string;
		comment: string;
		isApproved: boolean;
		author: { id: string; firstName: string; lastName: string };
		createdAt: string;
		updatedAt: string;
	}>;
}

export function createInitialMockApiState(
	overrides: Partial<MockApiState> = {},
): MockApiState {
	return {
		authenticated: true,
		userRole: 'ADMIN',
		storeName: 'Armoniq',
		products: [
			{
				id: 'prod-strat-01',
				name: 'Fender Player Stratocaster',
				slug: 'fender-player-stratocaster',
				description:
					'Classic alder body electric guitar with maple neck.',
				price: 849,
				stock: 14,
				categoryId: 'cat-guitars',
				isFeatured: false,
				isActive: true,
				rating: 4.9,
				reviewCount: 18,
				images: [
					{
						url: 'https://res.cloudinary.com/armoniq/image/upload/v1/strat.jpg',
						publicId: 'products/strat',
						alt: 'Fender Player Stratocaster',
						order: 0,
					},
				],
				specifications: { Body: 'Alder', Neck: 'Maple' },
				createdAt: '2026-11-01T10:00:00.000Z',
				updatedAt: '2026-11-10T10:00:00.000Z',
			},
			{
				id: 'prod-synth-02',
				name: 'Roland Juno-X Synthesizer',
				slug: 'roland-juno-x-synthesizer',
				description: 'Polyphonic programmable synthesizer.',
				price: 1999,
				stock: 4,
				categoryId: 'cat-keys',
				isFeatured: true,
				isActive: true,
				rating: 4.8,
				reviewCount: 7,
				images: [],
				specifications: { Keys: '61' },
				createdAt: '2026-11-05T10:00:00.000Z',
				updatedAt: '2026-11-12T10:00:00.000Z',
			},
		],
		orders: [
			{
				id: 'ord-2026-000101',
				userId: 'usr-client-01',
				customer: {
					id: 'usr-client-01',
					firstName: 'Mateo',
					lastName: 'Silva',
					email: 'mateo@example.com',
					phone: '+57 300 555 0101',
				},
				items: [
					{
						productId: 'prod-strat-01',
						name: 'Fender Player Stratocaster',
						price: 849,
						quantity: 1,
					},
				],
				subtotal: 849,
				shippingCost: 25,
				tax: 0,
				total: 874,
				status: 'CONFIRMED',
				paymentStatus: 'COMPLETED',
				paymentMethod: 'WOMPI',
				shippingAddress: {
					name: 'Mateo Silva',
					street: 'Carrera 15 #88-10',
					city: 'Bogota',
					state: 'Cundinamarca',
					zipCode: '110221',
					country: 'Colombia',
				},
				createdAt: '2026-11-28T14:20:00.000Z',
				updatedAt: '2026-11-28T14:20:00.000Z',
			},
		],
		reviews: [
			{
				id: 'rev-01',
				userId: 'usr-client-01',
				productId: 'prod-strat-01',
				productName: 'Fender Player Stratocaster',
				rating: 5,
				title: 'Studio ready tone',
				comment: 'Zero fret buzz and crisp pickups.',
				isApproved: true,
				author: {
					id: 'usr-client-01',
					firstName: 'Mateo',
					lastName: 'Silva',
				},
				createdAt: '2026-11-20T09:00:00.000Z',
				updatedAt: '2026-11-20T09:00:00.000Z',
			},
		],
		...overrides,
	};
}

const MOCK_CATEGORIES = [
	{
		id: 'cat-guitars',
		name: 'Guitars',
		slug: 'guitars',
		description: 'Electric and acoustic guitars',
		isActive: true,
		createdAt: '2026-10-01T00:00:00.000Z',
		updatedAt: '2026-10-01T00:00:00.000Z',
	},
	{
		id: 'cat-keys',
		name: 'Keyboards & Synths',
		slug: 'keyboards-synths',
		description: 'Synthesizers and stage pianos',
		isActive: true,
		createdAt: '2026-10-02T00:00:00.000Z',
		updatedAt: '2026-10-02T00:00:00.000Z',
	},
];

const MOCK_SUBCATEGORIES = [
	{
		id: 'sub-electric',
		name: 'Electric Guitars',
		slug: 'electric-guitars',
		categoryId: 'cat-guitars',
		isActive: true,
		createdAt: '2026-10-03T00:00:00.000Z',
		updatedAt: '2026-10-03T00:00:00.000Z',
	},
];

function corsHeaders(route: Route): Record<string, string> {
	const origin =
		route.request().headers()['origin'] ?? 'http://localhost:3001';
	return {
		'Access-Control-Allow-Origin': origin,
		'Access-Control-Allow-Credentials': 'true',
		'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type,Authorization,Accept',
	};
}

function json(route: Route, body: unknown, status = 200) {
	return route.fulfill({
		status,
		contentType: 'application/json',
		headers: corsHeaders(route),
		body: JSON.stringify(body),
	});
}

function buildAdminUser(role: 'ADMIN' | 'CLIENT') {
	return {
		id: role === 'ADMIN' ? 'admin-e2e-1' : 'client-e2e-1',
		email: role === 'ADMIN' ? 'admin@armoniq.com' : 'client@armoniq.com',
		firstName: role === 'ADMIN' ? 'Isabella' : 'Camila',
		lastName: role === 'ADMIN' ? 'Bedoya' : 'Gomez',
		role,
		isActive: true,
		isEmailVerified: true,
		createdAt: '2026-09-01T00:00:00.000Z',
		updatedAt: '2026-11-01T00:00:00.000Z',
	};
}

export async function installAdminMockApi(
	page: Page,
	state: MockApiState = createInitialMockApiState(),
): Promise<MockApiState> {
	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const method = request.method();

		if (method === 'OPTIONS') {
			return route.fulfill({
				status: 204,
				headers: corsHeaders(route),
			});
		}

		const url = new URL(request.url());
		const path = url.pathname.replace(/^.*\/api\/v1/, '');

		// Auth & current user endpoints
		if (path === '/users/me' && method === 'GET') {
			if (!state.authenticated) {
				return json(route, { message: 'Unauthorized' }, 401);
			}
			return json(route, buildAdminUser(state.userRole));
		}

		if (path === '/auth/login' && method === 'POST') {
			const payload = request.postDataJSON() as {
				email?: string;
				password?: string;
			};
			if (payload.password === 'wrong-password') {
				return json(
					route,
					{ message: 'Invalid email or password.' },
					401,
				);
			}
			state.authenticated = true;
			state.userRole = payload.email?.includes('client')
				? 'CLIENT'
				: 'ADMIN';
			const user = buildAdminUser(state.userRole);
			return json(route, {
				...user,
				accessTokenExpiresIn: 3600,
				refreshTokenExpiresIn: 604800,
			});
		}

		if (path === '/auth/refresh' && method === 'POST') {
			if (!state.authenticated) {
				return json(route, { message: 'Refresh expired' }, 401);
			}
			const user = buildAdminUser(state.userRole);
			return json(route, {
				...user,
				accessTokenExpiresIn: 3600,
				refreshTokenExpiresIn: 604800,
			});
		}

		if (path === '/auth/logout' && method === 'POST') {
			state.authenticated = false;
			return json(route, { message: 'Logged out' });
		}

		// Products endpoints
		if (path === '/products' && method === 'GET') {
			const search = url.searchParams.get('search')?.toLowerCase() ?? '';
			const filtered = search
				? state.products.filter((p) =>
						p.name.toLowerCase().includes(search),
					)
				: state.products;
			return json(route, {
				data: filtered,
				meta: {
					total: filtered.length,
					page: 1,
					limit: 12,
					pages: 1,
				},
			});
		}

		if (path === '/products' && method === 'POST') {
			const body = request.postDataJSON() as Record<string, unknown>;
			const created = {
				id: `prod-new-${state.products.length + 1}`,
				name: String(body.name ?? 'New Instrument'),
				slug: String(body.name ?? 'new-instrument')
					.toLowerCase()
					.replace(/\s+/g, '-'),
				description: String(body.description ?? ''),
				price: Number(body.price ?? 0),
				stock: Number(body.stock ?? 0),
				categoryId: String(body.categoryId ?? 'cat-guitars'),
				isFeatured: Boolean(body.isFeatured),
				isActive: body.isActive !== false,
				rating: 0,
				reviewCount: 0,
				images: [],
				specifications: {},
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			};
			state.products.unshift(created);
			return json(route, created, 201);
		}

		if (/^\/products\/[^/]+\/featured$/.test(path) && method === 'PATCH') {
			const id = decodeURIComponent(
				path.replace('/products/', '').replace('/featured', ''),
			);
			const body = request.postDataJSON() as { isFeatured: boolean };
			const target = state.products.find((p) => p.id === id);
			if (!target) {
				return json(route, { message: 'Product not found' }, 404);
			}
			target.isFeatured = Boolean(body.isFeatured);
			target.updatedAt = new Date().toISOString();
			return json(route, target);
		}

		if (path.startsWith('/products/') && method === 'PATCH') {
			const id = decodeURIComponent(path.replace('/products/', ''));
			const body = request.postDataJSON() as Record<string, unknown>;
			const target = state.products.find((p) => p.id === id);
			if (!target) {
				return json(route, { message: 'Product not found' }, 404);
			}
			Object.assign(target, body, { updatedAt: new Date().toISOString() });
			return json(route, target);
		}

		if (path.startsWith('/products/') && method === 'DELETE') {
			const id = decodeURIComponent(path.replace('/products/', ''));
			state.products = state.products.filter((p) => p.id !== id);
			return json(route, { deleted: true });
		}

		// Orders endpoints
		if (path === '/orders/admin' && method === 'GET') {
			return json(route, {
				data: state.orders,
				meta: {
					total: state.orders.length,
					page: 1,
					limit: 100,
					pages: 1,
				},
			});
		}

		if (/^\/orders\/[^/]+$/.test(path) && method === 'GET') {
			const id = decodeURIComponent(path.replace('/orders/', ''));
			const order = state.orders.find((o) => o.id === id);
			if (!order) {
				return json(route, { message: 'Order not found' }, 404);
			}
			return json(route, order);
		}

		if (/^\/orders\/[^/]+\/status$/.test(path) && method === 'PATCH') {
			const id = decodeURIComponent(
				path.replace('/orders/', '').replace('/status', ''),
			);
			const body = request.postDataJSON() as { status: string };
			const order = state.orders.find((o) => o.id === id);
			if (!order) {
				return json(route, { message: 'Order not found' }, 404);
			}
			order.status = body.status;
			order.updatedAt = new Date().toISOString();
			return json(route, order);
		}

		if (/^\/orders\/[^/]+\/tracking$/.test(path) && method === 'PATCH') {
			const id = decodeURIComponent(
				path.replace('/orders/', '').replace('/tracking', ''),
			);
			const body = request.postDataJSON() as {
				trackingNumber: string;
				shippingCarrier?: string;
			};
			const order = state.orders.find((o) => o.id === id);
			if (!order) {
				return json(route, { message: 'Order not found' }, 404);
			}
			order.trackingNumber = body.trackingNumber;
			order.shippingCarrier = body.shippingCarrier;
			order.updatedAt = new Date().toISOString();
			return json(route, order);
		}

		// Categories & Subcategories
		if (path === '/categories' && method === 'GET') {
			return json(route, MOCK_CATEGORIES);
		}

		if (path === '/categories/subcategories/all' && method === 'GET') {
			return json(route, MOCK_SUBCATEGORIES);
		}

		if (
			/^\/categories\/[^/]+\/subcategories$/.test(path) &&
			method === 'GET'
		) {
			const categoryId = decodeURIComponent(
				path.replace('/categories/', '').replace('/subcategories', ''),
			);
			return json(
				route,
				MOCK_SUBCATEGORIES.filter((s) => s.categoryId === categoryId),
			);
		}

		// Banners & Slides
		if (path === '/banners' && method === 'GET') {
			return json(route, {
				data: [
					{
						id: 'ban-1',
						title: 'Winter Studio Sale',
						image: 'https://res.cloudinary.com/armoniq/image/upload/v1/banner.jpg',
						position: 0,
						isActive: true,
						createdAt: '2026-11-01T00:00:00.000Z',
						updatedAt: '2026-11-01T00:00:00.000Z',
					},
				],
				meta: { total: 1, page: 1, limit: 100, pages: 1 },
			});
		}

		if (path === '/slides' && method === 'GET') {
			return json(route, {
				data: [
					{
						id: 'slide-1',
						title: 'Pro Analog Synths',
						image: 'https://res.cloudinary.com/armoniq/image/upload/v1/slide.jpg',
						ctaText: 'Shop Synths',
						ctaLink: '/categories/keyboards-synths',
						order: 0,
						isActive: true,
						createdAt: '2026-11-01T00:00:00.000Z',
						updatedAt: '2026-11-01T00:00:00.000Z',
					},
				],
				meta: { total: 1, page: 1, limit: 100, pages: 1 },
			});
		}

		// Reviews
		if (path === '/reviews/admin' && method === 'GET') {
			return json(route, {
				data: state.reviews,
				meta: {
					total: state.reviews.length,
					page: 1,
					limit: 100,
					pages: 1,
				},
			});
		}

		if (/^\/reviews\/[^/]+\/moderate$/.test(path) && method === 'PATCH') {
			const id = decodeURIComponent(
				path.replace('/reviews/', '').replace('/moderate', ''),
			);
			const body = request.postDataJSON() as { isApproved: boolean };
			const review = state.reviews.find((r) => r.id === id);
			if (review) {
				review.isApproved = body.isApproved;
			}
			return json(route, review ?? {});
		}

		// Blog
		if (path === '/blog/admin' && method === 'GET') {
			return json(route, {
				data: [
					{
						id: 'post-1',
						authorId: 'admin-e2e-1',
						title: 'Studio Monitor Placement Guide',
						slug: 'studio-monitor-placement-guide',
						content: '# Room Acoustics\n\nKeep monitors symmetric.',
						status: 'PUBLISHED',
						tags: ['Studio'],
						createdAt: '2026-11-15T00:00:00.000Z',
						updatedAt: '2026-11-15T00:00:00.000Z',
					},
				],
				meta: { total: 1, page: 1, limit: 12, pages: 1 },
			});
		}

		// Users
		if (path === '/users' && method === 'GET') {
			return json(route, {
				data: [buildAdminUser('ADMIN'), buildAdminUser('CLIENT')],
				meta: { total: 2, page: 1, limit: 100, pages: 1 },
			});
		}

		// Store Settings
		if (path === '/store-settings' && method === 'GET') {
			return json(route, {
				id: 'settings-1',
				storeName: state.storeName,
				slogan: 'Premium Musical Instruments',
				description: 'Curated instruments and studio audio gear.',
				currency: 'COP',
				contact: {
					email: 'support@armoniq.com',
					phone: '+57 300 123 4567',
					address: 'Bogota, Colombia',
				},
				socialLinks: {
					instagram: 'https://instagram.com/armoniq',
				},
				updatedAt: '2026-11-28T00:00:00.000Z',
			});
		}

		if (path === '/store-settings' && method === 'PATCH') {
			const body = request.postDataJSON() as Record<string, unknown>;
			if (typeof body.storeName === 'string') {
				state.storeName = body.storeName;
			}
			return json(route, {
				id: 'settings-1',
				...body,
				storeName: state.storeName,
				updatedAt: new Date().toISOString(),
			});
		}

		return json(route, {
			data: [],
			meta: { total: 0, page: 1, limit: 10, pages: 1 },
		});
	});

	return state;
}
