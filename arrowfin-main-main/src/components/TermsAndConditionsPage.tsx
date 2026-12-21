import { ChevronRight, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import './PrivacyPolicyPage.css';

export interface TermsAndConditionsPageProps {
  onGoHome: () => void;
}

const SECTIONS = [
  { id: 'about-these-terms', label: 'About these terms' },
  { id: 'website-information', label: 'Website information' },
  { id: 'charges-and-written-terms', label: 'Charges and written terms' },
  { id: 'eligibility-and-assessment', label: 'Eligibility and assessment' },
  { id: 'third-party-portals-and-services', label: 'Third-party portals and services' },
  { id: 'your-responsibilities', label: 'Your responsibilities' },
  { id: 'limitation-of-liability', label: 'Limitation of liability' },
  { id: 'governing-law', label: 'Governing law' },
  { id: 'contact-us', label: 'Contact us' },
] as const;

export function TermsAndConditionsPage({ onGoHome }: TermsAndConditionsPageProps) {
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
      <section className="pp-hero" aria-label="Terms & Conditions">
        <div className="pp-hero-inner">
          <div className="pp-hero-copy">
            <nav className="pp-breadcrumb" aria-label="Breadcrumb">
              <button type="button" onClick={onGoHome}>
                Home
              </button>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">Terms &amp; Conditions</span>
            </nav>

            <span className="pp-eyebrow">
              <span className="pp-eyebrow-line" aria-hidden="true" />
              LEGAL
            </span>
            <h1>Terms &amp; Conditions</h1>
            <p className="pp-hero-lead">
              The terms that apply when you use this website and our services.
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

              <section id="about-these-terms" className="pp-section">
                <h2>About these terms</h2>
                <p>
                  These terms apply to your use of this website, operated by ArrowFin, 2nd Floor,
                  Jeenis Road, Saidapet, Chennai – 600 015, Tamil Nadu. By using the website you
                  agree to them. Specific services are also governed by the written terms you
                  receive and sign at the time of the service.
                </p>
              </section>

              <section id="website-information" className="pp-section">
                <h2>Website information</h2>
                <p>
                  Content on this website is general information about our services. It is not an
                  offer, a commitment to lend or a guarantee of approval, and it is not financial or
                  investment advice. We aim to keep it accurate and up to date, but it may change
                  without notice.
                </p>
              </section>

              <section id="charges-and-written-terms" className="pp-section">
                <h2>Charges and written terms</h2>
                <p>
                  Service charges, interest and fees are disclosed upfront in writing before any
                  transaction. This website does not publish rates; please contact us for current
                  information. Always read your written terms carefully before signing.
                </p>
              </section>

              <section id="eligibility-and-assessment" className="pp-section">
                <h2>Eligibility and assessment</h2>
                <ul className="pp-list">
                  <li>
                    Gold loans are subject to assessment, documentation and applicable law; approval
                    is not guaranteed.
                  </li>
                  <li>
                    Spot cash from credit cards is available only to the card holder, present in
                    person with original photo ID. Charges are shown before processing.
                  </li>
                  <li>
                    Your card issuer&apos;s own terms, interest and fees continue to apply to your
                    card account.
                  </li>
                </ul>
              </section>

              <section id="third-party-portals-and-services" className="pp-section">
                <h2>Third-party portals and services</h2>
                <p>
                  For bill payments and bookings we provide assistance only, using the official
                  portals of the relevant providers (for example IRCTC or TTD). We are not
                  affiliated with these providers; their availability, rules, fees and refund
                  policies apply. Links to third-party websites are provided for convenience only.
                </p>
              </section>

              <section id="your-responsibilities" className="pp-section">
                <h2>Your responsibilities</h2>
                <p>
                  Please give us accurate information and genuine documents. Never share your CVV,
                  PIN or OTP with anyone, including anyone claiming to represent ArrowFin.
                </p>
              </section>

              <section id="limitation-of-liability" className="pp-section">
                <h2>Limitation of liability</h2>
                <p>
                  To the extent permitted by law, ArrowFin is not liable for losses arising from use
                  of this website, from delays or decisions of banks, portals or other third
                  parties, or from information you provide incorrectly.
                </p>
              </section>

              <section id="governing-law" className="pp-section">
                <h2>Governing law</h2>
                <p>
                  These terms are governed by the laws of India. Courts in Chennai, Tamil Nadu shall
                  have jurisdiction.
                </p>
              </section>

              <section id="contact-us" className="pp-section">
                <h2>Contact us</h2>
                <p>
                  Questions about these terms? Contact ArrowFin at{' '}
                  <a href="mailto:arrowfin.chennai@gmail.com" className="pp-inline-link">
                    arrowfin.chennai@gmail.com
                  </a>{' '}
                  or{' '}
                  <a href="tel:+919345852029" className="pp-inline-link">
                    +91 93458 52029
                  </a>
                  .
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
