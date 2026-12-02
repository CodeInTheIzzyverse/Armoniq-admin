import { Suspense } from 'react';
import type { Metadata } from 'next';
import { VerifyEmailView } from '@/components/Feature/Auth/VerifyEmailView/VerifyEmailView';

export const metadata: Metadata = {
	title: 'Verify Email | Armoniq Admin',
	description: 'Confirm your email address to activate your Armoniq account.',
};

export default function VerifyEmailPage() {
	return (
		<main id="main-content" className="verify-email-page" tabIndex={-1}>
			<Suspense
				fallback={
					<section className="verify-card">
						<p className="verify-card__message">
							Preparing verification...
						</p>
					</section>
				}
			>
				<VerifyEmailView />
			</Suspense>
		</main>
	);
}
