import { expect, test } from "@playwright/test"

test("evolve branches into the studio", async ({ page }) => {
  await page.goto("/evolve")

  const parent = page.getByTestId("evolve-parent")
  await expect(parent).toBeVisible()
  await expect(parent).toHaveAttribute("data-step", "0")
  await expect(page.getByTestId("evolve-child")).toHaveCount(9)

  await page.getByTestId("evolve-child").first().getByRole("button").click()
  await expect(parent).toHaveAttribute("data-step", "1")

  await page.getByTestId("evolve-child").first().getByRole("link", { name: "Studio" }).click()
  await expect(page).toHaveURL(/\/studio\?c=/)
})

test("learn renders a live canvas", async ({ page }) => {
  await page.goto("/learn")
  await expect(page.getByTestId("learn-canvas").first()).toBeVisible()
})
