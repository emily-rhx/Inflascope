import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FormDraftRecovery } from "@/components/form-draft-recovery";

export const metadata: Metadata = { title: "Apply as an Inflascope Insider", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ error?: string }> };

const categories = [
  "Beauty & skincare", "Fashion", "Food & drink", "Lifestyle", "Fitness & wellbeing", "Parenting & family",
  "Pets", "Travel", "Home & interiors", "Technology & gaming", "Books & education", "Arts & crafts",
  "Finance & business", "Sustainability", "Automotive", "Entertainment & culture",
];

const additionalPlatforms = ["TikTok", "YouTube", "Facebook", "Pinterest", "LinkedIn", "X", "Twitch", "Blog", "Other"];

export default async function InsiderSignupPage({ searchParams }: Props) {
  const { error } = await searchParams;
  return <>
    <SiteHeader />
    <main className="creator-signup-page">
      <section className="creator-signup-intro">
        <span className="eyebrow">Inflascope Insider application</span>
        <h1>Try. Review. Share.</h1>
        <p>Join free, discover products from independent businesses and help shape their future through honest feedback and authentic Instagram sharing.</p>
        <div className="signup-intro-card">
          <strong>Who can apply?</strong>
          <p>You must be 18 or over and have an active, public Instagram account with at least 2,000 genuine followers. Your follower evidence is private and reviewed by Inflascope.</p>
        </div>
        <ul className="check-list">
          <li>Choose the product categories that genuinely interest you</li>
          <li>Accept or decline each product opportunity yourself</li>
          <li>Keep your mobile number private if you prefer</li>
          <li>Complete honest private feedback and an agreed Instagram feature</li>
        </ul>
      </section>

      <section className="creator-signup-form-wrap">
        <FormDraftRecovery formId="insider-signup-form" storageKey="inflascope-insider-signup" restore={Boolean(error)} />
        <form id="insider-signup-form" className="creator-signup-form" action="/api/auth/signup" method="post" encType="multipart/form-data">
          <div className="signup-form-heading">
            <span className="eyebrow">Short application</span>
            <h2>Become an Inflascope Insider</h2>
            <p>Add the essentials below. You can update your profile later.</p>
          </div>
          {error && <p className="form-message form-error">{error}</p>}
          <input type="hidden" name="role" value="creator" />

          <div className="form-grid creator-signup-grid">
            <div className="field"><label htmlFor="displayName">Name or profile name</label><input id="displayName" name="displayName" required minLength={2} maxLength={80} autoComplete="name" placeholder="e.g. Alex Tries It" /></div>
            <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></div>
            <div className="field"><label htmlFor="phone">Mobile number</label><input id="phone" name="phone" type="tel" required autoComplete="tel" maxLength={30} placeholder="e.g. 07700 900000" /></div>
            <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /><p className="field-help">At least 8 characters, including a letter and a number.</p></div>
            <label className="checkbox signup-span-two privacy-choice"><input type="checkbox" name="phonePrivate" defaultChecked /><span><strong>Keep my mobile number private.</strong> Inflascope can use it for account support, but brands will not see it.</span></label>

            <div className="field"><label htmlFor="profilePicture">Profile picture</label><input id="profilePicture" name="profilePicture" type="file" accept="image/jpeg,image/png,image/webp" required /><p className="field-help">Clear JPEG, PNG or WebP, up to 4 MB.</p></div>
            <div className="field"><label htmlFor="location">Location</label><input id="location" name="location" required maxLength={80} placeholder="e.g. Manchester" /></div>

            <div className="field"><label htmlFor="instagramHandle">Public Instagram handle</label><input id="instagramHandle" name="instagramHandle" required minLength={2} maxLength={80} placeholder="@alextries" /><p className="field-help">Your account must be active and public.</p></div>
            <div className="field"><label htmlFor="followers">Instagram followers</label><input id="followers" name="followers" type="number" min={2000} max={100000000} required placeholder="Minimum 2,000" /></div>
            <div className="field signup-span-two"><label htmlFor="followerProof">Private Instagram follower proof</label><input id="followerProof" name="followerProof" type="file" accept="image/jpeg,image/png,image/webp" required /><p className="field-help">Upload a screenshot showing your Instagram account name and follower number. It is visible only to authorised Inflascope reviewers.</p></div>
            <fieldset className="signup-span-two option-fieldset">
              <legend>Other social accounts <small>(optional)</small></legend>
              <p className="field-help">Choose any additional platforms you actively use.</p>
              <div className="category-option-grid">{additionalPlatforms.map((platform) => <label key={platform}><input type="checkbox" name="socialPlatforms" value={platform} /><span>{platform}</span></label>)}</div>
            </fieldset>
            <div className="field signup-span-two"><label htmlFor="socialHandles">Other social handles <small>(optional)</small></label><textarea id="socialHandles" name="socialHandles" maxLength={600} placeholder={'TikTok: @alexreviews\nYouTube: Alex Tries'} /><p className="field-help">Instagram is always shown. Add other accounts you would like businesses to see.</p></div>

            <fieldset className="signup-span-two option-fieldset">
              <legend>Which brand categories would you like to test products from?</legend>
              <p className="field-help">Choose all that genuinely suit your interests and audience.</p>
              <div className="category-option-grid">{categories.map((category) => <label key={category}><input type="checkbox" name="contentCategories" value={category} /><span>{category}</span></label>)}</div>
            </fieldset>

            <label className="checkbox signup-span-two"><input type="checkbox" name="ugc" /><span><strong>I am open to UGC.</strong> UGC means optional extra photos or videos made for a brand to post on its own organic social channels. Paid advertising use must be agreed separately.</span></label>
            <label className="checkbox signup-span-two"><input type="checkbox" name="over18" required /><span>I confirm I am 18 or over.</span></label>
            <label className="checkbox signup-span-two"><input type="checkbox" name="terms" required /><span>I agree to the <Link className="text-link" href="/terms" target="_blank">Inflascope Insider terms</Link>. If I accept and receive a product, I will complete the agreed private feedback and Instagram feature unless there is a reasonable dispute. My review will remain honest and I will disclose the gift.</span></label>
            <label className="checkbox signup-span-two"><input type="checkbox" name="marketingConsent" /><span>Email me occasional Inflascope news and product-testing updates. Optional.</span></label>
          </div>

          <button className="button button-dark button-full creator-signup-submit" type="submit">Submit Insider application</button>
          <p className="auth-switch">Already joined? <Link className="text-link" href="/login">Log in</Link>.</p>
        </form>
      </section>
    </main>
    <SiteFooter />
  </>;
}
