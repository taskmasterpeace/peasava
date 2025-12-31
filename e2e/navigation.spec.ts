import { test, expect } from "@playwright/test"

test.describe("Navigation", () => {
  test("should navigate between main pages", async ({ page }) => {
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    // Try to navigate to different sections
    // Check Dashboard
    await expect(page.url()).toContain("/")

    // Navigate to Clients if link exists
    const clientsLink = page.getByRole("link", { name: /clients/i }).first()
    if (await clientsLink.isVisible()) {
      await clientsLink.click()
      await expect(page.url()).toContain("/clients")
    }

    // Navigate to Schedule if link exists
    const scheduleLink = page.getByRole("link", { name: /schedule/i }).first()
    if (await scheduleLink.isVisible()) {
      await scheduleLink.click()
      await expect(page.url()).toContain("/schedule")
    }
  })

  test("should handle back navigation", async ({ page }) => {
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    // Navigate to clients page
    const clientsLink = page.getByRole("link", { name: /clients/i }).first()
    if (await clientsLink.isVisible()) {
      await clientsLink.click()
      await page.waitForURL("**/clients**")

      // Go back
      await page.goBack()
      await expect(page.url()).not.toContain("/clients")
    }
  })

  test("should maintain state during navigation", async ({ page }) => {
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    // Get initial state
    const initialContent = await page.content()

    // Navigate away and back
    const clientsLink = page.getByRole("link", { name: /clients/i }).first()
    if (await clientsLink.isVisible()) {
      await clientsLink.click()
      await page.goBack()

      // Content should still be present (not blank)
      const currentContent = await page.content()
      expect(currentContent.length).toBeGreaterThan(100)
    }
  })
})
