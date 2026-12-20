import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL, PROCESSORS } from "@/lib/legal";
import { SITE_NAME, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${SITE_NAME} collects, uses and protects your personal data.`,
  path: "/privacy",
});

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  return (
    <LegalPage
      lang={lang}
      title="Privacy Policy"
      intro={
        <p>
          This policy explains what personal data {SITE_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects,
          why, who we share it with, and the rights you have under the EU General Data Protection
          Regulation (GDPR).
        </p>
      }
      summary={[
        "Your audio recordings are saved only in your own browser, never on our servers.",
        "If you sign in, we save the transcript and feedback of each practice session to your account so you can see them on any device. You can delete them at any time.",
        "To score an answer, we send the audio for transcription and the text for AI evaluation.",
        "If you sign in, we store your name, email, profile picture and the topics you mark as done to run your account.",
        "Payments are handled by Stripe. We never see your full card number.",
        "No ads in the app and no selling of your data. Google Ads cookies, which measure our own ads, are used only if you accept them.",
      ]}
    >
      <Section n={1} title="Who is responsible for your data">
        <p>
          The data controller is <strong>{LEGAL.operator}</strong>
          {LEGAL.businessId ? ` (business ID ${LEGAL.businessId})` : ""}, {LEGAL.country}. The contact
          person for privacy matters is {LEGAL.contactPerson}. You can reach us at <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> about anything
          in this policy.
        </p>
      </Section>

      <Section n={2} title="What we collect and why">
        <p>
          <strong>Account data.</strong> When you sign in with Google or GitHub, we receive and store
          your name, email address, profile picture and an account identifier from that provider,
          together with the sign-in tokens it issues. We use this to create and secure your account.
          <br />
          <em>Legal basis: performance of our contract with you (GDPR art. 6(1)(b)).</em>
        </p>
        <p>
          <strong>Session and security data.</strong> While you are signed in, we keep a session record
          that includes your IP address and browser type, so we can keep you signed in and spot misuse.
          <br />
          <em>Legal basis: contract, and our legitimate interest in keeping the service secure (art. 6(1)(f)).</em>
        </p>
        <p>
          <strong>Your spoken answers.</strong> When you submit an answer, your audio recording is sent
          through our server to our speech-to-text provider. The resulting transcript and the task you
          answered are then sent to our AI provider to produce your score and feedback. We never keep the
          audio on our servers. If you are not signed in, we don&rsquo;t keep the transcript or the
          feedback either once the response is returned to you.
          <br />
          <em>Legal basis: contract (to provide the feedback you asked for).</em>
        </p>
        <p>
          <strong>Saved practice sessions.</strong> If you are signed in, each finished session (the
          transcript, the task you answered, the feedback, its length and the time) is saved to your
          account, so your history follows you to other devices. The audio recording is not included.
          Sessions you made in your browser before signing in are added to your account the same way
          when you sign in. You can delete any session from your history page, and it is then removed
          from our servers.
          <br />
          <em>Legal basis: contract (to provide the history feature).</em>
        </p>
        <p>
          <strong>Usage records.</strong> Each time you get an answer scored, we record the time it
          happened. If you are signed in, the record is linked to your account. If you are not, it is
          linked to a random ID stored in a cookie on your device, together with a one-way keyed hash
          of your IP address (we never store the IP itself). If you later sign in on that device, the
          records made before signing in are moved to your account. We use this only to apply the free
          plan&rsquo;s limit and to stop it being bypassed. The record contains no audio, text or
          feedback.
          <br />
          <em>Legal basis: contract.</em>
        </p>
        <p>
          <strong>Payment and subscription data.</strong> When you create an account, we also create a
          matching customer record with Stripe using your name and email. If you subscribe, Stripe
          processes your payment details. We store only your Stripe customer ID and your subscription
          status, plan and renewal dates.
          <br />
          <em>
            Legal basis: contract, and our legal obligation to keep accounting records (art. 6(1)(c)).
          </em>
        </p>
        <p>
          <strong>Messages you send us.</strong> If you email us, we use what you send to answer you.
        </p>
      </Section>

      <Section n={3} title="Data kept in your browser">
        <p>
          Your past sessions (audio, transcripts and feedback) are stored in your browser&rsquo;s own
          storage (IndexedDB) on your device. The audio recordings are only ever kept there: they are
          never uploaded to us and don&rsquo;t sync between devices, and clearing your browser data
          deletes them permanently. If you are not signed in, the same goes for the transcripts and
          feedback. If you are signed in, those are also saved to your account (see above). Sessions
          saved to an account are hidden in that browser while you are signed out.
        </p>
        <p>
          Your own task notes are stored only in your browser&rsquo;s localStorage and are never
          uploaded to us.
        </p>
        <p>
          The topics you&rsquo;ve marked as done are also kept in your browser. If you sign in, we
          save that list (task names and dates only) to your account, so it isn&rsquo;t lost and
          follows you to other devices.
        </p>
      </Section>

      <Section n={4} title="Cookies">
        <p>
          We use one strictly necessary cookie to keep you signed in, and one that holds a random ID
          so we can count free practices if you are not signed in. Sign-in also sets short-lived
          cookies that protect the login flow. To see which pages are used, we count page views with
          Vercel Web Analytics, which sets no cookies and does not identify you or follow you across
          sites. Stripe may set its own cookies on its checkout and billing pages to prevent fraud.
        </p>
        <p>
          <strong>Google Ads cookies (only if you accept).</strong> We advertise on Google Search. If
          you click Accept in our cookie banner, we load Google&rsquo;s tag, which sets cookies that
          remember you came from one of our ads, and tells Google Ads when you buy Pro (with an order
          reference, not your name or email). This lets us see which ads lead to subscriptions. If you
          decline, or don&rsquo;t answer, Google&rsquo;s tag is not loaded at all. You can change your
          choice at any time with &ldquo;Cookie settings&rdquo; at the bottom of every page. Google
          processes this data under its own{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            privacy policy
          </a>
          .
          <br />
          <em>Legal basis: your consent (GDPR art. 6(1)(a)), which you can withdraw at any time.</em>
        </p>
      </Section>

      <Section n={5} title="Who we share data with">
        <p>
          We don&rsquo;t sell your data or share it with advertisers. We share only what each of these
          service providers needs to do its job for us:
        </p>
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-line bg-surface">
          <table className="w-full min-w-[480px] text-left text-[15px] leading-6">
            <thead className="border-b border-line text-sm text-ink-500">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Provider</th>
                <th scope="col" className="px-4 py-2.5 font-medium">What they do</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Location</th>
              </tr>
            </thead>
            <tbody>
              {PROCESSORS.map((p) => (
                <tr key={p.name} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-2.5 font-medium text-ink-900">{p.name}</th>
                  <td className="px-4 py-2.5">{p.purpose}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{p.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          We may also disclose data where the law requires it, for example to a court or authority.
        </p>
      </Section>

      <Section n={6} title="Transfers outside the EU">
        <p>
          Some providers above process data in the United States. Where they do, the transfer is
          covered by the EU–US Data Privacy Framework or by the European Commission&rsquo;s Standard
          Contractual Clauses.
        </p>
      </Section>

      <Section n={7} title="How long we keep data">
        <ul>
          <li>
            <strong>Account data:</strong> for as long as you have an account. If you ask us to delete
            it, we do so within 30 days.
          </li>
          <li>
            <strong>Usage records:</strong> for as long as you have an account.
          </li>
          <li>
            <strong>Sessions:</strong> until you sign out or the session expires.
          </li>
          <li>
            <strong>Saved transcripts and feedback</strong> (signed-in users): until you delete the
            session or your account is deleted.
          </li>
          <li>
            <strong>Audio, and transcripts of answers you submit while signed out:</strong> not stored
            by us. Our providers keep them only as briefly as their own terms allow.
          </li>
          <li>
            <strong>Payment records:</strong> for as long as Finnish accounting law requires (up to 10
            years), even after your account is deleted.
          </li>
        </ul>
      </Section>

      <Section n={8} title="Your rights">
        <p>Under the GDPR you can:</p>
        <ul>
          <li>get a copy of the personal data we hold about you;</li>
          <li>have incorrect data corrected;</li>
          <li>have your account and data deleted;</li>
          <li>receive your data in a portable format;</li>
          <li>object to, or ask us to restrict, how we process it.</li>
        </ul>
        <p>
          Email <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> from the address on
          your account and we&rsquo;ll respond within one month. You also have the right to complain to
          the Finnish data protection authority,{" "}
          <a href="https://tietosuoja.fi/en" target="_blank" rel="noopener noreferrer">
            the Office of the Data Protection Ombudsman
          </a>
          , or to the authority in your own EU country.
        </p>
      </Section>

      <Section n={9} title="Security">
        <p>
          All traffic is encrypted with HTTPS, and our API keys stay on the server. Sign-in goes through
          Google or GitHub, so we never handle your password. No system is perfectly secure, but if a
          breach puts your data at risk, we will tell you and the authorities as the law requires.
        </p>
      </Section>

      <Section n={10} title="Children">
        <p>
          The service is meant for adults preparing for the YKI test. It is not directed at children
          under 13, and we don&rsquo;t knowingly collect their data.
        </p>
      </Section>

      <Section n={11} title="Changes to this policy">
        <p>
          If we change this policy, we&rsquo;ll update the date at the top. If the changes are
          significant, we&rsquo;ll also tell signed-in users by email or in the app before they take
          effect.
        </p>
      </Section>
    </LegalPage>
  );
}
