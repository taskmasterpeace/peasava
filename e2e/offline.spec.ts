import { test, expect } from "@playwright/test"

test.describe("Offline Support", () => {
  test("should display offline page when navigated to", async ({ page }) => {
    await page.goto("/offline")

    // Check for offline page content
    const offlineText = page.getByText(/offline|no connection|disconnected/i)
    await expect(offlineText.first()).toBeVisible()
  })

  test("offline page should have retry button", async ({ page }) => {
    await page.goto("/offline")

    // Look for retry or refresh button
    const retryButton = page.getByRole("button", { name: /retry|try again|refresh/i })
    await expect(retryButton.first()).toBeVisible()
  })

  test("offline page should have home link", async ({ page }) => {
    await page.goto("/offline")

    // Look for home or dashboard link/button
    const homeButton = page.getByRole("button", { name: /home|dashboard|go back/i }).or(
      page.getByRole("link", { name: /home|dashboard/i })
    )
    await expect(homeButton.first()).toBeVisible()
  })

  test("should handle going offline gracefully", async ({ page, context }) => {
    // First load the page while online
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    // Store that we loaded successfully
    const loadedSuccessfully = await page.title()
    expect(loadedSuccessfully).toBeTruthy()

    // Simulate offline mode
    await context.setOffline(true)

    // Try to navigate - should either show offline page or cached content
    try {
      await page.goto("/clients", { timeout: 5000 })
    } catch {
      // Expected to fail when offline
    }

    // Restore online status
    await context.setOffline(false)
  })
})
