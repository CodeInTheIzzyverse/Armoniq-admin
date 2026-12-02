import type { Metadata } from 'next';
import { ForgotPasswordView } from '@/components/Feature/Auth/PasswordRecovery/ForgotPasswordView';

export const metadata: Metadata = {
	title: 'Forgot Password | Armoniq Admin',
	description:
		'Request a password reset link for your Armoniq administrator account.',
};

export default function ForgotPasswordPage() {
	return (
		<main id="main-content" className="recovery-page" tabIndex={-1}>
			<ForgotPasswordView />
		</main>
	);
}
