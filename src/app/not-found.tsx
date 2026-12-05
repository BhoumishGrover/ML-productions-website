/*
  not-found.tsx: the 404 page, shown for any address that doesn't exist
  (e.g. /banana). Next.js returns a 404 status and adds "noindex" so
  search engines don't list it.
*/
import Link from "next/link";
import PlainPage from "@/components/PlainPage/PlainPage";
import ui from "@/styles/ui.module.css";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PlainPage narrow>
      <p className={ui.mono}>Error 404 · Scene missing</p>
      <h1>This shot didn&rsquo;t make the final cut.</h1>
      <p>The page you&rsquo;re looking for doesn&rsquo;t exist or has moved.</p>
      <p style={{ marginTop: 28 }}>
        <Link href="/" className={`${ui.btn} ${ui.btnGold}`} style={{ textDecoration: "none", color: "var(--gold-ink)" }}>
          Back to the site
        </Link>
      </p>
    </PlainPage>
  );
}
