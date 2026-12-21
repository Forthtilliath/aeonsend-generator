import { useSyncExternalStore } from "react";

/**
 * Pages de l'app, par ancre d'URL : pas de routeur, et le bouton Retour du
 * navigateur ramène au générateur. Une ancre inconnue affiche le générateur.
 */
export const HOME_ROUTE = "#/";
export const BOXES_ROUTE = "#/boites";

export type Route = "home" | "boxes";

const subscribe = (onChange: () => void): (() => void) => {
	window.addEventListener("hashchange", onChange);
	return () => window.removeEventListener("hashchange", onChange);
};

const getRoute = (): Route =>
	window.location.hash === BOXES_ROUTE ? "boxes" : "home";

export const useHashRoute = (): Route =>
	useSyncExternalStore(subscribe, getRoute);
