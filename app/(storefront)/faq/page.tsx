import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { PageHeader } from "@/components/page-header"
import { getDeliverySettings } from "@/lib/delivery/settings-server"
import { DELIVERY_TIMES } from "@/lib/delivery/settings"
import { formatPrice } from "@/lib/products"
import { getWhatsAppDisplay, whatsAppHref } from "@/lib/whatsapp"

export const metadata: Metadata = {
  title: "FAQs | HAYDA SKINCo.",
  description: "Quick answers about ordering, delivery, products and returns at HAYDA SKINCo.",
}

/** Delivery fees come from Admin → Delivery, so the FAQ always matches checkout. */
export const revalidate = 300

const SUPPORT_EMAIL = "haydaskinco@gmail.com"
const linkClass = "text-gold underline-offset-2 hover:underline"

type Qa = { q: string; a: ReactNode }

function QaGroup({ title, items }: { title: string; items: Qa[] }) {
  return (
    <section className="space-y-6">
      <h2 className="font-serif text-2xl font-medium text-foreground">{title}</h2>
      {items.map(item => (
        <div key={item.q} className="space-y-2">
          <h3 className="text-base font-medium text-foreground">{item.q}</h3>
          <div className="space-y-2">{item.a}</div>
        </div>
      ))}
    </section>
  )
}

