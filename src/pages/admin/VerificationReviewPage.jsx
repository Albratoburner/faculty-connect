import { useEffect, useState } from 'react';
import {
  ArrowLeft, CheckCircle2, FileText, Lock, MessageSquare, ShieldCheck, UserRound, XCircle,
} from 'lucide-react';
import {
  Avatar, Breadcrumb, Button, Callout, Card, CardHeader, Checkbox, ConfirmDialog, Field,
  InfoRow, StatusPill, TextArea, Timeline,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { useRoute, navigate } from '../../router.jsx';

const DOCUMENT_LABELS = {
  identity: 'Identity document',
  degree: 'Highest degree certificate',
  transcript: 'Academic transcript',
  reference: 'Reference letter',
};

const DECISIONS = {
  approve: {
    title: 'Approve this verification?',
    message: 'The applicant will be marked as verified and able to apply for vacancies. This decision is recorded in the audit history.',
    confirmLabel: 'Approve verification',
  },
  request_info: {
    title: 'Request more information?',
    message: 'The applicant will be asked to update their evidence. Explain exactly what is missing or unclear.',
    confirmLabel: 'Request information',
    requireReason: true,
    reasonLabel: 'Information required',
  },
  reject: {
    title: 'Reject this verification?',
    message: 'The applicant will be marked as not verified. Provide a reason that clearly explains the decision.',
    confirmLabel: 'Reject verification',
    destructive: true,
    requireReason: true,
    reasonLabel: 'Reason for rejection',
  },
};

export default function VerificationReviewPage({ id: idProp }) {
  const { parts } = useRoute();
  const id = idProp || parts[3];
  const { verifications, users, reviewVerification } = useApp();
  const vr = verifications.find((v) => v.id === id);
  const applicant = users.find((u) => u.id === vr?.applicantId);
  const [checklist, setChecklist] = useState(() => ({ identity: false, qualification: false, experience: false, ...(vr?.checklist || {}) }));
  const [notes, setNotes] = useState('');
  const [decision, setDecision] = useState(null);

  useEffect(() => {
    setChecklist({ identity: false, qualification: false, experience: false, ...(vr?.checklist || {}) });
    setNotes('');
    setDecision(null);
  }, [id]);

  if (!vr) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Verification queue', onClick: () => navigate('/app/admin/verification') }, { label: 'Not found' }]} />
        <Callout tone="danger" title="Verification request not found" action={<Button variant="secondary" onClick={() => navigate('/app/admin/verification')}>Back to queue</Button>}>
          This request does not exist or has been removed. Choose another request from the verification queue.
        </Callout>
      </div>
    );
  }

  const documents = Object.entries(vr.draft?.documents || {}).filter(([, name]) => Boolean(name));
  const meta = decision ? DECISIONS[decision] : null;

  const commit = (reason) => {
    const current = decision;
    if (!current) return;
    const reasons = current === 'request_info'
      ? String(reason || '').split('\n').map((line) => line.trim()).filter(Boolean)
      : [];
    const finalNotes = current === 'reject' && reason
      ? [notes.trim(), reason].filter(Boolean).join('\n')
      : notes.trim();
    reviewVerification(id, current, { notes: finalNotes, reasons, checklist });
    navigate('/app/admin/verification');
  };

  return (
    <div style={{ maxWidth: 1180 }}>
      <Breadcrumb items={[{ label: 'Verification queue', onClick: () => navigate('/app/admin/verification') }, { label: `Request #${vr.id}` }]} />
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/app/admin/verification')} style={{ marginBottom: 12 }}>Back to queue</Button>
      <div className="row between row-wrap" style={{ marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 25, marginBottom: 4 }}>Verification review</h1>
          <p className="muted" style={{ margin: 0 }}>Request #{vr.id} / Submitted {dateLabel(vr.submittedAt)}</p>
        </div>
        <StatusPill status={vr.status} />
      </div>
      <div className="review-grid">
        <div className="stack">
          <Card>
            <CardHeader title="Applicant summary" subtitle="Profile information supplied by the applicant" icon={UserRound} />
            <div className="card-pad">
              <div className="row" style={{ marginBottom: 14 }}>
                <Avatar name={applicant?.name || 'Applicant'} size="lg" />
                <div><strong>{applicant?.name || 'Applicant'}</strong><div className="small muted">{applicant?.email || 'Not provided'}</div></div>
              </div>
              <dl style={{ margin: 0 }}>
                <InfoRow label="Phone">{applicant?.phone || 'Not provided'}</InfoRow>
                <InfoRow label="Location">{applicant?.location || 'Not provided'}</InfoRow>
                <InfoRow label="Headline">{applicant?.headline || 'Not provided'}</InfoRow>
                <InfoRow label="Submitted">{dateLabel(vr.submittedAt)}</InfoRow>
                <InfoRow label="Assigned reviewer">{vr.reviewer || 'Unassigned'}</InfoRow>
              </dl>
              <div className="divider" style={{ margin: '14px 0' }} />
              <h3 style={{ fontSize: 14, marginBottom: 8 }}>Education</h3>
              {applicant?.education?.length ? (
                <ul className="muted small" style={{ paddingLeft: 18, margin: 0 }}>
                  {applicant.education.map((e) => <li key={e.id} style={{ marginBottom: 5 }}>{e.degree}, {e.school} ({e.year})</li>)}
                </ul>
              ) : <p className="muted small">No education records supplied.</p>}
              <h3 style={{ fontSize: 14, margin: '14px 0 8px' }}>Experience</h3>
              {applicant?.experience?.length ? (
                <ul className="muted small" style={{ paddingLeft: 18, margin: 0 }}>
                  {applicant.experience.map((x) => <li key={x.id} style={{ marginBottom: 5 }}>{x.role}, {x.org} ({x.period})</li>)}
                </ul>
              ) : <p className="muted small">No experience records supplied.</p>}
            </div>
          </Card>
          <Card className="card-pad">
            <h3 style={{ marginBottom: 4 }}>Evidence checklist</h3>
            <p className="muted small">Confirm each item against the submitted evidence before deciding.</p>
            <div className="checklist" style={{ marginTop: 14 }}>
              <Checkbox label="Identity checked" description="Name and identity document match the applicant profile." checked={Boolean(checklist.identity)} onChange={(e) => setChecklist((c) => ({ ...c, identity: e.target.checked }))} />
              <Checkbox label="Qualification checked" description="Degree certificates and academic records meet the criteria." checked={Boolean(checklist.qualification)} onChange={(e) => setChecklist((c) => ({ ...c, qualification: e.target.checked }))} />
              <Checkbox label="Experience checked" description="Teaching and employment history has been reviewed." checked={Boolean(checklist.experience)} onChange={(e) => setChecklist((c) => ({ ...c, experience: e.target.checked }))} />
            </div>
          </Card>
          <Card className="card-pad">
            <Field label="Decision notes" htmlFor="review-notes" hint="Internal notes are included with the decision record and are not shown to colleges.">
              <TextArea id="review-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add notes for this decision" />
            </Field>
          </Card>
        </div>
        <div className="stack">
          <Card>
            <CardHeader title="Restricted document viewer" subtitle="File names only / private evidence" icon={Lock} />
            <div className="card-pad">
              <div className="doc-viewer">
                <div className="stack" style={{ width: '100%', maxWidth: 340 }}>
                  <ShieldCheck size={30} />
                  <strong>Documents are access restricted</strong>
                  <span className="small">Only the verification team can open submitted evidence.</span>
                </div>
              </div>
              {documents.length === 0 ? (
                <p className="muted small" style={{ marginTop: 14, marginBottom: 0 }}>No document files were attached with this submission.</p>
              ) : (
                <div className="stack" style={{ marginTop: 14 }}>
                  {documents.map(([key, name]) => (
                    <div className="uploaded-file" key={key}>
                      <FileText size={18} />
                      <div><strong className="mono">{name}</strong><span>{DOCUMENT_LABELS[key] || 'Submitted document'}</span></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
          <Card className="card-pad">
            <h3>Review timeline</h3>
            <Timeline items={vr.timeline} />
          </Card>
          {vr.requestedCorrections?.length > 0 && (
            <Card className="card-pad">
              <h3>Requested corrections</h3>
              <ul className="muted small" style={{ paddingLeft: 18, margin: 0 }}>
                {vr.requestedCorrections.map((item, i) => <li key={i} style={{ marginBottom: 5 }}>{item}</li>)}
              </ul>
            </Card>
          )}
          {vr.notes && (
            <Card className="card-pad">
              <h3>Existing reviewer notes</h3>
              <p className="muted small" style={{ margin: 0 }}>{vr.notes}</p>
            </Card>
          )}
        </div>
      </div>
      <div className="review-actions">
        <Button variant="secondary" icon={MessageSquare} onClick={() => setDecision('request_info')}>Request information</Button>
        <Button variant="outline-danger" icon={XCircle} onClick={() => setDecision('reject')}>Reject</Button>
        <Button variant="success" icon={CheckCircle2} onClick={() => setDecision('approve')}>Approve</Button>
      </div>
      <ConfirmDialog
        open={Boolean(decision)}
        onClose={() => setDecision(null)}
        title={meta?.title || ''}
        message={meta?.message || ''}
        confirmLabel={meta?.confirmLabel || 'Confirm'}
        destructive={Boolean(meta?.destructive)}
        requireReason={Boolean(meta?.requireReason)}
        reasonLabel={meta?.reasonLabel || 'Reason'}
        onConfirm={commit}
      />
    </div>
  );
}
