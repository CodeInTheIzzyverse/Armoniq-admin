'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
	AlertTriangle,
	ArrowRight,
	CheckCircle2,
	Loader2,
	Mail,
	Music2,
} from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { APP_ROUTES } from '@/constants/routes';
import { Button } from '@/components/UI/Button/Button';
import { ApiClientError } from '@/services/api/api-error';
import { authService } from '@/services/api/auth.service';
import './VerifyEmailView.scss';

type VerificationStatus = 'verifying' | 'success' | 'error';

function resolveInitialState(
	token: string | null,
	userId: string | null,
): { status: VerificationStatus; message: string } {
	if (!token || !userId) {
		return {
			status: 'error',
			message:
				'This verification link is incomplete or missing required parameters. Request a fresh verification email below.',
		};
	}

	return {
		status: 'verifying',
		message: 'Confirming your email address with Armoniq...',
	};
}

export function VerifyEmailView() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get('token')?.trim() || null;
	const userId = searchParams.get('userId')?.trim() || null;

	const initial = resolveInitialState(token, userId);
	const [status, setStatus] = useState<VerificationStatus>(initial.status);
	const [message, setMessage] = useState<string>(initial.message);
	const [resendEmail, setResendEmail] = useState('');
	const [resendBusy, setResendBusy] = useState(false);
	const [resendNotice, setResendNotice] = useState<{
		type: 'success' | 'error';
		text: string;
	} | null>(null);

	const hasRequestedRef = useRef(false);

	useEffect(() => {
		if (!token || !userId || hasRequestedRef.current) {
			return;
		}
		hasRequestedRef.current = true;

		let active = true;
		authService
			.verifyEmail(token, userId)
			.then((res) => {
				if (!active) return;
				setStatus('success');
				setMessage(
					res.message ||
						'Your email address has been verified. You can now sign in to the Armoniq Admin Console.',
				);
			})
			.catch((err: unknown) => {
				if (!active) return;
				const errorMessage =
					err instanceof ApiClientError
						? err.message
						: 'Unable to verify your email address. The link may have expired or already been used.';
				setStatus('error');
				setMessage(errorMessage);
			});

		return () => {
			active = false;
		};
	}, [token, userId]);

	const handleResendSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmed = resendEmail.trim();
		if (!trimmed) {
			return;
		}

		setResendBusy(true);
		setResendNotice(null);
		try {
			const res = await authService.resendVerification(trimmed);
			setResendNotice({
				type: 'success',
				text:
					res.message ||
					'If an unverified account exists for this email, a new verification link has been sent.',
			});
			setResendEmail('');
		} catch (err: unknown) {
			setResendNotice({
				type: 'error',
				text:
					err instanceof ApiClientError
						? err.message
						: 'Could not resend verification email. Please try again.',
			});
		} finally {
			setResendBusy(false);
		}
	};

	const renderIcon = () => {
		if (status === 'verifying') {
			return (
				<span
					className="verify-card__icon verify-card__icon--loading"
					aria-hidden="true"
				>
					<Loader2 size={28} className="verify-card__spinner" />
				</span>
			);
		}
		if (status === 'success') {
			return (
				<span
					className="verify-card__icon verify-card__icon--success"
					aria-hidden="true"
				>
					<CheckCircle2 size={28} />
				</span>
			);
		}
		return (
			<span
				className="verify-card__icon verify-card__icon--error"
				aria-hidden="true"
			>
				<AlertTriangle size={28} />
			</span>
		);
	};

	const heading =
		status === 'verifying'
			? 'Verifying your email...'
			: status === 'success'
				? 'Email verified'
				: 'Verification could not be completed';

	return (
		<section
			className="verify-card animate-fade-up"
			aria-labelledby="verify-email-title"
			aria-live="polite"
		>
			<span className="verify-card__brand font-mono">
				<Music2 size={14} aria-hidden="true" />
				<span>{BRAND.adminName}</span>
			</span>

			{renderIcon()}

			<div className="verify-card__content">
				<h1 id="verify-email-title" className="verify-card__title">
					{heading}
				</h1>
				<p className="verify-card__message">{message}</p>
			</div>

			{status !== 'verifying' && (
				<div className="verify-card__actions">
					<Button
						type="button"
						variant="primary"
						fullWidth
						onClick={() => router.push(APP_ROUTES.LOGIN)}
					>
						<span>Sign in to Console</span>
						<ArrowRight size={16} aria-hidden="true" />
					</Button>
				</div>
			)}

			{status === 'error' && (
				<form
					className="verify-card__resend"
					onSubmit={(event) => void handleResendSubmit(event)}
				>
					<label
						htmlFor="resend-verification-email"
						className="verify-card__resend-label"
					>
						Need a new verification link?
					</label>
					<div className="verify-card__resend-row">
						<input
							id="resend-verification-email"
							type="email"
							required
							value={resendEmail}
							onChange={(event) =>
								setResendEmail(event.target.value)
							}
							placeholder="admin@armoniq.com"
							className="verify-card__input"
							autoComplete="email"
						/>
						<Button
							type="submit"
							variant="secondary"
							loading={resendBusy}
						>
							<Mail size={15} aria-hidden="true" />
							<span>Resend</span>
						</Button>
					</div>
					{resendNotice && (
						<p
							className={`verify-card__feedback verify-card__feedback--${resendNotice.type}`}
							role="status"
						>
							{resendNotice.text}
						</p>
					)}
				</form>
			)}
		</section>
	);
}
