import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authService } from '@/services/api/auth.service';
import { httpClient } from '@/services/api/http-client';

describe('authService', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('calls login, logout, refresh, and getCurrentUser endpoints', async () => {
		const postSpy = vi.spyOn(httpClient, 'post').mockResolvedValue({
			data: {
				id: 'admin-1',
				firstName: 'Ada',
				lastName: 'Lovelace',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
				accessTokenExpiresIn: 900,
				refreshTokenExpiresIn: 604800,
			},
		});
		const getSpy = vi.spyOn(httpClient, 'get').mockResolvedValue({
			data: {
				id: 'admin-1',
				firstName: 'Ada',
				lastName: 'Lovelace',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			},
		});

		const loginRes = await authService.login({
			email: 'admin@armoniq.com',
			password: 'Password123!',
		});
		expect(loginRes.role).toBe('ADMIN');
		expect(postSpy).toHaveBeenCalledWith('/auth/login', {
			email: 'admin@armoniq.com',
			password: 'Password123!',
		});

		await authService.refresh();
		expect(postSpy).toHaveBeenCalledWith('/auth/refresh');

		await authService.logout();
		expect(postSpy).toHaveBeenCalledWith('/auth/logout');

		const me = await authService.getCurrentUser();
		expect(me.email).toBe('admin@armoniq.com');
		expect(getSpy).toHaveBeenCalledWith('/users/me');
	});
});
