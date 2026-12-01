'use client';

import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { formatUserFullName, USER_ROLE_META } from '@/lib/users-utils';
import { ApiClientError } from '@/services/api/api-error';
import { ordersService } from '@/services/api/orders.service';
import { usersService } from '@/services/api/users.service';
import { useUiStore } from '@/store/ui.store';
import type {
	AdminUserRecord,
	LoginAttemptsQueryParams,
	UpdateUserPayload,
	UsersQueryParams,
} from '@/types/user.types';

export function useAdminUsers(params?: UsersQueryParams) {
	const query = params ?? {};
	return useQuery({
		queryKey: QUERY_KEYS.users.list(query as Record<string, unknown>),
		queryFn: () => usersService.list(query),
		placeholderData: keepPreviousData,
		staleTime: 20_000,
	});
}

export function useUserDetail(id: string | null) {
	return useQuery({
		queryKey: QUERY_KEYS.users.detail(id ?? ''),
		queryFn: () => usersService.getById(id!),
		enabled: Boolean(id),
		staleTime: 20_000,
	});
}

export function useUserAddresses(id: string | null) {
	return useQuery({
		queryKey: QUERY_KEYS.users.addresses(id ?? ''),
		queryFn: () => usersService.getUserAddresses(id!),
		enabled: Boolean(id),
		staleTime: 30_000,
	});
}

export function useUserOrders(id: string | null) {
	return useQuery({
		queryKey: QUERY_KEYS.users.orders(id ?? ''),
		queryFn: () =>
			ordersService.listAdmin({
				userId: id!,
				page: 1,
				limit: 50,
				sortBy: 'createdAt',
				sortOrder: 'desc',
			}),
		enabled: Boolean(id),
		staleTime: 20_000,
	});
}

export function useLoginAttempts(
	params?: LoginAttemptsQueryParams,
	enabled: boolean = true,
) {
	const query = params ?? {};
	return useQuery({
		queryKey: QUERY_KEYS.users.loginAttempts(
			query as Record<string, unknown>,
		),
		queryFn: () => usersService.listLoginAttempts(query),
		enabled,
		staleTime: 15_000,
	});
}

export function useUpdateUser() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateUserPayload;
		}) => usersService.update(id, payload),
		onSuccess: (updated: AdminUserRecord, variables) => {
			queryClient.setQueryData(
				QUERY_KEYS.users.detail(updated.id),
				updated,
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.users.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});

			const name = formatUserFullName(updated);
			let description = `Account settings saved for ${name}.`;
			if (variables.payload.role !== undefined) {
				description = `${name} role updated to ${USER_ROLE_META[updated.role].label}.`;
			} else if (variables.payload.isActive !== undefined) {
				description = updated.isActive
					? `${name} account has been reactivated.`
					: `${name} account has been deactivated.`;
			}

			addToast({
				variant: 'success',
				title: 'User account updated',
				description,
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to update user account',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not apply user account changes. Please try again.',
			});
		},
	});
}
