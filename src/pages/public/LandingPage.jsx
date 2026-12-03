import {
  ArrowRight, BadgeCheck, BriefcaseBusiness, Building2, CheckCircle2, GraduationCap,
  LayoutGrid, LockKeyhole, Search, ShieldCheck, Sparkles,
} from 'lucide-react';
import { Button } from '../../ui.jsx';
import { Accordion } from '../../ui.jsx';
import { navigate } from '../../router.jsx';

const features = [
  { icon: Search, title: 'Find the right role', text: 'Search published teaching vacancies by subject, location, employment type and qualification.' },
  { icon: ShieldCheck, title: 'Verification first', text: 'Credentials are reviewed before applications reach colleges, so colleges can review qualifications alongside each application.' },
  { icon: BriefcaseBusiness, title: 'Track every application', text: 'Submit once, then follow your application from submission through to a hiring decision.' },
  { icon: Building2, title: 'A workspace for colleges', text: 'Publish vacancies, review verified candidates and manage hiring stages in one place.' },
];

const faqs = [
  { q: 'Do I need to be verified to browse vacancies?', a: 'No. Anyone with an account can browse vacancies and view full job details. Verification is only required before you submit an application.' },
  { q: 'What does verification involve?', a: 'You provide identity details, academic qualifications, teaching experience and supporting documents. An administrator reviews your evidence and records a decision.' },
  { q: 'How long does verification take?', a: 'Once submitted, your request enters the review queue. You can check its progress at any time in the verification center and will be notified when a decision is recorded.' },
  { q: 'Can colleges publish vacancies immediately?', a: 'New institutions must first submit supporting evidence for approval. While approval is pending, colleges can prepare draft vacancies but cannot publish them.' },
  { q: 'Are my documents visible to colleges?', a: 'No. Raw verification documents are restricted to the review team. Colleges only see the verification summary and the information you include in your application.' },
];

export default function LandingPage() {
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span className="eyebrow">Academic careers in Nepal</span>
            <h1>Find your place in teaching</h1>
            <p>Explore teaching roles at colleges across Nepal. Keep your qualifications, applications and hiring updates in one place.</p>
            <div className="hero-actions">
              <Button size="lg" variant="primary" onClick={() => navigate('/register')}>Find teaching jobs</Button>
              <Button size="lg" variant="secondary" icon={Building2} onClick={() => navigate('/register/college')}>Recruit educators</Button>
            </div>
            <div className="hero-trust">
              <span>Credential verification</span>
              <span>Private documents</span>
              <span>Teaching-focused roles</span>
            </div>
          </div>
          <div className="hero-panel" aria-label="Preview of available vacancies">
            <div className="row between"><h3>Teaching roles</h3><span className="small muted">Sample listings</span></div>
            <div className="mini-job"><strong>Lecturer, Computer Science</strong><span>Example College / Kathmandu / Full-time</span></div>
            <div className="mini-job"><strong>Assistant Professor, Mathematics</strong><span>Example College / Kathmandu / Full-time</span></div>
            <div className="mini-job"><strong>Part-time Instructor, English</strong><span>Example College / Kathmandu / Part-time</span></div>
            <div className="callout callout-info" style={{ margin: '14px 0 0', padding: '10px 12px' }}><ShieldCheck size={17} className="callout-icon" /><div className="callout-text"><strong>Verified applicants apply faster</strong><p>Your profile is reused across applications.</p></div></div>
          </div>
        </div>
      </section>

      <section className="public-section">
        <h2>A simpler way to find your next role</h2>
        <p>Find a vacancy, prepare your profile and keep track of each application.</p>
        <div className="grid-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div className="feature-card" key={title}><span className="feature-icon"><Icon size={21} /></span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>

      <section className="public-section" style={{ background: '#fff', maxWidth: 'none', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1180, margin: 'auto' }}>
          <div className="grid-2" style={{ alignItems: 'center', gap: 48 }}>
            <div>
              <span className="eyebrow" style={{ color: 'var(--blue)', borderColor: 'var(--border)', background: 'var(--blue-soft)' }}>How verification works</span>
              <h2 style={{ textAlign: 'left' }}>Your qualifications, ready for review</h2>
              <p style={{ textAlign: 'left', color: 'var(--muted)', lineHeight: 1.8 }}>Applicants complete a guided verification once. Administrators review the evidence and record a clear decision. Colleges then see a trustworthy summary with applications that are ready to assess.</p>
              <Button variant="navy" onClick={() => navigate('/how-it-works')}>See how it works</Button>
            </div>
            <div className="card card-pad">
              <div className="callout callout-success"><CheckCircle2 size={19} className="callout-icon" /><div className="callout-text"><strong>Verified</strong><p>Your credentials have been reviewed. You can apply.</p></div></div>
              <div className="callout callout-warning"><ShieldCheck size={19} className="callout-icon" /><div className="callout-text"><strong>Under review</strong><p>Browse freely while we check your evidence.</p></div></div>
              <div className="callout callout-info"><LockKeyhole size={19} className="callout-icon" /><div className="callout-text"><strong>Private by design</strong><p>Documents are never shown publicly.</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="public-section">
        <h2>Frequently asked questions</h2>
        <p>Everything you need to know before getting started.</p>
        <div className="faq-list"><Accordion items={faqs} /></div>
      </section>
    </>
  );
}
