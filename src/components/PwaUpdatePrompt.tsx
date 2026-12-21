import { useRegisterSW } from "virtual:pwa-register/react";
import { UpdateBanner } from "./UpdateBanner";

/**
 * Service worker en mode `prompt` (vite.config.ts) : une nouvelle version
 * s'installe en arrière-plan puis attend ; le bandeau propose de l'activer.
 * Monté seulement par main.tsx : le module virtuel n'existe que sous Vite.
 */
export const PwaUpdatePrompt = () => {
	const {
		needRefresh: [needRefresh, setNeedRefresh],
		updateServiceWorker,
	} = useRegisterSW();

	if (!needRefresh) return null;
	return (
		<UpdateBanner
			onUpdate={() => void updateServiceWorker(true)}
			onDismiss={() => setNeedRefresh(false)}
		/>
	);
};
