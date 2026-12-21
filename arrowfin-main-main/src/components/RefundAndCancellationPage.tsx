import { ChevronRight, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import './PrivacyPolicyPage.css';

export interface RefundAndCancellationPageProps {
  onGoHome: () => void;
}

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'cancelling-before-we-pay', label: 'Cancelling before we pay' },
  { id: 'after-the-payment-is-made', label: 'After the payment is made' },
  { id: 'failed-or-pending-payments', label: 'Failed or pending payments' },
  { id: 'our-service-charge', label: 'Our service charge' },
  { id: 'how-to-ask-for-help', label: 'How to ask for help' },
] as const;

export function RefundAndCancellationPage({ onGoHome }: RefundAndCancellationPageProps) {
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
      <section className="pp-hero" aria-label="Refund & Cancellation">
        <div className="pp-hero-inner">
          <div className="pp-hero-copy">
            <nav className="pp-breadcrumb" aria-label="Breadcrumb">
              <button type="button" onClick={onGoHome}>
                Home
              </button>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">Refund &amp; Cancellation</span>
            </nav>

            <span className="pp-eyebrow">
              <span className="pp-eyebrow-line" aria-hidden="true" />
              LEGAL
            </span>
            <h1>Refund &amp; Cancellation</h1>
            <p className="pp-hero-lead">
              What happens if a payment fails, is delayed or needs to be cancelled.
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
              <p className="pp-updated">Last updated: 13 December 2026</p>

              <section id="overview" className="pp-section">
                <h2>Overview</h2>
                <p>
                  ArrowFin pays bills on your behalf to the biller, bank or service provider you
                  choose (for example an electricity board, card issuer, insurer, lender or school).
                  This page explains how cancellations and refunds work. Our service charge is
                  always shown to you in writing before we pay.
                </p>
              </section>

              <section id="cancelling-before-we-pay" className="pp-section">
                <h2>Cancelling before we pay</h2>
                <p>
                  You can cancel at any time before we make the payment. Nothing is charged for a
                  payment that has not been made, and any amount you have handed over for it is
                  returned to you.
                </p>
              </section>

              <section id="after-the-payment-is-made" className="pp-section">
                <h2>After the payment is made</h2>
                <p>
                  Once a payment has been made to the biller or bank, ArrowFin cannot reverse it.
                  Refunds for an amount already received by a biller (for example an excess payment
                  or a payment to the wrong account number given by you) are handled by that biller
                  under its own rules. We will help you contact them and share the receipt and
                  transaction reference.
                </p>
              </section>

              <section id="failed-or-pending-payments" className="pp-section">
                <h2>Failed or pending payments</h2>
                <ul className="pp-list">
                  <li>
                    If a payment fails, we tell you straight away and either retry with your consent
                    or return the amount.
                  </li>
                  <li>
                    If a payment is pending, the final status and any automatic reversal follow the
                    biller&apos;s or bank&apos;s processing time. We keep you informed and share the
                    reference number.
                  </li>
                  <li>Please keep your receipt until the payment shows on your bill or account.</li>
                </ul>
              </section>

              <section id="our-service-charge" className="pp-section">
                <h2>Our service charge</h2>
                <p>
                  Where a service charge applies, it is disclosed in writing before we pay. If a
                  payment fails because of an error on our side, the service charge for it is
                  refunded.
                </p>
              </section>

              <section id="how-to-ask-for-help" className="pp-section">
                <h2>How to ask for help</h2>
                <p>
                  Visit us at 2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015, Tamil Nadu, call{' '}
                  <a href="tel:+919345852029" className="pp-inline-link">
                    +91 93458 52029
                  </a>{' '}
                  or email{' '}
                  <a href="mailto:arrowfin.chennai@gmail.com" className="pp-inline-link">
                    arrowfin.chennai@gmail.com
                  </a>{' '}
                  with your receipt or transaction reference. If you are not satisfied with our
                  response, see our Grievance Redressal page.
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
