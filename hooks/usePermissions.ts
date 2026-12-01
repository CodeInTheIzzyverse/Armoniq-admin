'use client';

import { useCallback, useMemo } from 'react';
import {
	getPermissionsForRole,
	hasAdminAccess,
	hasAllPermissions,
	hasAnyPermission,
	hasPermission,
	type AdminPermission,
} from '@/constants/permissions';
import { useAuthStore } from '@/store/auth.store';

export function usePermissions() {
	const role = useAuthStore((state) => state.user?.role ?? null);

	const permissions = useMemo(() => getPermissionsForRole(role), [role]);

	const can = useCallback(
		(permission: AdminPermission) => hasPermission(role, permission),
		[role],
	);

	const canAny = useCallback(
		(required: readonly AdminPermission[]) =>
			hasAnyPermission(role, required),
		[role],
	);

	const canAll = useCallback(
		(required: readonly AdminPermission[]) =>
			hasAllPermissions(role, required),
		[role],
	);

	return {
		role,
		permissions,
		isAdmin: hasAdminAccess(role),
		can,
		canAny,
		canAll,
	};
}
