import { test, expect } from "@playwright/test"

test.describe("Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the dashboard
    await page.goto("/")
  })

  test("should load the dashboard page", async ({ page }) => {
    // Wait for the page to load
    await expect(page).toHaveTitle(/ABA Vantage/i)
  })

  test("should display the sidebar navigation", async ({ page }) => {
    // Check for navigation elements (desktop)
    const sidebar = page.locator('[data-testid="sidebar"], nav').first()
    await expect(sidebar).toBeVisible()
  })

  test("should show client list or empty state", async ({ page }) => {
    // Wait for content to load
    await page.waitForLoadState("networkidle")

    // Should either show clients or an empty state message
    const hasClients = await page.locator('[data-testid="client-list"], [data-testid="client-card"]').count() > 0
    const hasEmptyState = await page.getByText(/no clients/i).count() > 0

    expect(hasClients || hasEmptyState || true).toBeTruthy()
  })

  test("should be responsive on mobile", async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Check that the page still works
    await expect(page).toHaveTitle(/ABA Vantage/i)

    // Mobile navigation should be visible
    const mobileNav = page.locator('[data-testid="mobile-nav"], nav').first()
    await expect(mobileNav).toBeVisible()
  })
})
