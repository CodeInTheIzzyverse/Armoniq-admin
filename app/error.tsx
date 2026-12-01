'use client';

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/UI/Button/Button';
import './status-pages.scss';

export interface ErrorPageProps {
	error: Error & { digest?: string };
	reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
	return (
		<section className="status-page" aria-labelledby="error-page-title">
			<div className="status-page__card">
				<p className="status-page__code font-mono">
					UNEXPECTED ERROR
				</p>
				<h1 id="error-page-title">Something went wrong</h1>
				<p className="status-page__desc">
					{error.message ||
						'An unexpected client error occurred while rendering this view.'}
				</p>
				<Button
					variant="primary"
					onClick={reset}
					leftIcon={<RefreshCw size={16} />}
				>
					Try again
				</Button>
			</div>
		</section>
	);
}
