import { useEffect, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, Building2, CheckCircle2, Eye, Plus, Trash2,
} from 'lucide-react';
import {
  Button, Callout, Card, Checkbox, Field, InfoRow, Modal, SectionTitle,
  Select, StatusPill, TextArea, TextInput,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { useRoute, navigate } from '../../router.jsx';

const blankForm = () => ({
  title: '', department: '', location: '', type: 'Full-time', qualification: '',
  deadline: '', description: '', responsibilities: [''], eligibility: [''],
  salary: '', questions: [],
});

const toDateInput = (value) => value ? new Date(value).toISOString().slice(0, 10) : '';
const toIsoDeadline = (value) => value ? new Date(`${value}T23:59:59`).toISOString() : '';
const cleanList = (items) => (items || []).map((s) => String(s).trim()).filter(Boolean);

function formFromVacancy(vacancy) {
  return {
    title: vacancy.title || '', department: vacancy.department || '', location: vacancy.location || '',
    type: vacancy.type || 'Full-time', qualification: vacancy.qualification || '',
    deadline: toDateInput(vacancy.deadline), description: vacancy.description || '',
    responsibilities: (vacancy.responsibilities || []).length ? [...vacancy.responsibilities] : [''],
    eligibility: (vacancy.eligibility || []).length ? [...vacancy.eligibility] : [''],
    salary: vacancy.salary || '',
    questions: (vacancy.questions || []).map((q) => ({ ...q })),
  };
}

export default function VacancyEditorPage({ id: propId = null }) {
  const { parts } = useRoute();
  const { currentUser, vacancies, saveVacancy, toast } = useApp();
  const routeId = parts[1] === 'college' && parts[2] === 'vacancies' && parts[3] && parts[3] !== 'new' ? parts[3] : null;
  const vacancyId = propId || routeId;
  const vacancy = vacancyId ? vacancies.find((v) => v.id === vacancyId && v.collegeId === currentUser.id) : null;
  const [form, setForm] = useState(() => vacancy ? formFromVacancy(vacancy) : blankForm());
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const next = vacancyId ? vacancies.find((v) => v.id === vacancyId && v.collegeId === currentUser.id) : null;
    setForm(next ? formFromVacancy(next) : blankForm());
    setErrors({});
    setBlocked(false);
  }, [vacancyId, currentUser.id]);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const setListItem = (key, index, value) => setForm((f) => ({ ...f, [key]: f[key].map((row, i) => i === index ? value : row) }));
  const addListItem = (key) => setForm((f) => ({ ...f, [key]: [...f[key], ''] }));
  const removeListItem = (key, index) => setForm((f) => ({ ...f, [key]: f[key].filter((_, i) => i !== index) }));
  const addQuestion = () => setForm((f) => ({ ...f, questions: [...f.questions, { id: `q_${Date.now()}`, label: '', required: false }] }));
  const setQuestion = (index, patch) => setForm((f) => ({ ...f, questions: f.questions.map((q, i) => i === index ? { ...q, ...patch } : q) }));
  const removeQuestion = (index) => setForm((f) => ({ ...f, questions: f.questions.filter((_, i) => i !== index) }));

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Enter a job title.';
    if (!form.department.trim()) next.department = 'Enter a department.';
    if (!form.location.trim()) next.location = 'Enter a location.';
    if (!form.qualification.trim()) next.qualification = 'Enter the required qualification.';
    if (!form.deadline) next.deadline = 'Choose an application deadline.';
    if (!form.description.trim()) next.description = 'Describe the role.';
    if (!cleanList(form.responsibilities).length) next.responsibilities = 'Add at least one responsibility.';
    if (!cleanList(form.eligibility).length) next.eligibility = 'Add at least one eligibility criterion.';
    const questionErrors = form.questions.map((q) => q.label.trim() ? null : 'Enter the question text.');
    if (questionErrors.some(Boolean)) next.questions = questionErrors;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = () => ({
    ...(vacancy ? { id: vacancy.id } : {}),
    collegeId: currentUser.id,
    title: form.title.trim(),
    department: form.department.trim(),
    location: form.location.trim(),
    type: form.type,
    qualification: form.qualification.trim(),
    deadline: toIsoDeadline(form.deadline),
    description: form.description.trim(),
    responsibilities: cleanList(form.responsibilities),
    eligibility: cleanList(form.eligibility),
    salary: form.salary.trim(),
    questions: form.questions.filter((q) => q.label.trim()).map((q) => ({ id: q.id, label: q.label.trim(), required: Boolean(q.required) })),
  });

  const save = (publish) => {
    if (!validate()) { toast('Please fix the highlighted fields before saving.', 'error'); return; }
    if (publish && currentUser.approvalStatus !== 'approved') {
      setBlocked(true);
      toast('Publishing is locked until your institution is approved.', 'error');
      return;
    }
    setBlocked(false);
    const payload = buildPayload();
    if (publish) saveVacancy(payload, { publish: true });
    else saveVacancy(payload);
    navigate('/app/college/vacancies');
  };

  if (vacancyId && !vacancy) return (
    <Callout tone="danger" title="Vacancy not found" action={<Button variant="secondary" onClick={() => navigate('/app/college/vacancies')}>Back to vacancies</Button>}>
      This vacancy does not exist or does not belong to your institution.
    </Callout>
  );

  const approved = currentUser.approvalStatus === 'approved';

  return (
    <div style={{ maxWidth: 980 }}>
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/app/college/vacancies')} style={{ marginBottom: 12 }}>Back to vacancies</Button>
      <SectionTitle
        title={vacancy ? 'Edit vacancy' : 'Post a vacancy'}
        subtitle="Describe the role clearly so the right applicants can find it."
        action={<Button variant="secondary" icon={Eye} onClick={() => setPreview(true)}>Live preview</Button>}
      />
      {blocked && <Callout tone="danger" icon={AlertTriangle} title="Publishing is locked" action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/college/institution')}>Institution profile</Button>}>
        Your institution is not approved yet. Save this listing as a draft and publish it after approval.
      </Callout>}
      {!approved && !blocked && <Callout tone="warning" icon={Building2} title="Institution approval pending" action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/college/institution')}>Institution profile</Button>}>
        You can save drafts now, but publishing becomes available once your institution is approved.
      </Callout>}

      <Card>
        <div className="form-section">
          <h3>Basic details</h3>
          <p>These details appear at the top of your listing and in search results.</p>
          <div className="form-grid">
            <Field label="Job title" required htmlFor="v-title" error={errors.title}>
              <TextInput id="v-title" value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="e.g. Lecturer, Computer Science" />
            </Field>
            <Field label="Department" required htmlFor="v-department" error={errors.department}>
              <TextInput id="v-department" value={form.department} onChange={(e) => setField('department', e.target.value)} placeholder="e.g. Computer Science" />
            </Field>
            <Field label="Location" required htmlFor="v-location" error={errors.location}>
              <TextInput id="v-location" value={form.location} onChange={(e) => setField('location', e.target.value)} placeholder="e.g. Kathmandu" />
            </Field>
            <Field label="Employment type" required htmlFor="v-type" error={errors.type}>
              <Select id="v-type" value={form.type} onChange={(e) => setField('type', e.target.value)}>
                <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Visiting</option>
              </Select>
            </Field>
            <Field label="Required qualification" required htmlFor="v-qualification" error={errors.qualification}>
              <TextInput id="v-qualification" value={form.qualification} onChange={(e) => setField('qualification', e.target.value)} placeholder="e.g. Master's degree required" />
            </Field>
            <Field label="Application deadline" required htmlFor="v-deadline" error={errors.deadline}>
              <TextInput id="v-deadline" type="date" value={form.deadline} onChange={(e) => setField('deadline', e.target.value)} />
            </Field>
            <Field label="Salary / compensation" htmlFor="v-salary" hint="Optional, e.g. Negotiable, Competitive or Per contact hour">
              <TextInput id="v-salary" value={form.salary} onChange={(e) => setField('salary', e.target.value)} placeholder="Not specified" />
            </Field>
          </div>
        </div>

        <div className="form-section">
          <h3>Description & requirements</h3>
          <p>Give applicants a clear picture of the role and what is expected.</p>
          <div className="stack">
            <Field label="Role description" required htmlFor="v-description" error={errors.description}>
              <TextArea id="v-description" rows={6} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Describe the department, the teaching role and what makes it a good opportunity" />
            </Field>
            <Field label="Responsibilities" required error={errors.responsibilities} hint="Add one responsibility per line.">
              {form.responsibilities.map((item, i) => (
                <div className="row" key={i} style={{ alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <Field htmlFor={`v-resp-${i}`}>
                      <TextInput id={`v-resp-${i}`} value={item} onChange={(e) => setListItem('responsibilities', i, e.target.value)} placeholder={`Responsibility ${i + 1}`} />
                    </Field>
                  </div>
                  <Button size="sm" variant="ghost" icon={Trash2} onClick={() => removeListItem('responsibilities', i)} disabled={form.responsibilities.length === 1} aria-label="Remove responsibility" />
                </div>
              ))}
              <Button size="sm" variant="secondary" icon={Plus} onClick={() => addListItem('responsibilities')}>Add responsibility</Button>
            </Field>
            <Field label="Eligibility criteria" required error={errors.eligibility} hint="Add one criterion per line.">
              {form.eligibility.map((item, i) => (
                <div className="row" key={i} style={{ alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <Field htmlFor={`v-elig-${i}`}>
                      <TextInput id={`v-elig-${i}`} value={item} onChange={(e) => setListItem('eligibility', i, e.target.value)} placeholder={`Criterion ${i + 1}`} />
                    </Field>
                  </div>
                  <Button size="sm" variant="ghost" icon={Trash2} onClick={() => removeListItem('eligibility', i)} disabled={form.eligibility.length === 1} aria-label="Remove criterion" />
                </div>
              ))}
              <Button size="sm" variant="secondary" icon={Plus} onClick={() => addListItem('eligibility')}>Add criterion</Button>
            </Field>
          </div>
        </div>

        <div className="form-section">
          <h3>Application questions</h3>
          <p>Optional questions that applicants answer when they apply for this role.</p>
          <div className="stack">
            {form.questions.map((q, i) => (
              <Card className="card-pad" key={q.id} style={{ boxShadow: 'none' }}>
                <div className="row between">
                  <strong>Question {i + 1}</strong>
                  <Button size="sm" variant="ghost" icon={Trash2} onClick={() => removeQuestion(i)}>Remove</Button>
                </div>
                <div style={{ marginTop: 10 }}>
                  <Field label="Question" required htmlFor={`v-q-${q.id}`} error={errors.questions?.[i]}>
                    <TextInput id={`v-q-${q.id}`} value={q.label} onChange={(e) => setQuestion(i, { label: e.target.value })} placeholder="e.g. Describe a course you designed or redesigned." />
                  </Field>
                  <div style={{ marginTop: 10 }}>
                    <Checkbox label="Required answer" description="Applicants must answer before submitting." checked={q.required} onChange={(e) => setQuestion(i, { required: e.target.checked })} />
                  </div>
                </div>
              </Card>
            ))}
            <Button size="sm" variant="secondary" icon={Plus} onClick={addQuestion}>Add question</Button>
          </div>
        </div>
      </Card>

      <div className="row" style={{ marginTop: 20, justifyContent: 'flex-end' }}>
        <Button variant="secondary" onClick={() => navigate('/app/college/vacancies')}>Cancel</Button>
        <Button variant="secondary" icon={Eye} onClick={() => setPreview(true)}>Preview</Button>
        <Button variant="secondary" onClick={() => save(false)}>Save draft</Button>
        <Button icon={CheckCircle2} onClick={() => save(true)}>Publish</Button>
      </div>

      <Modal open={preview} onClose={() => setPreview(false)} title="Live preview" subtitle="How applicants will see this listing" size="lg" footer={<Button variant="secondary" onClick={() => setPreview(false)}>Close preview</Button>}>
        <div className="row between row-wrap">
          <div>
            <h2 style={{ fontSize: 20, marginBottom: 4 }}>{form.title || 'Untitled vacancy'}</h2>
            <p className="muted" style={{ margin: 0 }}>{currentUser.name} / {form.department || 'Department not set'}</p>
          </div>
          <StatusPill status="published" label="Applicant preview" />
        </div>
        <div className="divider" />
        <div className="grid-2">
          <InfoRow label="Location">{form.location || 'Not provided'}</InfoRow>
          <InfoRow label="Employment type">{form.type}</InfoRow>
          <InfoRow label="Qualification">{form.qualification || 'Not provided'}</InfoRow>
          <InfoRow label="Application deadline">{dateLabel(toIsoDeadline(form.deadline))}</InfoRow>
          <InfoRow label="Department">{form.department || 'Not provided'}</InfoRow>
          <InfoRow label="Compensation">{form.salary || 'Not specified'}</InfoRow>
        </div>
        <div className="divider" />
        <h3 style={{ fontSize: 14 }}>About the role</h3><p className="muted small">{form.description || 'No description added yet.'}</p>
        <h3 style={{ fontSize: 14 }}>Responsibilities</h3>
        {cleanList(form.responsibilities).length ? <ul>{cleanList(form.responsibilities).map((r, i) => <li key={i} className="muted small">{r}</li>)}</ul> : <p className="muted small">None listed yet.</p>}
        <h3 style={{ fontSize: 14 }}>Eligibility criteria</h3>
        {cleanList(form.eligibility).length ? <ul>{cleanList(form.eligibility).map((r, i) => <li key={i} className="muted small">{r}</li>)}</ul> : <p className="muted small">None listed yet.</p>}
        {form.questions.length > 0 && <>
          <h3 style={{ fontSize: 14 }}>Application questions</h3>
          <ul>{form.questions.map((q) => <li key={q.id} className="muted small">{q.label || 'Untitled question'}{q.required ? ' (required)' : ''}</li>)}</ul>
        </>}
        <Callout tone="info" title="Preview only">Applicants will see this listing once you publish it. Save a draft if you want to finish it later.</Callout>
      </Modal>
    </div>
  );
}
