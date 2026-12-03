import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, FileText, ShieldCheck } from 'lucide-react';
import {
  Button, Callout, Card, CardHeader, Field, FileUpload, InfoRow, Modal, SectionTitle,
  TextArea,
} from '../../ui.jsx';
import { useApp } from '../../store.jsx';
import { useRoute, navigate } from '../../router.jsx';

export default function ApplyPage() {
  const { parts } = useRoute();
  const id = parts[2];
  const { vacancies, users, applications, currentUser, submitApplication, toast } = useApp();
  const vacancy = vacancies.find((v) => v.id === id);
  const college = users.find((u) => u.id === vacancy?.collegeId);
  const existing = applications.find((a) => a.vacancyId === id && a.applicantId === currentUser?.id);
  const [cover, setCover] = useState('');
  const [cv, setCv] = useState(currentUser.cv || '');
  const [answers, setAnswers] = useState({});
  const [review, setReview] = useState(false);
  const [error, setError] = useState('');

  if (!vacancy) return <Callout tone="danger" title="Vacancy not found" action={<Button variant="secondary" onClick={() => navigate('/app/jobs')}>Back to jobs</Button>}>This listing is no longer available.</Callout>;
  if (currentUser.verificationStatus !== 'verified') return (
    <Callout tone="warning" icon={ShieldCheck} title="Verification required" action={<Button onClick={() => navigate('/app/verification')}>Go to verification</Button>}>
      Only actively verified applicants can submit an application. You can still view the full vacancy details.
    </Callout>
  );
  if (existing) return (
    <Callout tone="success" icon={CheckCircle2} title="You have already applied" action={<Button onClick={() => navigate(`/app/applications/${existing.id}`)}>View application</Button>}>
      Your application for {vacancy.title} was submitted. View it to see the latest status.
    </Callout>
  );

  const submit = () => {
    if (!cv) { setError('Attach your CV before submitting.'); setReview(false); return; }
    const payload = {
      vacancyId: vacancy.id, applicantId: currentUser.id, coverLetter: cover, cv,
      answers: (vacancy.questions || []).map((q) => ({ question: q.label, answer: answers[q.id] || '' })),
    };
    const invalid = payload.answers.some((a, i) => vacancy.questions[i].required && !a.answer.trim());
    if (invalid) { setError('Answer all required questions before submitting.'); setReview(false); return; }
    const appId = submitApplication(payload);
    setReview(false);
    navigate(`/app/applications/${appId}`);
  };

  return (
    <div style={{ maxWidth: 880 }}>
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate(`/app/jobs/${vacancy.id}`)} style={{ marginBottom: 12 }}>Back to vacancy</Button>
      <SectionTitle title={`Apply for ${vacancy.title}`} subtitle={`${college?.name || 'Institution'} / ${vacancy.location}`} />
      {error && <Callout tone="danger" title="Please check your application">{error}</Callout>}
      <Callout tone="success" icon={ShieldCheck} title="Your verified profile is prefilled">We reuse the details you already supplied, no need to repeat them.</Callout>
      <Card>
        <CardHeader title="Applicant details" subtitle="Taken from your verified profile" icon={FileText} />
        <div className="card-pad grid-2">
          <InfoRow label="Full name">{currentUser.name}</InfoRow>
          <InfoRow label="Email">{currentUser.email}</InfoRow>
          <InfoRow label="Phone">{currentUser.phone || 'Not provided'}</InfoRow>
          <InfoRow label="Verification"><strong className="text-green">Verified</strong></InfoRow>
        </div>
      </Card>
      <Card style={{ marginTop: 16 }}>
        <CardHeader title="Application materials" subtitle="Tailor these to the role" icon={FileText} />
        <div className="card-pad stack">
          <Field label="CV / résumé" hint="Use your saved CV or upload a new one for this application." required>
            {currentUser.cv && <div className="row" style={{ marginBottom: 10 }}><span className="badge badge-blue"><FileText size={13} /> {currentUser.cv}</span><Button size="sm" variant="ghost" onClick={() => setCv('')}>Upload a different CV</Button></div>}
            {!cv && <FileUpload label="Upload CV" accept=".pdf,.doc,.docx" value="" onChange={setCv} />}
          </Field>
          <Field label="Cover letter" hint="Optional, but a short note makes your application stronger." htmlFor="cover">
            <TextArea id="cover" rows={7} value={cover} onChange={(e) => setCover(e.target.value)} placeholder="Explain why this role fits your experience and teaching approach" />
          </Field>
        </div>
      </Card>
      {(vacancy.questions || []).length > 0 && <Card style={{ marginTop: 16 }}>
        <CardHeader title="Vacancy-specific questions" subtitle="Answer the questions set by the institution" icon={FileText} />
        <div className="card-pad stack">
          {vacancy.questions.map((q, i) => <Field key={q.id} label={`${i + 1}. ${q.label}`} required={q.required} htmlFor={`q-${q.id}`}><TextArea id={`q-${q.id}`} rows={3} value={answers[q.id] || ''} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))} /></Field>)}
        </div>
      </Card>}
      <div className="row" style={{ marginTop: 20, justifyContent: 'flex-end' }}>
        <Button variant="secondary" onClick={() => navigate(`/app/jobs/${vacancy.id}`)}>Cancel</Button>
        <Button icon={Eye} onClick={() => setReview(true)}>Review application</Button>
      </div>
      <Modal open={review} onClose={() => setReview(false)} title="Review your application" subtitle="Check everything before you submit." size="lg" footer={<><Button variant="secondary" onClick={() => setReview(false)}>Keep editing</Button><Button icon={CheckCircle2} onClick={submit}>Submit application</Button></>}>
        <div className="grid-2">
          <InfoRow label="Vacancy">{vacancy.title}</InfoRow><InfoRow label="Institution">{college?.name}</InfoRow>
          <InfoRow label="Applicant">{currentUser.name}</InfoRow><InfoRow label="CV">{cv}</InfoRow>
        </div>
        <div className="divider" />
        <h3 style={{ fontSize: 14 }}>Cover letter</h3><p className="muted small">{cover || 'No cover letter supplied.'}</p>
        {(vacancy.questions || []).map((q) => <div key={q.id} style={{ marginTop: 12 }}><h3 style={{ fontSize: 14 }}>{q.label}</h3><p className="muted small">{answers[q.id] || 'No answer supplied.'}</p></div>)}
        <div className="callout callout-success" style={{ marginTop: 18 }}><ShieldCheck size={18} className="callout-icon" /><div className="callout-text"><strong>Ready to submit</strong><p>Your verified profile will be shared with the institution.</p></div></div>
      </Modal>
    </div>
  );
}
