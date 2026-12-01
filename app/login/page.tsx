'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { KeyRound, Music2, RefreshCw, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { LoginForm } from '@/components/Feature/Auth/LoginForm';
import './page.scss';

const SECURITY_HIGHLIGHTS = [
	{
		icon: ShieldCheck,
		title: 'Role-Verified Access',
		description:
			'Protected by backend JWT guards and client-side permission gates.',
	},
	{
		icon: RefreshCw,
		title: 'Automatic Session Rotation',
		description:
			'Short-lived HTTP-only tokens refresh seamlessly before expiry.',
	},
	{
		icon: KeyRound,
		title: 'Multi-Tab Synchronization',
		description:
			'Signing out or session expiry propagates instantly across open tabs.',
	},
] as const;

function LoginFormWithParams() {
	const searchParams = useSearchParams();
	const redirectTo = searchParams.get('redirect');
	const reason = searchParams.get('reason');

	return <LoginForm redirectTo={redirectTo} reason={reason} />;
}

export default function LoginPage() {
	return (
		<main id="main-content" className="login-page" tabIndex={-1}>
			<div className="login-layout animate-fade-up">
				<aside
					className="login-showcase"
					aria-label="Armoniq Admin platform overview"
				>
					<div className="login-showcase__top">
						<span className="login-showcase__badge font-mono">
							<Music2 size={15} aria-hidden="true" />
							<span>{BRAND.adminName}</span>
						</span>
						<h2 className="login-showcase__headline">
							Precision control for your music commerce platform.
						</h2>
						<p className="login-showcase__copy">
							Manage instruments, studio gear, customer orders,
							coupons, and brand content from one unified
							administrative workspace.
						</p>
					</div>

					<ul className="login-showcase__highlights">
						{SECURITY_HIGHLIGHTS.map((item) => {
							const Icon = item.icon;
							return (
								<li
									key={item.title}
									className="login-showcase__item"
								>
									<span
										className="login-showcase__item-icon"
										aria-hidden="true"
									>
										<Icon size={18} />
									</span>
									<div>
										<p className="login-showcase__item-title">
											{item.title}
										</p>
										<p className="login-showcase__item-desc">
											{item.description}
										</p>
									</div>
								</li>
							);
						})}
					</ul>

					<p className="login-showcase__footer font-mono">
						{BRAND.name} Studio Console · v{BRAND.version}
					</p>
				</aside>

				<section
					className="login-card"
					aria-labelledby="login-title"
				>
					<div className="login-card__header">
						<span className="login-card__logo" aria-hidden="true">
							<Music2 size={24} />
						</span>
						<p className="login-card__eyebrow font-mono">
							{BRAND.adminName}
						</p>
						<h1 id="login-title" className="login-card__title">
							Sign in to Console
						</h1>
						<p className="login-card__subtitle">
							Authorized Armoniq administrators only. Sessions are
							secured with HTTP-only rotating tokens.
						</p>
					</div>

					<Suspense fallback={<LoginForm />}>
						<LoginFormWithParams />
					</Suspense>
				</section>
			</div>
		</main>
	);
}
