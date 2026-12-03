import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { creatorProfiles } from "@/db/schema";
import { DashboardShell } from "@/components/dashboard-shell";
import { CampaignArtwork, CategoryIcon } from "@/components/campaign-artwork";
import { requireUser } from "@/lib/auth";
import { listCreatorApplicationIds, listLiveCampaigns } from "@/lib/campaigns";
import { formatDate } from "@/lib/utils";
import { Clock3, Package, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Live product-testing campaigns", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ application?: string }> };

export default async function CreatorCampaignsPage({ searchParams }: Props) {
  const user = await requireUser("creator");
  const state = await searchParams;
  const [profile] = await db.select().from(creatorProfiles).where(eq(creatorProfiles.userId, user.id)).limit(1);
  if (!profile) return null;
  const [campaigns, applied] = await Promise.all([listLiveCampaigns(), listCreatorApplicationIds(profile.id)]);
  const categories = [...new Set(campaigns.map((campaign) => campaign.category))].slice(0, 8);
  const featured = campaigns.slice(0, 4);
  return <DashboardShell user={user} title="Live product-testing campaigns">
    {state.application === "sent" && <p className="form-message form-success">Your interest has been sent to the business by email and added to its campaign workspace.</p>}
    {state.application === "existing" && <p className="form-message">You have already applied to that campaign.</p>}
    {state.application === "approval" && <p className="form-message form-error">Your Insider profile must be approved before you can apply.</p>}
    <section className="campaign-market-hero"><div><span className="eyebrow">Insider marketplace</span><h2>Discover products worth talking about.</h2><p>Explore live opportunities from growing brands. Choose only the products that genuinely suit you, your interests and your audience.</p></div><div className="market-hero-count"><Sparkles size={20} /><strong>{campaigns.length}</strong><span>live opportunities</span></div></section>
    {categories.length > 0 && <section className="campaign-category-section" aria-label="Campaign categories"><div className="compact-section-heading"><h2>Explore categories</h2><span>Swipe to browse</span></div><div className="campaign-category-rail">{categories.map((category) => <div className="campaign-category-chip" key={category}><span><CategoryIcon category={category} /></span><strong>{category}</strong></div>)}</div></section>}
    {featured.length > 0 && <section className="featured-campaign-section"><div className="compact-section-heading"><div><span className="eyebrow">Recommended</span><h2>Featured opportunities</h2></div><span>Recently added</span></div><div className="featured-campaign-rail">{featured.map((campaign) => <a className="featured-campaign-card" href={`#campaign-${campaign.id}`} key={campaign.id}><CampaignArtwork imageUrl={campaign.productImageUrl} category={campaign.category} productName={campaign.productName} /><div><span className="tag badge-gifting">{campaign.category}</span><h3>{campaign.title}</h3><p>{campaign.businessName}</p><div className="featured-meta"><span><Package size={15} /> {campaign.productCount} available</span><span><Clock3 size={15} /> Apply by {formatDate(campaign.deadline)}</span></div></div></a>)}</div></section>}
    <section className="dashboard-section"><div className="compact-section-heading"><div><span className="eyebrow">Recently added</span><h2>All live campaigns</h2></div><span>{campaigns.length} live</span></div><p>Read every requirement before applying. If selected, you will receive the product, complete honest private feedback and publish the agreed Instagram feature with the correct disclosure.</p></section>
    <section className="campaign-card-grid campaign-market-grid">
      {campaigns.length ? campaigns.map((campaign) => <article className="campaign-card marketplace-campaign-card" id={`campaign-${campaign.id}`} key={campaign.id}>
        <CampaignArtwork imageUrl={campaign.productImageUrl} category={campaign.category} productName={campaign.productName} />
        <div className="campaign-card-content"><div className="campaign-card-head"><div><span className="tag badge-gifting">{campaign.category}</span><h2>{campaign.title}</h2><p><strong>{campaign.businessName}</strong> · {campaign.productName}</p></div><div className="campaign-quantity"><strong>{campaign.productCount}</strong><span>available</span></div></div>
        <p>{campaign.productDescription}</p>
        <dl className="campaign-details"><div><dt>Apply by</dt><dd>{formatDate(campaign.deadline)}</dd></div><div><dt>Instagram requirement</dt><dd>{campaign.instagramDeliverable}</dd></div><div><dt>Testing requirements</dt><dd>{campaign.requirements}</dd></div>{campaign.eligibility && <div><dt>Best suited to</dt><dd>{campaign.eligibility}</dd></div>}</dl>
        {campaign.customQuestions && <div className="campaign-research"><strong>Business research questions</strong><p>{campaign.customQuestions}</p></div>}
        {applied.has(campaign.id) ? <p className="form-message form-success">Interest sent</p> : <form action="/api/creator/campaigns/apply" method="post"><input type="hidden" name="campaignId" value={campaign.id} /><div className="field"><label htmlFor={`message-${campaign.id}`}>Why are you a good fit? <small>(optional)</small></label><textarea id={`message-${campaign.id}`} name="message" maxLength={600} placeholder="Tell the business why this product suits your interests or audience." /></div><button className="button button-dark button-full" type="submit" disabled={profile.status !== "approved"}>Show interest</button></form>}
        </div></article>) : <div className="empty-state"><h2>No live campaigns yet.</h2><p>New product-testing opportunities will appear here as businesses publish them.</p></div>}
    </section>
  </DashboardShell>;
}
