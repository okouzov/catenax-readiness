"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import Image from "next/image";
import Link from "next/link";
import { db, isFirebaseConfigured } from "../lib/firebase";

const siteBasePath = process.env.NEXT_PUBLIC_SITE_BASE_PATH ?? "";
const assetPath = (path: string) => `${siteBasePath}${path}`;

const workPackages = [
  {
    number: "01",
    title: "Readiness & Opportunity",
    summary:
      "Identify where Catena-X could help your company and what data you already have to support a use case.",
    deliverable: "Initial readiness and opportunity assessment",
    details: [
      "Clarify the business goal and what a useful first step would look like.",
      "Review the company’s supply-chain position and fit within the Catena-X participant landscape.",
      "Review available product, supplier/customer, quality and traceability data.",
    ],
  },
  {
    number: "02",
    title: "Use Case Match",
    summary:
      "Match business priorities and data readiness to the Catena-X use cases with the strongest practical value.",
    deliverable: "Prioritised Catena-X use-case shortlist",
    details: [
      "Traceability and quality management",
      "Sustainability and CO₂ reporting",
      "Digital Product Passport readiness",
      "Supply-chain transparency",
      "Trusted partner data exchange",
    ],
  },
  {
    number: "03",
    title: "Data Quality & Gaps",
    summary:
      "Assess whether the data is complete, structured, standardised, usable and shareable.",
    deliverable: "Data Quality & Gaps Report with improvement recommendations",
    details: [
      "Review data completeness and ownership.",
      "Assess structure, format and standardisation.",
      "Derive concrete recommendations based on company targets and strategic plans.",
    ],
  },
  {
    number: "04",
    title: "Action Roadmap",
    summary:
      "Align business, data, technical and governance readiness into an immediate, practical plan.",
    deliverable: "Immediate Action Roadmap",
    details: [
      "Define immediate action items.",
      "Identify and mitigate risks and issues.",
      "Identify dependencies, responsibilities and milestones for a possible pilot.",
    ],
  },
  {
    number: "05",
    title: "Pilot Preparation",
    summary:
      "Define what a pilot would need before committing time, data or partners.",
    deliverable: "Pilot brief with scope, inputs and success criteria",
    details: [
      "Define the minimum dataset, technical setup and access permissions.",
      "Identify the partners and responsibilities needed for a pilot.",
      "Agree what to test and how to judge the result.",
    ],
  },
  {
    number: "06",
    title: "Pilot & Validation",
    summary:
      "If a pilot is agreed, test one selected data exchange and assess what it would take to put it into operation.",
    deliverable: "Pilot findings and recommended next steps",
    details: [
      "Test the selected exchange with the agreed data and partners.",
      "Review the results against the pilot’s success criteria.",
      "Record outstanding issues before any production rollout.",
    ],
  },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<
    "idle" | "success" | "error" | "config"
  >("idle");

  const emailIsValid = useMemo(
    () => email.length === 0 || emailPattern.test(email),
    [email],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitState("idle");
    setEmailTouched(true);

    if (!emailPattern.test(email)) return;

    if (!db || !isFirebaseConfigured) {
      setSubmitState("config");
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("website")) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "leads"), {
        fullName: String(data.get("fullName") || "").trim(),
        company: String(data.get("company") || "").trim(),
        email: email.trim().toLowerCase(),
        phone: String(data.get("phone") || "").trim(),
        jobTitle: String(data.get("jobTitle") || "").trim(),
        employees: String(data.get("employees") || ""),
        annualRevenue: String(data.get("annualRevenue") || ""),
        focusArea: String(data.get("focusArea") || ""),
        notes: String(data.get("notes") || "").trim(),
        consent: data.get("consent") === "on",
        source: "automotive-cluster-newsletter",
        status: "new",
        createdAt: serverTimestamp(),
      });
      form.reset();
      setEmail("");
      setEmailTouched(false);
      setSubmitState("success");
    } catch {
      setSubmitState("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="GATE Catena-X Readiness home">
          <span className="brand-logo brand-logo-gate">
            <Image
              src={assetPath("/gate-logo-transparent.png")}
              alt="GATE Institute"
              width={1300}
              height={736}
              priority
            />
          </span>
          <span className="brand-divider" />
          <span className="brand-logo brand-logo-catena">
            <Image
              src={assetPath("/catena-x-transparent.png")}
              alt="Catena-X Automotive Network"
              width={1206}
              height={330}
              priority
            />
          </span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav className={menuOpen ? "nav-open" : ""} aria-label="Main navigation">
          <a href="#opportunity" onClick={() => setMenuOpen(false)}>Opportunity</a>
          <a href="#journey" onClick={() => setMenuOpen(false)}>Readiness steps</a>
          <a href="#gate" onClick={() => setMenuOpen(false)}>About GATE</a>
          <a className="nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>
            Send an enquiry
          </a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="network-field" aria-hidden="true">
          <i className="node node-1" />
          <i className="node node-2" />
          <i className="node node-3" />
          <i className="node node-4" />
          <i className="node node-5" />
          <i className="link link-1" />
          <i className="link link-2" />
          <i className="link link-3" />
          <i className="link link-4" />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Catena-X readiness for Bulgarian automotive companies</p>
          <h1>
            Your route into Europe’s automotive <em>data ecosystem.</em>
          </h1>
          <p className="hero-lead">
            Talk to GATE Institute about what your company could do with Catena-X,
            which data you already have and what it would take to test a use case.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#contact">
              Send a general enquiry <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href="#journey">
              See the readiness steps <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <div className="readiness-orbit" aria-hidden="true">
          <div className="orbit-ring orbit-one" />
          <div className="orbit-ring orbit-two" />
          <div className="readiness-core">
            <span>Catena-X</span>
            <strong>Readiness</strong>
            <small>with GATE Institute</small>
          </div>
          <div className="orbit-chip orbit-chip-a">Use cases</div>
          <div className="orbit-chip orbit-chip-b">Data gaps</div>
          <div className="orbit-chip orbit-chip-c">Pilot planning</div>
        </div>
        <div className="hero-proof">
          <span>GATE Institute</span>
          <span>Automotive data spaces</span>
          <span>EDIH InnovationAmp</span>
        </div>
      </section>

      <section className="intake-notice" aria-label="Programme status">
        <div>
          <p>2026 Data Space Accelerator: applications closed</p>
          <span>GATE continues to accept general enquiries about Catena-X readiness.</span>
        </div>
        <a href="#contact">Contact GATE <span aria-hidden="true">→</span></a>
      </section>

      <section className="proposal-ribbon" aria-label="What to explore with GATE">
        <article>
          <span>01</span>
          <p>Understand what Catena-X means for your business.</p>
        </article>
        <article>
          <span>02</span>
          <p>Identify the data you have and what is missing.</p>
        </article>
        <article>
          <span>03</span>
          <p>Decide whether a small pilot makes sense and what it would require.</p>
        </article>
      </section>

      <section className="section opportunity" id="opportunity">
        <div className="section-heading" data-reveal>
          <p className="eyebrow">Why Catena-X</p>
          <h2>Data exchange is becoming a business capability.</h2>
          <p>
            Catena-X is the first open, collaborative data ecosystem designed for
            the automotive industry, enabling secure, sovereign and interoperable
            exchange across OEMs, suppliers, logistics providers and service partners.
          </p>
        </div>
        <div className="value-grid">
          {[
            ["01", "Traceability", "Follow parts, materials and events across multi-tier supply chains."],
            ["02", "Quality", "Exchange trusted data to detect issues earlier and resolve them faster."],
            ["03", "Sustainability", "Prepare for standardised CO₂ and Product Carbon Footprint reporting."],
            ["04", "Digital Product Passport", "Build the data foundation for product passport readiness."],
          ].map(([number, title, copy]) => (
            <article className="value-card" key={title} data-reveal>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
              <i aria-hidden="true">↗</i>
            </article>
          ))}
        </div>
        <div className="strategic-callout" data-reveal>
          <p>For automotive suppliers, Catena-X can open access to global supply chains, improve operational efficiency through trusted data exchange and strengthen competitiveness in the European automotive market.</p>
          <a href="https://catena-x.net/ecosystem/onboarding/" target="_blank" rel="noreferrer">
            See the official Catena-X onboarding guide ↗
          </a>
        </div>
      </section>

      <section className="section journey" id="journey">
        <div className="section-heading section-heading-light" data-reveal>
          <p className="eyebrow">The GATE readiness approach</p>
          <h2>Six steps from exploration to a possible pilot.</h2>
          <p>
            Start with your business priorities and available data. These steps show
            what a readiness engagement could cover. GATE and your company would
            agree the scope and terms separately before any work begins.
          </p>
        </div>
        <div className="journey-list">
          {workPackages.map((item, index) => (
            <details className="journey-item" key={item.number} open={index === 0} data-reveal>
              <summary>
                <span className="journey-number">{item.number}</span>
                <span className="journey-title">
                  <strong>{item.title}</strong>
                  <small>{item.summary}</small>
                </span>
                <span className="journey-toggle" aria-hidden="true">+</span>
              </summary>
              <div className="journey-detail">
                <ul>
                  {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
                <p><span>Deliverable</span>{item.deliverable}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="section programmes">
        <div className="programme-card innovation" data-reveal>
          <Image src={assetPath("/innovationamp-logo.png")} alt="InnovationAmp" width={400} height={120} />
          <div className="programme-kicker">Separate support route</div>
          <h2>Test before you invest.</h2>
          <p>
            Eligible SMEs can request a digital maturity assessment or discuss a
            Test Before Invest project covering data and AI. InnovationAmp confirms
            eligibility and scope before agreeing the service.
          </p>
          <a href="https://innovationamp.eu/en/easy-application/" target="_blank" rel="noreferrer">
            Check eligibility with InnovationAmp ↗
          </a>
        </div>
        <div className="programme-card accelerator" data-reveal>
          <div className="programme-kicker">2026 round · Applications closed</div>
          <h2>Data Space Accelerator</h2>
          <p>
            The 2026 study helped selected companies explore and validate industrial
            Catena-X use cases. This round is closed to new applicants. The GATE
            enquiry form is separate and does not apply for accelerator funding.
          </p>
          <a href="https://data-space-accelerator.com/" target="_blank" rel="noreferrer">
            Visit the official programme ↗
          </a>
        </div>
      </section>

      <section className="section gate-section" id="gate">
        <div className="gate-mark" data-reveal>
          <Image
            src={assetPath("/gate-logo-transparent.png")}
            alt="GATE Institute"
            width={1300}
            height={736}
          />
          <span>Sofia University “St. Kliment Ohridski”</span>
        </div>
        <div className="gate-copy" data-reveal>
          <p className="eyebrow">Your readiness partner</p>
          <h2>Research excellence, translated into implementation.</h2>
          <p>
            GATE (Big Data for Smart Society Institute) is a leading Bulgarian
            research and innovation institute focused on advanced artificial
            intelligence, big data and data spaces through applied research,
            technology development and European collaborative projects.
          </p>
          <div className="gate-points">
            <div>
              <strong>Data-space expertise</strong>
              <p>Readiness assessment, governance, semantic interoperability and integration into European ecosystems including Catena-X and the European Health Data Space.</p>
            </div>
            <div>
              <strong>Trusted innovation partner</strong>
              <p>Practical implementation for industry and the public sector, accelerating digital transformation, data sharing and participation in European data ecosystems.</p>
            </div>
          </div>
          <a className="text-link dark" href="https://www.gate-ai.eu/en/home/" target="_blank" rel="noreferrer">
            Learn more about GATE ↗
          </a>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-intro" data-reveal>
          <p className="eyebrow">Start the conversation</p>
          <h2>What would you like to explore with GATE?</h2>
          <p>
            Tell us about your goals, data or a possible Catena-X use case.
            This is a general enquiry, not an application to the Data Space
            Accelerator or a request for funding.
          </p>
          <div className="contact-assurances">
            <span><i>✓</i> No-obligation initial conversation</span>
            <span><i>✓</i> Discussion of use cases and data readiness</span>
            <span><i>✓</i> Scope agreed before any work begins</span>
          </div>
        </div>

        <form className="lead-form" onSubmit={handleSubmit} data-reveal>
          <div className="form-topline">
            <span>General Catena-X enquiry</span>
            <small>Fields marked * are required</small>
          </div>
          <p className="form-context">Company size and revenue ranges help GATE understand your context. They are not eligibility checks for this enquiry.</p>
          <div className="form-grid">
            <label>
              <span>Full name *</span>
              <input name="fullName" type="text" autoComplete="name" required minLength={2} maxLength={100} placeholder="Your name" />
            </label>
            <label>
              <span>Company *</span>
              <input name="company" type="text" autoComplete="organization" required minLength={2} maxLength={120} placeholder="Company name" />
            </label>
            <label className={!emailIsValid && emailTouched ? "field-error" : ""}>
              <span>Business email *</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                maxLength={160}
                aria-invalid={!emailIsValid && emailTouched}
                aria-describedby="email-error"
                onChange={(event) => setEmail(event.target.value)}
                onBlur={() => setEmailTouched(true)}
                placeholder="name@company.com"
              />
              <small id="email-error" role="alert">
                {!emailIsValid && emailTouched ? "Please enter a valid email address." : ""}
              </small>
            </label>
            <label>
              <span>Phone</span>
              <input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="+359 ..." />
            </label>
            <label>
              <span>Role / job title</span>
              <input name="jobTitle" type="text" autoComplete="organization-title" maxLength={100} placeholder="e.g. Operations Director" />
            </label>
            <label>
              <span>Company size *</span>
              <select name="employees" required defaultValue="">
                <option value="" disabled>Select employees</option>
                <option value="1-10">1–10</option>
                <option value="11-49">11–49</option>
                <option value="50-247">50–247</option>
                <option value="248+">248+</option>
              </select>
            </label>
            <label>
              <span>Annual revenue *</span>
              <select name="annualRevenue" required defaultValue="">
                <option value="" disabled>Select revenue</option>
                <option value="under-500k">Under €500K</option>
                <option value="500k-10m">€500K–€10M</option>
                <option value="10m-50m">€10M–€50M</option>
                <option value="over-50m">Over €50M</option>
              </select>
            </label>
            <label>
              <span>Primary area of interest *</span>
              <select name="focusArea" required defaultValue="">
                <option value="" disabled>Select an area</option>
                <option value="traceability">Traceability</option>
                <option value="quality">Quality management</option>
                <option value="sustainability">Sustainability / CO₂ reporting</option>
                <option value="dpp">Digital Product Passport</option>
                <option value="supply-chain">Supply-chain transparency</option>
                <option value="partner-exchange">Trusted partner data exchange</option>
                <option value="not-sure">Not sure yet</option>
              </select>
            </label>
            <label className="form-wide">
              <span>What would you like to explore?</span>
              <textarea name="notes" rows={4} maxLength={1500} placeholder="Tell us briefly about your goals or current challenge. Do not include confidential data." />
            </label>
            <label className="honeypot" aria-hidden="true">
              Website
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <label className="consent">
            <input name="consent" type="checkbox" required />
            <span>
              I consent to GATE using these details to respond to my enquiry. See GATE’s{" "}
              <a href="https://www.gate-ai.eu/en/privacy-policy/" target="_blank" rel="noopener noreferrer">privacy policy</a>.
            </span>
          </label>
          <button className="submit-button" type="submit" disabled={submitting}>
            <span>{submitting ? "Sending…" : "Send enquiry to GATE"}</span>
            <i aria-hidden="true">↗</i>
          </button>
          <div className={`form-message ${submitState}`} role="status" aria-live="polite">
            {submitState === "success" && "Thank you. Your enquiry has been sent to GATE."}
            {submitState === "error" && "We could not send your details just now. Please try again in a moment."}
            {submitState === "config" && (
              <>The form is temporarily unavailable. Please <a href="https://www.gate-ai.eu/en/contacts/" target="_blank" rel="noreferrer">contact GATE directly</a>.</>
            )}
          </div>
        </form>
      </section>

      <footer>
        <div className="footer-logos">
          <Image src={assetPath("/gate-logo-transparent.png")} alt="GATE Institute" width={1300} height={736} />
          <Image src={assetPath("/catena-x-transparent.png")} alt="Catena-X Automotive Network" width={1206} height={330} />
          <Image src={assetPath("/innovationamp-logo.png")} alt="InnovationAmp" width={400} height={120} />
          <Image src={assetPath("/smart-growth-program.png")} alt="Science and Education for Smart Growth Operational Programme" width={500} height={150} />
          <Image src={assetPath("/eu-funded.png")} alt="Funded by the European Union" width={500} height={100} />
        </div>
        <div className="footer-copy">
          <p>Catena-X Readiness Service for Bulgarian automotive companies.</p>
          <span>© {new Date().getFullYear()} GATE Institute</span>
        </div>
        <div className="footer-links">
          <Link href="/submissions">Review submissions</Link>
          <a href="https://catena-x.net/" target="_blank" rel="noreferrer">Catena-X</a>
          <a href="https://data-space-accelerator.com/" target="_blank" rel="noreferrer">Data Space Accelerator</a>
          <a href="https://www.gate-ai.eu/en/home/" target="_blank" rel="noreferrer">GATE</a>
        </div>
      </footer>
    </main>
  );
}
