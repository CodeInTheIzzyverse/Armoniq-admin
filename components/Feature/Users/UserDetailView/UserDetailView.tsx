'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
	ArrowLeft,
	Check,
	Copy,
	ExternalLink,
	Lock,
	Mail,
	MapPin,
	Phone,
	Shield,
	ShieldAlert,
	ShieldCheck,
	ShoppingBag,
	User as UserIcon,
	UserCheck,
	UserX,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import {
	useUpdateUser,
	useUserAddresses,
	useUserDetail,
	useUserOrders,
} from '@/hooks/useUsers';
import {
	formatCurrency,
	formatOrderCode,
	formatRelativeTime,
	formatShortDate,
} from '@/lib/formatters';
import {
	formatShippingAddressLines,
	ORDER_STATUS_META,
	PAYMENT_STATUS_META,
} from '@/lib/order-lifecycle';
import {
	formatUserFullName,
	getUserInitials,
	mergeUserAddresses,
	USER_ROLE_META,
} from '@/lib/users-utils';
import { useAuthStore } from '@/store/auth.store';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { LoginAttemptsPanel } from '@/components/Feature/Users/LoginAttemptsPanel/LoginAttemptsPanel';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import { Tabs, type TabItem } from '@/components/UI/Tabs/Tabs';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type { UserRole } from '@/types/user.types';
import './UserDetailView.scss';

export interface UserDetailViewProps {
	userId: string;
}

type PendingAction =
	| { type: 'role'; nextRole: UserRole }
	| { type: 'status'; nextActive: boolean }
	| null;

function getConfirmActionCopy(
	pendingAction: PendingAction,
	fullName: string,
	email: string,
): { title: string; description: string } {
	if (pendingAction?.type === 'role') {
		if (pendingAction.nextRole === 'ADMIN') {
			return {
				title: 'Promote user to Administrator?',
				description: `Granting Administrator privileges to ${fullName} gives full access to products, orders, users, and store settings.`,
			};
		}
		return {
			title: 'Demote administrator to Customer?',
			description: `Removing Administrator privileges from ${fullName} will revoke their access to the Armoniq Admin console.`,
		};
	}

	return {
		title: 'Deactivate user account?',
		description: `Deactivating ${fullName} (${email}) will block sign-in until an administrator reactivates the account.`,
	};
}

function UserAddressesSection({
	addresses,
	isLoading,
}: {
	addresses: ReturnType<typeof mergeUserAddresses>;
	isLoading: boolean;
}) {
	const renderBody = () => {
		if (isLoading) {
			return (
				<WidgetSkeleton
					variant="list"
					label="Loading customer addresses"
				/>
			);
		}
		if (addresses.length === 0) {
			return (
				<WidgetEmpty
					title="No addresses on file"
					description="Saved customer addresses and shipping snapshots from placed orders will appear here."
					icon={<MapPin size={20} />}
				/>
			);
		}
		return (
			<ul className="user-addresses">
				{addresses.map((addr) => (
					<li key={addr.id} className="user-addresses__card">
						<div className="user-addresses__top">
							<strong>{addr.name}</strong>
							<div className="user-addresses__badges">
								{addr.isDefault && (
									<StatusBadge
										label="Default"
										tone="accent"
										dot={false}
									/>
								)}
								{addr.source === 'order' && (
									<StatusBadge
										label="From Order"
										tone="neutral"
										dot={false}
									/>
								)}
							</div>
						</div>
						<address className="user-addresses__lines">
							{formatShippingAddressLines(addr).map((line) => (
								<span key={line}>{line}</span>
							))}
						</address>
					</li>
				))}
			</ul>
		);
	};

	return (
		<section className="user-card" aria-labelledby="user-addresses-heading">
			<div className="user-card__header">
				<div className="user-card__title-row">
					<MapPin size={17} aria-hidden="true" />
					<h3 id="user-addresses-heading">Customer Addresses</h3>
				</div>
				<span className="user-card__count font-mono">
					{addresses.length}
				</span>
			</div>
			{renderBody()}
		</section>
	);
}

