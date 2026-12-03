import { useState } from 'react';
import { Building2, Check, CheckCircle2, Pencil, ShieldCheck, X } from 'lucide-react';
import {
  Button, Callout, Card, CardHeader, Field, InfoRow, SectionTitle,
  StatusPill, TextArea, TextInput,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const profileFrom = (user) => ({
  name: user.name || '', contactName: user.contactName || '', phone: user.phone || '',
  location: user.location || '', description: user.description || '', website: user.website || '',
  evidence: user.evidence || '',
});

const STATUS_TONES = { approved: 'success', pending: 'warning', needs_info: 'warning', rejected: 'danger' };
const STATUS_TITLES = {
  approved: 'Institution approved', pending: 'Approval pending',
  needs_info: 'More information required', rejected: 'Institution approval rejected',
};
const DEFAULT_NOTES = {
  approved: 'Your institution evidence has been verified.',
  pending: 'Your submission is in the administrator review queue.',
  needs_info: 'The review team requested additional information. Update your details and resubmit.',
  rejected: 'The submission was not approved. Update your details and evidence before resubmitting.',
};

export default function InstitutionPage() {
  const { currentUser, collegeApprovals, submitCollegeOnboarding } = useApp();
  const approval = collegeApprovals.find((c) => c.collegeId === currentUser.id);
  const status = currentUser.approvalStatus || approval?.status || 'pending';
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => profileFrom(currentUser));
  const [errors, setErrors] = useState({});

  const startEdit = () => { setForm(profileFrom(currentUser)); setErrors({}); setEditing(true); };
  const cancel = () => { setForm(profileFrom(currentUser)); setErrors({}); setEditing(false); };
  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const save = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Enter the institution name.';
    if (!form.contactName.trim()) next.contactName = 'Enter a contact representative.';
    if (!form.phone.trim()) next.phone = 'Enter a contact number.';
    if (!form.location.trim()) next.location = 'Enter the institution location.';
    if (!form.evidence.trim()) next.evidence = 'Describe your supporting evidence.';
    setErrors(next);
    if (Object.keys(next).length) return;
    submitCollegeOnboarding(currentUser.id, {
      name: form.name.trim(), contactName: form.contactName.trim(), phone: form.phone.trim(),
      location: form.location.trim(), description: form.description.trim(),
      website: form.website.trim(), evidence: form.evidence.trim(),
    });
    setEditing(false);
  };

  return (
    <div style={{ maxWidth: 980 }}>
      <SectionTitle
        title="Institution profile"
        subtitle="Keep your institution details current. Applicants see these on your published listings."
        action={!editing && <Button variant="secondary" icon={Pencil} onClick={startEdit}>Edit profile</Button>}
      />
      <Callout
        tone={STATUS_TONES[status] || 'warning'}
        icon={status === 'approved' ? CheckCircle2 : ShieldCheck}
        title={`${STATUS_TITLES[status] || 'Approval status pending'}, status: ${String(status).replace(/_/g, ' ')}`}
        action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/college/vacancies')}>{status === 'approved' ? 'Post a vacancy' : 'Manage vacancies'}</Button>}
      >
        <strong>Reviewer notes:</strong> {approval?.notes || DEFAULT_NOTES[status] || 'No reviewer notes have been added yet.'}
        {approval?.submittedAt && ` Submitted ${dateLabel(approval.submittedAt)}.`}
        {approval?.reviewedAt && ` Reviewed ${dateLabel(approval.reviewedAt)}.`}
      </Callout>
      {status !== 'approved' && <Callout tone="info" icon={Building2} title="Publishing while awaiting approval" action={<Button size="sm" onClick={() => navigate('/app/college/vacancies')}>Go to vacancies</Button>}>
        Pending institutions can create and save draft vacancies, but cannot publish them until approval is granted.
      </Callout>}

      {editing ? <Card>
        <div className="form-section">
          <h3>Institution information</h3>
          <p>Submitted details are reviewed by the platform team before publication rights are granted.</p>
          <div className="form-grid">
            <Field label="Institution name" required htmlFor="inst-name" error={errors.name}>
              <TextInput id="inst-name" value={form.name} onChange={(e) => setField('name', e.target.value)} />
            </Field>
            <Field label="Contact representative" required htmlFor="inst-contact" error={errors.contactName}>
              <TextInput id="inst-contact" value={form.contactName} onChange={(e) => setField('contactName', e.target.value)} />
            </Field>
            <Field label="Phone" required htmlFor="inst-phone" error={errors.phone}>
              <TextInput id="inst-phone" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
            </Field>
            <Field label="Location" required htmlFor="inst-location" error={errors.location}>
              <TextInput id="inst-location" value={form.location} onChange={(e) => setField('location', e.target.value)} />
            </Field>
            <Field label="Website" htmlFor="inst-website" hint="Domain or full URL">
              <TextInput id="inst-website" value={form.website} onChange={(e) => setField('website', e.target.value)} placeholder="examplecollege.edu.np" />
            </Field>
            <Field label="Description" htmlFor="inst-description" hint="A short overview for applicants">
              <TextArea id="inst-description" rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} />
            </Field>
            <Field label="Supporting evidence" required htmlFor="inst-evidence" error={errors.evidence} hint="Describe the registration certificate, affiliation letter or other proof you are providing.">
              <TextArea id="inst-evidence" rows={3} value={form.evidence} onChange={(e) => setField('evidence', e.target.value)} />
            </Field>
          </div>
        </div>
        <div className="card-pad row" style={{ justifyContent: 'flex-end' }}>
          <Button variant="secondary" icon={X} onClick={cancel}>Cancel</Button>
          <Button icon={Check} onClick={save}>Submit for approval</Button>
        </div>
      </Card> : <div className="stack">
        <Card>
          <CardHeader title="Institution information" subtitle="Visible to applicants on your published listings" icon={Building2} />
          <div className="card-pad stack">
            <div className="grid-2">
              <InfoRow label="Institution name">{currentUser.name}</InfoRow>
              <InfoRow label="Contact representative">{currentUser.contactName || 'Not provided'}</InfoRow>
              <InfoRow label="Phone">{currentUser.phone || 'Not provided'}</InfoRow>
              <InfoRow label="Location">{currentUser.location || 'Not provided'}</InfoRow>
              <InfoRow label="Website">{currentUser.website || 'Not provided'}</InfoRow>
              <InfoRow label="Approval status"><StatusPill status={status} /></InfoRow>
            </div>
            <div className="divider" />
            <h3 style={{ fontSize: 14 }}>About the institution</h3>
            <p className="muted small" style={{ margin: 0 }}>{currentUser.description || 'No description added yet.'}</p>
            <h3 style={{ fontSize: 14 }}>Supporting evidence</h3>
            <p className="muted small" style={{ margin: 0 }}>{currentUser.evidence || 'No evidence submitted yet.'}</p>
          </div>
        </Card>
        <Card className="card-pad">
          <div className="row between row-wrap">
            <div><h3>Ready to recruit?</h3><p className="muted small" style={{ margin: 0 }}>Create listings, save drafts and review the candidates who apply.</p></div>
            <Button onClick={() => navigate('/app/college/vacancies')}>Manage vacancies</Button>
          </div>
        </Card>
      </div>}
    </div>
  );
}
