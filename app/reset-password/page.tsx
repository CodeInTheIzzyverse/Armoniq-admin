import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ResetPasswordView } from '@/components/Feature/Auth/PasswordRecovery/ResetPasswordView';

export const metadata: Metadata = {
	title: 'Reset Password | Armoniq Admin',
	description: 'Choose a new password for your Armoniq administrator account.',
};

export default function ResetPasswordPage() {
	return (
		<main id="main-content" className="recovery-page" tabIndex={-1}>
			<Suspense
				fallback={
					<section className="recovery-card">
						<p className="recovery-card__subtitle">
							Loading password reset form...
						</p>
					</section>
				}
			>
				<ResetPasswordView />
			</Suspense>
		</main>
	);
}
