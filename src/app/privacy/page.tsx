/*
  /privacy: the Privacy Policy, a plain page outside the main scroll.

  Facts from Michelle's answers (2026-12-17). Only the effective date is
  still a <Todo> (set it at launch). A <Todo> shows in gold on the page,
  so nothing unfinished can go live unnoticed.

  The structure follows what GDPR (EU visitors) and US state privacy laws
  expect a privacy notice to cover. It's a careful template, not legal
  advice; Michelle may want a lawyer to review it.
*/
import type { Metadata } from "next";
import PlainPage from "@/components/PlainPage/PlainPage";
import ui from "@/styles/ui.module.css";
import CookieSettingsLink from "@/components/Consent/CookieSettingsLink";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ML Productions collects, uses and protects personal information on this website.",
};

/** A gap still to be filled in. Shown in gold, with brackets. */
function Todo({ children }: { children: React.ReactNode }) {
  return <span style={{ color: "var(--gold)", fontWeight: 600 }}>[{children}]</span>;
}

export default function PrivacyPage() {
  return (
    <PlainPage>
      <p className={ui.mono}>Legal</p>
      <h1>Privacy Policy</h1>
      <p>
        Effective date: <Todo>launch date</Todo>
      </p>

      <h2>Who we are</h2>
      <p>
        This website is run by ML Productions (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a corporation registered in
        California, USA. We are responsible for the personal information collected through this site. For any
        privacy question or request, contact <a href="mailto:privacy@mlproductions.co">privacy@mlproductions.co</a>.
      </p>

      <h2>What we collect, and why</h2>
      <ul>
        <li>
          <strong>When you send a message</strong> through the contact form: your name, email address, company (if
          given), the subject you choose and your message. We use it only to reply to you (including an
          automatic email confirming your message arrived) and to discuss a possible engagement.
        </li>
        <li>
          <strong>When you book a call</strong>: your name, email address, phone number (so Michelle can call you), the
          time you choose and anything you add to the booking. The booking is handled by Calendly, and we use the details to hold
          and prepare for the meeting.
        </li>
        <li>
          <strong>Analytics, only if you agree</strong>: if you accept analytics cookies, we use Google Analytics to
          understand how the site is used (pages viewed, approximate location, device and browser type). It helps us
          improve the site. We don&rsquo;t use it to identify you, and we don&rsquo;t use advertising features.
        </li>
        <li>
          <strong>Technical data</strong>: like any website, our hosting provider processes your IP address and basic
          browser information to deliver pages and keep the site secure. Our spam protection (Cloudflare Turnstile)
          checks that form submissions come from a person, not a bot. To stop the contact form being flooded, we
          count how many messages come from each visitor: we store a scrambled code made from your IP address (never
          the address itself), which can&rsquo;t be turned back into it and changes every day.
        </li>
      </ul>
      <p>We don&rsquo;t sell your personal information, and we don&rsquo;t share it for targeted advertising.</p>

      <h2>Legal bases (for visitors in the EU and UK)</h2>
      <ul>
        <li>Replying to your message or preparing a meeting: our legitimate interest in responding to enquiries, and steps you ask us to take before a possible contract.</li>
        <li>Analytics cookies: your consent, which you can withdraw at any time.</li>
        <li>Security and spam protection: our legitimate interest in keeping the site safe.</li>
      </ul>

      <h2>Who processes it for us</h2>
      <p>We use a small number of trusted service providers, each only for the purpose described:</p>
      <ul>
        <li>
          Website hosting: Netlify, Inc. (USA)
        </li>
        <li>Email for our business inbox: Google Workspace (Google LLC)</li>
        <li>Delivering contact-form messages to our inbox, and the automatic confirmation to you: Resend</li>
        <li>Spam protection: Cloudflare, Inc. (Turnstile)</li>
        <li>Limiting how many messages one visitor can send: Upstash, Inc. (stores only the scrambled code above)</li>
        <li>
          Booking: Calendly, LLC (USA)
        </li>
        <li>Analytics, only with your consent: Google Analytics (Google LLC)</li>
      </ul>
      <p>
        Some of these providers are based in the United States, so your information may be processed outside your
        country. Where that happens, they rely on recognised safeguards such as the EU&ndash;US Data Privacy Framework
        or the European Commission&rsquo;s Standard Contractual Clauses.
      </p>

      <h2 id="cookies">Cookies</h2>
      <p>
        Without your agreement, this site stores only one thing in your browser: your cookie choice, so we don&rsquo;t
        ask again on every visit. We keep it for about six months, then ask again.
      </p>
      <ul>
        <li>
          <strong>Analytics (Google Analytics), only if you accept</strong>: cookies named <code>_ga</code> and{" "}
          <code>_ga_&hellip;</code>, which tell visits apart. Nothing from Google loads until you press Accept, and
          advertising features are switched off.
        </li>
        <li>
          <strong>Booking calendar (Calendly)</strong>: the calendar comes from Calendly and sets its own cookies. It
          loads automatically if you accepted cookies; otherwise it waits until you press &ldquo;Show the
          calendar&rdquo;.
        </li>
        <li>
          <strong>Spam protection (Cloudflare Turnstile)</strong>: strictly necessary for the contact form, so it
          doesn&rsquo;t need your agreement.
        </li>
      </ul>
      <p>
        You can change your choice at any time: <CookieSettingsLink />. If you withdraw consent, we delete the
        analytics cookies.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>
          Messages and booking details: for as long as reasonably necessary to respond to your enquiry and for any
          business or project work that follows.
        </li>
        <li>
          Analytics data: 14 months, then automatically deleted by Google Analytics.
        </li>
        <li>Message counts for the contact form&rsquo;s limit: deleted automatically after 24 hours.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, you can ask to see the personal information we hold about you, correct it, delete
        it, restrict or object to how we use it, receive a copy of it, or withdraw consent. To make a request, email{" "}
        <a href="mailto:privacy@mlproductions.co">privacy@mlproductions.co</a>. We&rsquo;ll reply within one month.
      </p>
      <p>
        If you&rsquo;re in the EU or UK, you can also complain to your local data protection authority (in France, the
        CNIL). California residents have rights under the CCPA, including to know, delete and correct personal
        information, and not to be discriminated against for using them.
      </p>

      <h2>Film posters and studio logos</h2>
      <p>
        Film posters and studio logos are displayed for the purpose of identifying projects and professional credits.
        All artwork and trademarks remain the property of their respective owners. No endorsement or affiliation is
        implied beyond the professional work described.
      </p>

      <h2>Children</h2>
      <p>This website isn&rsquo;t intended for children under 16, and we don&rsquo;t knowingly collect their information.</p>

      <h2>Changes to this policy</h2>
      <p>
        If we change this policy, we&rsquo;ll update it here and change the effective date at the top.
      </p>
    </PlainPage>
  );
}
