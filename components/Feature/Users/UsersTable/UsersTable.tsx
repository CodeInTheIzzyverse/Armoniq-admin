'use client';

import Link from 'next/link';
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	Eye,
	ShieldCheck,
	UserCheck,
	UserX,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import { formatShortDate } from '@/lib/formatters';
import {
	formatUserFullName,
	getUserInitials,
	USER_ROLE_META,
} from '@/lib/users-utils';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import type {
	AdminUserRecord,
	UserSortBy,
	UserSortOrder,
} from '@/types/user.types';
import './UsersTable.scss';

export interface UsersTableProps {
	users: readonly AdminUserRecord[];
	currentAdminId?: string;
	sortBy: UserSortBy;
	sortOrder: UserSortOrder;
	sortAnnouncement: string;
	updatingUserId: string | null;
	onSort: (column: UserSortBy) => void;
	onRequestToggleStatus: (user: AdminUserRecord) => void;
}

function getStatusActionTitle(
	isSelf: boolean,
	isActive: boolean,
	fullName: string,
): string {
	if (isSelf) {
		return 'You cannot change your own account status';
	}
	return isActive ? `Deactivate ${fullName}` : `Reactivate ${fullName}`;
}

function SortableHeader({
	column,
	label,
	activeSortBy,
	sortOrder,
	onSort,
}: {
	column: UserSortBy;
	label: string;
	activeSortBy: UserSortBy;
	sortOrder: UserSortOrder;
	onSort: (column: UserSortBy) => void;
}) {
	const isActive = activeSortBy === column;
	let ariaSort: 'ascending' | 'descending' | undefined;
	if (isActive) {
		ariaSort = sortOrder === 'asc' ? 'ascending' : 'descending';
	}

	let sortIcon = <ArrowUpDown size={14} />;
	if (isActive) {
		sortIcon =
			sortOrder === 'asc' ? (
				<ArrowUp size={14} />
			) : (
				<ArrowDown size={14} />
			);
	}

	const ariaDescriptionAttr = {
		'aria-description': 'Sortable',
	} as Record<string, string>;

	return (
		<th scope="col" aria-sort={ariaSort}>
			<button
				type="button"
				className="users-table__sort-btn"
				{...ariaDescriptionAttr}
				onClick={() => onSort(column)}
			>
				<span>{label}</span>
				<span className="users-table__sort-icon" aria-hidden="true">
					{sortIcon}
				</span>
			</button>
		</th>
	);
}

export function UsersTable({
	users,
	currentAdminId,
	sortBy,
	sortOrder,
	sortAnnouncement,
	updatingUserId,
	onSort,
	onRequestToggleStatus,
}: UsersTableProps) {
	return (
		<div className="users-table-block">
			<output className="users-table-status">
				{sortAnnouncement}
			</output>

			<div
				role="region"
				aria-labelledby="users-table-caption"
				className="users-table-wrapper"
			>
				<table className="users-table">
					<caption
						id="users-table-caption"
						className="visually-hidden"
					>
						Administrative users directory
					</caption>
					<thead>
						<tr>
							<SortableHeader
								column="name"
								label="User"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Contact</th>
							<SortableHeader
								column="role"
								label="Role"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<SortableHeader
								column="status"
								label="Status"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Verification</th>
							<SortableHeader
								column="createdAt"
								label="Registered"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Actions</th>
						</tr>
					</thead>
					<tbody>
						{users.map((user) => {
							const fullName = formatUserFullName(user);
							const initials = getUserInitials(user);
							const roleMeta = USER_ROLE_META[user.role];
							const isSelf = currentAdminId === user.id;
							const detailHref = `${APP_ROUTES.USERS}/${encodeURIComponent(user.id)}`;

							return (
								<tr key={user.id}>
									<th scope="row">
										<Link
											href={detailHref}
											className="users-table__identity"
										>
											<span
												className="users-table__avatar"
												aria-hidden="true"
											>
												{user.avatar ? (
													/* eslint-disable-next-line @next/next/no-img-element */
													<img
														src={user.avatar}
														alt=""
														loading="lazy"
													/>
												) : (
													initials
												)}
											</span>
											<span className="users-table__identity-text">
												<span className="users-table__name">
													{fullName}
													{isSelf && (
														<span className="users-table__self-tag">
															You
														</span>
													)}
												</span>
												<span className="users-table__id font-mono">
													{user.id.slice(-8).toUpperCase()}
												</span>
											</span>
										</Link>
									</th>
									<td>
										<div className="users-table__contact">
											<span className="users-table__email">
												{user.email}
											</span>
											{user.phone && (
												<span className="users-table__phone font-mono">
													{user.phone}
												</span>
											)}
										</div>
									</td>
									<td>
										<StatusBadge
											label={roleMeta.label}
											tone={roleMeta.tone}
											dot={false}
										/>
									</td>
									<td>
										<StatusBadge
											label={
												user.isActive
													? 'Active'
													: 'Inactive'
											}
											tone={
												user.isActive
													? 'success'
													: 'danger'
											}
										/>
									</td>
									<td>
										<span
											className={`users-table__verified ${user.isEmailVerified ? 'users-table__verified--yes' : ''}`}
										>
											{user.isEmailVerified && (
												<ShieldCheck
													size={14}
													aria-hidden="true"
												/>
											)}
											<span>
												{user.isEmailVerified
													? 'Verified'
													: 'Unverified'}
											</span>
										</span>
									</td>
									<td>
										<time
											dateTime={user.createdAt}
											className="users-table__date"
										>
											{formatShortDate(user.createdAt)}
										</time>
									</td>
									<td>
										<div className="users-table__actions">
											<Link
												href={detailHref}
												className="users-table__action-btn"
												aria-label={`View profile for ${fullName}`}
											>
												<Eye
													size={14}
													aria-hidden="true"
												/>
												<span>Details</span>
											</Link>

											<PermissionGate
												permission={
													ADMIN_PERMISSIONS.USERS_MANAGE
												}
											>
												<button
													type="button"
													className={`users-table__action-btn ${user.isActive ? 'users-table__action-btn--danger' : 'users-table__action-btn--success'}`}
													disabled={
														isSelf ||
														updatingUserId ===
															user.id
													}
													title={getStatusActionTitle(
														isSelf,
														user.isActive,
														fullName,
													)}
													aria-label={
														user.isActive
															? `Deactivate ${fullName}`
															: `Reactivate ${fullName}`
													}
													onClick={() =>
														onRequestToggleStatus(
															user,
														)
													}
												>
													{user.isActive ? (
														<UserX
															size={14}
															aria-hidden="true"
														/>
													) : (
														<UserCheck
															size={14}
															aria-hidden="true"
														/>
													)}
													<span>
														{user.isActive
															? 'Deactivate'
															: 'Activate'}
													</span>
												</button>
											</PermissionGate>
										</div>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}
