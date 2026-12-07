import { expect, test } from "@playwright/test"

test("explore family filter remixes into the studio", async ({ page }) => {
  await page.goto("/explore?family=voronoi")

  const card = page.getByTestId("explore-card").first()
  await expect(card).toBeVisible()
  await expect(card).toHaveAttribute("data-family", "voronoi")

  await card.getByRole("link", { name: "Remix" }).click()
  await expect(page).toHaveURL(/\/studio\?c=/)
  await expect(page.getByRole("button", { name: /Voronoi/ })).toHaveAttribute("aria-pressed", "true")
})

test("saving from the viewer lists the piece on saved", async ({ page }) => {
  await page.goto("/explore?family=bauhaus")

  const card = page.getByTestId("explore-card").first()
  await expect(card).toBeVisible()
  const title = (await card.getByTestId("piece-title").textContent())?.trim()
  expect(title).toBeTruthy()

  await card.getByRole("button", { name: `Open ${title}` }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await dialog.getByTestId("viewer-actions").getByRole("button", { name: "Save" }).click()
  await expect(dialog.getByTestId("viewer-actions").getByRole("button", { name: "Saved" })).toBeVisible()

  await page.goto("/saved")
  await expect(page.getByTestId("saved-piece").filter({ hasText: title ?? "" })).toBeVisible()
})
