import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Button } from "../ui/button"

describe("Button", () => {
  it("should render with default variant", () => {
    render(<Button>Click me</Button>)

    const button = screen.getByRole("button", { name: /click me/i })
    expect(button).toBeInTheDocument()
  })

  it("should handle click events", () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click me</Button>)

    fireEvent.click(screen.getByRole("button"))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it("should be disabled when disabled prop is true", () => {
    render(<Button disabled>Disabled</Button>)

    const button = screen.getByRole("button")
    expect(button).toBeDisabled()
  })

  it("should not fire click when disabled", () => {
    const handleClick = vi.fn()
    render(<Button disabled onClick={handleClick}>Click me</Button>)

    fireEvent.click(screen.getByRole("button"))
    expect(handleClick).not.toHaveBeenCalled()
  })

  it("should render different variants", () => {
    const { rerender } = render(<Button variant="default">Default</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button variant="destructive">Destructive</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button variant="outline">Outline</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button variant="secondary">Secondary</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button variant="ghost">Ghost</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button variant="link">Link</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()
  })

  it("should render different sizes", () => {
    const { rerender } = render(<Button size="default">Default</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button size="sm">Small</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button size="lg">Large</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()

    rerender(<Button size="icon">Icon</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()
  })

  it("should render as child component when asChild is true", () => {
    render(
      <Button asChild>
        <a href="/test">Link Button</a>
      </Button>
    )

    const link = screen.getByRole("link", { name: /link button/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute("href", "/test")
  })

  it("should pass through additional props", () => {
    render(<Button data-testid="custom-button" aria-label="Custom">Test</Button>)

    const button = screen.getByTestId("custom-button")
    expect(button).toHaveAttribute("aria-label", "Custom")
  })

  it("should apply custom className", () => {
    render(<Button className="custom-class">Styled</Button>)

    const button = screen.getByRole("button")
    expect(button).toHaveClass("custom-class")
  })
})
