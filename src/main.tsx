import "@fontsource/bitter/latin-700.css";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource/spectral/latin-400.css";
import "@fontsource/spectral/latin-400-italic.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./app.tsx";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import { PwaUpdatePrompt } from "./components/PwaUpdatePrompt";
import { installTrustedTypesPolicy } from "./security/trustedTypes";

// Avant le rendu : l'enregistrement du service worker en dépend.
installTrustedTypesPolicy();

const appElement = document.getElementById("app");
if (!appElement) {
	throw new Error("No app element found");
}

// StrictMode : en développement seulement, rejoue les effets pour repérer ceux
// qui se nettoient mal. Sans effet sur le build de production.
createRoot(appElement).render(
	<StrictMode>
		<AppErrorBoundary>
			<App />
			<PwaUpdatePrompt />
		</AppErrorBoundary>
	</StrictMode>,
);
