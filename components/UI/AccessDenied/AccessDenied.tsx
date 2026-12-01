'use client';

import Link from 'next/link';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import { Button } from '@/components/UI/Button/Button';
import './AccessDenied.scss';

export interface AccessDeniedProps {
	title?: string;
	message?: string;
	currentRole?: string;
	userEmail?: string;
	onSignOut?: () => void;
	isSigningOut?: boolean;
}

export function AccessDenied({
	title = 'Access Restricted',
	message = 'You do not have the required administrator permissions to view this area of Armoniq Admin.',
	currentRole,
	userEmail,
	onSignOut,
	isSigningOut = false,
}: AccessDeniedProps) {
	return (
		<section className="access-denied animate-fade-up" aria-labelledby="access-denied-title">
			<div className="access-denied__card">
				<div className="access-denied__badge" aria-hidden="true">
					<span className="access-denied__ring" />
					<ShieldAlert size={34} />
				</div>

				<p className="access-denied__code font-mono">HTTP 403 · FORBIDDEN</p>
				<h1 id="access-denied-title" className="access-denied__title">
					{title}
				</h1>
				<p className="access-denied__message">{message}</p>

				{(userEmail || currentRole) && (
					<dl className="access-denied__meta">
						{userEmail && (
							<div className="access-denied__meta-row">
								<dt>Signed in as</dt>
								<dd>{userEmail}</dd>
							</div>
						)}
						{currentRole && (
							<div className="access-denied__meta-row">
								<dt>Current role</dt>
								<dd className="font-mono">{currentRole}</dd>
							</div>
						)}
						<div className="access-denied__meta-row">
							<dt>Required role</dt>
							<dd className="font-mono">ADMIN</dd>
						</div>
					</dl>
				)}

				<div className="access-denied__actions">
					{onSignOut && (
						<Button
							variant="primary"
							onClick={onSignOut}
							loading={isSigningOut}
							leftIcon={<LogOut size={16} />}
						>
							Sign out & switch account
						</Button>
					)}
					<Link href={APP_ROUTES.LOGIN} className="access-denied__link">
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Admin Login</span>
					</Link>
				</div>
			</div>
		</section>
	);
}
