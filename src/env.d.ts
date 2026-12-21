// `moduleDetection: force` fait de chaque fichier un module : déclaration globale explicite.
declare global {
	/** Version de package.json, injectée par Vite (`define` de vite.config.ts). */
	const __APP_VERSION__: string;
}

export {};
