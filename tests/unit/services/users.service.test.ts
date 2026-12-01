import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError } from '@/services/api/api-error';
import { httpClient } from '@/services/api/http-client';
import { usersService } from '@/services/api/users.service';

describe('usersService', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('lists users, resolves getById with 404 fallback scan, updates, and deactivates', async () => {
		const getSpy = vi.spyOn(httpClient, 'get');
		const patchSpy = vi.spyOn(httpClient, 'patch');
		const deleteSpy = vi.spyOn(httpClient, 'delete');

		// Direct getById succeeds
		getSpy.mockResolvedValueOnce({
			data: { id: 'u1', email: 'a@test.com', role: 'CLIENT' },
		} as never);
		const direct = await usersService.getById('u1');
		expect(direct.id).toBe('u1');

		// 404 fallback scans GET /users
		getSpy
			.mockRejectedValueOnce(
				new ApiClientError({ message: 'Not Found', statusCode: 404 }),
			)
			.mockResolvedValueOnce({
				data: {
					data: [{ id: 'u2', email: 'b@test.com', role: 'ADMIN' }],
					meta: {
						page: 1,
						limit: 100,
						total: 1,
						pages: 1,
						hasNextPage: false,
						hasPreviousPage: false,
					},
				},
			} as never);
		const scanned = await usersService.getById('u2');
		expect(scanned.id).toBe('u2');

		// Not found after scan throws 404
		getSpy
			.mockRejectedValueOnce(
				new ApiClientError({ message: 'Not Found', statusCode: 404 }),
			)
			.mockResolvedValueOnce({
				data: {
					data: [],
					meta: {
						page: 1,
						limit: 100,
						total: 0,
						pages: 1,
						hasNextPage: false,
						hasPreviousPage: false,
					},
				},
			} as never);
		await expect(usersService.getById('missing')).rejects.toThrow(
			/not found/i,
		);

		patchSpy.mockResolvedValueOnce({
			data: { id: 'u1', role: 'ADMIN', isActive: true },
		} as never);
		const updated = await usersService.update('u1', { role: 'ADMIN' });
		expect(updated.role).toBe('ADMIN');
		expect(patchSpy).toHaveBeenCalledWith('/users/u1', { role: 'ADMIN' });

		deleteSpy.mockResolvedValueOnce({
			data: { id: 'u1', isActive: false },
		} as never);
		const deactivated = await usersService.deactivate('u1');
		expect(deactivated.isActive).toBe(false);
	});

	it('fetches user addresses and login attempts with graceful 404 degradation', async () => {
		const getSpy = vi.spyOn(httpClient, 'get');

		getSpy.mockRejectedValueOnce(
			new ApiClientError({ message: 'Not found', statusCode: 404 }),
		);
		expect(await usersService.getUserAddresses('u1')).toEqual([]);

		getSpy.mockResolvedValueOnce({
			data: [{ id: 'a1', name: 'Home', address: '123 Main' }],
		} as never);
		expect(await usersService.getUserAddresses('u1')).toHaveLength(1);

		// Paginated login attempts
		getSpy.mockResolvedValueOnce({
			data: {
				data: [
					{
						id: 'la1',
						email: 'a@test.com',
						ip: '127.0.0.1',
						userAgent: 'Chrome',
						timestamp: '2026-12-01T00:00:00.000Z',
						success: true,
						reason: 'SUCCESS',
					},
				],
				meta: {
					page: 1,
					limit: 50,
					total: 1,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			},
		} as never);
		const attemptsRes = await usersService.listLoginAttempts({
			userId: 'u1',
			email: 'a@test.com',
			success: true,
			reason: 'SUCCESS',
			page: 1,
			limit: 50,
		});
		expect(attemptsRes.endpointAvailable).toBe(true);
		expect(attemptsRes.attempts).toHaveLength(1);

		// 404 graceful degradation
		getSpy.mockRejectedValueOnce(
			new ApiClientError({ message: 'Not found', statusCode: 404 }),
		);
		const unavailable = await usersService.listLoginAttempts();
		expect(unavailable.endpointAvailable).toBe(false);
		expect(unavailable.attempts).toEqual([]);
	});
});
