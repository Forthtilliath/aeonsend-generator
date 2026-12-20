import { describe, expect, test } from "bun:test";
import type { MarketTemplate } from "../types";
import {
	defaultCustomMarket,
	findMarketTemplate,
	marketTemplates,
} from "./marketTemplates";

const preset: MarketTemplate = {
	id: "user-1",
	name: "Mon marché",
	config: defaultCustomMarket,
};

describe("findMarketTemplate", () => {
	test("finds a built-in template by id", () => {
		const [id, template] = [...marketTemplates.entries()][0] ?? [];
		if (!id) throw new Error("no built-in template");
		expect(findMarketTemplate(id, [])).toBe(template);
	});

	test("finds a user preset by id", () => {
		expect(findMarketTemplate("user-1", [preset])).toBe(preset);
	});

	test("a built-in template wins over a preset with the same id", () => {
		const [id, template] = [...marketTemplates.entries()][0] ?? [];
		if (!id) throw new Error("no built-in template");
		expect(findMarketTemplate(id, [{ ...preset, id }])).toBe(template);
	});

	test("unknown id, or « custom »: nothing", () => {
		expect(findMarketTemplate("missing", [preset])).toBeUndefined();
		expect(findMarketTemplate("custom", [])).toBeUndefined();
	});
});
