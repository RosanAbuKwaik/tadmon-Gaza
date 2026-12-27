import { expect, test } from "@playwright/test";

// Hidden or look-alike characters are written as \u codes so they are visible here.
const sameArea = [
  ["hamza", "الإغاثة", "الاغاثة"],
  ["final ة or ه", "غزة", "غزه"],
  ["final ى or ي", "مستشفى", "مستشفي"],
  ["shadda", "غزّة", "غزة"],
  ["Arabic digits", "شارع ٥", "شارع 5"],
  ["Persian digits", "شارع ۵", "شارع 5"],
  ["two spaces", "حي الأمل", "حي  الأمل"],
  ["hidden direction mark", "حي الأمل", "\u200Fحي الأمل"],
  ["أ typed as two characters", "حي أحمد", "حي \u0627\u0654حمد"],
  ["Persian ک", "كمال", "\u06A9مال"],
  ["stretched word", "سلام", "ســلام"],
];
const differentAreas = [
  ["street number", "شارع 5", "شارع 15"],
  ["one letter", "حي النصر", "حي النسر"],
  ["extra word", "غزة", "شمال غزة"],
];

// Every test has its own browser storage, so they can run side by side.
test.describe.configure({ mode: "parallel" });

const warning = (page) => page.getByText("Possible Duplicate");
const reportsFrom = (page, team) => page.locator(".report-list").getByText(team, { exact: true });

async function report(page, team, area) {
  await page.getByLabel("Initiative or Organization Name").fill(team);
  await page.getByLabel("Aid Type").selectOption("water");
  await page.getByLabel("Region or Location").fill(area);
  await page.getByLabel("Additional Details").fill("Test batch");
  await page.getByRole("button", { name: "Submit Report" }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

for (const [name, first, second] of sameArea) {
  test(`QA-05: same area, different spelling still warns (${name})`, async ({ page }) => {
    await report(page, "Demo Team A", first);
    await expect(reportsFrom(page, "Demo Team A")).toHaveCount(1);
    await report(page, "Demo Team B", second);
    await expect(warning(page)).toBeVisible();
    await expect(reportsFrom(page, "Demo Team B")).toHaveCount(0);
  });
}

for (const [name, first, second] of differentAreas) {
  test(`QA-06: different areas do not warn (${name})`, async ({ page }) => {
    await report(page, "Demo Team A", first);
    await report(page, "Demo Team B", second);
    await expect(reportsFrom(page, "Demo Team B")).toHaveCount(1);
    await expect(warning(page)).toBeHidden();
  });
}

test("QA-07: search finds the area and the team in another spelling, and shows what was typed", async ({ page }) => {
  await report(page, "فريق الإغاثة", "غزّة شارع ٥");
  await expect(reportsFrom(page, "فريق الإغاثة")).toHaveCount(1);
  const search = page.getByPlaceholder(/search/i).first();
  for (const text of ["غزه شارع 5", "الاغاثه"]) {
    await search.fill(text);
    await expect(reportsFrom(page, "فريق الإغاثة")).toHaveCount(1);
    await expect(page.locator(".report-list").getByText("غزّة شارع ٥")).toBeVisible();
  }
  await search.fill("شارع 6");
  await expect(reportsFrom(page, "فريق الإغاثة")).toHaveCount(0);
});
