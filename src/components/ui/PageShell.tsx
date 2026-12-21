import type { ReactNode } from "react";

/** Enveloppe commune des pages : fond de caverne, largeur maximale, version. */
export const PageShell = ({ children }: { children: ReactNode }) => (
	<div className="min-h-dvh text-bone-100 px-4 pb-10 md:px-6">
		<div className="cavern" aria-hidden="true" />
		<div className="max-w-5xl mx-auto space-y-5">{children}</div>
		<footer className="mt-10 text-center text-xs text-bone-400">
			Version {__APP_VERSION__}
		</footer>
	</div>
);
