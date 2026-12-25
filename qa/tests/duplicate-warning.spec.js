import { expect, test } from "@playwright/test";

// All names are made up. Every test starts with one report from Demo Team A.
const warning = (page) => page.getByText("Possible Duplicate");
const reportsFrom = (page, team) => page.locator(".report-list").getByText(team, { exact: true });
const submit = (page) => page.getByRole("button", { name: "Submit Report" });

async function fillReport(page, { team, region = "Demo Area 1", status = "available" }) {
  await page.getByLabel("Initiative or Organization Name").fill(team);
  await page.getByLabel("Aid Type").selectOption("water");
  await page.getByLabel("Distribution Status").selectOption(status);
  await page.getByLabel("Region or Location").fill(region);
  await page.getByLabel("Additional Details").fill("Test batch");
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("QA-01: first submit warns and adds nothing, second submit adds one report", async ({ page }) => {
  await fillReport(page, { team: "Demo Team A" });
  await submit(page).click();
  await expect(reportsFrom(page, "Demo Team A")).toHaveCount(1);

  await fillReport(page, { team: "Demo Team B" });
  await submit(page).click();
  await expect(warning(page)).toBeVisible();
  await expect(reportsFrom(page, "Demo Team B")).toHaveCount(0);

  await submit(page).click();
  await expect(warning(page)).toBeHidden();
  await expect(reportsFrom(page, "Demo Team B")).toHaveCount(1);

  await page.reload();
  await expect(reportsFrom(page, "Demo Team B")).toHaveCount(1);
});

test("QA-02: extra spaces and capital letters in the region still warn", async ({ page }) => {
  await fillReport(page, { team: "Demo Team A" });
  await submit(page).click();
  await fillReport(page, { team: "Demo Team B", region: "  DEMO area 1 " });
  await submit(page).click();
  await expect(warning(page)).toBeVisible();
  await expect(reportsFrom(page, "Demo Team B")).toHaveCount(0);
});

test("QA-03: a report that is already distributed does not warn", async ({ page }) => {
  await fillReport(page, { team: "Demo Team A", status: "completed" });
  await submit(page).click();
  await fillReport(page, { team: "Demo Team B" });
  await submit(page).click();
  await expect(reportsFrom(page, "Demo Team B")).toHaveCount(1);
  await expect(warning(page)).toBeHidden();
});

test("QA-04: a quick double-click does not skip the warning", async ({ page }) => {
  await fillReport(page, { team: "Demo Team A" });
  await submit(page).click();
  await expect(reportsFrom(page, "Demo Team A")).toHaveCount(1);
  await fillReport(page, { team: "Demo Team B" });
  await submit(page).dblclick();
  await expect(warning(page)).toBeVisible();
  await expect(reportsFrom(page, "Demo Team B")).toHaveCount(0);
});
