import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { brandProfiles } from "@/db/schema";
import { DashboardShell } from "@/components/dashboard-shell";
import { CreatorCard } from "@/components/creator-card";
import { CampaignArtwork } from "@/components/campaign-artwork";
import { getBrandMembership } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { listBrandCampaigns, listCampaignApplications } from "@/lib/campaigns";
import { getSavedCreatorsForBrand } from "@/lib/creators";
import { stripeConfigured } from "@/lib/stripe";
import { addCalendarMonth, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Brand dashboard", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ updated?: string; error?: string; billing?: string; checkout?: string; campaign?: string }> };

export default async function BrandDashboardPage({ searchParams }: Props) {
  const user = await requireUser("brand");
  const state = await searchParams;
  const [brand] = await db.select().from(brandProfiles).where(eq(brandProfiles.userId, user.id)).limit(1);
  if (!brand) return null;
  const membership = await getBrandMembership(user.id);
  const [saved, campaigns] = await Promise.all([getSavedCreatorsForBrand(brand.id), listBrandCampaigns(brand.id)]);
  const applications = await listCampaignApplications(campaigns.map((campaign) => campaign.id));
  const eligibleForTrial = !brand.firstTrialUsedAt && membership.status === "none";
  const trialEnd = addCalendarMonth(new Date());

  return <DashboardShell user={user} title={brand.businessName}>
    {state.updated && <p className="form-message form-success">Business details updated.</p>}
    {state.error === "profile" && <p className="form-message form-error">Check the business details and try again.</p>}
    {state.error === "membership" && <p className="form-message form-error">An active membership is required to save Insiders.</p>}
    {state.campaign === "created" && <p className="form-message form-success">Your product-testing campaign is now live.</p>}
    {state.campaign === "membership" && <p className="form-message form-error">An active brand membership is required to publish a campaign.</p>}
    {state.campaign === "image" && <p className="form-message form-error">Use a JPG, PNG or WebP product image no larger than 4 MB.</p>}
    {state.campaign && !["created", "membership", "image"].includes(state.campaign) && <p className="form-message form-error">Please check the campaign details and try again. {state.campaign}</p>}
    {state.checkout === "returned" && <p className="form-message form-success">You returned from Stripe. Access activates after Inflascope verifies Stripe’s signed subscription event.</p>}
    {state.checkout === "cancelled" && <p className="form-message form-error">Checkout was cancelled. No access change has been made.</p>}
    {state.billing === "config" && <p className="form-message form-error">Billing is not configured yet.</p>}
    {state.billing === "verify" && <p className="form-message form-error">Verify your email before starting billing.</p>}

    <div className="dashboard-grid">
      <article className="dashboard-card"><h2>Membership</h2><span className={`status status-${membership.hasAccess ? membership.status : "expired"}`}>{membership.hasAccess ? membership.status : membership.status === "none" ? "Not started" : "Access expired"}</span><p style={{ marginTop: 14 }}>{membership.hasAccess ? "Insider discovery and product-testing tools are unlocked." : "Public browsing remains available. Campaign and contact tools are locked."}</p></article>
      <article className="dashboard-card"><h2>Testing campaigns</h2><div className="dashboard-stat">{campaigns.length}</div><p>Create campaigns, set product quantities and see interested Insiders.</p></article>
      <article className="dashboard-card"><h2>Saved Insiders</h2><div className="dashboard-stat">{saved.length}</div><p>Your shortlist remains saved even if member access expires.</p></article>
    </div>

    <section className="dashboard-section" id="campaigns">
      <div className="dashboard-section-head"><h2>Product-testing campaigns</h2><span>Post a product and receive Insider applications</span></div>
      {membership.hasAccess ? <form className="form-section campaign-create-form" action="/api/brand/campaigns" method="post" encType="multipart/form-data">
        <h3>Start a campaign</h3><p>Tell Insiders what they will receive, what you need them to test and what they have agreed to share on Instagram.</p>
        <div className="form-grid">
          <div className="field"><label htmlFor="title">Campaign title</label><input id="title" name="title" required minLength={3} maxLength={120} placeholder="Summer skincare trial" /></div>
          <div className="field"><label htmlFor="productName">Product name</label><input id="productName" name="productName" required maxLength={120} /></div>
          <div className="field"><label htmlFor="productImage">Product image <small>(recommended)</small></label><input id="productImage" name="productImage" type="file" accept="image/jpeg,image/png,image/webp" /><p className="field-help">A clear square or portrait product photograph makes your campaign more noticeable.</p></div>
          <div className="field"><label htmlFor="category">Product category</label><input id="category" name="category" required maxLength={100} placeholder="Beauty, food, home, pets…" /></div>
          <div className="field"><label htmlFor="productCount">Products available</label><input id="productCount" name="productCount" type="number" min="1" max="10000" required /></div>
          <div className="field"><label htmlFor="deadline">Apply by</label><input id="deadline" name="deadline" type="datetime-local" required /></div>
          <div className="field"><label htmlFor="eligibility">Who is a good fit?</label><input id="eligibility" name="eligibility" maxLength={1000} placeholder="UK-based food Insiders, Manchester preferred" /></div>
        </div>
        <div className="field"><label htmlFor="productDescription">About the product</label><textarea id="productDescription" name="productDescription" required minLength={20} maxLength={2000} /></div>
        <div className="field"><label htmlFor="requirements">Testing and feedback required</label><textarea id="requirements" name="requirements" required minLength={10} maxLength={2000} placeholder="Use for 7 days, then answer the feedback questions…" /></div>
        <div className="field"><label htmlFor="instagramDeliverable">Agreed Instagram sharing</label><textarea id="instagramDeliverable" name="instagramDeliverable" required minLength={5} maxLength={1000} placeholder="One honest Instagram Story within 14 days, clearly marked as gifted…" /></div>
        <div className="field"><label htmlFor="customQuestions">Extra research questions (optional)</label><textarea id="customQuestions" name="customQuestions" maxLength={3000} placeholder="One question per line" /></div>
        <button className="button button-dark" type="submit">Publish live campaign</button>
      </form> : <div className="dashboard-card"><h3>Campaign publishing is a member feature</h3><p>Start or renew the £12.99 membership to post products and receive applications from approved Insiders.</p><Link className="button button-dark button-small" href="#billing">View membership</Link></div>}

      <div className="campaign-card-grid" style={{ marginTop: 24 }}>
        {campaigns.map((campaign) => {
          const interested = applications.filter((application) => application.campaignId === campaign.id);
          return <article className="campaign-card" key={campaign.id}>
            <CampaignArtwork imageUrl={campaign.productImageUrl} category={campaign.category} productName={campaign.productName} compact />
            <div className="campaign-card-content"><div className="campaign-card-head"><div><span className="eyebrow">{campaign.category}</span><h3>{campaign.title}</h3><p>{campaign.productName}</p></div><span className={`status status-${campaign.status}`}>{campaign.status}</span></div>
            <div className="campaign-details"><span><strong>{campaign.productCount}</strong> products available</span><span><strong>{campaign.applicationCount}</strong> interested</span><span>Closes {formatDate(campaign.deadline)}</span></div>
            <p>{campaign.productDescription}</p><h4>Interested Insiders</h4>
            {interested.length ? <div className="campaign-applicants">{interested.map((application) => <div className="dashboard-card" key={application.id}><strong>{application.creatorName}</strong><p><a href={`mailto:${application.creatorEmail}`}>{application.creatorEmail}</a></p>{application.message && <p>“{application.message}”</p>}<div className="action-row"><span className={`status status-${application.status}`}>{application.status}</span><Link className="button button-pink button-small" href={`/creators/${application.creatorSlug}#content-showcase`}>View content showcase</Link></div></div>)}</div> : <p className="field-help">No applications yet. You will receive an email when an Insider expresses interest.</p>}</div>
          </article>;
        })}
        {!campaigns.length && <div className="empty-state"><h3>No campaigns yet.</h3><p>Your live product tests and Insider applications will appear here.</p></div>}
      </div>
    </section>

    {!user.emailVerifiedAt && <section className="dashboard-section"><div className="dashboard-card"><h2>Verify your email</h2><p>Verification is required before starting Stripe checkout.</p><Link className="button button-dark button-small" href="/verify-email">View verification status</Link></div></section>}
    <section className="dashboard-section" id="billing"><div className="dashboard-section-head"><h2>Membership &amp; billing</h2></div><div className="dashboard-card">{membership.hasAccess ? <><h3>Brand membership · £12.99/month</h3><p>{membership.status === "trialing" ? `Full trial access through ${formatDate(membership.trialEndsAt)}. Unless cancelled, monthly billing starts at £12.99 after the trial.` : `Your next period date is ${formatDate(membership.currentPeriodEndsAt)}.`}</p><form action="/api/billing/portal" method="post"><button className="button button-dark" type="submit">Manage billing or cancel renewal</button></form></> : <><h3>{eligibleForTrial ? "One calendar month free, then £12.99/month" : "Restart at £12.99/month"}</h3><p>{eligibleForTrial ? `If checkout starts today, full member access runs until ${formatDate(trialEnd)}.` : "Your first-time trial has already been used."}</p>{stripeConfigured() ? <form action="/api/billing/checkout" method="post"><button className="button button-dark" type="submit">Continue to checkout</button></form> : <button className="button button-dark" disabled>Checkout unavailable</button>}</>}</div></section>
    <section className="dashboard-section" id="saved"><div className="dashboard-section-head"><h2>Your Insider shortlist</h2><Link className="button button-dark button-small" href="/creators">Find Insiders</Link></div>{saved.length ? <div className="creator-grid">{saved.map((creator) => <CreatorCard key={creator.id} creator={creator} canSave={membership.hasAccess} saved returnTo="/brand/dashboard#saved" />)}</div> : <div className="empty-state"><h3>No saved Insiders yet.</h3><p>Browse the directory and build a shortlist of people who fit your products.</p><Link className="button button-dark" href="/creators">Browse Insiders</Link></div>}</section>
    <section className="dashboard-section"><div className="dashboard-section-head"><h2>Business details</h2></div><form className="form-section" action="/api/brand/profile" method="post"><div className="form-grid"><div className="field"><label htmlFor="businessName">Business name</label><input id="businessName" name="businessName" defaultValue={brand.businessName} required /></div><div className="field"><label htmlFor="contactName">Contact name</label><input id="contactName" name="contactName" defaultValue={brand.contactName || user.displayName} required /></div><div className="field"><label htmlFor="websiteUrl">Website</label><input id="websiteUrl" name="websiteUrl" type="url" defaultValue={brand.websiteUrl || ""} /></div><div className="field"><label htmlFor="country">Country</label><input id="country" name="country" defaultValue={brand.country || ""} /></div></div><button className="button button-dark button-small" type="submit">Save business details</button></form></section>
  </DashboardShell>;
}
