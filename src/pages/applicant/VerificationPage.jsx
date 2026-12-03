import { useState } from 'react';
import {
  AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, FileText, Info, Plus,
  Save, ShieldCheck, Trash2,
} from 'lucide-react';
import {
  Button, Callout, Card, Checkbox, Field, FileUpload, SectionTitle, StatusPill,
  Stepper, TextArea, TextInput, Timeline,
} from '../../ui.jsx';
import { useApp } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const STEPS = ['Personal details', 'Academic qualifications', 'Experience & documents', 'Supporting evidence', 'Review & submit'];
const DOCUMENTS = [
  { key: 'identity', label: 'Identity document', required: true, hint: 'Passport, national ID or citizenship certificate' },
  { key: 'degree', label: 'Highest degree certificate', required: true, hint: 'Scanned certificate, PDF or image' },
  { key: 'transcript', label: 'Academic transcript', required: false, hint: 'Optional but recommended' },
  { key: 'reference', label: 'Reference letter', required: false, hint: 'Optional supporting reference' },
];

const emptyRow = (prefix) => ({ id: `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, degree: '', school: '', year: '', result: '', role: '', org: '', period: '', detail: '' });

export default function VerificationPage() {
  const { currentUser, verifications, saveVerificationDraft, submitVerification, toast } = useApp();
  const vr = verifications.find((v) => v.applicantId === currentUser.id);
  const status = currentUser.verificationStatus || vr?.status || 'none';
  const submittedOnce = Boolean(vr?.submittedAt) && status !== 'none';
  const canEdit = !submittedOnce || ['needs_info', 'rejected', 'expired'].includes(status);

  const [draft, setDraft] = useState(() => {
    if (vr?.draft) return JSON.parse(JSON.stringify(vr.draft));
    return {
      personal: { fullName: currentUser.name || '', email: currentUser.email || '', phone: currentUser.phone || '', location: currentUser.location || '', idType: '', idNumber: '' },
      education: currentUser.education?.length ? JSON.parse(JSON.stringify(currentUser.education)) : [emptyRow('e')],
      experience: currentUser.experience?.length ? JSON.parse(JSON.stringify(currentUser.experience)) : [emptyRow('x')],
      documents: { identity: '', degree: '', transcript: '', reference: '' },
      consent: false,
    };
  });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});

  const setPersonal = (key, value) => setDraft((d) => ({ ...d, personal: { ...d.personal, [key]: value } }));
  const setList = (key, index, field, value) => setDraft((d) => ({ ...d, [key]: d[key].map((row, i) => i === index ? { ...row, [field]: value } : row) }));
  const addList = (key, prefix) => setDraft((d) => ({ ...d, [key]: [...d[key], emptyRow(prefix)] }));
  const removeList = (key, index) => setDraft((d) => ({ ...d, [key]: d[key].filter((_, i) => i !== index) }));
  const setDoc = (key, value) => setDraft((d) => ({ ...d, documents: { ...d.documents, [key]: value } }));

  const validate = (s) => {
    const e = {};
    if (s === 0) {
      if (!draft.personal.fullName.trim()) e.fullName = 'Enter your full name.';
      if (!/^\S+@\S+\.\S+$/.test(draft.personal.email)) e.email = 'Enter a valid email address.';
      if (!draft.personal.phone.trim()) e.phone = 'Enter a contact number.';
      if (!draft.personal.idType) e.idType = 'Choose an identity document type.';
      if (!draft.personal.idNumber.trim()) e.idNumber = 'Enter the document number.';
    }
    if (s === 1) {
      if (!draft.education.length) e.education = 'Add at least one qualification.';
      draft.education.forEach((row, i) => {
        if (!row.degree.trim()) e[`degree_${i}`] = 'Degree or programme is required.';
        if (!row.school.trim()) e[`school_${i}`] = 'Institution is required.';
        if (!row.year.trim()) e[`year_${i}`] = 'Year is required.';
      });
    }
    if (s === 2) {
      if (!draft.experience.length) e.experience = 'Add at least one teaching or employment record.';
      draft.experience.forEach((row, i) => {
        if (!row.role.trim()) e[`role_${i}`] = 'Role is required.';
        if (!row.org.trim()) e[`org_${i}`] = 'Organisation is required.';
        if (!row.period.trim()) e[`period_${i}`] = 'Period is required.';
      });
    }
    if (s === 3) {
      DOCUMENTS.filter((d) => d.required).forEach((d) => { if (!draft.documents[d.key]) e[d.key] = `${d.label} is required.`; });
    }
    if (s === 4 && !draft.consent) e.consent = 'Consent is required before submission.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate(step)) { setStep((s) => Math.min(s + 1, STEPS.length - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
  const back = () => setStep((s) => Math.max(s - 1, 0));
  const save = () => { saveVerificationDraft(currentUser.id, draft); toast('Progress saved. You can resume any time.', 'success'); };
  const submit = () => { if (!validate(4)) return; saveVerificationDraft(currentUser.id, draft); submitVerification(currentUser.id, draft); setStep(0); };

  const statusCallout = submittedOnce && (
    <Callout tone={status === 'verified' ? 'success' : status === 'rejected' ? 'danger' : 'warning'} icon={ShieldCheck} title={`Verification status: ${status.replace(/_/g, ' ')}`}>
      {status === 'verified' ? 'Your credentials are confirmed and active. You can apply to any open vacancy.'
        : status === 'in_review' ? 'Your evidence is with the review team. We will notify you when a decision is recorded.'
        : status === 'needs_info' ? 'Please review the requested corrections below, update your details and resubmit.'
        : status === 'rejected' ? 'Your submission was not approved. Review the decision below; you may update and resubmit where permitted.'
        : 'Your verification validity period ended. Renew your evidence to continue applying.'}
    </Callout>
  );

  return (
    <div>
      <SectionTitle title="Verification center" subtitle="Complete the steps below. Your progress is saved as you go." action={<Button variant="secondary" size="sm" icon={Save} onClick={save}>Save & resume later</Button>} />
      {statusCallout}
      <Card className="card-pad" style={{ marginBottom: 18 }}>
        <div className="row between row-wrap"><div><strong>Overall status</strong><div className="small muted">{vr?.submittedAt ? `Submitted ${new Date(vr.submittedAt).toLocaleDateString('en-GB')}` : 'Not yet submitted'}</div></div><StatusPill status={status} /></div>
      </Card>

      {submittedOnce && ['in_review', 'verified'].includes(status) ? (
        <div className="grid-2">
          <Card className="card-pad"><h3>Review timeline</h3><Timeline items={vr?.timeline || []} /></Card>
          <div className="stack">
            <Card className="card-pad"><h3>What we check</h3><ul className="muted small"><li>Identity document and personal details</li><li>Academic qualifications and evidence</li><li>Teaching and employment history</li><li>Supporting documents and references</li></ul></Card>
            {vr?.notes && <Card className="card-pad"><h3>Decision notes</h3><p className="muted">{vr.notes}</p></Card>}
            <Callout tone="info" title="Need to change something?" action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/profile')}>Go to profile</Button>}>Changes to verified information may require re-verification.</Callout>
          </div>
        </div>
      ) : (
        <Card>
          <div style={{ padding: '20px 20px 0' }}><Stepper steps={STEPS} current={step} /></div>
          {submittedOnce && vr?.requestedCorrections?.length > 0 && (
            <div style={{ padding: '0 20px 12px' }}><Callout tone="warning" icon={AlertCircle} title="Requested corrections">
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>{vr.requestedCorrections.map((c, i) => <li key={i}>{c}</li>)}</ul>
            </Callout></div>
          )}
          {submittedOnce && vr?.notes && <div style={{ padding: '0 20px 12px' }}><Callout tone="info" title="Reviewer note">{vr.notes}</Callout></div>}

          <div className="form-section">
            {step === 0 && <>
              <h3>Personal and identity details</h3><p>Use the details shown on your identity document.</p>
              <div className="form-grid">
                <Field label="Full name" htmlFor="v-name" required error={errors.fullName}><TextInput id="v-name" value={draft.personal.fullName} onChange={(e) => setPersonal('fullName', e.target.value)} /></Field>
                <Field label="Email address" htmlFor="v-email" required error={errors.email}><TextInput id="v-email" value={draft.personal.email} onChange={(e) => setPersonal('email', e.target.value)} /></Field>
                <Field label="Phone number" htmlFor="v-phone" required error={errors.phone}><TextInput id="v-phone" value={draft.personal.phone} onChange={(e) => setPersonal('phone', e.target.value)} /></Field>
                <Field label="Location" htmlFor="v-location"><TextInput id="v-location" value={draft.personal.location} onChange={(e) => setPersonal('location', e.target.value)} /></Field>
                <Field label="Identity document type" htmlFor="v-idtype" required error={errors.idType}>
                  <select id="v-idtype" className="input" value={draft.personal.idType} onChange={(e) => setPersonal('idType', e.target.value)}><option value="">Select a document</option><option>Citizenship certificate</option><option>Passport</option><option>National ID</option><option>Driving licence</option></select>
                </Field>
                <Field label="Document number" htmlFor="v-idnum" required error={errors.idNumber}><TextInput id="v-idnum" value={draft.personal.idNumber} onChange={(e) => setPersonal('idNumber', e.target.value)} /></Field>
              </div>
            </>}
            {step === 1 && <>
              <h3>Academic qualifications</h3><p>List your degrees starting with the highest qualification.</p>
              {errors.education && <Callout tone="danger" title={errors.education} />}
              {draft.education.map((row, i) => (
                <Card key={row.id} className="card-pad" style={{ marginBottom: 12, boxShadow: 'none' }}>
                  <div className="row between"><strong>Qualification {i + 1}</strong><Button variant="ghost" size="sm" icon={Trash2} onClick={() => removeList('education', i)}>Remove</Button></div>
                  <div className="form-grid" style={{ marginTop: 12 }}>
                    <Field label="Degree / programme" required error={errors[`degree_${i}`]}><TextInput value={row.degree} onChange={(e) => setList('education', i, 'degree', e.target.value)} /></Field>
                    <Field label="Institution" required error={errors[`school_${i}`]}><TextInput value={row.school} onChange={(e) => setList('education', i, 'school', e.target.value)} /></Field>
                    <Field label="Year completed" required error={errors[`year_${i}`]}><TextInput value={row.year} placeholder="e.g. 2019" onChange={(e) => setList('education', i, 'year', e.target.value)} /></Field>
                    <Field label="Result / classification"><TextInput value={row.result} onChange={(e) => setList('education', i, 'result', e.target.value)} /></Field>
                  </div>
                </Card>
              ))}
              <Button variant="secondary" size="sm" icon={Plus} onClick={() => addList('education', 'e')}>Add qualification</Button>
            </>}
            {step === 2 && <>
              <h3>Employment and teaching experience</h3><p>Include teaching roles, lab instruction and relevant industry positions.</p>
              {errors.experience && <Callout tone="danger" title={errors.experience} />}
              {draft.experience.map((row, i) => (
                <Card key={row.id} className="card-pad" style={{ marginBottom: 12, boxShadow: 'none' }}>
                  <div className="row between"><strong>Experience {i + 1}</strong><Button variant="ghost" size="sm" icon={Trash2} onClick={() => removeList('experience', i)}>Remove</Button></div>
                  <div className="form-grid" style={{ marginTop: 12 }}>
                    <Field label="Role / position" required error={errors[`role_${i}`]}><TextInput value={row.role} onChange={(e) => setList('experience', i, 'role', e.target.value)} /></Field>
                    <Field label="Organisation" required error={errors[`org_${i}`]}><TextInput value={row.org} onChange={(e) => setList('experience', i, 'org', e.target.value)} /></Field>
                    <Field label="Period" required error={errors[`period_${i}`]}><TextInput value={row.period} placeholder="e.g. 2020 – Present" onChange={(e) => setList('experience', i, 'period', e.target.value)} /></Field>
                    <Field label="Subjects / duties"><TextInput value={row.detail} onChange={(e) => setList('experience', i, 'detail', e.target.value)} /></Field>
                  </div>
                </Card>
              ))}
              <Button variant="secondary" size="sm" icon={Plus} onClick={() => addList('experience', 'x')}>Add experience</Button>
            </>}
            {step === 3 && <>
              <h3>Supporting documents and references</h3><p>Upload clear copies. These documents are private and are only shown to the review team.</p>
              <div className="grid-2">
                {DOCUMENTS.map((d) => <FileUpload key={d.key} label={d.label} hint={d.hint} value={draft.documents[d.key]} onChange={(v) => setDoc(d.key, v)} error={errors[d.key]} />)}
              </div>
              <Callout tone="info" title="File requirements" style={{ marginTop: 18 }}>PDF, DOC, DOCX, JPG or PNG up to 10 MB. Make sure all four corners of a document are visible.</Callout>
            </>}
            {step === 4 && <>
              <h3>Review and submit</h3><p>Check everything below before sending it to the verification team.</p>
              <div className="grid-2">
                <Card className="card-pad" style={{ boxShadow: 'none' }}><h3 style={{ fontSize: 14 }}>Personal details</h3><div className="info-row"><dt>Name</dt><dd>{draft.personal.fullName}</dd></div><div className="info-row"><dt>Email</dt><dd>{draft.personal.email}</dd></div><div className="info-row"><dt>Phone</dt><dd>{draft.personal.phone}</dd></div><div className="info-row"><dt>Identity</dt><dd>{draft.personal.idType} / {draft.personal.idNumber}</dd></div></Card>
                <Card className="card-pad" style={{ boxShadow: 'none' }}><h3 style={{ fontSize: 14 }}>Qualifications & experience</h3><ul className="muted small">{draft.education.map((e) => <li key={e.id}>{e.degree}, {e.school} ({e.year})</li>)}{draft.experience.map((x) => <li key={x.id}>{x.role}, {x.org} ({x.period})</li>)}</ul></Card>
              </div>
              <div style={{ marginTop: 16 }}><Card className="card-pad" style={{ boxShadow: 'none' }}><h3 style={{ fontSize: 14 }}>Documents</h3><div className="row row-wrap">{DOCUMENTS.map((d) => <span key={d.key} className={`badge ${draft.documents[d.key] ? 'badge-green' : 'badge-neutral'}`}><FileText size={13} />{d.label}{draft.documents[d.key] ? '' : ' (missing)'}</span>)}</div></Card></div>
              <div style={{ marginTop: 18 }}><Checkbox label="I confirm the information is accurate and consent to credential checks" description="Required before the verification team can review your evidence." checked={draft.consent} onChange={(e) => setDraft((d) => ({ ...d, consent: e.target.checked }))} />{errors.consent && <span className="field-error"><AlertCircle size={13} /> {errors.consent}</span>}</div>
            </>}
          </div>
          <div className="modal-foot" style={{ borderTop: '1px solid var(--border)' }}>
            <Button variant="ghost" icon={ArrowLeft} onClick={back} disabled={step === 0}>Back</Button>
            <div className="row">
              <Button variant="secondary" icon={Save} onClick={save}>Save draft</Button>
              {step < STEPS.length - 1 ? <Button onClick={next}>Continue</Button> : <Button icon={CheckCircle2} onClick={submit}>{submittedOnce ? 'Resubmit for review' : 'Submit for verification'}</Button>}
            </div>
          </div>
        </Card>
      )}
      {!submittedOnce && <Callout tone="info" icon={Info} title="What happens next?">After submission your request enters the administrator review queue. You will see a timeline and any requested corrections here.</Callout>}
      {submittedOnce && <button className="link-btn" style={{ marginTop: 12 }} onClick={() => navigate('/app/jobs')}>Browse vacancies while you wait</button>}
    </div>
  );
}
