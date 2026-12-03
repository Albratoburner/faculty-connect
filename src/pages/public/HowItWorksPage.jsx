import { ArrowRight, Building2, CheckCircle2, ClipboardList, Search, ShieldCheck } from 'lucide-react';
import { Button } from '../../ui.jsx';
import { navigate } from '../../router.jsx';

const steps = [
  { icon: Search, title: 'Create an account and explore', text: 'Register as an applicant or a college. Browse published vacancies, filter by subject and location, and open any job to see the full details.' },
  { icon: ShieldCheck, title: 'Complete verification', text: 'Applicants submit identity details, academic qualifications, experience and documents through a guided, resumable form. Administrators review and record a decision.' },
  { icon: ClipboardList, title: 'Apply and track', text: 'Once verified, reuse your profile to apply. Add a cover letter and answer any vacancy-specific questions, then follow every status change in My applications.' },
  { icon: Building2, title: 'Recruit with confidence', text: 'Colleges get approved, publish vacancies, review verified candidates, shortlist, interview and record the final hiring outcome.' },
  { icon: CheckCircle2, title: 'Decisions are transparent', text: 'Applicants see timelines, interview details and outcomes. Administrators maintain an audit history of every review decision.' },
];

export default function HowItWorksPage() {
  return (
    <div className="public-section" style={{ paddingTop: 56 }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h1 style={{ fontSize: 36 }}>How FacultyConnect works</h1>
        <p style={{ color: 'var(--muted)', maxWidth: 620, margin: '12px auto 0' }}>A simple path from browsing to hiring, with verification at the centre.</p>
      </div>
      <div style={{ maxWidth: 760, margin: 'auto' }}>
        {steps.map((s, i) => (
          <div className="how-step" key={s.title}>
            <span className="how-num">{i + 1}</span>
            <div className="card card-pad"><s.icon size={20} color="var(--blue)" style={{ marginBottom: 8 }} /><h3>{s.title}</h3><p>{s.text}</p></div>
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Button size="lg" onClick={() => navigate('/register')}>Get started</Button>
      </div>
    </div>
  );
}
