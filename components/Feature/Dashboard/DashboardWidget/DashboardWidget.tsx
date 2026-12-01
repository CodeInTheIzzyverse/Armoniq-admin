import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import './DashboardWidget.scss';

export interface DashboardWidgetProps {
	title: string;
	subtitle?: string;
	headingId?: string;
	actionLabel?: string;
	actionHref?: string;
	headerExtra?: ReactNode;
	footer?: ReactNode;
	className?: string;
	children: ReactNode;
}

export function DashboardWidget({
	title,
	subtitle,
	headingId,
	actionLabel,
	actionHref,
	headerExtra,
	footer,
	className = '',
	children,
}: DashboardWidgetProps) {
	return (
		<article
			className={`dashboard-widget ${className}`.trim()}
			aria-labelledby={headingId}
		>
			<header className="dashboard-widget__header">
				<div className="dashboard-widget__titles">
					<h2 id={headingId} className="dashboard-widget__title">
						{title}
					</h2>
					{subtitle && (
						<p className="dashboard-widget__subtitle">{subtitle}</p>
					)}
				</div>

				{(headerExtra || (actionLabel && actionHref)) && (
					<div className="dashboard-widget__actions">
						{headerExtra}
						{actionLabel && actionHref && (
							<Link
								href={actionHref}
								className="dashboard-widget__link"
							>
								<span>{actionLabel}</span>
								<ArrowUpRight size={15} aria-hidden="true" />
							</Link>
						)}
					</div>
				)}
			</header>

			<div className="dashboard-widget__content">{children}</div>

			{footer && (
				<footer className="dashboard-widget__footer">{footer}</footer>
			)}
		</article>
	);
}