/** The client's FAQ (Dec 2026), word for word; bracketed placeholders resolved to what checkout uses. */
export default async function FaqPage() {
  const s = await getDeliverySettings()
  const wa = (text: string) => (
    <a href={whatsAppHref(text)} target="_blank" rel="noopener noreferrer" className={linkClass}>
      WhatsApp
    </a>
  )

  const groups: { title: string; items: Qa[] }[] = [
    {
      title: "Ordering and payment",
      items: [
        {
          q: "How do I place an order?",
          a: (
            <p>
              Browse our products, add what you like to your cart, and go to checkout. Enter your delivery details,
              choose a delivery option and pay securely with Paystack.
            </p>
          ),
        },
        {
          q: "How can I pay?",
          a: (
            <p>
              We accept payments through Paystack: debit or credit card (Visa, Mastercard, Verve), bank transfer,
              USSD and mobile money (MTN, Airtel, Glo). Paystack processes your payment details, and we don’t store
              them.
            </p>
          ),
        },
        {
          q: "Do you offer cash on delivery?",
          a: <p>We don’t currently offer cash on delivery.</p>,
        },
        {
          q: "Can I change or cancel my order?",
          a: (
            <p>
              Contact us on {wa("Hi HAYDA SKINCo., I'd like to change or cancel my order.")} as soon as possible. We
              can change or cancel an order only if it hasn’t shipped yet.
            </p>
          ),
        },
      ],
    },
    {
      title: "Delivery",
      items: [
        { q: "Where do you deliver?", a: <p>We deliver across Nigeria from Ibadan.</p> },
        {
          q: "How much does delivery cost, and how long does it take?",
          a: (
            <>
              <p>
                <span className="font-medium text-foreground">Standard delivery (Ibadan only):</span>{" "}
                {formatPrice(s.standardFeeNgn)}. Takes {DELIVERY_TIMES.standard}.
              </p>
              <p>
                <span className="font-medium text-foreground">Express delivery (Ibadan only):</span>{" "}
                {formatPrice(s.expressFeeNgn)}. {DELIVERY_TIMES.express}.
              </p>
              <p>
                <span className="font-medium text-foreground">Other states:</span> The fee is calculated at checkout
                based on your location and the weight of your order. Delivery takes {DELIVERY_TIMES.otherStates}.
              </p>
              <p>
                <span className="font-medium text-foreground">Pickup in Ibadan:</span> Not available.
              </p>
            </>
          ),
        },
        {
          q: "Do you offer free delivery?",
          a: (
            <p>
              Free delivery is available only during our sales and special events. When an offer is running, you’ll
              see it on our website banner and at checkout. Outside these periods, delivery fees apply as shown at
              checkout.
            </p>
          ),
        },
        {
          q: "Why does standard delivery take up to 5 working days?",
          a: (
            <p>
              We group orders together and pack them with care. If you’re in Ibadan and need your order sooner,
              choose express delivery at checkout.
            </p>
          ),
        },
        {
          q: "How can I track my order?",
          a: (
            <p>
              We’ll email you when your order ships. You can also use{" "}
              <Link href="/account/orders" className={linkClass}>Track my order</Link> in the menu.
            </p>
          ),
        },
        {
          q: "What if I’m not available when my order arrives?",
          a: (
            <p>
              The delivery rider will call you. Please keep your phone on and give an accurate address and phone
              number at checkout.
            </p>
          ),
        },
      ],
    },
    {
      title: "Products and authenticity",
      items: [
        {
          q: "Are your products authentic?",
          a: (
            <p>
              Yes. We source our products from authorised distributors and check them before shipping. If you have
              any doubt about a product, contact us with photos and we’ll look into it.
            </p>
          ),
        },
        {
          q: "Can you help me choose the right products?",
          a: (
            <p>
              Yes. Message us on {wa("Hi HAYDA SKINCo., I'd like a product recommendation.")} with your skin type,
              concerns and budget, and we’ll recommend a routine. You can also use Shop by concern, Shop by
              ingredient and Shop by skin type on the website.
            </p>
          ),
        },
        {
          q: "Can I use these products if I have sensitive skin or allergies?",
          a: (
            <p>
              Check the ingredient list on each product page and do a patch test before first use. If you have a
              skin condition or have had a reaction before, speak to a dermatologist or doctor before using new
              products.
            </p>
          ),
        },
        {
          q: "What are your product expiry dates?",
          a: (
            <p>
              We aim to send products with at least 6 months before expiry. Contact us if you receive anything close
              to or past its date.
            </p>
          ),
        },
      ],
    },
    {
      title: "Returns and refunds",
      items: [
        {
          q: "What is your return policy?",
          a: (
            <p>
              Because skincare is a personal care item, we can only accept returns of unopened, unused products in
              their original packaging within 7 days of delivery. Use the{" "}
              <Link href="/contact" className={linkClass}>contact form</Link> with your order number and photos, and
              we’ll tell you the next steps.
            </p>
          ),
        },
        {
          q: "What if my order arrives damaged or wrong?",
          a: (
            <p>
              Contact us within 48 hours of delivery with your order number and clear photos of the item and the
              packaging. We’ll replace the item or refund you, whichever you prefer.
            </p>
          ),
        },
        {
          q: "How long do refunds take?",
          a: <p>Once we approve a refund, it usually takes 3 to 7 working days to reach your account.</p>,
        },
      ],
    },
    {
      title: "Wholesale and account",
      items: [
        {
          q: "Do you sell wholesale?",
          a: (
            <p>
              Yes. Visit our <Link href="/wholesale#apply" className={linkClass}>Wholesale page</Link> and fill in the
              application form. We review each application and share our price list with approved buyers.
            </p>
          ),
        },
        {
          q: "Do I need an account to order?",
          a: (
            <p>
              No, you can check out as a guest. An account lets you view your order history and track your orders.
            </p>
          ),
        },
        {
          q: "How do I contact you if my question isn’t here?",
          a: (
            <p>
              Message us on {wa("Hi HAYDA SKINCo.!")} at {getWhatsAppDisplay()}, email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a>, or use the form on our{" "}
              <Link href="/contact" className={linkClass}>Contact page</Link>.
            </p>
          ),
        },
      ],
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Help"
        title="Frequently Asked Questions"
        description="Quick answers about ordering, delivery, products and returns."
      />

      <div className="mx-auto max-w-3xl px-5 py-16 md:py-20 lg:px-8">
        <div className="space-y-14 text-sm font-light leading-relaxed text-foreground/85">
          {groups.map(g => (
            <QaGroup key={g.title} title={g.title} items={g.items} />
          ))}
        </div>

        <nav className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-[11px] font-light uppercase tracking-[0.14em] text-muted-foreground">
          <Link href="/shipping" className="hover:text-foreground">Delivery</Link>
          <Link href="/returns" className="hover:text-foreground">Returns</Link>
          <Link href="/contact" className="hover:text-foreground">Contact</Link>
        </nav>
      </div>
    </>
  )
}