function UserAdminSidebar({
	user,
	isSelf,
	nextRole,
	roleDescription,
	isUpdating,
	onRequestRoleChange,
	onRequestDeactivate,
	onReactivate,
}: {
	user: NonNullable<ReturnType<typeof useUserDetail>['data']>;
	isSelf: boolean;
	nextRole: UserRole;
	roleDescription: string;
	isUpdating: boolean;
	onRequestRoleChange: () => void;
	onRequestDeactivate: () => void;
	onReactivate: () => void;
}) {
	return (
		<aside className="user-detail__sidebar">
			<section
				className="user-card"
				aria-labelledby="user-management-heading"
			>
				<div className="user-card__header">
					<div className="user-card__title-row">
						<Shield size={17} aria-hidden="true" />
						<h3 id="user-management-heading">
							Account Administration
						</h3>
					</div>
				</div>

				{isSelf ? (
					<output
						className="user-self-guard"
						aria-label="Current session account guard"
					>
						<Lock size={16} aria-hidden="true" />
						<span>
							This is your currently signed-in administrator
							account. Self-deactivation and role demotion are
							locked to prevent accidental lockout.
						</span>
					</output>
				) : (
					<PermissionGate
						permission={ADMIN_PERMISSIONS.USERS_MANAGE}
						fallback={
							<p className="user-card__muted">
								You have read-only access to user account
								administration.
							</p>
						}
					>
						<div className="user-admin-actions">
							<div className="user-admin-action">
								<div className="user-admin-action__info">
									<strong>Role Assignment</strong>
									<p>{roleDescription}</p>
								</div>
								<Button
									variant="secondary"
									size="sm"
									fullWidth
									loading={isUpdating}
									onClick={onRequestRoleChange}
								>
									<ShieldCheck
										size={15}
										aria-hidden="true"
									/>
									<span>
										{nextRole === 'ADMIN'
											? 'Promote to Administrator'
											: 'Demote to Customer'}
									</span>
								</Button>
							</div>

							<div className="user-admin-action">
								<div className="user-admin-action__info">
									<strong>Account Access</strong>
									<p>
										{user.isActive
											? 'This account can currently sign in and place orders.'
											: 'This account is suspended and blocked from signing in.'}
									</p>
								</div>
								<Button
									variant={
										user.isActive ? 'danger' : 'primary'
									}
									size="sm"
									fullWidth
									loading={isUpdating}
									onClick={() => {
										if (user.isActive) {
											onRequestDeactivate();
										} else {
											onReactivate();
										}
									}}
								>
									{user.isActive ? (
										<UserX size={15} aria-hidden="true" />
									) : (
										<UserCheck
											size={15}
											aria-hidden="true"
										/>
									)}
									<span>
										{user.isActive
											? 'Deactivate Account'
											: 'Reactivate Account'}
									</span>
								</Button>
							</div>
						</div>
					</PermissionGate>
				)}
			</section>
		</aside>
	);
}

