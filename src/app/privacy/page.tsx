import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Privacy notice — draft", robots: { index: false, follow: false } };

export default function PrivacyPage() { return <><SiteHeader /><main className="content-page"><div className="narrow"><div className="draft-banner">DRAFT — OWNER AND UK LEGAL REVIEW REQUIRED BEFORE LAUNCH. Add the final controller identity, address, retention periods and vendor list.</div><span className="eyebrow">Last updated 2 December 2026</span><h1>Privacy notice</h1><div className="prose">
  <h2>Information we use</h2><p>We process account identity, contact details, brand information, membership status, support messages and security records. For Inflascope Insiders we also process a profile picture, location, mobile number, social handles, platform and follower figures, private follower-proof images, product interests, UGC preference and moderation history.</p>
  <h2>Why we use it</h2><p>We use this information to provide accounts, review Insider eligibility, operate the product-gifting community, help brands find suitable Insiders, enable contact, process brand membership and protect the service.</p>
  <h2>Visibility</h2><p>Approved brand members may see approved Insider profile information and the contact methods an Insider chooses to share. Mobile numbers can be kept private. Follower-proof screenshots are private to the Insider and authorised Inflascope reviewers.</p>
  <h2>Sharing and processors</h2><p>Service providers may include hosting, database, object storage, transactional email, Google Analytics and Stripe. [LIST FINAL VENDORS, LOCATIONS AND TRANSFER SAFEGUARDS BEFORE LAUNCH.] Inflascope does not sell contact lists or permit bulk profile-data export.</p>
  <h2>Retention and security</h2><p>[SET THE FINAL RETENTION SCHEDULE.] Role-based controls separate public, member and administrative information. Passwords are hashed and private evidence is delivered only after an access check.</p>
  <h2>Your choices and rights</h2><p>You may request access, correction, deletion, restriction, objection or portability where applicable and complain to the relevant regulator. Insiders can change contact visibility and request unpublishing or account deletion.</p>
  <h2>Cookies and analytics</h2><p>A strictly necessary session cookie keeps signed-in accounts secure. With permission, Google Analytics sets optional cookies to measure visits, popular pages, devices and general traffic sources. Analytics is not loaded when declined and is not used for advertising. Use the Cookie settings button to change your choice.</p>
  <h2>Contact</h2><p>Privacy enquiries can be sent to <a href="mailto:info@inflascope.co.uk">info@inflascope.co.uk</a>.</p>
</div></div></main><SiteFooter /></>; }
