import { useState } from 'react';
import { ArrowLeft, Building2, CalendarDays, FileText, Info, Trash2 } from 'lucide-react';
import {
  Button, Callout, Card, CardHeader, ConfirmDialog, InfoRow, StatusPill, Timeline,
} from '../../ui.jsx';
import { useApp, dateLabel, dateTimeLabel } from '../../store.jsx';
import { useRoute, navigate } from '../../router.jsx';

export default function ApplicationDetailsPage() {
  const { parts } = useRoute();
  const id = parts[2];
  const { applications, vacancies, users, currentUser, withdrawApplication } = useApp();
  const [confirm, setConfirm] = useState(false);
  const app = applications.find((a) => a.id === id && a.applicantId === currentUser.id);
  if (!app) return <Callout tone="danger" title="Application not found" action={<Button variant="secondary" onClick={() => navigate('/app/applications')}>My applications</Button>}>This application does not exist or belongs to another account.</Callout>;
  const vacancy = vacancies.find((v) => v.id === app.vacancyId);
  const college = users.find((u) => u.id === vacancy?.collegeId);
  const terminal = ['Withdrawn', 'Selected', 'Not selected'].includes(app.status);

  return (
    <div style={{ maxWidth: 980 }}>
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/app/applications')} style={{ marginBottom: 12 }}>My applications</Button>
      <div className="row between row-wrap" style={{ marginBottom: 18 }}><div><h1 style={{ fontSize: 25, marginBottom: 4 }}>{vacancy?.title || 'Application'}</h1><p className="muted" style={{ margin: 0 }}>{college?.name || 'Institution'} / Submitted {dateLabel(app.submittedAt)}</p></div><StatusPill status={app.status} /></div>
      {app.interview && <Callout tone="info" icon={CalendarDays} title={`Interview, ${dateTimeLabel(app.interview.date)}`}>{app.interview.mode} / {app.interview.details || 'Details will be shared before the interview.'}</Callout>}
      <div className="detail-layout">
        <div className="stack">
          <Card className="card-pad"><h3>Application timeline</h3><Timeline items={app.timeline} /></Card>
          <Card className="card-pad"><h3>What you submitted</h3>
            <div className="info-row"><dt>CV</dt><dd>{app.cv || 'Not attached'}</dd></div>
            <div className="info-row"><dt>Submitted on</dt><dd>{dateTimeLabel(app.submittedAt)}</dd></div>
            <div className="divider" />
            <h3 style={{ fontSize: 14 }}>Cover letter</h3><p className="muted small">{app.coverLetter || 'No cover letter supplied.'}</p>
            {(app.answers || []).map((a, i) => <div key={i} style={{ marginTop: 12 }}><h3 style={{ fontSize: 14 }}>{a.question}</h3><p className="muted small">{a.answer || 'No answer supplied.'}</p></div>)}
          </Card>
        </div>
        <aside className="stack">
          <Card className="side-card"><h3 style={{ marginBottom: 12 }}>Manage application</h3>
            <Button variant="secondary" icon={Building2} onClick={() => navigate(`/app/jobs/${app.vacancyId}`)}>View vacancy</Button>
            {!terminal && <Button variant="outline-danger" icon={Trash2} onClick={() => setConfirm(true)}>Withdraw application</Button>}
            {terminal && <p className="small muted" style={{ marginTop: 10 }}>This application is complete and can no longer be withdrawn.</p>}
          </Card>
          <Card className="side-card"><h3 style={{ marginBottom: 10 }}>Need help?</h3><p className="small muted">Application questions are handled by the institution. Verification questions are handled by the platform team.</p><Button variant="ghost" size="sm" icon={Info} onClick={() => navigate('/app/verification')}>Verification center</Button></Card>
        </aside>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} title="Withdraw this application?" message="The institution will no longer consider this application. This action cannot be undone." confirmLabel="Withdraw" destructive onConfirm={() => withdrawApplication(app.id)} />
    </div>
  );
}
