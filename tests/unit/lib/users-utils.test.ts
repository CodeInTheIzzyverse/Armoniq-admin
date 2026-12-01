import { describe, expect, it } from 'vitest';
import {
	computeLoginAttemptMetrics,
	computeUserSummaryMetrics,
	filterLoginAttempts,
	filterUsersByCriteria,
	formatUserFullName,
	getUserInitials,
	mergeUserAddresses,
	sortUsers,
	summarizeUserAgent,
} from '@/lib/users-utils';
import type { AdminOrderDetail } from '@/types/order.types';
import type { AdminUserRecord, LoginAttemptRecord } from '@/types/user.types';

const SAMPLE_USERS: AdminUserRecord[] = [
	{
		id: 'u1',
		role: 'ADMIN',
		firstName: 'Isabella',
		lastName: 'Bedoya',
		email: 'admin@armoniq.com',
		phone: '+573001112222',
		isActive: true,
		isEmailVerified: true,
		createdAt: '2026-10-01T10:00:00.000Z',
		updatedAt: '2026-11-01T10:00:00.000Z',
	},
	{
		id: 'u2',
		role: 'CLIENT',
		firstName: 'Andrés',
		lastName: 'Gómez',
		email: 'andres@example.com',
		isActive: false,
		isEmailVerified: false,
		createdAt: '2026-11-20T10:00:00.000Z',
		updatedAt: '2026-11-21T10:00:00.000Z',
	},
	{
		id: 'u3',
		role: 'CLIENT',
		firstName: '',
		lastName: '',
		email: 'guest@example.com',
		isActive: true,
		isEmailVerified: true,
		createdAt: '2026-11-10T10:00:00.000Z',
		updatedAt: '2026-11-10T10:00:00.000Z',
	},
];

describe('users-utils helpers', () => {
	it('formats full names, initials, filters, sorts, and computes directory metrics', () => {
		expect(formatUserFullName(SAMPLE_USERS[0]!)).toBe('Isabella Bedoya');
		expect(formatUserFullName(SAMPLE_USERS[2]!)).toBe('guest@example.com');
		expect(getUserInitials(SAMPLE_USERS[0]!)).toBe('IB');
		expect(getUserInitials(SAMPLE_USERS[2]!)).toBe('G');

		expect(
			filterUsersByCriteria(SAMPLE_USERS, { role: 'ADMIN' }).map(
				(u) => u.id,
			),
		).toEqual(['u1']);
		expect(
			filterUsersByCriteria(SAMPLE_USERS, { status: 'inactive' }).map(
				(u) => u.id,
			),
		).toEqual(['u2']);
		expect(
			filterUsersByCriteria(SAMPLE_USERS, {
				verification: 'unverified',
			}).map((u) => u.id),
		).toEqual(['u2']);
		expect(
			filterUsersByCriteria(SAMPLE_USERS, { search: '+57300111' }).map(
				(u) => u.id,
			),
		).toEqual(['u1']);

		expect(sortUsers(SAMPLE_USERS, 'name', 'asc')[0]?.id).toBe('u2');
		expect(sortUsers(SAMPLE_USERS, 'role', 'asc')[0]?.role).toBe('ADMIN');
		expect(sortUsers(SAMPLE_USERS, 'status', 'asc')[0]?.isActive).toBe(
			false,
		);
		expect(sortUsers(SAMPLE_USERS, 'createdAt', 'desc')[0]?.id).toBe('u2');

		expect(computeUserSummaryMetrics(SAMPLE_USERS, 15)).toEqual({
			totalUsers: 15,
			adminCount: 1,
			activeCount: 2,
			inactiveCount: 1,
			verifiedCount: 2,
		});
	});

	it('merges and deduplicates saved addresses with order delivery snapshots', () => {
		const saved = [
			{
				id: 'addr-1',
				name: 'Home',
				address: 'Calle 100 #15-20',
				city: 'Bogotá',
				state: 'Cundinamarca',
				country: 'Colombia',
				isDefault: true,
			},
		];
		const orders: AdminOrderDetail[] = [
			{
				id: 'ord-1',
				userId: 'u1',
				items: [],
				subtotal: 100,
				shippingCost: 0,
				total: 100,
				status: 'DELIVERED',
				paymentMethod: 'WOMPI',
				paymentStatus: 'COMPLETED',
				shippingAddress: {
					name: 'Home Duplicate',
					address: 'Calle 100 #15-20',
					city: 'Bogotá',
					state: 'Cundinamarca',
					country: 'Colombia',
				},
				createdAt: '2026-11-01T00:00:00.000Z',
				updatedAt: '2026-11-01T00:00:00.000Z',
			},
			{
				id: 'ord-2',
				userId: 'u1',
				items: [],
				subtotal: 200,
				shippingCost: 0,
				total: 200,
				status: 'SHIPPED',
				paymentMethod: 'WOMPI',
				paymentStatus: 'COMPLETED',
				shippingAddress: {
					name: 'Recording Studio',
					address: 'Carrera 7 #72-10',
					city: 'Bogotá',
					state: 'Cundinamarca',
					country: 'Colombia',
				},
				createdAt: '2026-11-15T00:00:00.000Z',
				updatedAt: '2026-11-15T00:00:00.000Z',
			},
		];

		const merged = mergeUserAddresses(saved, orders);
		expect(merged).toHaveLength(2);
		expect(merged[0]?.source).toBe('saved');
		expect(merged[1]?.source).toBe('order');
		expect(merged[1]?.name).toBe('Recording Studio');
	});

	it('summarizes user-agents, filters login attempts, and flags lockout risk', () => {
		expect(summarizeUserAgent('unknown')).toBe('Unknown client');
		expect(
			summarizeUserAgent(
				'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Edg/131.0',
			),
		).toBe('Edge · Windows');
		expect(
			summarizeUserAgent(
				'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Safari/605.1.15',
			),
		).toBe('Safari · macOS');
		expect(
			summarizeUserAgent(
				'Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Firefox/130.0',
			),
		).toBe('Firefox · Linux');
		expect(summarizeUserAgent('curl/8.7.1')).toBe('API Client');

		const now = new Date('2026-12-01T12:00:00.000Z');
		const attempts: LoginAttemptRecord[] = [
			...Array.from({ length: 5 }, (_, idx) => ({
				id: `f-${idx}`,
				email: 'victim@example.com',
				ip: '203.0.113.42',
				userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/130.0',
				timestamp: '2026-12-01T11:55:00.000Z',
				success: false,
				reason: 'INVALID_CREDENTIALS' as const,
			})),
			{
				id: 's-1',
				email: 'admin@armoniq.com',
				ip: '198.51.100.7',
				userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Safari/604',
				timestamp: '2026-12-01T10:00:00.000Z',
				success: true,
				reason: 'SUCCESS',
			},
		];

		const metrics = computeLoginAttemptMetrics(attempts, now);
		expect(metrics).toEqual({
			total: 6,
			succeeded: 1,
			failed: 5,
			recentFailedCount: 5,
			isLockoutRisk: true,
			uniqueIps: 2,
		});

		expect(
			filterLoginAttempts(attempts, { outcome: 'success' }),
		).toHaveLength(1);
		expect(
			filterLoginAttempts(attempts, {
				outcome: 'failed',
				reason: 'INVALID_CREDENTIALS',
				search: '203.0.113',
			}),
		).toHaveLength(5);
	});
});
