'use client';

import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/hooks/usePermissions';
import {
	computeCategoryInventory,
	computeOrderStatusBreakdown,
	computeProductOverview,
	computeSalesStats,
	computeSalesTrend,
	filterOrdersByRange,
} from '@/lib/dashboard-analytics';
import { QUERY_KEYS } from '@/lib/query-keys';
import { dashboardService } from '@/services/api/dashboard.service';
import type { DashboardTimeRange } from '@/types/dashboard.types';

export function useDashboardData(range: DashboardTimeRange) {
	const queryClient = useQueryClient();
	const { can } = usePermissions();

	const canViewOrders = can(ADMIN_PERMISSIONS.ORDERS_MANAGE);
	const canViewProducts = can(ADMIN_PERMISSIONS.PRODUCTS_MANAGE);
	const canViewCategories = can(ADMIN_PERMISSIONS.CATEGORIES_MANAGE);
	const canViewUsers = can(ADMIN_PERMISSIONS.USERS_MANAGE);

	const ordersQuery = useQuery({
		queryKey: QUERY_KEYS.dashboard.orders(),
		queryFn: () => dashboardService.getOrders(),
		enabled: canViewOrders,
	});

	const productsQuery = useQuery({
		queryKey: QUERY_KEYS.dashboard.products(),
		queryFn: () => dashboardService.getProducts(),
		enabled: canViewProducts,
	});

	const categoriesQuery = useQuery({
		queryKey: QUERY_KEYS.dashboard.categories(),
		queryFn: () => dashboardService.getCategories(),
		enabled: canViewCategories,
	});

	const usersQuery = useQuery({
		queryKey: QUERY_KEYS.dashboard.users(),
		queryFn: () => dashboardService.getUsers(),
		enabled: canViewUsers,
	});

	const allOrders = useMemo(
		() => ordersQuery.data?.data ?? [],
		[ordersQuery.data],
	);
	const filteredOrders = useMemo(
		() => filterOrdersByRange(allOrders, range),
		[allOrders, range],
	);
	const products = useMemo(
		() => productsQuery.data?.data ?? [],
		[productsQuery.data],
	);
	const categories = useMemo(
		() => categoriesQuery.data ?? [],
		[categoriesQuery.data],
	);
	const users = useMemo(
		() => usersQuery.data?.data ?? [],
		[usersQuery.data],
	);

	const salesStats = useMemo(
		() =>
			computeSalesStats({
				orders: filteredOrders,
				totalOrdersMeta: ordersQuery.data?.meta.total,
				users,
				totalUsersMeta: usersQuery.data?.meta.total,
				range,
			}),
		[
			filteredOrders,
			ordersQuery.data?.meta.total,
			users,
			usersQuery.data?.meta.total,
			range,
		],
	);

	const orderStatusBreakdown = useMemo(
		() => computeOrderStatusBreakdown(filteredOrders),
		[filteredOrders],
	);

	const salesTrend = useMemo(
		() => computeSalesTrend(filteredOrders, range),
		[filteredOrders, range],
	);

	const productOverview = useMemo(
		() => computeProductOverview(products, productsQuery.data?.meta.total),
		[products, productsQuery.data?.meta.total],
	);

	const categoryInventory = useMemo(
		() => computeCategoryInventory(products, categories),
		[products, categories],
	);

	const recentOrders = useMemo(
		() => filteredOrders.slice(0, 6),
		[filteredOrders],
	);

	const isRefreshing =
		ordersQuery.isFetching ||
		productsQuery.isFetching ||
		categoriesQuery.isFetching ||
		usersQuery.isFetching;

	const lastUpdatedTimestamp = Math.max(
		ordersQuery.dataUpdatedAt,
		productsQuery.dataUpdatedAt,
		categoriesQuery.dataUpdatedAt,
		usersQuery.dataUpdatedAt,
	);

	const refetchAll = useCallback(async () => {
		await queryClient.invalidateQueries({
			queryKey: QUERY_KEYS.dashboard.all,
		});
	}, [queryClient]);

	return {
		ordersQuery,
		productsQuery,
		categoriesQuery,
		usersQuery,
		salesStats,
		orderStatusBreakdown,
		salesTrend,
		productOverview,
		categoryInventory,
		recentOrders,
		isRefreshing,
		lastUpdatedAt:
			lastUpdatedTimestamp > 0 ? new Date(lastUpdatedTimestamp) : null,
		refetchAll,
	};
}
