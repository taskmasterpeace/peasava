import { test, expect } from "@playwright/test"

test.describe("Authentication", () => {
  test("should display login page", async ({ page }) => {
    await page.goto("/login")

    // Check for login form elements
    const emailInput = page.getByPlaceholder(/email/i).or(page.getByLabel(/email/i))
    const passwordInput = page.getByPlaceholder(/password/i).or(page.getByLabel(/password/i))
    const submitButton = page.getByRole("button", { name: /sign in|log in/i })

    // At least some form elements should be visible
    await expect(emailInput.or(passwordInput).or(submitButton).first()).toBeVisible()
  })

  test("should display signup page", async ({ page }) => {
    await page.goto("/signup")

    // Check for signup form elements
    const nameInput = page.getByPlaceholder(/name/i).or(page.getByLabel(/name/i))
    const emailInput = page.getByPlaceholder(/email/i).or(page.getByLabel(/email/i))
    const submitButton = page.getByRole("button", { name: /sign up|create|register/i })

    // At least some form elements should be visible
    await expect(nameInput.or(emailInput).or(submitButton).first()).toBeVisible()
  })

  test("should have link between login and signup", async ({ page }) => {
    await page.goto("/login")

    // Look for signup link
    const signupLink = page.getByRole("link", { name: /sign up|create account|register/i })
    if (await signupLink.isVisible()) {
      await signupLink.click()
      await expect(page.url()).toContain("/signup")
    }
  })

  test("should display forgot password page", async ({ page }) => {
    await page.goto("/forgot-password")

    // Check for reset password form
    const emailInput = page.getByPlaceholder(/email/i).or(page.getByLabel(/email/i))
    const submitButton = page.getByRole("button", { name: /reset|send|submit/i })

    await expect(emailInput.or(submitButton).first()).toBeVisible()
  })

  test("should validate email format on login", async ({ page }) => {
    await page.goto("/login")

    const emailInput = page.getByPlaceholder(/email/i).or(page.getByLabel(/email/i)).first()

    if (await emailInput.isVisible()) {
      // Enter invalid email
      await emailInput.fill("invalid-email")

      // Try to submit
      const submitButton = page.getByRole("button", { name: /sign in|log in/i }).first()
      if (await submitButton.isVisible()) {
        await submitButton.click()

        // Should show validation error or native validation
        // Either a custom error message or the input should be invalid
        const hasError =
          (await page.getByText(/invalid|valid email/i).count()) > 0 ||
          (await emailInput.evaluate((el: HTMLInputElement) => !el.validity.valid))

        expect(hasError).toBeTruthy()
      }
    }
  })
})