function UserOrdersPanel({
	orders,
	lifetimeSpend,
	isLoading,
	isError,
	onRetry,
}: {
	orders: NonNullable<ReturnType<typeof useUserOrders>['data']>['data'];
	lifetimeSpend: number;
	isLoading: boolean;
	isError: boolean;
	onRetry: () => void;
}) {
	const renderList = () => {
		if (isLoading) {
			return (
				<div className="user-detail__surface">
					<WidgetSkeleton
						variant="table"
						label="Loading customer orders"
					/>
				</div>
			);
		}
		if (isError) {
			return (
				<div className="user-detail__surface">
					<WidgetError
						title="Unable to load customer orders"
						message="Could not retrieve order history for this user."
						onRetry={onRetry}
					/>
				</div>
			);
		}
		if (orders.length === 0) {
			return (
				<div className="user-detail__surface">
					<WidgetEmpty
						title="No orders placed yet"
						description="This user has not completed any purchases on Armoniq yet."
						icon={<ShoppingBag size={22} />}
					/>
				</div>
			);
		}
		return (
			<ul className="user-orders-list">
				{orders.map((order) => {
					const statusMeta = ORDER_STATUS_META[order.status];
					const paymentMeta =
						PAYMENT_STATUS_META[order.paymentStatus];
					return (
						<li key={order.id} className="user-orders-list__item">
							<div className="user-orders-list__main">
								<Link
									href={`${APP_ROUTES.ORDERS}/${encodeURIComponent(order.id)}`}
									className="user-orders-list__code font-mono"
								>
									<span>{formatOrderCode(order.id)}</span>
									<ExternalLink
										size={13}
										aria-hidden="true"
									/>
								</Link>
								<span className="user-orders-list__date">
									<time dateTime={order.createdAt}>
										{formatShortDate(order.createdAt)}
									</time>{' '}
									· {order.items.length}{' '}
									{order.items.length === 1
										? 'item'
										: 'items'}
								</span>
							</div>

							<div className="user-orders-list__badges">
								<StatusBadge
									label={statusMeta.label}
									tone={statusMeta.tone}
								/>
								<StatusBadge
									label={paymentMeta.label}
									tone={paymentMeta.tone}
									dot={false}
								/>
							</div>

							<strong className="user-orders-list__total font-mono">
								{formatCurrency(order.total)}
							</strong>
						</li>
					);
				})}
			</ul>
		);
	};

	return (
		<div className="user-orders-panel">
			<div className="user-orders-summary">
				<div className="user-orders-summary__card">
					<span>Total Orders</span>
					<strong className="font-mono">{orders.length}</strong>
				</div>
				<div className="user-orders-summary__card">
					<span>Lifetime Spend</span>
					<strong className="font-mono">
						{formatCurrency(lifetimeSpend)}
					</strong>
				</div>
			</div>
			{renderList()}
		</div>
	);
}

