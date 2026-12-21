import { describe, expect, test } from "bun:test";
import {
	allowScriptUrl,
	installTrustedTypesPolicy,
	SERVICE_WORKER_URL,
} from "./trustedTypes";

describe("politique Trusted Types", () => {
	test("laisse passer l'URL du service worker", () => {
		expect(SERVICE_WORKER_URL).toBe("/sw.js");
		expect(allowScriptUrl("/sw.js")).toBe("/sw.js");
	});

	test("refuse toute autre URL de script", () => {
		for (const url of [
			"/evil.js",
			"/sw.js?x=1",
			"https://example.com/sw.js",
			"data:text/javascript,alert(1)",
			"javascript:alert(1)",
			"",
		]) {
			expect(allowScriptUrl(url)).toBeNull();
		}
	});

	test("déclare une seule politique « default », sans HTML ni script", () => {
		const policies: { name: string; rules: object }[] = [];
		installTrustedTypesPolicy({
			createPolicy: (name, rules) => policies.push({ name, rules }),
		});
		expect(policies).toHaveLength(1);
		expect(policies[0]?.name).toBe("default");
		expect(Object.keys(policies[0]?.rules ?? {})).toEqual(["createScriptURL"]);
	});

	test("sans Trusted Types (navigateur ancien), ne fait rien", () => {
		expect(() => installTrustedTypesPolicy(undefined)).not.toThrow();
	});
});
