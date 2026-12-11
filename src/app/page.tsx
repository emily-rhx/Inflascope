import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgePoundSterling, Search, Send } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CreatorCard } from "@/components/creator-card";
import { CategoryIcon } from "@/components/campaign-artwork";
import { FinalCta } from "@/components/final-cta";
import { getFeaturedCreators } from "@/lib/creators";

export const dynamic = "force-dynamic";

const categories = ["Parenting", "Beauty", "Food", "Fashion", "Fitness", "Home", "Pets", "Lifestyle"];

export default async function HomePage() {
  const creators = await getFeaturedCreators(3);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <Link className="hero-value-badge" href="/brand-value">Social media exposure from just 80p per Insider.</Link>
            <div className="coral-arrow" aria-hidden="true">↘</div>
            <h1>Try. Review.<span><span className="outline-word">Share.</span></span></h1>
            <p>Discover new products. Share honest opinions. Help independent brands grow through genuine feedback and authentic Instagram exposure.</p>
            <div className="hero-buttons">
              <Link className="button button-cream" href="/creators">Find Insiders <ArrowUpRight size={18} /></Link>
              <Link className="button button-outline" href="/signup/creator">Apply as an Insider</Link>
            </div>
          </div>
          <div className="hero-visual" aria-label="Illustration showing fictional Inflascope Insiders testing and sharing products">
            <div className="hero-grid" />
            <div className="hero-blob pink" />
            <div className="hero-blob green" />
            <div className="hero-swoop" />
            <div className="phone">
              <div className="phone-notch" />
              <Image src="/demo/ruby.jpg" alt="Fictional Inflascope Insider Ruby" width={240} height={250} priority />
              <div className="phone-copy"><small>Beauty · Manchester</small><strong>Ruby tries it</strong><p>Testing a gifted skincare product and sharing an honest experience.</p><span className="mini-pill">Gifted product test</span></div>
            </div>
            <div className="floating-portrait floating-one"><Image src="/demo/maya.jpg" alt="Fictional Inflascope Insider Maya" width={130} height={130} /><span>Maya · Food testing</span></div>
            <div className="floating-portrait floating-two"><Image src="/demo/jonah.jpg" alt="Fictional Inflascope Insider Jonah" width={130} height={130} /><span>Jonah · Pet products</span></div>
            <div className="preference-card"><strong>Try, review, share</strong><span>✓ Private product feedback</span><span>✓ Disclosed Instagram feature</span></div>
            <div className="social-symbol" aria-hidden="true">#</div>
          </div>
        </section>

        <section className="section section-white">
          <div className="container">
            <div className="section-heading centered"><span className="eyebrow">Product discovery made human</span><h2>Put your products into relevant hands.</h2><p>Find approved Insiders whose interests and social audiences fit what your brand makes.</p></div>
            <form className="search-bar" action="/creators" role="search">
              <div className="search-input-wrap"><Search size={21} aria-hidden="true" /><label className="sr-only" htmlFor="home-search">Search Insiders</label><input id="home-search" name="q" placeholder="Search by product category, Insider or location" /></div>
              <button className="button button-dark" type="submit">Search Insiders</button>
            </form>
            <div className="benefit-grid section-tight">
              <article className="benefit"><div className="benefit-icon"><Search size={34} /></div><h3>Gather consumer insight</h3><p>Receive structured private feedback on quality, packaging, usability, value and improvements.</p></article>
              <article className="benefit"><div className="benefit-icon"><BadgePoundSterling size={34} /></div><h3>Reach authentic audiences</h3><p>Every approved Insider has 2,000+ genuine Instagram followers and agrees an appropriately disclosed feature.</p></article>
              <article className="benefit"><div className="benefit-icon"><Send size={34} /></div><h3>Improve products affordably</h3><p>Test with several relevant people and compare insight without the cost of a traditional influencer campaign.</p></article>
            </div>
          </div>
        </section>

        <section className="section campaign-impact-section">
          <div className="container"><div className="section-heading"><span className="eyebrow">One campaign. Multiple benefits.</span><h2>Turn gifting into feedback and exposure.</h2><p>Illustrative ten-person campaign showing the value of completed product tests.</p></div><div className="impact-grid"><article><strong>10</strong><span>Products gifted</span></article><article><strong>20,000+</strong><span>Combined followers</span></article><article><strong>10</strong><span>Honest product reviews</span></article><article><strong>10</strong><span>Instagram features</span></article></div><p className="source-note">Illustrative example only. Combined follower counts do not guarantee reach, impressions or unique viewers.</p></div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-heading"><span className="eyebrow">Explore by interest</span><h2>Start with what matters to your brand.</h2></div>
            <div className="category-grid">{categories.map((category) => <Link className="category-link" key={category} href={`/creators?niche=${category.toLowerCase()}`}><span className="category-icon"><CategoryIcon category={category} /></span><strong>{category}</strong></Link>)}</div>
          </div>
        </section>

        <section className="section section-white">
          <div className="container">
            <div className="section-heading"><span className="eyebrow">Insider spotlight</span><h2>Real people, ready to try relevant products.</h2><p>Approved profiles show platforms, following, product interests and whether the Insider is open to optional UGC.</p></div>
            {creators.length ? <div className="creator-grid">{creators.map((creator) => <CreatorCard key={creator.id} creator={creator} />)}</div> : <div className="empty-state"><h3>Insider applications are being reviewed</h3><p>Approved profiles will appear here soon. You can still explore the directory or apply as an Insider.</p></div>}
            <div style={{ marginTop: 32 }}><Link className="button button-dark" href="/creators">Browse all Insiders</Link></div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-heading centered"><span className="eyebrow">How it works</span><h2>From search to hello in three simple steps.</h2></div>
            <div className="steps">
              <article className="step"><h3>Try</h3><p>An Insider accepts a relevant gifted product and uses it properly.</p></article>
              <article className="step"><h3>Review</h3><p>They complete structured, constructive private feedback. Honest negative feedback is permitted.</p></article>
              <article className="step"><h3>Share</h3><p>They publish the agreed Instagram post or story, tag the brand and add the correct gift disclosure.</p></article>
            </div>
          </div>
        </section>

        <section className="section section-pink">
          <div className="container">
            <div className="section-heading centered"><span className="eyebrow">Insiders join free</span><h2>Your interests. Your audience. Your honest opinion.</h2><p>Apply with your social accounts, follower proof and product interests. You decide which relevant opportunities to accept.</p><Link className="button button-dark" href="/signup/creator">Apply as an Insider</Link></div>
          </div>
        </section>

        <section className="section section-white" id="pricing">
          <div className="container">
            <div className="section-heading centered"><span className="eyebrow">One clear business membership</span><h2>Transparent from day one.</h2></div>
            <div className="membership-price-grid"><div className="pricing-card pricing-card-compact pricing-card-advanced"><span className="tag badge-gifting">Full access</span><h3>Inflascope business membership</h3><div className="price">£15.99 <small>/ month</small></div><p>One membership for the approved Insider community and product-testing workflow.</p><ul className="check-list"><li>Create campaigns and invite suitable Insiders</li><li>Receive structured private product feedback</li><li>Track Instagram evidence, completion and reliability</li></ul><Link className="button button-dark button-full" href="/pricing">See membership</Link></div></div>
          </div>
        </section>
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
