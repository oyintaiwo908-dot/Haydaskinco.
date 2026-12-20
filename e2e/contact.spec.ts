import { test, expect, waitForHydration } from "./fixtures"

const TOPICS = ["Product advice", "Order or delivery", "Returns", "Wholesale", "Other"]

test.describe("contact form", () => {
  test("has the agreed fields, topics, button and FAQ link", async ({ page }) => {
    await page.goto("/contact")
    const form = page.locator("form", { has: page.getByRole("button", { name: "Send message" }) })
    await expect(form.getByLabel("Name", { exact: true })).toBeVisible()
    await expect(form.getByLabel("Email", { exact: true })).toBeVisible()
    await expect(form.getByLabel(/^Phone number/)).not.toHaveAttribute("required")
    await expect(form.getByLabel(/^Order number/)).not.toHaveAttribute("required")
    await expect(form.getByLabel("Message")).toHaveAttribute("required")
    const topic = form.getByLabel("Topic")
    await expect(topic).toHaveAttribute("required")
    const options = await topic.locator("option:not([disabled])").allTextContents()
    expect(options).toEqual(TOPICS)
    await expect(page.getByRole("button", { name: "Send message" })).toBeVisible()
    await expect(page.getByText("Looking for quick answers?")).toBeVisible()
    await expect(page.getByRole("link", { name: "Visit our FAQs." })).toHaveAttribute("href", "/faq")
  })

  test("sends every field and shows the confirmation", async ({ page }) => {
    const posted: Record<string, unknown>[] = []
    // Stubbed: the mock-mode server has no database, and nothing may be stored or emailed.
    await page.route("**/api/contact", async route => {
      posted.push(route.request().postDataJSON())
      await route.fulfill({ json: { ok: true } })
    })
    await page.goto("/contact")
    const form = page.locator("form", { has: page.getByRole("button", { name: "Send message" }) })
    const send = page.getByRole("button", { name: "Send message" })
    await waitForHydration(send)
    await form.getByLabel("Name", { exact: true }).fill("Test Customer")
    await form.getByLabel("Email", { exact: true }).fill("customer@example.test")
    await form.getByLabel(/^Phone number/).fill("+234 800 000 0000")
    await form.getByLabel("Topic").selectOption("Order or delivery")
    await form.getByLabel(/^Order number/).fill("HAY-TEST-0001")
    await form.getByLabel("Message").fill("Where is my parcel?")
    await send.click()
    await expect(page.getByText("Thank you! We've received your message and will reply within 24 hours.")).toBeVisible()
    expect(posted).toEqual([
      {
        name: "Test Customer",
        email: "customer@example.test",
        phone: "+234 800 000 0000",
        topic: "Order or delivery",
        orderNumber: "HAY-TEST-0001",
        message: "Where is my parcel?",
      },
    ])
    // The FAQ pointer stays under the confirmation too.
    await expect(page.getByRole("link", { name: "Visit our FAQs." })).toBeVisible()
  })
})

test.describe("contact page", () => {
  test("shows the agreed headline and ways to reach the team", async ({ page }) => {
    await page.goto("/contact")
    await expect(page.getByRole("heading", { level: 1, name: "We're Here to Help" })).toBeVisible()
    const main = page.getByRole("main")
    for (const title of ["Chat on WhatsApp", "Email us", "Support hours", "Based in", "Follow us", "Skincare consultation", "Wholesale"]) {
      await expect(main.getByRole("heading", { level: 2, name: title, exact: true })).toBeVisible()
    }
    await expect(main.getByText("The fastest way to reach us.")).toBeVisible()
    const chat = main.getByRole("link", { name: "Chat now" })
    await expect(chat).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+$/)
    await expect(chat).toHaveAttribute("rel", "noopener noreferrer")
    await expect(main.getByRole("link", { name: "haydaskinco@gmail.com" })).toHaveAttribute("href", "mailto:haydaskinco@gmail.com")
    await expect(main.getByText("Mon to Sat, 9am to 6pm WAT. Sun, 12pm to 6pm WAT.")).toBeVisible()
    await expect(main.getByText("Ibadan, Nigeria. Nationwide delivery.")).toBeVisible()
    await expect(main.getByRole("link", { name: "haydaskinco on Instagram" })).toHaveAttribute("href", /instagram\.com\//)
    await expect(main.getByText(/Message us your skin type, concerns and budget for a personal recommendation\./)).toBeVisible()
    await expect(main.getByRole("link", { name: "Visit our Wholesale page" })).toHaveAttribute("href", "/wholesale#apply")
  })
})

test.describe("contact API validation", () => {
  const base = { name: "Test Customer", email: "customer@example.test", message: "Hello" }

  test("rejects a topic outside the list", async ({ request }) => {
    const res = await request.post("/api/contact", {
      data: { ...base, topic: "Something else" },
      headers: { "x-forwarded-for": "198.51.100.11" },
    })
    expect(res.status()).toBe(400)
    expect((await res.json()).error).toBe("Please choose a topic.")
  })

  test("rejects an over-long order number and a malformed phone number", async ({ request }) => {
    const long = await request.post("/api/contact", {
      data: { ...base, topic: "Returns", orderNumber: "X".repeat(41) },
      headers: { "x-forwarded-for": "198.51.100.12" },
    })
    expect(long.status()).toBe(400)
    expect((await long.json()).error).toMatch(/Order number must be at most 40 characters/)

    const phone = await request.post("/api/contact", {
      data: { ...base, topic: "Returns", phone: "call me maybe" },
      headers: { "x-forwarded-for": "198.51.100.12" },
    })
    expect(phone.status()).toBe(400)
    expect((await phone.json()).error).toMatch(/valid phone number/)
  })
})
