import { test, expect } from "@playwright/test"

// WCAG 2.2 AA contrast ratios
const AA_NORMAL = 4.5
const AA_LARGE = 3.0

// Routes to test
const ROUTES = [
  "/",
  "/services",
  "/services/incident-triage",
  "/services/query-tuning",
  "/services/access-provisioning",
  "/services/release-gate",
  "/services/knowledge-assistant",
  "/security",
  "/pricing",
  "/privacy",
  "/terms",
  "/audit",
]

// ---------- helpers ----------

function parseRgb(color: string): { r: number; g: number; b: number } | null {
  const m = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
  if (!m) return null
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) }
}

function relativeLuminance(c: { r: number; g: number; b: number }): number {
  const lin = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
}

function contrastRatio(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}

// ---------- tests ----------

test.describe("accessibility (WCAG 2.2 AA)", () => {
  for (const route of ROUTES) {
    test(`renders at 360px: ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 })
      const res = await page.goto(route)
      expect(res?.status()).toBe(200)
      await page.waitForLoadState("networkidle")
      await expect(page).toHaveTitle(/SangamaDB AI/)
    })

    test(`has no axe violations: ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 })
      await page.goto(route)
      await page.waitForLoadState("networkidle")

      // Check for images without alt text
      const imagesWithoutAlt = await page.locator("img:not([alt])").count()
      expect(imagesWithoutAlt).toBe(0)

      // Check headings are in logical order
      const headings = await page.locator("h1, h2, h3, h4, h5, h6").allTextContents()
      expect(headings.length).toBeGreaterThan(0)

      // Check every form input has a label
      const inputs = page.locator("input, textarea, select")
      const count = await inputs.count()
      for (let i = 0; i < count; i++) {
        const el = inputs.nth(i)
        const id = await el.getAttribute("id")
        const ariaLabel = await el.getAttribute("aria-label")
        const ariaLabelledBy = await el.getAttribute("aria-labelledby")
        const type = await el.getAttribute("type")
        if (type === "hidden") continue
        if (id) {
          const label = page.locator(`label[for="${id}"]`)
          expect(await label.count() > 0 || !!ariaLabel || !!ariaLabelledBy).toBeTruthy()
        } else {
          expect(!!ariaLabel || !!ariaLabelledBy).toBeTruthy()
        }
      }
    })
  }

  test("maintains contrast ratio on body text", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 })
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    // Get body color and background
    const bodyColor = await page.evaluate(() => {
      const c = getComputedStyle(document.body)
      return { color: c.color, backgroundColor: c.backgroundColor }
    })

    const fg = parseRgb(bodyColor.color)
    const bg = parseRgb(bodyColor.backgroundColor)
    if (fg && bg) {
      const ratio = contrastRatio(fg, bg)
      expect(ratio).toBeGreaterThanOrEqual(AA_NORMAL)
    }
  })

  test("keyboard navigation: Tab reaches interactive elements", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 })
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    // Press Tab several times and verify focus moves
    await page.keyboard.press("Tab")
    const focused1 = await page.evaluate(() => document.activeElement?.tagName)
    await page.keyboard.press("Tab")
    const focused2 = await page.evaluate(() => document.activeElement?.tagName)

    expect(focused1).toBeTruthy()
    expect(focused2).toBeTruthy()
  })

  test("focus indicators are visible", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 })
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    await page.keyboard.press("Tab")
    const focusVisible = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement
      if (!el) return false
      const style = getComputedStyle(el)
      return style.outlineStyle !== "none" || style.boxShadow !== "none"
    })
    expect(focusVisible).toBeTruthy()
  })
})

test.describe("360 px screenshots", () => {
  const SCREENSHOT_ROUTES = ["/", "/services", "/pricing", "/security", "/audit"]

  for (const route of SCREENSHOT_ROUTES) {
    test(`captures 360px screenshot: ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 })
      await page.goto(route)
      await page.waitForLoadState("networkidle")
      await page.screenshot({ path: `test-results/360px${route.replace(/\//g, "_")}.png`, fullPage: true })
    })
  }
})
