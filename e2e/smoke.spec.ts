import { expect, test } from "@playwright/test"

test("home gallery remixes into the studio", async ({ page }) => {
  await page.goto("/")

  const hero = page.getByTestId("hero-canvas")
  await expect(hero).toBeVisible()
  await expect
    .poll(async () => hero.evaluate((canvas: HTMLCanvasElement) => canvas.width))
    .toBeGreaterThan(0)

  const card = page.getByTestId("artwork-card").first()
  const seed = await card.getAttribute("data-seed")
  expect(seed).toBeTruthy()
  await card.click()

  await expect(page).toHaveURL(/\/studio\?c=/)
  await expect(page.getByTestId("seed-input")).toHaveValue(seed ?? "")

  const slider = page.getByRole("slider", { name: "Density" })
  await slider.focus()
  await page.keyboard.press("Home")
  await page.keyboard.press("ArrowRight")

  const painted = await page.getByTestId("studio-canvas").evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext("2d")
    if (!context || canvas.width === 0 || canvas.height === 0) return false
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    let min = 255 * 3
    let max = 0
    for (let index = 0; index < data.length; index += 16) {
      const luminance = (data[index] ?? 0) + (data[index + 1] ?? 0) + (data[index + 2] ?? 0)
      if (luminance < min) min = luminance
      if (luminance > max) max = luminance
    }
    return max - min > 12
  })

  expect(painted).toBe(true)
})

test("undo restores a density edit and export downloads a png", async ({ page }) => {
  await page.goto("/")
  await page.getByTestId("artwork-card").first().click()
  await expect(page).toHaveURL(/\/studio\?c=/)

  const slider = page.getByRole("slider", { name: "Density" })
  await expect(slider).toBeVisible()
  const before = await slider.getAttribute("aria-valuenow")
  await slider.focus()
  await page.keyboard.press("End")
  await expect(slider).not.toHaveAttribute("aria-valuenow", before ?? "")

  await page.getByRole("button", { name: "Undo" }).click()
  await expect(slider).toHaveAttribute("aria-valuenow", before ?? "")

  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: "Export" }).click()
  await page.getByRole("button", { name: "PNG Square" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/\.png$/)
})
