import { isValid, parseISO } from 'date-fns';
import type { StatusTone } from '@/components/UI/StatusBadge/StatusBadge';
import type { AdminOrderDetail } from '@/types/order.types';
import type {
	AdminUserRecord,
	LoginAttemptMetrics,
	LoginAttemptReason,
	LoginAttemptRecord,
	UserRole,
	UserSavedAddress,
	UserSortBy,
	UserSortOrder,
	UsersFilterCriteria,
	UserSummaryMetrics,
} from '@/types/user.types';

const TEXT_COLLATOR = new Intl.Collator(undefined, {
	numeric: true,
	sensitivity: 'base',
});

export const LOCKOUT_WINDOW_MINUTES = 15;
export const LOCKOUT_THRESHOLD = 5;

export const USER_ROLE_META: Readonly<
	Record<UserRole, { label: string; tone: StatusTone; description: string }>
> = {
	ADMIN: {
		label: 'Administrator',
		tone: 'accent',
		description: 'Full access to Armoniq Admin console and management APIs.',
	},
	CLIENT: {
		label: 'Customer',
		tone: 'neutral',
		description: 'Standard storefront shopper account.',
	},
};

export const LOGIN_ATTEMPT_REASON_META: Readonly<
	Record<LoginAttemptReason, { label: string; tone: StatusTone }>
> = {
	SUCCESS: { label: 'Authenticated', tone: 'success' },
	INVALID_CREDENTIALS: { label: 'Invalid Credentials', tone: 'danger' },
	USER_NOT_FOUND: { label: 'Account Not Found', tone: 'warning' },
	ACCOUNT_DISABLED: { label: 'Account Disabled', tone: 'danger' },
	EMAIL_NOT_VERIFIED: { label: 'Email Unverified', tone: 'warning' },
	RATE_LIMITED: { label: 'Rate Limited / Locked', tone: 'danger' },
};

export const ALL_LOGIN_ATTEMPT_REASONS: readonly LoginAttemptReason[] = [
	'SUCCESS',
	'INVALID_CREDENTIALS',
	'USER_NOT_FOUND',
	'ACCOUNT_DISABLED',
	'EMAIL_NOT_VERIFIED',
	'RATE_LIMITED',
];

export function formatUserFullName(
	user: Pick<AdminUserRecord, 'firstName' | 'lastName' | 'email'>,
): string {
	const full = `${user.firstName} ${user.lastName}`.trim();
	return full || user.email;
}

export function getUserInitials(
	user: Pick<AdminUserRecord, 'firstName' | 'lastName' | 'email'>,
): string {
	const first = user.firstName.trim()[0] ?? '';
	const last = user.lastName.trim()[0] ?? '';
	if (first || last) {
		return `${first}${last}`.toUpperCase();
	}
	return (user.email.trim()[0] ?? 'U').toUpperCase();
}

export function filterUsersByCriteria(
	users: readonly AdminUserRecord[],
	criteria: UsersFilterCriteria,
): AdminUserRecord[] {
	const needle = criteria.search?.trim().toLowerCase() ?? '';
	const role = criteria.role ?? 'all';
	const status = criteria.status ?? 'all';
	const verification = criteria.verification ?? 'all';

	return users.filter((user) => {
		if (role !== 'all' && user.role !== role) {
			return false;
		}
		if (status === 'active' && !user.isActive) {
			return false;
		}
		if (status === 'inactive' && user.isActive) {
			return false;
		}
		if (verification === 'verified' && !user.isEmailVerified) {
			return false;
		}
		if (verification === 'unverified' && user.isEmailVerified) {
			return false;
		}

		if (needle) {
			const fullName = formatUserFullName(user).toLowerCase();
			const email = user.email.toLowerCase();
			const phone = (user.phone ?? '').toLowerCase();
			const id = user.id.toLowerCase();
			if (
				!fullName.includes(needle) &&
				!email.includes(needle) &&
				!phone.includes(needle) &&
				!id.includes(needle)
			) {
				return false;
			}
		}

		return true;
	});
}

export function sortUsers(
	users: readonly AdminUserRecord[],
	sortBy: UserSortBy,
	sortOrder: UserSortOrder,
): AdminUserRecord[] {
	const factor = sortOrder === 'asc' ? 1 : -1;

	return [...users].sort((a, b) => {
		switch (sortBy) {
			case 'name':
				return (
					factor *
					TEXT_COLLATOR.compare(
						formatUserFullName(a),
						formatUserFullName(b),
					)
				);
			case 'role':
				return factor * TEXT_COLLATOR.compare(a.role, b.role);
			case 'status':
				return factor * (Number(a.isActive) - Number(b.isActive));
			case 'createdAt':
			default: {
				const timeA = parseISO(a.createdAt).getTime();
				const timeB = parseISO(b.createdAt).getTime();
				const safeA = Number.isFinite(timeA) ? timeA : 0;
				const safeB = Number.isFinite(timeB) ? timeB : 0;
				return factor * (safeA - safeB);
			}
		}
	});
}

