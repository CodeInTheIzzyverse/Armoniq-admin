'use client';

import { useMemo, useState } from 'react';
import {
	FilterX,
	RefreshCw,
	Search,
	ShieldAlert,
	Users,
} from 'lucide-react';
import { useAdminUsers, useUpdateUser } from '@/hooks/useUsers';
import {
	computeUserSummaryMetrics,
	filterUsersByCriteria,
	formatUserFullName,
	sortUsers,
} from '@/lib/users-utils';
import { useAuthStore } from '@/store/auth.store';
import { LoginAttemptsPanel } from '@/components/Feature/Users/LoginAttemptsPanel/LoginAttemptsPanel';
import { UsersTable } from '@/components/Feature/Users/UsersTable/UsersTable';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { Pagination } from '@/components/UI/Pagination/Pagination';
import { Tabs, type TabItem } from '@/components/UI/Tabs/Tabs';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	AdminUserRecord,
	UserRoleFilter,
	UserSortBy,
	UserSortOrder,
	UserStatusFilter,
	UserVerificationFilter,
} from '@/types/user.types';
import './UsersManager.scss';

const PAGE_SIZE = 10;
const BROAD_FETCH_LIMIT = 100;

export function UsersManager() {
	const currentAdminId = useAuthStore((state) => state.user?.id);
	const [activeTab, setActiveTab] = useState<'directory' | 'security'>(
		'directory',
	);
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [roleFilter, setRoleFilter] = useState<UserRoleFilter>('all');
	const [statusFilter, setStatusFilter] = useState<UserStatusFilter>('all');
	const [verificationFilter, setVerificationFilter] =
		useState<UserVerificationFilter>('all');
	const [sortBy, setSortBy] = useState<UserSortBy>('createdAt');
	const [sortOrder, setSortOrder] = useState<UserSortOrder>('desc');
	const [sortAnnouncement, setSortAnnouncement] = useState('');
	const [pendingToggleUser, setPendingToggleUser] =
		useState<AdminUserRecord | null>(null);

	const hasFiltersOrCustomSort = Boolean(
		search.trim() ||
			roleFilter !== 'all' ||
			statusFilter !== 'all' ||
			verificationFilter !== 'all' ||
			sortBy !== 'createdAt' ||
			sortOrder !== 'desc',
	);

	const usersQuery = useAdminUsers({
		page: hasFiltersOrCustomSort ? 1 : page,
		limit: hasFiltersOrCustomSort ? BROAD_FETCH_LIMIT : PAGE_SIZE,
	});
	const updateUserMutation = useUpdateUser();

	const processed = useMemo(() => {
		const rawUsers = usersQuery.data?.data ?? [];
		const rawMeta = usersQuery.data?.meta;

		if (!hasFiltersOrCustomSort) {
			return {
				users: rawUsers,
				total: rawMeta?.total ?? rawUsers.length,
				totalPages: Math.max(1, rawMeta?.pages ?? 1),
				currentPage: rawMeta?.page ?? page,
			};
		}

		const filtered = filterUsersByCriteria(rawUsers, {
			search,
			role: roleFilter,
			status: statusFilter,
			verification: verificationFilter,
		});
		const sorted = sortUsers(filtered, sortBy, sortOrder);
		const total = sorted.length;
		const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
		const safePage = Math.min(page, totalPages);
		const start = (safePage - 1) * PAGE_SIZE;

		return {
			users: sorted.slice(start, start + PAGE_SIZE),
			total,
			totalPages,
			currentPage: safePage,
		};
	}, [
		usersQuery.data,
		hasFiltersOrCustomSort,
		page,
		search,
		roleFilter,
		statusFilter,
		verificationFilter,
		sortBy,
		sortOrder,
	]);

	const summary = useMemo(
		() =>
			computeUserSummaryMetrics(
				usersQuery.data?.data ?? [],
				usersQuery.data?.meta?.total,
			),
		[usersQuery.data],
	);

	const activeFilterCount = [
		search.trim(),
		roleFilter !== 'all' ? roleFilter : '',
		statusFilter !== 'all' ? statusFilter : '',
		verificationFilter !== 'all' ? verificationFilter : '',
	].filter(Boolean).length;

	const handleSort = (column: UserSortBy) => {
		const nextOrder: UserSortOrder =
			sortBy === column && sortOrder === 'asc' ? 'desc' : 'asc';
		setSortBy(column);
		setSortOrder(nextOrder);
		setPage(1);
		const labels: Record<UserSortBy, string> = {
			name: 'User',
			role: 'Role',
			status: 'Status',
			createdAt: 'Registered',
		};
		setSortAnnouncement(
			`Sorted users by ${labels[column]}, ${nextOrder === 'asc' ? 'ascending' : 'descending'}.`,
		);
	};

	const handleResetFilters = () => {
		setSearch('');
		setRoleFilter('all');
		setStatusFilter('all');
		setVerificationFilter('all');
		setSortBy('createdAt');
		setSortOrder('desc');
		setPage(1);
	};

	const handleConfirmStatusToggle = async () => {
		if (!pendingToggleUser) {
			return;
		}
		await updateUserMutation.mutateAsync({
			id: pendingToggleUser.id,
			payload: { isActive: !pendingToggleUser.isActive },
		});
		setPendingToggleUser(null);
	};

	const directoryContent = (
		<div className="users-directory">
			<section className="users-filters" aria-label="Filter users">
				<div className="users-filters__search">
					<Search
						size={15}
						className="users-filters__icon"
						aria-hidden="true"
					/>
					<input
						type="search"
						aria-label="Search users by name, email, phone, or ID"
						className="users-filters__input"
						placeholder="Search by name, email, phone, or user ID..."
						value={search}
						onChange={(event) => {
							setSearch(event.target.value);
							setPage(1);
						}}
					/>
				</div>

				<div className="users-filters__controls">
					<select
						aria-label="Filter users by role"
						className="users-filters__select"
						value={roleFilter}
						onChange={(event) => {
							setRoleFilter(
								event.target.value as UserRoleFilter,
							);
							setPage(1);
						}}
					>
						<option value="all">All Roles</option>
						<option value="ADMIN">Administrators</option>
						<option value="CLIENT">Customers</option>
					</select>

					<select
						aria-label="Filter users by account status"
						className="users-filters__select"
						value={statusFilter}
						onChange={(event) => {
							setStatusFilter(
								event.target.value as UserStatusFilter,
							);
							setPage(1);
						}}
					>
						<option value="all">All Statuses</option>
						<option value="active">Active</option>
						<option value="inactive">Inactive</option>
					</select>

					<select
						aria-label="Filter users by email verification"
						className="users-filters__select"
						value={verificationFilter}
						onChange={(event) => {
							setVerificationFilter(
								event.target.value as UserVerificationFilter,
							);
							setPage(1);
						}}
					>
						<option value="all">All Verifications</option>
						<option value="verified">Verified</option>
						<option value="unverified">Unverified</option>
					</select>

					{activeFilterCount > 0 && (
						<Button
							variant="ghost"
							size="sm"
							onClick={handleResetFilters}
						>
							<FilterX size={14} aria-hidden="true" />
							<span>Reset ({activeFilterCount})</span>
						</Button>
					)}
				</div>
			</section>

			{usersQuery.isLoading ? (
				<div className="users-surface">
					<WidgetSkeleton
						variant="table"
						label="Loading registered users"
					/>
				</div>
			) : usersQuery.isError ? (
				<div className="users-surface">
					<WidgetError
						title="Unable to load users"
						message="Could not retrieve the administrative user directory from the Armoniq API."
						onRetry={() => void usersQuery.refetch()}
					/>
				</div>
			) : processed.users.length === 0 ? (
				<div className="users-surface">
					<WidgetEmpty
						title={
							activeFilterCount > 0
								? 'No users match your filters'
								: 'No registered users yet'
						}
						description={
							activeFilterCount > 0
								? 'Clear your search query, role, status, or verification filters to view all users.'
								: 'Registered customers and administrators will appear here.'
						}
						icon={<Users size={22} />}
					/>
				</div>
			) : (
				<>
					<UsersTable
						users={processed.users}
						currentAdminId={currentAdminId}
						sortBy={sortBy}
						sortOrder={sortOrder}
						sortAnnouncement={sortAnnouncement}
						updatingUserId={
							updateUserMutation.isPending
								? (updateUserMutation.variables?.id ?? null)
								: null
						}
						onSort={handleSort}
						onRequestToggleStatus={(user) => {
							if (user.isActive) {
								setPendingToggleUser(user);
							} else {
								void updateUserMutation.mutateAsync({
									id: user.id,
									payload: { isActive: true },
								});
							}
						}}
					/>

					<Pagination
						page={processed.currentPage}
						totalPages={processed.totalPages}
						totalItems={processed.total}
						limit={PAGE_SIZE}
						onPageChange={setPage}
					/>
				</>
			)}
		</div>
	);

	const tabItems: TabItem[] = [
		{
			id: 'directory',
			label: 'Users Directory',
			badge: summary.totalUsers,
			icon: <Users size={15} />,
			content: directoryContent,
		},
		{
			id: 'security',
			label: 'Login Attempt History',
			icon: <ShieldAlert size={15} />,
			content: (
				<LoginAttemptsPanel enabled={activeTab === 'security'} />
			),
		},
	];

	return (
		<div className="users-manager">
			<header className="users-manager__header">
				<div>
					<h2 className="users-manager__title">Users Management</h2>
					<p className="users-manager__subtitle">
						Inspect registered customer accounts, manage roles and
						account status, review delivery addresses, and monitor
						login attempt security telemetry.
					</p>
				</div>

				<Button
					variant="secondary"
					size="sm"
					onClick={() => void usersQuery.refetch()}
					loading={usersQuery.isFetching}
				>
					<RefreshCw size={15} aria-hidden="true" />
					<span>Refresh</span>
				</Button>
			</header>

			<section
				className="users-stats"
				aria-label="User directory metrics"
			>
				<div className="users-stat-card">
					<span className="users-stat-card__label">Total Users</span>
					<strong className="users-stat-card__value font-mono">
						{summary.totalUsers}
					</strong>
				</div>
				<div className="users-stat-card">
					<span className="users-stat-card__label">Active</span>
					<strong className="users-stat-card__value font-mono">
						{summary.activeCount}
					</strong>
				</div>
				<div className="users-stat-card">
					<span className="users-stat-card__label">
						Administrators
					</span>
					<strong className="users-stat-card__value font-mono">
						{summary.adminCount}
					</strong>
				</div>
				<div className="users-stat-card">
					<span className="users-stat-card__label">Verified</span>
					<strong className="users-stat-card__value font-mono">
						{summary.verifiedCount}
					</strong>
				</div>
				<div className="users-stat-card">
					<span className="users-stat-card__label">Inactive</span>
					<strong className="users-stat-card__value font-mono">
						{summary.inactiveCount}
					</strong>
				</div>
			</section>

			<Tabs
				items={tabItems}
				activeTabId={activeTab}
				onTabChange={(id) =>
					setActiveTab(id as 'directory' | 'security')
				}
				ariaLabel="Users and security views"
			/>

			<ConfirmDialog
				open={Boolean(pendingToggleUser)}
				title="Deactivate user account?"
				description={
					pendingToggleUser
						? `Deactivating ${formatUserFullName(pendingToggleUser)} (${pendingToggleUser.email}) will immediately prevent them from signing in until reactivated.`
						: ''
				}
				confirmLabel="Deactivate Account"
				cancelLabel="Cancel"
				variant="danger"
				loading={updateUserMutation.isPending}
				onClose={() => setPendingToggleUser(null)}
				onConfirm={() => void handleConfirmStatusToggle()}
			/>
		</div>
	);
}
