'use client';

import type { ReactNode } from 'react';
import type { AdminPermission } from '@/constants/permissions';
import { usePermissions } from '@/hooks/usePermissions';
import './PermissionGate.scss';

export interface PermissionGateProps {
	children: ReactNode;
	permission?: AdminPermission;
	anyOf?: readonly AdminPermission[];
	allOf?: readonly AdminPermission[];
	mode?: 'hide' | 'disable';
	fallback?: ReactNode;
	disabledReason?: string;
}

export function PermissionGate({
	children,
	permission,
	anyOf,
	allOf,
	mode = 'hide',
	fallback = null,
	disabledReason = 'Requires administrator permissions',
}: PermissionGateProps) {
	const { can, canAny, canAll } = usePermissions();

	let allowed = true;
	if (permission) {
		allowed = allowed && can(permission);
	}
	if (anyOf && anyOf.length > 0) {
		allowed = allowed && canAny(anyOf);
	}
	if (allOf && allOf.length > 0) {
		allowed = allowed && canAll(allOf);
	}

	if (allowed) {
		return <>{children}</>;
	}

	if (mode === 'disable') {
		return (
			<div
				className="permission-gate--disabled"
				aria-disabled="true"
				data-permission-locked="true"
				onClickCapture={(event) => {
					event.preventDefault();
					event.stopPropagation();
				}}
				onKeyDownCapture={(event) => {
					if (event.key === 'Enter' || event.key === ' ') {
						event.preventDefault();
						event.stopPropagation();
					}
				}}
			>
				<div className="permission-gate__content">{children}</div>
				<span className="visually-hidden">{disabledReason}</span>
			</div>
		);
	}

	return <>{fallback}</>;
}
