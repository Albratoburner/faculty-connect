import { useState } from 'react';
import {
  ArrowLeft, BriefcaseBusiness, CalendarDays, CheckCircle2, FileText,
  GraduationCap, Mail, MapPin, Phone, ShieldCheck, UserRound, XCircle,
} from 'lucide-react';
import {
  Avatar, Breadcrumb, Button, Callout, Card, CardHeader, ConfirmDialog, Field, InfoRow,
  Modal, Select, StatusPill, TextArea, TextInput, Timeline,
} from '../../ui.jsx';
import { useApp, dateLabel, dateTimeLabel } from '../../store.jsx';
import { useRoute, navigate } from '../../router.jsx';

export default function CandidateDetailsPage({ id: propId = null }) {
  const { parts } = useRoute();
  const { currentUser, vacancies, applications, users, verifications, updateApplicationStatus } = useApp();
  const resolvedId = propId || (parts[1] === 'college' && parts[2] === 'applicants' ? parts[3] : null);
  const app = applications.find((a) => a.id === resolvedId && vacancies.some((v) => v.id === a.vacancyId && v.collegeId === currentUser.id));
  const [confirmAction, setConfirmAction] = useState(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [interviewDraft, setInterviewDraft] = useState({ date: '', mode: 'Video call', details: '' });
  const [interview, setInterview] = useState(null);
  const [interviewError, setInterviewError] = useState('');

  if (!app) return (
    <Callout tone="danger" title="Candidate not found" action={<Button variant="secondary" onClick={() => navigate('/app/college/applicants')}>Back to applicants</Button>}>
      This application does not exist or does not belong to your institution.
    </Callout>
  );

  const vacancy = vacancies.find((v) => v.id === app.vacancyId);
  const applicant = users.find((u) => u.id === app.applicantId);
  const verification = verifications.find((v) => v.applicantId === app.applicantId);
  const verificationStatus = verification?.status || 'none';
  const closed = ['Selected', 'Not selected', 'Withdrawn'].includes(app.status);

  const confirmConfig = {
    shortlist: {
      title: 'Shortlist this candidate?',
      message: `${applicant?.name || 'The candidate'} will move to the shortlist stage and will be notified of the update.`,
      confirmLabel: 'Shortlist',
      onConfirm: (note) => updateApplicationStatus(app.id, 'Shortlisted', note),
    },
    interview: {
      title: 'Confirm this interview?',
      message: `The interview details will be shared with ${applicant?.name || 'the candidate'}.`,
      confirmLabel: 'Schedule interview',
      onConfirm: (note) => updateApplicationStatus(app.id, 'Interview', note || 'Interview scheduled.', interview),
    },
    select: {
      title: 'Select this candidate?',
      message: `${applicant?.name || 'The candidate'} will be marked as selected for ${vacancy?.title || 'this vacancy'}.`,
      confirmLabel: 'Select candidate',
      onConfirm: (note) => updateApplicationStatus(app.id, 'Selected', note),
    },
    reject: {
      title: 'Mark as not selected?',
      message: `${applicant?.name || 'The candidate'} will be told that the college has moved forward with other candidates.`,
      confirmLabel: 'Not selected',
      destructive: true,
      requireReason: true,
      reasonLabel: 'Note for the decision',
      onConfirm: (note) => updateApplicationStatus(app.id, 'Not selected', note),
    },
  }[confirmAction || 'shortlist'];

  const continueToConfirm = () => {
    if (!interviewDraft.date) { setInterviewError('Choose a date and time for the interview.'); return; }
    setInterview({
      date: new Date(interviewDraft.date).toISOString(),
      mode: interviewDraft.mode,
      details: interviewDraft.details.trim(),
    });
    setScheduleOpen(false);
    setConfirmAction('interview');
  };

  return (
    <div style={{ maxWidth: 1100 }}>
      <Breadcrumb items={[{ label: 'Applicants', onClick: () => navigate('/app/college/applicants') }, { label: applicant?.name || 'Candidate' }]} />
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/app/college/applicants')} style={{ marginBottom: 12 }}>Back to applicants</Button>
      <div className="row between row-wrap" style={{ marginBottom: 18 }}>
        <div className="row">
          <Avatar name={applicant?.name} size="lg" />
          <div><h1 style={{ fontSize: 25, marginBottom: 4 }}>{applicant?.name || 'Candidate'}</h1><p className="muted" style={{ margin: 0 }}>{applicant?.headline || 'Applicant'} / Applied for {vacancy?.title || 'a vacancy'}</p></div>
        </div>
        <StatusPill status={app.status} />
      </div>
      {app.interview && <Callout tone="info" icon={CalendarDays} title={`Interview, ${dateTimeLabel(app.interview.date)}`}>
        {app.interview.mode} / {app.interview.details || 'Details will be shared before the interview.'}
      </Callout>}

      <div className="detail-layout">
        <div className="stack">
          <Card className="detail-card">
            <CardHeader title="Professional profile" subtitle="Information shared by the applicant" icon={UserRound} />
            <p className="muted" style={{ fontSize: 13.5 }}>{applicant?.summary || 'No professional summary provided.'}</p>
            {(applicant?.subjects || []).length > 0 && <div className="row row-wrap" style={{ gap: 6, marginTop: 12 }}>
              {applicant.subjects.map((s) => <span className="badge badge-blue" key={s}><GraduationCap size={12} />{s}</span>)}
            </div>}
            <div className="divider" />
            <div className="grid-2">
              <InfoRow label="Email"><span className="row" style={{ gap: 5 }}><Mail size={14} />{applicant?.email || 'Not provided'}</span></InfoRow>
              <InfoRow label="Phone"><span className="row" style={{ gap: 5 }}><Phone size={14} />{applicant?.phone || 'Not provided'}</span></InfoRow>
              <InfoRow label="Location"><span className="row" style={{ gap: 5 }}><MapPin size={14} />{applicant?.location || 'Not provided'}</span></InfoRow>
              <InfoRow label="Preferred contact">{applicant?.contactPref || 'Email'}</InfoRow>
            </div>
          </Card>
          <Card className="detail-card">
            <CardHeader title="Education" subtitle="Highest qualification listed first" icon={GraduationCap} />
            {(applicant?.education || []).length ? <ul>{applicant.education.map((e) => <li key={e.id}>{e.degree} / {e.school} / {e.year}{e.result ? ` / ${e.result}` : ''}</li>)}</ul> : <p className="muted small">No education details provided.</p>}
          </Card>
          <Card className="detail-card">
            <CardHeader title="Teaching experience" icon={BriefcaseBusiness} />
            {(applicant?.experience || []).length ? <ul>{applicant.experience.map((x) => <li key={x.id}>{x.role}, {x.org} / {x.period}{x.detail ? ` / ${x.detail}` : ''}</li>)}</ul> : <p className="muted small">No teaching experience listed.</p>}
          </Card>
          <Card className="detail-card">
            <CardHeader title="Application materials" subtitle="Submitted for this vacancy" icon={FileText} />
            <div className="grid-2">
              <InfoRow label="CV">{app.cv || 'Not attached'}</InfoRow>
              <InfoRow label="Submitted on">{dateTimeLabel(app.submittedAt)}</InfoRow>
              <InfoRow label="Vacancy">{vacancy?.title || 'Not provided'}</InfoRow>
              <InfoRow label="Hiring stage"><StatusPill status={app.status} /></InfoRow>
            </div>
            <div className="divider" />
            <h3 style={{ fontSize: 14 }}>Cover letter</h3><p className="muted small">{app.coverLetter || 'No cover letter supplied.'}</p>
            {(app.answers || []).map((a, i) => <div key={i} style={{ marginTop: 12 }}><h3 style={{ fontSize: 14 }}>{a.question}</h3><p className="muted small">{a.answer || 'No answer supplied.'}</p></div>)}
          </Card>
          <Card className="card-pad"><h3>Application timeline</h3><Timeline items={app.timeline} /></Card>
        </div>
        <aside className="stack">
          <Card className="side-card">
            <CardHeader title="Verification summary" icon={ShieldCheck} />
            <InfoRow label="Status"><StatusPill status={verificationStatus} /></InfoRow>
            <InfoRow label="Submitted">{dateLabel(verification?.submittedAt)}</InfoRow>
            <p className="small muted" style={{ marginTop: 12 }}>Credentials are reviewed by the platform team. Supporting documents and reviewer notes are not shared with institutions.</p>
          </Card>
          <Card className="side-card">
            <h3 style={{ marginBottom: 6 }}>Hiring actions</h3>
            {closed ? <Callout tone="info" title="Application closed">This application has reached a final stage, so no further hiring actions are available.</Callout> : <>
              <Button variant="secondary" icon={CheckCircle2} onClick={() => setConfirmAction('shortlist')}>Shortlist</Button>
              <Button variant="secondary" icon={CalendarDays} onClick={() => setScheduleOpen(true)}>Schedule interview</Button>
              <Button variant="success" icon={CheckCircle2} onClick={() => setConfirmAction('select')}>Select</Button>
              <Button variant="outline-danger" icon={XCircle} onClick={() => setConfirmAction('reject')}>Not selected</Button>
            </>}
          </Card>
          <Card className="side-card">
            <h3 style={{ marginBottom: 6 }}>Vacancy</h3>
            <p className="small muted" style={{ marginBottom: 4 }}>{vacancy?.title || 'Not provided'}</p>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/college/vacancies')}>Manage vacancies</Button>
          </Card>
        </aside>
      </div>

      <Modal open={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule interview" subtitle="Share the interview details with the candidate." footer={<>
        <Button variant="secondary" onClick={() => setScheduleOpen(false)}>Cancel</Button>
        <Button icon={CalendarDays} onClick={continueToConfirm}>Continue</Button>
      </>}>
        <div className="stack">
          <Field label="Date and time" required htmlFor="interview-date" error={interviewError}>
            <TextInput id="interview-date" type="datetime-local" value={interviewDraft.date} onChange={(e) => { setInterviewDraft((d) => ({ ...d, date: e.target.value })); setInterviewError(''); }} />
          </Field>
          <Field label="Mode" htmlFor="interview-mode">
            <Select id="interview-mode" value={interviewDraft.mode} onChange={(e) => setInterviewDraft((d) => ({ ...d, mode: e.target.value }))}>
              <option>Video call</option><option>Phone call</option><option>In person</option>
            </Select>
          </Field>
          <Field label="Details" htmlFor="interview-details" hint="Add a meeting link, location or what to expect.">
            <TextArea id="interview-details" rows={4} value={interviewDraft.details} onChange={(e) => setInterviewDraft((d) => ({ ...d, details: e.target.value }))} placeholder="A 30-minute conversation with the department head" />
          </Field>
        </div>
      </Modal>
      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmLabel={confirmConfig.confirmLabel}
        destructive={Boolean(confirmConfig.destructive)}
        requireReason={Boolean(confirmConfig.requireReason)}
        reasonLabel={confirmConfig.reasonLabel || 'Note'}
        onConfirm={(note) => { confirmConfig.onConfirm(note); setInterview(null); }}
      />
    </div>
  );
}
