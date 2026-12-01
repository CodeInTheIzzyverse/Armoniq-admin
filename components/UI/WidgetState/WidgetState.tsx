'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from '@/components/UI/Button/Button';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner/LoadingSpinner';
import './WidgetState.scss';

export interface WidgetSkeletonProps {
	variant?: 'chart' | 'table' | 'list' | 'metrics';
	label?: string;
}

export function WidgetSkeleton({
	variant = 'list',
	label = 'Loading dashboard widget',
}: WidgetSkeletonProps) {
	return (
		<div
			className={`widget-skeleton widget-skeleton--${variant}`}
			role="status"
			aria-busy="true"
			aria-label={label}
		>
			<div className="widget-skeleton__header">
				<LoadingSpinner size="sm" label={label} />
				<span className="widget-skeleton__label">{label}...</span>
			</div>

			{variant === 'chart' && (
				<div className="widget-skeleton__bars" aria-hidden="true">
					<span style={{ blockSize: '42%' }} />
					<span style={{ blockSize: '68%' }} />
					<span style={{ blockSize: '54%' }} />
					<span style={{ blockSize: '86%' }} />
					<span style={{ blockSize: '62%' }} />
					<span style={{ blockSize: '78%' }} />
					<span style={{ blockSize: '48%' }} />
				</div>
			)}

			{variant === 'table' && (
				<div className="widget-skeleton__rows" aria-hidden="true">
					{Array.from({ length: 4 }).map((_, index) => (
						<div key={index} className="widget-skeleton__row" />
					))}
				</div>
			)}

			{variant === 'list' && (
				<div className="widget-skeleton__rows" aria-hidden="true">
					{Array.from({ length: 3 }).map((_, index) => (
						<div
							key={index}
							className="widget-skeleton__row widget-skeleton__row--tall"
						/>
					))}
				</div>
			)}

			{variant === 'metrics' && (
				<div className="widget-skeleton__metrics" aria-hidden="true">
					{Array.from({ length: 4 }).map((_, index) => (
						<div key={index} className="widget-skeleton__tile" />
					))}
				</div>
			)}
		</div>
	);
}

export interface WidgetErrorProps {
	title?: string;
	message?: string;
	onRetry?: () => void;
}

export function WidgetError({
	title = 'Unable to load data',
	message = 'The Armoniq API did not respond as expected. Please try again.',
	onRetry,
}: WidgetErrorProps) {
	return (
		<div className="widget-state widget-state--error" role="alert">
			<span className="widget-state__icon" aria-hidden="true">
				<AlertTriangle size={22} />
			</span>
			<div className="widget-state__copy">
				<p className="widget-state__title">{title}</p>
				<p className="widget-state__desc">{message}</p>
			</div>
			{onRetry && (
				<Button
					variant="secondary"
					size="sm"
					onClick={onRetry}
				>
					<RefreshCw size={14} aria-hidden="true" />
					<span>Retry</span>
				</Button>
			)}
		</div>
	);
}

export interface WidgetEmptyProps {
	title: string;
	description: string;
	icon?: ReactNode;
	actionLabel?: string;
	actionHref?: string;
}

export function WidgetEmpty({
	title,
	description,
	icon,
	actionLabel,
	actionHref,
}: WidgetEmptyProps) {
	return (
		<div className="widget-state widget-state--empty" role="status">
			<span className="widget-state__icon" aria-hidden="true">
				{icon ?? <Inbox size={22} />}
			</span>
			<div className="widget-state__copy">
				<p className="widget-state__title">{title}</p>
				<p className="widget-state__desc">{description}</p>
			</div>
			{actionLabel && actionHref && (
				<Link href={actionHref} className="widget-state__cta">
					{actionLabel}
				</Link>
			)}
		</div>
	);
}
