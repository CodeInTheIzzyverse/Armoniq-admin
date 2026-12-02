'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import {
	AlertCircle,
	ArrowLeft,
	CheckCircle2,
	KeyRound,
	Mail,
	Music2,
	Send,
} from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { APP_ROUTES } from '@/constants/routes';
import { Button } from '@/components/UI/Button/Button';
import { ApiClientError } from '@/services/api/api-error';
import { authService } from '@/services/api/auth.service';
import './PasswordRecovery.scss';

export function ForgotPasswordView() {
	const [email, setEmail] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [submittedMessage, setSubmittedMessage] = useState<string | null>(
		null,
	);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmed = email.trim();
		if (!trimmed) {
			setErrorMessage('Please enter your administrator email address.');
			return;
		}

		setSubmitting(true);
		setErrorMessage(null);
		try {
			const res = await authService.forgotPassword(trimmed);
			setSubmittedMessage(
				res.message ||
					'If an account exists for that email address, a password reset link has been sent.',
			);
			setEmail('');
		} catch (err: unknown) {
			setErrorMessage(
				err instanceof ApiClientError
					? err.message
					: 'Unable to send reset link right now. Please try again shortly.',
			);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<section
			className="recovery-card animate-fade-up"
			aria-labelledby="forgot-password-title"
		>
			<div className="recovery-card__header">
				<span className="recovery-card__brand font-mono">
					<Music2 size={14} aria-hidden="true" />
					<span>{BRAND.adminName}</span>
				</span>

				<span
					className={`recovery-card__icon ${
						submittedMessage
							? 'recovery-card__icon--success'
							: 'recovery-card__icon--accent'
					}`}
					aria-hidden="true"
				>
					{submittedMessage ? (
						<CheckCircle2 size={26} />
					) : (
						<KeyRound size={26} />
					)}
				</span>

				<h1 id="forgot-password-title" className="recovery-card__title">
					{submittedMessage
						? 'Check your inbox'
						: 'Reset your password'}
				</h1>
				<p className="recovery-card__subtitle">
					{submittedMessage
						? submittedMessage
						: 'Enter your administrator email address and we will send you a single-use link to choose a new password.'}
				</p>
			</div>

			{!submittedMessage && (
				<form
					className="recovery-form"
					onSubmit={(event) => void handleSubmit(event)}
					noValidate
				>
					{errorMessage && (
						<div
							className="recovery-form__alert recovery-form__alert--error"
							role="alert"
						>
							<AlertCircle size={16} aria-hidden="true" />
							<span>{errorMessage}</span>
						</div>
					)}

					<div className="recovery-form__field">
						<label
							htmlFor="forgot-email"
							className="recovery-form__label"
						>
							Email address
						</label>
						<div className="recovery-form__input-wrap">
							<Mail
								size={17}
								className="recovery-form__input-icon"
								aria-hidden="true"
							/>
							<input
								id="forgot-email"
								type="email"
								required
								autoComplete="email"
								placeholder="admin@armoniq.com"
								value={email}
								onChange={(event) =>
									setEmail(event.target.value)
								}
								className="recovery-form__input"
							/>
						</div>
					</div>

					<Button
						type="submit"
						variant="primary"
						size="lg"
						fullWidth
						loading={submitting}
					>
						<Send size={16} aria-hidden="true" />
						<span>Send Reset Link</span>
					</Button>
				</form>
			)}

			<div className="recovery-card__footer">
				<Link
					href={APP_ROUTES.LOGIN}
					className="recovery-card__back-link"
				>
					<ArrowLeft size={15} aria-hidden="true" />
					<span>Back to Sign In</span>
				</Link>
			</div>
		</section>
	);
}
