import { useState } from 'react';
import {
  ArrowLeft, BookOpen, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2,
  Clock3, Flag, GraduationCap, MapPin, ShieldCheck,
} from 'lucide-react';
import {
  Breadcrumb, Button, Callout, Card, ConfirmDialog, InfoRow, StatusPill,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { useRoute, navigate } from '../../router.jsx';

export default function JobDetailsPage() {
  const { parts } = useRoute();
  const id = parts[2];
  const { vacancies, users, applications, verifications, currentUser, reportVacancy, toast } = useApp();
  const [reportOpen, setReportOpen] = useState(false);
  const vacancy = vacancies.find((v) => v.id === id);
  const college = users.find((u) => u.id === vacancy?.collegeId);
  const application = applications.find((a) => a.vacancyId === id && a.applicantId === currentUser?.id);
  const verification = verifications.find((v) => v.applicantId === currentUser?.id);
  const vStatus = currentUser?.verificationStatus || verification?.status || 'none';
  const isClosed = !vacancy || vacancy.status !== 'published' || new Date(vacancy.deadline).getTime() < new Date().setHours(0, 0, 0, 0);

  if (!vacancy) return <Card className="card-pad"><Callout tone="danger" title="Vacancy not found" action={<Button variant="secondary" onClick={() => navigate('/app/jobs')}>Back to jobs</Button>}>This listing may have been removed.</Callout></Card>;

  const action = () => {
    if (currentUser.role !== 'applicant') return { label: null, note: 'You can browse this vacancy. Only verified applicants can apply.', tone: 'info' };
    if (application) return { label: 'View application', onClick: () => navigate(`/app/applications/${application.id}`), tone: 'success' };
    if (isClosed) return { label: 'Applications closed', disabled: true, tone: 'danger' };
    const map = {
      none: { label: 'Get verified to apply', onClick: () => navigate('/app/verification'), tone: 'warning' },
      in_review: { label: 'View verification status', onClick: () => navigate('/app/verification'), tone: 'info' },
      needs_info: { label: 'Complete verification', onClick: () => navigate('/app/verification'), tone: 'warning' },
      verified: { label: 'Apply now', onClick: () => navigate(`/app/apply/${vacancy.id}`), tone: 'success' },
      rejected: { label: 'Review decision / resubmit', onClick: () => navigate('/app/verification'), tone: 'danger' },
      expired: { label: 'Renew verification', onClick: () => navigate('/app/verification'), tone: 'warning' },
    };
    return map[vStatus] || map.none;
  };
  const primary = action();

  return (
    <div>
      <Breadcrumb items={[{ label: 'Find jobs', onClick: () => navigate('/app/jobs') }, { label: vacancy.title }]} />
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/app/jobs')} style={{ marginBottom: 12 }}>Back to vacancies</Button>
      <div className="detail-layout">
        <div className="stack">
          <Card className="detail-card">
            <div className="row between row-wrap"><div><h1 style={{ fontSize: 26, marginBottom: 6 }}>{vacancy.title}</h1><p className="muted" style={{ margin: 0 }}>{college?.name || 'Institution'} / {vacancy.department}</p></div><StatusPill status={isClosed && vacancy.status === 'published' ? 'closed' : vacancy.status} label={vacancy.status === 'published' ? (isClosed ? 'Closed' : 'Open') : vacancy.status} /></div>
            <div className="divider" />
            <div className="grid-2">
              <InfoRow label="Location"><span className="row" style={{ gap: 5 }}><MapPin size={14} />{vacancy.location}</span></InfoRow>
              <InfoRow label="Employment type"><span className="row" style={{ gap: 5 }}><BriefcaseBusiness size={14} />{vacancy.type}</span></InfoRow>
              <InfoRow label="Qualification"><span className="row" style={{ gap: 5 }}><GraduationCap size={14} />{vacancy.qualification}</span></InfoRow>
              <InfoRow label="Application deadline"><span className="row" style={{ gap: 5 }}><CalendarDays size={14} />{dateLabel(vacancy.deadline)}</span></InfoRow>
              <InfoRow label="Department / subject"><span className="row" style={{ gap: 5 }}><BookOpen size={14} />{vacancy.department}</span></InfoRow>
              <InfoRow label="Compensation">{vacancy.salary || 'Not specified'}</InfoRow>
            </div>
          </Card>
          <Card className="detail-card"><h3>About the role</h3><p>{vacancy.description}</p></Card>
          <Card className="detail-card"><h3>Responsibilities</h3><ul>{(vacancy.responsibilities || []).map((r, i) => <li key={i}>{r}</li>)}</ul></Card>
          <Card className="detail-card"><h3>Eligibility criteria</h3><ul>{(vacancy.eligibility || []).map((r, i) => <li key={i}>{r}</li>)}</ul></Card>
          {(vacancy.questions || []).length > 0 && <Card className="detail-card"><h3>Application questions</h3><ul>{vacancy.questions.map((q) => <li key={q.id}>{q.label}{q.required ? ' (required)' : ''}</li>)}</ul></Card>}
        </div>
        <aside className="stack">
          <Card className="side-card">
            <h3 style={{ marginBottom: 6 }}>Application action</h3>
            {primary.note && <Callout tone={primary.tone} title="Heads up">{primary.note}</Callout>}
            {primary.label && <Button size="lg" variant={primary.tone === 'danger' ? 'secondary' : 'primary'} disabled={primary.disabled} onClick={primary.onClick}>{primary.label}</Button>}
            {primary.disabled && <p className="small muted" style={{ marginTop: 10 }}>The application deadline has passed or this vacancy is no longer open.</p>}
            {currentUser.role === 'applicant' && <Button variant="ghost" size="sm" icon={ShieldCheck} onClick={() => navigate('/app/verification')}>Check verification status</Button>}
          </Card>
          <Card className="side-card">
            <h3 style={{ marginBottom: 12 }}>About the institution</h3>
            <div className="row" style={{ alignItems: 'flex-start' }}><span className="avatar avatar-lg">{college?.logo || 'CO'}</span><div><strong>{college?.name || 'Institution'}</strong><div className="small muted row" style={{ gap: 4 }}><MapPin size={13} />{college?.location || 'Location not provided'}</div></div></div>
            <p className="small muted" style={{ margin: '12px 0' }}>{college?.description || 'Institution profile information is not available.'}</p>
            <div className="info-row"><dt>Verification</dt><dd><StatusPill status={college?.approvalStatus || 'pending'} /></dd></div>
            <div className="info-row"><dt>Website</dt><dd>{college?.website || 'Not provided'}</dd></div>
            <div className="small muted row" style={{ gap: 5, marginTop: 12 }}><CheckCircle2 size={14} /> Institution reviewed by the platform</div>
          </Card>
          <Button variant="ghost" size="sm" icon={Flag} onClick={() => setReportOpen(true)}>Report this listing</Button>
        </aside>
      </div>
      <ConfirmDialog open={reportOpen} onClose={() => setReportOpen(false)} title="Report this vacancy" message="Tell the moderation team why this listing should be reviewed. Reports are kept confidential." confirmLabel="Submit report" requireReason reasonLabel="Reason for report" onConfirm={(reason) => { reportVacancy(vacancy.id, reason); toast('Thank you. Our team will review this listing.'); }} />
    </div>
  );
}
