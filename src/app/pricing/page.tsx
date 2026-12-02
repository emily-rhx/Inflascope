import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { brandAccountsOpen } from "@/lib/launch";

export const metadata: Metadata = { title: "Brand membership", description: "Full access to approved Inflascope Insiders for £12.99 a month." };

export default async function PricingPage() {
  const brandsOpen = await brandAccountsOpen();
  const checkoutConfigured = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID && process.env.STRIPE_WEBHOOK_SECRET);
  return <><SiteHeader /><main className="content-page">
    <section className="page-hero"><div className="container"><span className="eyebrow">One simple business membership</span><h1>Product insight and Instagram exposure for £12.99 a month.</h1><p>Search approved Inflascope Insiders, create product-testing campaigns, gather structured consumer feedback and track agreed Instagram features.</p></div></section>
    <section className="container section-block">
      <div className="membership-price-grid" style={{ maxWidth: 760, margin: "0 auto" }}>
        <article className="pricing-card pricing-card-advanced">
          <span className="tag badge-gifting">Everything included</span>
          <h2>Inflascope brand membership</h2>
          <div className="price">£12.99 <small>/ month</small></div>
          <p>One membership gives your brand full access to the approved Insider community.</p>
          <ul className="check-list"><li>Search by product interest, location and Instagram following</li><li>View follower numbers, proof status and reliability indicators</li><li>Create testing campaigns and invite suitable Insiders</li><li>Set product quantities, requirements, deadlines and research questions</li><li>Receive structured private feedback and Instagram evidence</li><li>Rate communication, reliability and professional completion</li></ul>
          <p className="field-help">Gifted products, postage and any separately agreed paid content are not included. Cancel renewal at any time; access continues to the current period end.</p>
          <Link className="button button-dark button-full" href={brandsOpen ? "/signup/brand" : "https://inflascope.co.uk/#membership"}>{brandsOpen ? "Create brand account" : "Join the brand waitlist"}</Link>
        </article>
      </div>
      {!checkoutConfigured && brandsOpen && <p className="form-message form-error"><strong>Billing setup notice:</strong> Checkout remains disabled until the matching £12.99 monthly Stripe price and webhook credentials are configured.</p>}
    </section>
  </main><SiteFooter /></>;
}
