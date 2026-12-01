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

const TABLE_SKELETON_IDS = ['row-1', 'row-2', 'row-3', 'row-4'] as const;
const LIST_SKELETON_IDS = ['item-1', 'item-2', 'item-3'] as const;
const METRIC_SKELETON_IDS = ['tile-1', 'tile-2', 'tile-3', 'tile-4'] as const;

export function WidgetSkeleton({
	variant = 'list',
	label = 'Loading dashboard widget',
}: WidgetSkeletonProps) {
	return (
		<output
			className={`widget-skeleton widget-skeleton--${variant}`}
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
					{TABLE_SKELETON_IDS.map((id) => (
						<div key={id} className="widget-skeleton__row" />
					))}
				</div>
			)}

			{variant === 'list' && (
				<div className="widget-skeleton__rows" aria-hidden="true">
					{LIST_SKELETON_IDS.map((id) => (
						<div
							key={id}
							className="widget-skeleton__row widget-skeleton__row--tall"
						/>
					))}
				</div>
			)}

			{variant === 'metrics' && (
				<div className="widget-skeleton__metrics" aria-hidden="true">
					{METRIC_SKELETON_IDS.map((id) => (
						<div key={id} className="widget-skeleton__tile" />
					))}
				</div>
			)}
		</output>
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
		<output className="widget-state widget-state--empty">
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
		</output>
	);
}

export interface AsyncContentStateProps {
	isLoading: boolean;
	isError: boolean;
	isEmpty: boolean;
	loadingVariant?: WidgetSkeletonProps['variant'];
	loadingLabel: string;
	errorTitle: string;
	errorMessage: string;
	onRetry?: () => void;
	emptyTitle: string;
	emptyDescription: string;
	emptyIcon?: ReactNode;
	emptyActionLabel?: string;
	emptyActionHref?: string;
	surfaceClassName?: string;
	children: ReactNode;
}

export function AsyncContentState({
	isLoading,
	isError,
	isEmpty,
	loadingVariant = 'list',
	loadingLabel,
	errorTitle,
	errorMessage,
	onRetry,
	emptyTitle,
	emptyDescription,
	emptyIcon,
	emptyActionLabel,
	emptyActionHref,
	surfaceClassName,
	children,
}: AsyncContentStateProps) {
	const wrap = (node: ReactNode) =>
		surfaceClassName ? (
			<div className={surfaceClassName}>{node}</div>
		) : (
			node
		);

	if (isLoading) {
		return wrap(
			<WidgetSkeleton variant={loadingVariant} label={loadingLabel} />,
		);
	}
	if (isError) {
		return wrap(
			<WidgetError
				title={errorTitle}
				message={errorMessage}
				onRetry={onRetry}
			/>,
		);
	}
	if (isEmpty) {
		return wrap(
			<WidgetEmpty
				title={emptyTitle}
				description={emptyDescription}
				icon={emptyIcon}
				actionLabel={emptyActionLabel}
				actionHref={emptyActionHref}
			/>,
		);
	}

	return <>{children}</>;
}
