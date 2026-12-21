import { ChevronRight, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import './PrivacyPolicyPage.css';

export interface GrievanceRedressalPageProps {
  onGoHome: () => void;
}

const SECTIONS = [
  { id: 'our-promise', label: 'Our promise' },
  { id: 'step-1-talk-to-us', label: 'Step 1: Talk to us' },
  { id: 'step-2-grievance-redressal-officer', label: 'Step 2: Grievance Redressal Officer' },
  { id: 'complaints-about-a-biller-or-bank', label: 'Complaints about a biller or bank' },
  { id: 'stay-safe', label: 'Stay safe' },
] as const;

export function GrievanceRedressalPage({ onGoHome }: GrievanceRedressalPageProps) {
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
      <section className="pp-hero" aria-label="Grievance Redressal">
        <div className="pp-hero-inner">
          <div className="pp-hero-copy">
            <nav className="pp-breadcrumb" aria-label="Breadcrumb">
              <button type="button" onClick={onGoHome}>
                Home
              </button>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">Grievance Redressal</span>
            </nav>

            <span className="pp-eyebrow">
              <span className="pp-eyebrow-line" aria-hidden="true" />
              LEGAL
            </span>
            <h1>Grievance Redressal</h1>
            <p className="pp-hero-lead">
              If something has gone wrong, we want to hear about it and put it right.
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

              <section id="our-promise" className="pp-section">
                <h2>Our promise</h2>
                <p>
                  Every complaint is taken seriously, handled politely and kept confidential. We
                  will listen, explain clearly what happened and tell you what we will do next.
                </p>
              </section>

              <section id="step-1-talk-to-us" className="pp-section">
                <h2>Step 1: Talk to us</h2>
                <p>
                  Call{' '}
                  <a href="tel:+919345852029" className="pp-inline-link">
                    +91 93458 52029
                  </a>
                  , email{' '}
                  <a href="mailto:arrowfin.chennai@gmail.com" className="pp-inline-link">
                    arrowfin.chennai@gmail.com
                  </a>{' '}
                  or visit us at 2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015, Tamil Nadu.
                  Please share your name, mobile number, the date of the transaction and your
                  receipt or reference number. Most concerns are resolved at this stage.
                </p>
              </section>

              <section id="step-2-grievance-redressal-officer" className="pp-section">
                <h2>Step 2: Grievance Redressal Officer</h2>
                <p>
                  If you are not satisfied with the response, write to our Grievance Redressal
                  Officer: R. Sakthivel (Proprietor), phone{' '}
                  <a href="tel:+919345852029" className="pp-inline-link">
                    +91 93458 52029
                  </a>
                  , email{' '}
                  <a href="mailto:arrowfin.chennai@gmail.com" className="pp-inline-link">
                    arrowfin.chennai@gmail.com
                  </a>
                  . We aim to reply within as soon as possible.
                </p>
              </section>

              <section id="complaints-about-a-biller-or-bank" className="pp-section">
                <h2>Complaints about a biller or bank</h2>
                <p>
                  Questions about the bill amount, account status or a refund already received by a
                  biller or bank are decided by that organisation. We will help you raise the issue
                  with them and share all the payment details you need.
                </p>
              </section>

              <section id="stay-safe" className="pp-section">
                <h2>Stay safe</h2>
                <p>
                  ArrowFin will never ask for your OTP, PIN or CVV. If anyone contacts you claiming
                  to be from ArrowFin and asks for these, do not share them, and please let us know.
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