export function computeUserSummaryMetrics(
	users: readonly AdminUserRecord[],
	totalOverride?: number,
): UserSummaryMetrics {
	let adminCount = 0;
	let activeCount = 0;
	let inactiveCount = 0;
	let verifiedCount = 0;

	for (const user of users) {
		if (user.role === 'ADMIN') {
			adminCount += 1;
		}
		if (user.isActive) {
			activeCount += 1;
		} else {
			inactiveCount += 1;
		}
		if (user.isEmailVerified) {
			verifiedCount += 1;
		}
	}

	return {
		totalUsers: totalOverride ?? users.length,
		adminCount,
		activeCount,
		inactiveCount,
		verifiedCount,
	};
}

export function mergeUserAddresses(
	savedAddresses: readonly UserSavedAddress[],
	orders: readonly AdminOrderDetail[],
): UserSavedAddress[] {
	const seen = new Set<string>();
	const merged: UserSavedAddress[] = [];

	const makeKey = (addr: {
		address: string;
		city: string;
		state: string;
		country: string;
	}) =>
		`${addr.address}|${addr.city}|${addr.state}|${addr.country}`
			.trim()
			.toLowerCase();

	for (const addr of savedAddresses) {
		const key = makeKey(addr);
		if (!seen.has(key)) {
			seen.add(key);
			merged.push({ ...addr, source: 'saved' });
		}
	}

	for (const order of orders) {
		const snap = order.shippingAddress;
		if (!snap) {
			continue;
		}
		const key = makeKey(snap);
		if (!seen.has(key)) {
			seen.add(key);
			merged.push({
				id: `order-addr-${order.id}`,
				name: snap.name || 'Order Delivery',
				address: snap.address,
				details: snap.details,
				city: snap.city,
				state: snap.state,
				country: snap.country,
				postalCode: snap.postalCode,
				latitude: snap.latitude,
				longitude: snap.longitude,
				isDefault: false,
				source: 'order',
			});
		}
	}

	return merged;
}

export function summarizeUserAgent(userAgent: string): string {
	const ua = userAgent.trim();
	if (!ua || ua.toLowerCase() === 'unknown') {
		return 'Unknown client';
	}

	let browser = 'Browser';
	if (/edg\//i.test(ua)) {
		browser = 'Edge';
	} else if (/firefox\//i.test(ua)) {
		browser = 'Firefox';
	} else if (/chrome\//i.test(ua) && !/edg\//i.test(ua)) {
		browser = 'Chrome';
	} else if (/safari\//i.test(ua) && !/chrome\//i.test(ua)) {
		browser = 'Safari';
	} else if (/curl|postman|insomnia/i.test(ua)) {
		browser = 'API Client';
	}

	let os = '';
	if (/windows/i.test(ua)) {
		os = 'Windows';
	} else if (/mac os x|macintosh/i.test(ua)) {
		os = 'macOS';
	} else if (/android/i.test(ua)) {
		os = 'Android';
	} else if (/iphone|ipad|ios/i.test(ua)) {
		os = 'iOS';
	} else if (/linux/i.test(ua)) {
		os = 'Linux';
	}

	return os ? `${browser} · ${os}` : browser;
}

export function computeLoginAttemptMetrics(
	attempts: readonly LoginAttemptRecord[],
	now: Date = new Date(),
): LoginAttemptMetrics {
	const windowStart =
		now.getTime() - LOCKOUT_WINDOW_MINUTES * 60 * 1000;
	let succeeded = 0;
	let failed = 0;
	let recentFailedCount = 0;
	const ips = new Set<string>();

	for (const attempt of attempts) {
		if (attempt.ip) {
			ips.add(attempt.ip);
		}
		if (attempt.success) {
			succeeded += 1;
		} else {
			failed += 1;
			const parsed = parseISO(attempt.timestamp);
			if (isValid(parsed) && parsed.getTime() >= windowStart) {
				recentFailedCount += 1;
			}
		}
	}

	return {
		total: attempts.length,
		succeeded,
		failed,
		recentFailedCount,
		isLockoutRisk: recentFailedCount >= LOCKOUT_THRESHOLD,
		uniqueIps: ips.size,
	};
}

export function filterLoginAttempts(
	attempts: readonly LoginAttemptRecord[],
	filters: {
		search?: string;
		outcome?: 'all' | 'success' | 'failed';
		reason?: LoginAttemptReason | 'all';
	},
): LoginAttemptRecord[] {
	const needle = filters.search?.trim().toLowerCase() ?? '';
	const outcome = filters.outcome ?? 'all';
	const reason = filters.reason ?? 'all';

	return attempts.filter((attempt) => {
		if (outcome === 'success' && !attempt.success) {
			return false;
		}
		if (outcome === 'failed' && attempt.success) {
			return false;
		}
		if (reason !== 'all' && attempt.reason !== reason) {
			return false;
		}
		if (needle) {
			const emailMatch = attempt.email.toLowerCase().includes(needle);
			const ipMatch = attempt.ip.toLowerCase().includes(needle);
			const uaMatch = attempt.userAgent.toLowerCase().includes(needle);
			if (!emailMatch && !ipMatch && !uaMatch) {
				return false;
			}
		}
		return true;
	});
}
