'use client';

import { RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { formatRelativeTime } from '@/lib/formatters';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner/LoadingSpinner';
import type { DashboardTimeRange } from '@/types/dashboard.types';
import './DashboardToolbar.scss';

const TIME_RANGE_OPTIONS: ReadonlyArray<{
	value: DashboardTimeRange;
	label: string;
}> = [
	{ value: '7d', label: '7D' },
	{ value: '30d', label: '30D' },
	{ value: '90d', label: '90D' },
	{ value: 'all', label: 'All Time' },
];

export interface DashboardToolbarProps {
	firstName?: string;
	role?: string;
	permissionCount: number;
	range: DashboardTimeRange;
	onRangeChange: (range: DashboardTimeRange) => void;
	onRefresh: () => void;
	isRefreshing: boolean;
	lastUpdatedAt: Date | null;
}

export function DashboardToolbar({
	firstName,
	role,
	permissionCount,
	range,
	onRangeChange,
	onRefresh,
	isRefreshing,
	lastUpdatedAt,
}: DashboardToolbarProps) {
	return (
		<section
			className="dashboard-toolbar"
			aria-labelledby="dashboard-welcome"
		>
			<div className="dashboard-toolbar__hero">
				<div className="dashboard-toolbar__intro">
					<span className="dashboard-toolbar__pill font-mono">
						<Sparkles size={14} aria-hidden="true" />
						<span>ARMONIQ CONTROL CENTER</span>
					</span>
					<h1
						id="dashboard-welcome"
						className="dashboard-toolbar__title"
					>
						Welcome back, {firstName ?? 'Administrator'}
					</h1>
					<p className="dashboard-toolbar__description">
						Real-time sales revenue, fulfillment activity, and
						instrument inventory synchronized directly with the
						Armoniq API.
					</p>
				</div>

				<div className="dashboard-toolbar__status">
					<ShieldCheck size={20} aria-hidden="true" />
					<div>
						<p className="dashboard-toolbar__status-label">
							Session Verified
						</p>
						<p className="dashboard-toolbar__status-meta font-mono">
							ROLE: {role ?? 'ADMIN'} · {permissionCount}{' '}
							PERMISSIONS
						</p>
					</div>
				</div>
			</div>

			<div className="dashboard-toolbar__controls">
				<div
					className="dashboard-toolbar__ranges"
					role="group"
					aria-label="Analytics time range"
				>
					{TIME_RANGE_OPTIONS.map((option) => {
						const active = range === option.value;
						return (
							<button
								key={option.value}
								type="button"
								className={`dashboard-toolbar__range-btn ${
									active
										? 'dashboard-toolbar__range-btn--active'
										: ''
								}`}
								aria-pressed={active}
								onClick={() => onRangeChange(option.value)}
							>
								{option.label}
							</button>
						);
					})}
				</div>

				<div className="dashboard-toolbar__sync">
					<span className="dashboard-toolbar__updated">
						{lastUpdatedAt
							? `Synced ${formatRelativeTime(lastUpdatedAt)}`
							: 'Connecting to Armoniq API...'}
					</span>
					<button
						type="button"
						className="dashboard-toolbar__refresh-btn"
						onClick={onRefresh}
						disabled={isRefreshing}
						aria-label="Refresh dashboard data"
					>
						{isRefreshing ? (
							<LoadingSpinner
								size="sm"
								label="Refreshing dashboard data"
							/>
						) : (
							<RefreshCw size={15} aria-hidden="true" />
						)}
						<span>{isRefreshing ? 'Syncing' : 'Refresh'}</span>
					</button>
				</div>
			</div>
		</section>
	);
}
