import { afterEach, describe, expect, mock, test } from "bun:test";
import { shareableFile, shareFile } from "./shareFile";

const setNavigator = (props: Partial<Navigator>): void => {
	for (const [key, value] of Object.entries(props)) {
		Object.defineProperty(navigator, key, { value, configurable: true });
	}
};

afterEach(() => {
	setNavigator({ canShare: undefined, share: undefined } as never);
});

describe("shareableFile", () => {
	test("navigateur sans partage de fichier : null", () => {
		setNavigator({ canShare: undefined } as never);
		expect(shareableFile("a.json", "{}")).toBeNull();
	});

	test("JSON accepté : fichier .json", () => {
		setNavigator({ canShare: () => true });
		const file = shareableFile("a.json", "{}");
		expect(file?.name).toBe("a.json");
		expect(file?.type).toBe("application/json");
	});

	test("JSON refusé (Chrome) : même contenu en .txt", async () => {
		setNavigator({
			canShare: (data?: ShareData) => data?.files?.[0]?.type === "text/plain",
		});
		const file = shareableFile("a.json", '{"x":1}');
		expect(file?.name).toBe("a.txt");
		expect(await file?.text()).toBe('{"x":1}');
	});

	test("aucun fichier accepté : null", () => {
		setNavigator({ canShare: () => false });
		expect(shareableFile("a.json", "{}")).toBeNull();
	});
});

describe("shareFile", () => {
	const file = new File(["{}"], "a.json");

	test("partagé", async () => {
		const share = mock(async () => {});
		setNavigator({ share });
		expect(await shareFile(file, "Titre")).toBe("shared");
		expect(share).toHaveBeenCalledWith({ files: [file], title: "Titre" });
	});

	test("annulé par le joueur", async () => {
		setNavigator({
			share: async () => {
				throw new DOMException("annulé", "AbortError");
			},
		});
		expect(await shareFile(file, "Titre")).toBe("cancelled");
	});

	test("échec", async () => {
		setNavigator({
			share: async () => {
				throw new DOMException("refusé", "NotAllowedError");
			},
		});
		expect(await shareFile(file, "Titre")).toBe("failed");
	});
});
