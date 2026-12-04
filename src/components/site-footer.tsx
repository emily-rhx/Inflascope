import Link from "next/link";
import { Logo } from "./logo";
import { brandAccountsOpen } from "@/lib/launch";

export async function SiteFooter() {
  const brandsOpen = await brandAccountsOpen();
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <Logo inverse />
          <p className="footer-note">A social product-testing community where approved Inflascope Insiders try products, give honest feedback and share authentic Instagram experiences.</p>
        </div>
        <div>
          <h2>Explore</h2>
          <Link href="/creators">Find Insiders</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/brand-value">Brand Value</Link>
          <Link href="/pricing">Pricing</Link>
        </div>
        <div>
          <h2>Join</h2>
          <Link href="/signup/creator">Apply as an Insider</Link>
          <Link href={brandsOpen ? "/signup/brand" : "https://inflascope.co.uk/#membership"}>{brandsOpen ? "Join as a brand" : "Brand waitlist"}</Link>
          <Link href="/login">Log in</Link>
        </div>
        <div>
          <h2>Important</h2>
          <Link href="/contact">Contact &amp; support</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Inflascope</span><span>Try. Review. Share.</span></div>
    </footer>
  );
}
