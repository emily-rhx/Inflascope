import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { collaborationPreferences, creatorContacts, creatorProfiles, portfolioAssets, socialAccounts } from "@/db/schema";
import { DashboardShell } from "@/components/dashboard-shell";
import { ContentShowcase } from "@/components/content-showcase";
import { requireUser } from "@/lib/auth";
import { storageMode } from "@/lib/storage";
import { formatFollowers } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Insider profile", robots: { index: false, follow: false } };

export default async function EditableInsiderProfilePage() {
  const user = await requireUser("creator");
  const [profile] = await db.select().from(creatorProfiles).where(eq(creatorProfiles.userId, user.id)).limit(1);
  if (!profile) return null;
  const [socials, preferenceRows, contactRows, showcaseAssets] = await Promise.all([
    db.select().from(socialAccounts).where(eq(socialAccounts.creatorId, profile.id)),
    db.select().from(collaborationPreferences).where(eq(collaborationPreferences.creatorId, profile.id)).limit(1),
    db.select().from(creatorContacts).where(eq(creatorContacts.creatorId, profile.id)).limit(1),
    db.select().from(portfolioAssets).where(eq(portfolioAssets.creatorId, profile.id)).orderBy(asc(portfolioAssets.sortOrder), asc(portfolioAssets.createdAt)),
  ]);
  const preference = preferenceRows[0]; const contact = contactRows[0];
  return <DashboardShell user={user} title="My Insider profile">
    <div className="editable-profile">
      <section className="editable-profile-hero">
        {profile.photoUrl ? <Image className="editable-profile-photo" src={profile.photoUrl} alt={profile.displayName} width={420} height={420} priority /> : <div className="editable-profile-photo" />}
        <div><div className="editable-section-head"><span className={`status status-${profile.status}`}>{profile.status.replaceAll("_", " ")}</span><Link className="button button-pink button-small" href="/creator/onboarding#essentials">Edit</Link></div><h1>{profile.displayName}</h1><p>{profile.shortIntro || "Add a short introduction so businesses quickly understand your interests."}</p><p><strong>{profile.city || "Location not added"}</strong></p><div className="action-row"><Link className="button button-dark button-small" href="/creator/campaigns">Browse live campaigns</Link>{profile.status === "approved" && <Link className="button button-pink button-small" href={`/creators/${profile.slug}`}>View brand version</Link>}</div></div>
      </section>
      <section className="editable-section"><div className="editable-section-head"><h2>About me and product interests</h2><Link className="button button-pink button-small" href="/creator/onboarding#about">Edit</Link></div><p>{profile.biography || "Tell businesses about you, your everyday interests and the products you would genuinely enjoy testing."}</p><div className="tags">{(profile.brandInterests || "No product interests selected").split(",").map((item) => <span className="tag" key={item.trim()}>{item.trim()}</span>)}</div></section>
      <section className="editable-section"><div className="editable-section-head"><h2>Instagram &amp; audience</h2><Link className="button button-pink button-small" href="/creator/onboarding#socials">Edit account details</Link></div><div className="social-counts">{socials.length ? socials.map((social) => <div key={social.id}><span>{social.platform}</span><strong>@{social.handle}</strong><small>{formatFollowers(social.followerCount)} followers</small></div>) : <p>No social accounts added.</p>}</div><p className="source-note">Businesses see your approved follower numbers. Your private proof image remains visible only to authorised Inflascope reviewers.</p><ContentShowcase creatorId={profile.id} assets={showcaseAssets} uploadMode={storageMode()} /></section>
      <section className="editable-section"><div className="editable-section-head"><h2>Testing preferences</h2><Link className="button button-pink button-small" href="/creator/onboarding#testing">Edit</Link></div><p><strong>{preference?.considersGifting ? "Open to relevant gifted-product tests" : "Product-test invitations paused"}</strong></p><p>Formats: {preference?.formats?.join(", ") || "No formats selected"}</p><p>Typical timeframe: {preference?.typicalTurnaround || "Discussed for each campaign"}</p></section>
      <section className="editable-section"><div className="editable-section-head"><h2>Contact options</h2><Link className="button button-pink button-small" href="/creator/onboarding#contact">Edit</Link></div><p>Email: {contact?.shareEmail ? contact.businessEmail : "Private"}</p><p>Instagram: {contact?.shareInstagram ? contact.instagramUrl : "Private"}</p><p>TikTok: {contact?.shareTiktok ? contact.tiktokUrl : "Not shared"}</p></section>
      <section className="editable-section"><div className="editable-section-head"><h2>Reputation</h2><span className="tag badge-gifting">Builds over time</span></div><div className="dashboard-grid"><article className="dashboard-card"><strong>0</strong><p>Completed product tests</p></article><article className="dashboard-card"><strong>New Insider</strong><p>Reliability level</p></article><article className="dashboard-card"><strong>No rating yet</strong><p>Professionalism</p></article></div><p className="source-note">Ratings reflect communication, reliability, deadlines, feedback detail and completion—not whether your honest review was positive.</p></section>
    </div>
  </DashboardShell>;
}
