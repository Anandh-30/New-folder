import { ChevronRight, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import './PrivacyPolicyPage.css';

export interface PrivacyPolicyPageProps {
  onGoHome: () => void;
}

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'information-we-collect', label: 'Information we collect' },
  { id: 'how-we-use-your-information', label: 'How we use your information' },
  { id: 'sharing-your-information', label: 'Sharing your information' },
  { id: 'security-and-retention', label: 'Security and retention' },
  { id: 'cookies-analytics-and-your-consent', label: 'Cookies, analytics and your consent' },
  { id: 'your-rights', label: 'Your rights' },
  { id: 'contact-us', label: 'Contact us' },
  { id: 'changes-to-this-policy', label: 'Changes to this policy' },
] as const;

export function PrivacyPolicyPage({ onGoHome }: PrivacyPolicyPageProps) {
  const [activeSection, setActiveSection] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-100px 0px -55% 0px',
        threshold: 0.05,
      }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="privacy-page">
      {/* Hero Banner */}
      <section className="pp-hero" aria-label="Privacy Policy">
        <div className="pp-hero-inner">
          <div className="pp-hero-copy">
            <nav className="pp-breadcrumb" aria-label="Breadcrumb">
              <button type="button" onClick={onGoHome}>
                Home
              </button>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">Privacy Policy</span>
            </nav>

            <span className="pp-eyebrow">
              <span className="pp-eyebrow-line" aria-hidden="true" />
              LEGAL
            </span>
            <h1>Privacy Policy</h1>
            <p className="pp-hero-lead">
              How we collect, use and protect your personal information.
            </p>
          </div>

          <div className="pp-hero-mark" aria-hidden="true">
            <FileText size={160} strokeWidth={1.35} />
          </div>
        </div>
      </section>

      {/* Main Content + On This Page Sidebar */}
      <section className="pp-main">
        <div className="pp-container">
          <div className="pp-layout">
            <article className="pp-content">
              <p className="pp-updated">Last updated: 26 November 2026</p>

              <section id="overview" className="pp-section">
                <h2>Overview</h2>
                <p>
                  ArrowFin (&ldquo;we&rdquo;, &ldquo;us&rdquo;) respects your privacy. This policy
                  explains what personal information we collect through this website and when you
                  contact us, why we collect it, and how we protect it, in line with applicable
                  Indian law, including the Digital Personal Data Protection Act, 2023.
                </p>
              </section>

              <section id="information-we-collect" className="pp-section">
                <h2>Information we collect</h2>
                <ul className="pp-list">
                  <li>
                    Details you give us in the enquiry form: your name, mobile number, email address
                    (optional), the service you are interested in and your message.
                  </li>
                  <li>
                    Information you share when you call, WhatsApp, email or visit our branch.
                  </li>
                  <li>
                    Documents required for a service you choose to use, collected at our branch.
                  </li>
                  <li>
                    Basic technical information sent by your browser (such as device type), used
                    only to deliver and secure the website.
                  </li>
                </ul>
              </section>

              <section id="how-we-use-your-information" className="pp-section">
                <h2>How we use your information</h2>
                <ul className="pp-list">
                  <li>To respond to your enquiry and call you back.</li>
                  <li>
                    To provide the service you request, including verification and record keeping.
                  </li>
                  <li>To meet our legal and regulatory obligations.</li>
                </ul>
                <p>
                  We do not sell your personal information, and we do not use it for unrelated
                  marketing without your consent.
                </p>
              </section>

              <section id="sharing-your-information" className="pp-section">
                <h2>Sharing your information</h2>
                <p>
                  We share information only where necessary: with service providers who help us
                  operate (for example, the secure form service that delivers website enquiries to
                  our inbox), with the official portals or institutions involved in a service you
                  request, or where required by law.
                </p>
              </section>

              <section id="security-and-retention" className="pp-section">
                <h2>Security and retention</h2>
                <p>
                  We take reasonable steps to protect your information against unauthorised access,
                  loss or misuse. We keep it only as long as needed for the purpose it was collected
                  for, or as required by law.
                </p>
                <p>ArrowFin will never ask for your card CVV, PIN or OTP.</p>
              </section>

              <section id="cookies-analytics-and-your-consent" className="pp-section">
                <h2>Cookies, analytics and your consent</h2>
                <p>
                  This website does not use advertising cookies. It stores your chosen colour theme
                  (light, dark or brand) and your analytics choice in your browser&apos;s local
                  storage so the site remembers them.
                </p>
                <p>
                  With your consent only, we use Google Analytics 4 to understand how the website is
                  used, for example which pages are visited and whether visitors use the call,
                  WhatsApp, directions or enquiry options. These analytics cookies are set only
                  after you click &ldquo;Accept&rdquo; on the cookie bar; if you click
                  &ldquo;Decline&rdquo; or make no choice, no analytics scripts are loaded and
                  nothing is tracked. We never send your name, phone number, email address or
                  message to Google Analytics.
                </p>
                <p>
                  In line with the Digital Personal Data Protection Act, 2023, your consent is free,
                  specific and can be withdrawn at any time using &ldquo;Cookie settings&rdquo; at
                  the bottom of every page. Your choice is remembered for six months, after which we
                  ask again.
                </p>
                <p>
                  The embedded Google Map on our Contact page is provided by Google and may set its
                  own cookies when it loads, under Google&apos;s privacy policy.
                </p>
              </section>

              <section id="your-rights" className="pp-section">
                <h2>Your rights</h2>
                <p>
                  You may ask to access, correct or delete the personal information we hold about
                  you, or withdraw consent you have given, subject to our legal obligations. Contact
                  us using the details below and we will respond within a reasonable time.
                </p>
              </section>

              <section id="contact-us" className="pp-section">
                <h2>Contact us</h2>
                <p>
                  For privacy questions or requests, contact ArrowFin at{' '}
                  <a href="mailto:arrowfin.chennai@gmail.com" className="pp-inline-link">
                    arrowfin.chennai@gmail.com
                  </a>{' '}
                  or{' '}
                  <a href="tel:+919345852029" className="pp-inline-link">
                    +91 93458 52029
                  </a>
                  , or visit us at 2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015, Tamil Nadu.
                </p>
              </section>

              <section id="changes-to-this-policy" className="pp-section">
                <h2>Changes to this policy</h2>
                <p>
                  We may update this policy from time to time. The latest version, with its date, is
                  always available on this page.
                </p>
              </section>
            </article>

            <aside className="pp-toc" aria-label="On this page">
              <div className="pp-toc-card">
                <h2 className="pp-toc-title">On this page</h2>
                <ol className="pp-toc-list">
                  {SECTIONS.map((section, index) => (
                    <li key={section.id}>
                      <button
                        type="button"
                        className={`pp-toc-link${activeSection === section.id ? ' is-active' : ''}`}
                        onClick={() => scrollToSection(section.id)}
                      >
                        <span className="pp-toc-num">{index + 1}.</span>
                        <span>{section.label}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
