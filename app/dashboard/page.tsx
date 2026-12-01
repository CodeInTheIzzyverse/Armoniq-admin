'use client';

import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { ADMIN_NAV_GROUPS } from '@/constants/routes';
import { NavIcon } from '@/components/UI/NavIcon/NavIcon';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import './page.scss';

export default function DashboardPage() {
	const { user } = useAuth();
	const { can, permissions } = usePermissions();
	const quickModules = ADMIN_NAV_GROUPS.flatMap((group) => group.items).filter(
		(item) =>
			item.id !== 'dashboard' &&
			(!item.requiredPermission || can(item.requiredPermission)),
	);

	return (
		<div className="dashboard-page animate-fade-up">
			<section className="dashboard-hero" aria-labelledby="dashboard-welcome">
				<div className="dashboard-hero__content">
					<span className="dashboard-hero__pill font-mono">
						<Sparkles size={14} aria-hidden="true" />
						<span>ARMONIQ CONTROL CENTER</span>
					</span>
					<h1 id="dashboard-welcome" className="dashboard-hero__title">
						Welcome back, {user?.firstName ?? 'Administrator'}
					</h1>
					<p className="dashboard-hero__description">
						Your administrative workspace is connected to the Armoniq
						API. Manage instruments, categories, orders, customers,
						and storefront branding from a unified console.
					</p>
				</div>

				<div className="dashboard-hero__status">
					<ShieldCheck size={20} aria-hidden="true" />
					<div>
						<p className="dashboard-hero__status-label">
							Session Verified
						</p>
						<p className="dashboard-hero__status-meta font-mono">
							ROLE: {user?.role ?? 'ADMIN'} · {permissions.length}{' '}
							PERMISSIONS
						</p>
					</div>
				</div>
			</section>

			<section className="dashboard-modules" aria-labelledby="modules-heading">
				<div className="dashboard-modules__header">
					<h2 id="modules-heading">Administration Modules</h2>
					<p className="text-muted">
						Quick access to every operational section of Armoniq
					</p>
				</div>

				<ul className="dashboard-modules__grid">
					{quickModules.map((item) => (
						<li key={item.id}>
							<Link href={item.href} className="module-card">
								<div className="module-card__top">
									<span className="module-card__icon">
										<NavIcon name={item.icon} size={20} />
									</span>
									<ArrowUpRight
										size={18}
										className="module-card__arrow"
										aria-hidden="true"
									/>
								</div>
								<h3 className="module-card__title">
									{item.label}
								</h3>
								{item.description && (
									<p className="module-card__desc">
										{item.description}
									</p>
								)}
							</Link>
						</li>
					))}
				</ul>
			</section>
		</div>
	);
}