export function UserDetailView({ userId }: UserDetailViewProps) {
	const currentAdminId = useAuthStore((state) => state.user?.id);
	const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'security'>(
		'profile',
	);
	const [copiedId, setCopiedId] = useState(false);
	const [pendingAction, setPendingAction] = useState<PendingAction>(null);

	const userQuery = useUserDetail(userId);
	const addressesQuery = useUserAddresses(userId);
	const ordersQuery = useUserOrders(userId);
	const updateUserMutation = useUpdateUser();

	const orders = useMemo(
		() => ordersQuery.data?.data ?? [],
		[ordersQuery.data],
	);
	const addresses = useMemo(
		() => mergeUserAddresses(addressesQuery.data ?? [], orders),
		[addressesQuery.data, orders],
	);

	const lifetimeSpend = useMemo(
		() =>
			orders
				.filter((order) => order.status !== 'CANCELLED')
				.reduce((sum, order) => sum + order.total, 0),
		[orders],
	);

	const handleCopyId = async (id: string) => {
		try {
			await navigator.clipboard?.writeText(id);
			setCopiedId(true);
			window.setTimeout(() => setCopiedId(false), 1800);
		} catch {
			// Ignore clipboard errors in restricted environments
		}
	};

	const handleConfirmAction = async () => {
		if (!pendingAction || !userQuery.data) {
			return;
		}
		if (pendingAction.type === 'role') {
			await updateUserMutation.mutateAsync({
				id: userQuery.data.id,
				payload: { role: pendingAction.nextRole },
			});
		} else {
			await updateUserMutation.mutateAsync({
				id: userQuery.data.id,
				payload: { isActive: pendingAction.nextActive },
			});
		}
		setPendingAction(null);
	};

	if (userQuery.isLoading) {
		return (
			<div className="user-detail">
				<div className="user-detail__top-nav">
					<Link href={APP_ROUTES.USERS} className="user-detail__back">
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Users</span>
					</Link>
				</div>
				<div className="user-detail__surface">
					<WidgetSkeleton
						variant="list"
						label="Loading user profile"
					/>
				</div>
			</div>
		);
	}

	if (userQuery.isError || !userQuery.data) {
		return (
			<div className="user-detail">
				<div className="user-detail__top-nav">
					<Link href={APP_ROUTES.USERS} className="user-detail__back">
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Users</span>
					</Link>
				</div>
				<div className="user-detail__surface">
					<WidgetError
						title="Unable to load user profile"
						message="The requested user account could not be found or retrieved from the Armoniq API."
						onRetry={() => void userQuery.refetch()}
					/>
				</div>
			</div>
		);
	}

	const user = userQuery.data;
	const fullName = formatUserFullName(user);
	const initials = getUserInitials(user);
	const roleMeta = USER_ROLE_META[user.role];
	const isSelf = currentAdminId === user.id;
	const nextRole: UserRole = user.role === 'ADMIN' ? 'CLIENT' : 'ADMIN';

	const profileTabContent = (
		<div className="user-detail__grid">
			<div className="user-detail__main">
				<section
					className="user-card"
					aria-labelledby="user-profile-meta-heading"
				>
					<div className="user-card__header">
						<div className="user-card__title-row">
							<UserIcon size={17} aria-hidden="true" />
							<h3 id="user-profile-meta-heading">
								Profile &amp; Account Metadata
							</h3>
						</div>
					</div>

					<dl className="user-kv">
						<div className="user-kv__row">
							<dt>Full Name</dt>
							<dd>{fullName}</dd>
						</div>
						<div className="user-kv__row">
							<dt>Email Address</dt>
							<dd>
								<a
									href={`mailto:${user.email}`}
									className="user-kv__link"
								>
									<Mail size={13} aria-hidden="true" />
									<span>{user.email}</span>
								</a>
							</dd>
						</div>
						<div className="user-kv__row">
							<dt>Phone Number</dt>
							<dd className="font-mono">
								{user.phone ? (
									<a
										href={`tel:${user.phone}`}
										className="user-kv__link"
									>
										<Phone size={13} aria-hidden="true" />
										<span>{user.phone}</span>
									</a>
								) : (
									'Not provided'
								)}
							</dd>
						</div>
						<div className="user-kv__row">
							<dt>Email Verification</dt>
							<dd>
								<StatusBadge
									label={
										user.isEmailVerified
											? 'Verified'
											: 'Unverified'
									}
									tone={
										user.isEmailVerified
											? 'success'
											: 'warning'
									}
									dot={false}
								/>
							</dd>
						</div>
						<div className="user-kv__row">
							<dt>Registered</dt>
							<dd>
								<time dateTime={user.createdAt}>
									{formatShortDate(user.createdAt)}
								</time>{' '}
								({formatRelativeTime(user.createdAt)})
							</dd>
						</div>
						<div className="user-kv__row">
							<dt>Last Updated</dt>
							<dd>
								<time dateTime={user.updatedAt}>
									{formatShortDate(user.updatedAt)}
								</time>
							</dd>
						</div>
					</dl>
				</section>

				<UserAddressesSection
					addresses={addresses}
					isLoading={addressesQuery.isLoading && ordersQuery.isLoading}
				/>
			</div>

			<UserAdminSidebar
				user={user}
				isSelf={isSelf}
				nextRole={nextRole}
				roleDescription={roleMeta.description}
				isUpdating={updateUserMutation.isPending}
				onRequestRoleChange={() =>
					setPendingAction({ type: 'role', nextRole })
				}
				onRequestDeactivate={() =>
					setPendingAction({ type: 'status', nextActive: false })
				}
				onReactivate={() =>
					void updateUserMutation.mutateAsync({
						id: user.id,
						payload: { isActive: true },
					})
				}
			/>
		</div>
	);

	const ordersTabContent = (
		<UserOrdersPanel
			orders={orders}
			lifetimeSpend={lifetimeSpend}
			isLoading={ordersQuery.isLoading}
			isError={ordersQuery.isError}
			onRetry={() => void ordersQuery.refetch()}
		/>
	);

	const tabItems: TabItem[] = [
		{
			id: 'profile',
			label: 'Profile & Addresses',
			badge: addresses.length,
			icon: <UserIcon size={15} />,
			content: profileTabContent,
		},
		{
			id: 'orders',
			label: 'Orders',
			badge: orders.length,
			icon: <ShoppingBag size={15} />,
			content: ordersTabContent,
		},
		{
			id: 'security',
			label: 'Login Attempts',
			icon: <ShieldAlert size={15} />,
			content: (
				<LoginAttemptsPanel
					userId={user.id}
					userEmail={user.email}
					enabled={activeTab === 'security'}
				/>
			),
		},
	];

	const { title: confirmTitle, description: confirmDescription } =
		getConfirmActionCopy(pendingAction, fullName, user.email);

	return (
		<div className="user-detail">
			<div className="user-detail__top-nav">
				<Link href={APP_ROUTES.USERS} className="user-detail__back">
					<ArrowLeft size={16} aria-hidden="true" />
					<span>Back to Users</span>
				</Link>
			</div>

			<header className="user-detail__hero">
				<div className="user-detail__hero-identity">
					<div className="user-detail__avatar" aria-hidden="true">
						{user.avatar ? (
							/* eslint-disable-next-line @next/next/no-img-element */
							<img src={user.avatar} alt="" />
						) : (
							initials
						)}
					</div>
					<div className="user-detail__hero-text">
						<div className="user-detail__hero-title-row">
							<h2 className="user-detail__name">{fullName}</h2>
							<StatusBadge
								label={roleMeta.label}
								tone={roleMeta.tone}
								dot={false}
							/>
							<StatusBadge
								label={user.isActive ? 'Active' : 'Inactive'}
								tone={user.isActive ? 'success' : 'danger'}
							/>
						</div>
						<div className="user-detail__hero-meta">
							<span>{user.email}</span>
							<button
								type="button"
								className="user-detail__copy-id font-mono"
								onClick={() => void handleCopyId(user.id)}
								aria-label={`Copy user ID ${user.id}`}
							>
								<span>ID: {user.id}</span>
								{copiedId ? (
									<Check size={13} aria-hidden="true" />
								) : (
									<Copy size={13} aria-hidden="true" />
								)}
							</button>
						</div>
					</div>
				</div>

				<div className="user-detail__hero-metrics">
					<div className="user-detail__hero-metric">
						<span>Orders</span>
						<strong className="font-mono">{orders.length}</strong>
					</div>
					<div className="user-detail__hero-metric">
						<span>Spend</span>
						<strong className="font-mono">
							{formatCurrency(lifetimeSpend)}
						</strong>
					</div>
				</div>
			</header>

			<Tabs
				items={tabItems}
				activeTabId={activeTab}
				onTabChange={(id) =>
					setActiveTab(id as 'profile' | 'orders' | 'security')
				}
				ariaLabel="User detail sections"
			/>

			<ConfirmDialog
				open={Boolean(pendingAction)}
				title={confirmTitle}
				description={confirmDescription}
				confirmLabel={
					pendingAction?.type === 'role'
						? 'Confirm Role Change'
						: 'Deactivate Account'
				}
				cancelLabel="Cancel"
				variant={
					pendingAction?.type === 'status' ||
					pendingAction?.nextRole === 'CLIENT'
						? 'danger'
						: 'primary'
				}
				loading={updateUserMutation.isPending}
				onClose={() => setPendingAction(null)}
				onConfirm={() => void handleConfirmAction()}
			/>
		</div>
	);
}
