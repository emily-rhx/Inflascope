import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Brand Value",
  description: "See how Inflascope helps brands reach new audiences through affordable monthly product campaigns and authentic social media exposure.",
};

const monthlyBenefits = [
  "2 product campaigns",
  "Up to 10 Insiders per campaign",
  "Up to 20 social media features",
  "40,000+ combined followers across 20 qualifying Insiders",
  "Authentic social media content",
  "Optional product reviews and valuable consumer insights",
  "Direct access to our Insider community",
];

const monthlyCosts = [
  ["£15.99", "per month"],
  ["£8", "per campaign"],
  ["80p", "per Insider"],
  ["40,000+", "combined followers across 20 participating Insiders"],
];

const annualValue = [
  ["24", "product campaigns"],
  ["Up to 240", "social media features"],
  ["480,000+", "combined followers across 240 different qualifying Insiders"],
  ["240", "opportunities to introduce your products to potential customers"],
];

const membershipUses = [
  "Ongoing brand awareness",
  "Social media exposure",
  "Product launches",
  "Consumer research",
  "User-generated content opportunities",
  "Authentic product recommendations",
  "New customer discovery",
];

export default function BrandValuePage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="page-hero brand-value-hero">
          <div className="container brand-value-hero-grid">
            <div>
              <span className="eyebrow">Brand Value</span>
              <h1>New month. New audiences. More opportunities.</h1>
              <p className="brand-value-lead"><strong>Your brand deserves to be discovered. Not just once, but every single month.</strong></p>
              <p>Inflascope gives your business an affordable way to continuously introduce your products to new audiences through real people, authentic experiences and social media exposure.</p>
              <p>Join today as a Founding Brand for just <strong>£15.99 per month</strong>, instead of our planned standard membership price of £19.99.</p>
              <p>Put your products into people’s hands and your brand in front of potential new customers, without the expense of traditional influencer fees.</p>
              <Link className="button button-pink" href="/#membership">Become a Founding Brand today.</Link>
            </div>
            <aside className="brand-value-price-card" aria-label="Founding Brand membership price">
              <span>Founding Brand membership</span>
              <strong>£15.99</strong>
              <small>per month</small>
              <p>Planned standard membership: £19.99 per month.</p>
            </aside>
          </div>
        </section>

        <section className="section section-white">
          <div className="container value-intro-grid">
            <div className="section-heading">
              <span className="eyebrow">Monthly membership</span>
              <h2>Small investment. Ongoing exposure.</h2>
              <p>Every month, your membership unlocks:</p>
            </div>
            <ul className="value-check-list">
              {monthlyBenefits.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </section>

        <section className="section section-pink value-cost-section">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">Affordable by design</span>
              <h2>Social media exposure from just 80p per Insider.</h2>
              <p>Marketing your business doesn’t have to come with a substantial price tag.</p>
              <p>With our Founding Brand membership, your monthly platform costs work out at approximately:</p>
            </div>
            <div className="value-stat-grid">
              {monthlyCosts.map(([value, label]) => <article key={label}><strong>{value}</strong><span>{label}</span></article>)}
            </div>
            <div className="value-emphasis">
              <p>For less than £1 in membership fees per Insider, you could have your product featured by someone with an established social media audience.</p>
              <p><strong>No expensive influencer fees. Just your products, real people and fresh opportunities for exposure.</strong></p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container value-story-grid">
            <article className="value-story-card">
              <span className="eyebrow">Fresh discovery</span>
              <h2>Why stop at one audience?</h2>
              <p>Rather than repeatedly promoting your products to the same audience, Inflascope gives you the opportunity to connect with different Insiders every single month.</p>
              <p>Each new Insider introduces your brand to another social circle, creating fresh opportunities for discovery, engagement and potential sales.</p>
              <p>Promote your bestselling products, introduce a new collection or simply keep your brand visible.</p>
              <p><strong>You don’t need to be launching something new to benefit from Inflascope.</strong></p>
            </article>
            <article className="value-story-card value-story-card-green">
              <span className="eyebrow">Build recognition</span>
              <h2>Consistency creates visibility.</h2>
              <p>Brand awareness isn’t built overnight. It’s built through consistent exposure, conversations and recommendations.</p>
              <p>With two campaigns available every month, your business has the opportunity to continuously expand its visibility, connect with new audiences and build recognition across social media.</p>
              <p>Rather than investing your marketing budget into a single influencer, distribute your products across multiple individuals with established audiences.</p>
            </article>
          </div>
        </section>

        <section className="section section-green annual-value-section">
          <div className="container">
            <div className="section-heading centered">
              <span className="eyebrow">Twelve months of opportunity</span>
              <h2>Imagine what a year could look like.</h2>
            </div>
            <div className="annual-value-grid">
              {annualValue.map(([value, label]) => <article key={label}><strong>{value}</strong><span>{label}</span></article>)}
            </div>
            <p className="annual-value-total">All for an annual membership cost of just <strong>£191.88 at our Founding Brand monthly rate.</strong></p>
          </div>
        </section>

        <section className="section section-white">
          <div className="container value-intro-grid">
            <div className="section-heading">
              <span className="eyebrow">Flexible brand support</span>
              <h2>More than product testing.</h2>
              <p>Whether you’re an emerging business looking for valuable consumer feedback or an established brand looking to expand your visibility, Inflascope grows with you.</p>
              <p>Your membership can support:</p>
            </div>
            <div>
              <ul className="value-check-list">
                {membershipUses.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="value-product-note">Product testing is an opportunity, not an obligation. Your business can choose to focus entirely on social media exposure or combine it with valuable consumer feedback.</p>
            </div>
          </div>
        </section>

        <section className="brand-value-cta">
          <div className="narrow">
            <span className="eyebrow">Founding Brand membership</span>
            <h2>Your products. Their audiences. Your growth.</h2>
            <p>New people. Fresh perspectives. More opportunities to be discovered.</p>
            <p>Become a Founding Brand and make Inflascope part of your monthly marketing strategy.</p>
            <div className="brand-value-cta-price"><strong>£15.99</strong><span>per month</span></div>
            <p>Planned standard membership: £19.99 per month.</p>
            <p><strong>No long-term commitment. Cancel anytime.</strong></p>
            <Link className="button button-pink" href="/#membership">Become a Founding Brand today.</Link>
          </div>
        </section>

        <section className="brand-value-terms">
          <div className="narrow">
            <p><em>Figures are based on full use of campaign allowances, Insiders having a minimum of 2,000 followers and successful completion of agreed social media features. Combined follower counts do not represent guaranteed reach or unique viewers. Per-Insider and per-campaign prices reflect membership fees only. Product and delivery costs are covered separately by the business.</em></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
