import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UpdateBanner } from "./UpdateBanner";

describe("UpdateBanner", () => {
	test("annonce la version et laisse le choix", async () => {
		const calls: string[] = [];
		const user = userEvent.setup();
		render(
			<UpdateBanner
				onUpdate={() => calls.push("update")}
				onDismiss={() => calls.push("dismiss")}
			/>,
		);
		expect(screen.getByRole("status").textContent).toContain(
			"Nouvelle version disponible",
		);
		await user.click(screen.getByRole("button", { name: "Plus tard" }));
		await user.click(screen.getByRole("button", { name: "Mettre à jour" }));
		expect(calls).toEqual(["dismiss", "update"]);
	});
});
