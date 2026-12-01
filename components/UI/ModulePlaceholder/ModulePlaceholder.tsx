import { Sparkles } from 'lucide-react';
import './ModulePlaceholder.scss';

export interface ModulePlaceholderProps {
	title: string;
	description: string;
	milestone: string;
}

export function ModulePlaceholder({
	title,
	description,
	milestone,
}: ModulePlaceholderProps) {
	return (
		<section className="module-placeholder animate-fade-up">
			<div className="module-placeholder__card">
				<span className="module-placeholder__pill font-mono">
					<Sparkles size={14} aria-hidden="true" />
					<span>{milestone}</span>
				</span>
				<h1 className="module-placeholder__title">{title}</h1>
				<p className="module-placeholder__description">{description}</p>
			</div>
		</section>
	);
}
