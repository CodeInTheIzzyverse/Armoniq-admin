import type { ReactNode } from 'react';
import { StatusBadge, type StatusTone } from '@/components/UI/StatusBadge/StatusBadge';
import './StatCard.scss';

export interface StatCardProps {
	label: string;
	value: string;
	helper: string;
	icon: ReactNode;
	accent?: 'brand' | 'success' | 'info' | 'warning';
	badgeLabel?: string;
	badgeTone?: StatusTone;
	loading?: boolean;
}

export function StatCard({
	label,
	value,
	helper,
	icon,
	accent = 'brand',
	badgeLabel,
	badgeTone = 'neutral',
	loading = false,
}: StatCardProps) {
	if (loading) {
		return (
			<article
				className="stat-card stat-card--loading"
				aria-busy="true"
				aria-label={`Loading ${label}`}
			>
				<div className="stat-card__skeleton-top" aria-hidden="true" />
				<div className="stat-card__skeleton-value" aria-hidden="true" />
				<div className="stat-card__skeleton-foot" aria-hidden="true" />
			</article>
		);
	}

	return (
		<article className={`stat-card stat-card--${accent}`}>
			<header className="stat-card__header">
				<span className="stat-card__label">{label}</span>
				<span className="stat-card__icon" aria-hidden="true">
					{icon}
				</span>
			</header>

			<p className="stat-card__value">{value}</p>

			<footer className="stat-card__footer">
				<span className="stat-card__helper">{helper}</span>
				{badgeLabel && (
					<StatusBadge
						label={badgeLabel}
						tone={badgeTone}
						dot={false}
					/>
				)}
			</footer>
		</article>
	);
}
