'use client';

import { useMemo, useState } from 'react';
import {
	AlertTriangle,
	FilterX,
	MonitorSmartphone,
	RefreshCw,
	Search,
	ShieldAlert,
	ShieldCheck,
} from 'lucide-react';
import { useLoginAttempts } from '@/hooks/useUsers';
import { formatRelativeTime, formatShortDate } from '@/lib/formatters';
import {
	ALL_LOGIN_ATTEMPT_REASONS,
	computeLoginAttemptMetrics,
	filterLoginAttempts,
	LOGIN_ATTEMPT_REASON_META,
	summarizeUserAgent,
} from '@/lib/users-utils';
import { Button } from '@/components/UI/Button/Button';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type { LoginAttemptReason } from '@/types/user.types';
import './LoginAttemptsPanel.scss';

export interface LoginAttemptsPanelProps {
	userId?: string;
	userEmail?: string;
	enabled?: boolean;
}

export function LoginAttemptsPanel({
	userId,
	userEmail,
	enabled = true,
}: LoginAttemptsPanelProps) {
	const [search, setSearch] = useState('');
	const [outcome, setOutcome] = useState<'all' | 'success' | 'failed'>('all');
	const [reason, setReason] = useState<LoginAttemptReason | 'all'>('all');

	const attemptsQuery = useLoginAttempts(
		{
			...(userId ? { userId } : {}),
			...(userEmail ? { email: userEmail } : {}),
			limit: 50,
		},
		enabled,
	);

	const rawAttempts = useMemo(
		() => attemptsQuery.data?.attempts ?? [],
		[attemptsQuery.data],
	);
	const endpointAvailable = attemptsQuery.data?.endpointAvailable ?? true;

	const metrics = useMemo(
		() => computeLoginAttemptMetrics(rawAttempts),
		[rawAttempts],
	);

	const visibleAttempts = useMemo(
		() =>
			filterLoginAttempts(rawAttempts, {
				search,
				outcome,
				reason,
			}),
		[rawAttempts, search, outcome, reason],
	);

	const hasFilters = Boolean(
		search.trim() || outcome !== 'all' || reason !== 'all',
	);

	const handleReset = () => {
		setSearch('');
		setOutcome('all');
		setReason('all');
	};

	if (attemptsQuery.isLoading) {
		return (
			<div className="login-attempts-surface">
				<WidgetSkeleton
					variant="table"
					label="Loading login attempt history"
				/>
			</div>
		);
	}

	if (attemptsQuery.isError) {
		return (
			<div className="login-attempts-surface">
				<WidgetError
					title="Unable to load login attempt history"
					message="Could not retrieve authentication security telemetry from the Armoniq API."
					onRetry={() => void attemptsQuery.refetch()}
				/>
			</div>
		);
	}

	if (!endpointAvailable) {
		return (
			<div className="login-attempts-surface">
				<div className="login-attempts-notice" role="status">
					<ShieldCheck size={22} aria-hidden="true" />
					<div>
						<h3>Login attempt telemetry endpoint not mounted</h3>
						<p>
							The Armoniq backend records authentication attempts
							in the <code>login_attempts</code> collection (IP,
							user-agent, outcome, and lockout reason). Once the
							administrative read endpoint is enabled on the API,
							records will appear here automatically.
						</p>
					</div>
					<Button
						variant="secondary"
						size="sm"
						onClick={() => void attemptsQuery.refetch()}
						loading={attemptsQuery.isFetching}
					>
						<RefreshCw size={14} aria-hidden="true" />
						<span>Check Again</span>
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="login-attempts">
			{metrics.isLockoutRisk && (
				<div className="login-attempts__alert" role="alert">
					<AlertTriangle size={18} aria-hidden="true" />
					<div>
						<strong>Elevated Brute-Force / Lockout Activity</strong>
						<p>
							{metrics.recentFailedCount} failed sign-in attempts
							detected within the last 15 minutes. Review source
							IPs and consider verifying or deactivating affected
							accounts.
						</p>
					</div>
				</div>
			)}

			<section
				className="login-attempts__stats"
				aria-label="Login security metrics"
			>
				<div className="login-attempts__stat">
					<span className="login-attempts__stat-label">
						Total Attempts
					</span>
					<strong className="login-attempts__stat-value font-mono">
						{metrics.total}
					</strong>
				</div>
				<div className="login-attempts__stat">
					<span className="login-attempts__stat-label">
						Successful
					</span>
					<strong className="login-attempts__stat-value login-attempts__stat-value--success font-mono">
						{metrics.succeeded}
					</strong>
				</div>
				<div className="login-attempts__stat">
					<span className="login-attempts__stat-label">Failed</span>
					<strong className="login-attempts__stat-value login-attempts__stat-value--danger font-mono">
						{metrics.failed}
					</strong>
				</div>
				<div className="login-attempts__stat">
					<span className="login-attempts__stat-label">
						Unique IPs
					</span>
					<strong className="login-attempts__stat-value font-mono">
						{metrics.uniqueIps}
					</strong>
				</div>
			</section>

			<section
				className="login-attempts__toolbar"
				aria-label="Filter login attempts"
			>
				<div className="login-attempts__search">
					<Search
						size={15}
						className="login-attempts__search-icon"
						aria-hidden="true"
					/>
					<input
						type="search"
						aria-label="Search login attempts by email, IP, or device"
						className="login-attempts__input"
						placeholder="Search by email, IP address, or user-agent..."
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</div>

				<div className="login-attempts__controls">
					<select
						aria-label="Filter login attempts by outcome"
						className="login-attempts__select"
						value={outcome}
						onChange={(event) =>
							setOutcome(
								event.target.value as
									| 'all'
									| 'success'
									| 'failed',
							)
						}
					>
						<option value="all">All Outcomes</option>
						<option value="success">Successful</option>
						<option value="failed">Failed</option>
					</select>

					<select
						aria-label="Filter login attempts by reason"
						className="login-attempts__select"
						value={reason}
						onChange={(event) =>
							setReason(
								event.target.value as
									| LoginAttemptReason
									| 'all',
							)
						}
					>
						<option value="all">All Reasons</option>
						{ALL_LOGIN_ATTEMPT_REASONS.map((item) => (
							<option key={item} value={item}>
								{LOGIN_ATTEMPT_REASON_META[item].label}
							</option>
						))}
					</select>

					{hasFilters && (
						<Button
							variant="ghost"
							size="sm"
							onClick={handleReset}
						>
							<FilterX size={14} aria-hidden="true" />
							<span>Reset</span>
						</Button>
					)}

					<Button
						variant="secondary"
						size="sm"
						onClick={() => void attemptsQuery.refetch()}
						loading={attemptsQuery.isFetching}
					>
						<RefreshCw size={14} aria-hidden="true" />
						<span>Refresh</span>
					</Button>
				</div>
			</section>

			{visibleAttempts.length === 0 ? (
				<div className="login-attempts-surface">
					<WidgetEmpty
						title={
							hasFilters
								? 'No login attempts match your filters'
								: 'No login attempts recorded'
						}
						description={
							hasFilters
								? 'Clear your search query, outcome, or reason filters to inspect all attempts.'
								: 'Authentication events for this scope will appear here for security auditing.'
						}
						icon={<ShieldAlert size={22} />}
					/>
				</div>
			) : (
				<div
					tabIndex={0}
					role="region"
					aria-labelledby="login-attempts-table-caption"
					className="login-attempts__table-wrap"
				>
					<table className="login-attempts__table">
						<caption
							id="login-attempts-table-caption"
							className="visually-hidden"
						>
							Authentication login attempt history
						</caption>
						<thead>
							<tr>
								<th scope="col">Account Email</th>
								<th scope="col">Outcome</th>
								<th scope="col">Reason</th>
								<th scope="col">IP Address</th>
								<th scope="col">Client</th>
								<th scope="col">Timestamp</th>
							</tr>
						</thead>
						<tbody>
							{visibleAttempts.map((attempt) => {
								const reasonMeta =
									LOGIN_ATTEMPT_REASON_META[attempt.reason] ?? {
										label: attempt.reason,
										tone: 'neutral' as const,
									};
								return (
									<tr key={attempt.id}>
										<th scope="row" className="font-mono">
											{attempt.email}
										</th>
										<td>
											<StatusBadge
												label={
													attempt.success
														? 'Success'
														: 'Failed'
												}
												tone={
													attempt.success
														? 'success'
														: 'danger'
												}
											/>
										</td>
										<td>
											<StatusBadge
												label={reasonMeta.label}
												tone={reasonMeta.tone}
												dot={false}
											/>
										</td>
										<td className="font-mono">
											{attempt.ip}
										</td>
										<td>
											<span
												className="login-attempts__client"
												title={attempt.userAgent}
											>
												<MonitorSmartphone
													size={13}
													aria-hidden="true"
												/>
												<span>
													{summarizeUserAgent(
														attempt.userAgent,
													)}
												</span>
											</span>
										</td>
										<td>
											<div className="login-attempts__time">
												<time
													dateTime={attempt.timestamp}
												>
													{formatShortDate(
														attempt.timestamp,
													)}
												</time>
												<span>
													{formatRelativeTime(
														attempt.timestamp,
													)}
												</span>
											</div>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}
