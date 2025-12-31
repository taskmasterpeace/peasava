import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "../ui/card"

describe("Card", () => {
  describe("Card component", () => {
    it("should render children", () => {
      render(<Card>Card Content</Card>)
      expect(screen.getByText("Card Content")).toBeInTheDocument()
    })

    it("should apply custom className", () => {
      render(<Card className="custom-card" data-testid="card">Content</Card>)
      expect(screen.getByTestId("card")).toHaveClass("custom-card")
    })

    it("should pass through additional props", () => {
      render(<Card data-testid="card" aria-label="Test Card">Content</Card>)
      expect(screen.getByTestId("card")).toHaveAttribute("aria-label", "Test Card")
    })
  })

  describe("CardHeader component", () => {
    it("should render header content", () => {
      render(
        <Card>
          <CardHeader>Header Content</CardHeader>
        </Card>
      )
      expect(screen.getByText("Header Content")).toBeInTheDocument()
    })

    it("should apply custom className", () => {
      render(
        <Card>
          <CardHeader className="custom-header" data-testid="header">
            Header
          </CardHeader>
        </Card>
      )
      expect(screen.getByTestId("header")).toHaveClass("custom-header")
    })
  })

  describe("CardTitle component", () => {
    it("should render title text", () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>My Title</CardTitle>
          </CardHeader>
        </Card>
      )
      expect(screen.getByText("My Title")).toBeInTheDocument()
    })

    it("should apply custom className", () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle className="custom-title" data-testid="title">
              Title
            </CardTitle>
          </CardHeader>
        </Card>
      )
      expect(screen.getByTestId("title")).toHaveClass("custom-title")
    })
  })

  describe("CardDescription component", () => {
    it("should render description text", () => {
      render(
        <Card>
          <CardHeader>
            <CardDescription>Description text</CardDescription>
          </CardHeader>
        </Card>
      )
      expect(screen.getByText("Description text")).toBeInTheDocument()
    })

    it("should apply custom className", () => {
      render(
        <Card>
          <CardHeader>
            <CardDescription className="custom-desc" data-testid="desc">
              Description
            </CardDescription>
          </CardHeader>
        </Card>
      )
      expect(screen.getByTestId("desc")).toHaveClass("custom-desc")
    })
  })

  describe("CardContent component", () => {
    it("should render content", () => {
      render(
        <Card>
          <CardContent>Main content here</CardContent>
        </Card>
      )
      expect(screen.getByText("Main content here")).toBeInTheDocument()
    })

    it("should apply custom className", () => {
      render(
        <Card>
          <CardContent className="custom-content" data-testid="content">
            Content
          </CardContent>
        </Card>
      )
      expect(screen.getByTestId("content")).toHaveClass("custom-content")
    })
  })

  describe("CardFooter component", () => {
    it("should render footer content", () => {
      render(
        <Card>
          <CardFooter>Footer content</CardFooter>
        </Card>
      )
      expect(screen.getByText("Footer content")).toBeInTheDocument()
    })

    it("should apply custom className", () => {
      render(
        <Card>
          <CardFooter className="custom-footer" data-testid="footer">
            Footer
          </CardFooter>
        </Card>
      )
      expect(screen.getByTestId("footer")).toHaveClass("custom-footer")
    })
  })

  describe("Full Card composition", () => {
    it("should render a complete card with all parts", () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card description goes here</CardDescription>
          </CardHeader>
          <CardContent>
            <p>This is the main content of the card.</p>
          </CardContent>
          <CardFooter>
            <button>Action</button>
          </CardFooter>
        </Card>
      )

      expect(screen.getByText("Card Title")).toBeInTheDocument()
      expect(screen.getByText("Card description goes here")).toBeInTheDocument()
      expect(screen.getByText("This is the main content of the card.")).toBeInTheDocument()
      expect(screen.getByRole("button", { name: "Action" })).toBeInTheDocument()
    })
  })
})
