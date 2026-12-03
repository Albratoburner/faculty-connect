import { useState } from 'react';
import {
  BookOpen, BriefcaseBusiness, Check, FileText, GraduationCap, Mail, MapPin,
  Pencil, Phone, Plus, ShieldCheck, Trash2, UserRound, X,
} from 'lucide-react';
import {
  Button, Callout, Card, CardHeader, Field, InfoRow, SectionTitle, StatusPill,
  TextArea, TextInput,
} from '../../ui.jsx';
import { useApp } from '../../store.jsx';
import { navigate } from '../../router.jsx';

export default function ProfilePage() {
  const { currentUser, updateUser, toast } = useApp();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const start = (section) => { setForm(JSON.parse(JSON.stringify(currentUser))); setEditing(section); };
  const cancel = () => setEditing(null);
  const save = () => {
    const patch = editing === 'personal' ? { name: form.name, phone: form.phone, location: form.location, email: form.email }
      : editing === 'summary' ? { headline: form.headline, summary: form.summary, subjects: form.subjects }
      : editing === 'education' ? { education: form.education }
      : editing === 'experience' ? { experience: form.experience }
      : { cv: form.cv, contactPref: form.contactPref };
    updateUser(currentUser.id, patch);
    setEditing(null);
    toast('Profile updated.');
  };
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setArray = (key, index, field, value) => setForm((f) => ({ ...f, [key]: f[key].map((row, i) => i === index ? { ...row, [field]: value } : row) }));
  const addRow = (key, blank) => setForm((f) => ({ ...f, [key]: [...(f[key] || []), blank] }));
  const removeRow = (key, index) => setForm((f) => ({ ...f, [key]: f[key].filter((_, i) => i !== index) }));
  const editBar = (label) => <div className="row" style={{ justifyContent: 'flex-end' }}><Button size="sm" variant="ghost" icon={X} onClick={cancel}>Cancel</Button><Button size="sm" icon={Check} onClick={save}>Save {label}</Button></div>;

  return (
    <div>
      <SectionTitle title="My profile" subtitle="This is the information institutions can see when you apply." />
      <Callout tone={currentUser.verificationStatus === 'verified' ? 'success' : 'warning'} icon={ShieldCheck} title={`Verification: ${(currentUser.verificationStatus || 'none').replace(/_/g, ' ')}`} action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/verification')}>Go to verification</Button>}>
        Verification is tracked separately from your profile. Changing verified information such as your name, qualifications or experience may require re-verification.
      </Callout>
      <div className="stack">
        <Card>
          <CardHeader title="Personal information" icon={UserRound} action={editing !== 'personal' && <Button size="sm" variant="secondary" icon={Pencil} onClick={() => start('personal')}>Edit</Button>} />
          {editing === 'personal' ? <div className="card-pad"><div className="form-grid">
            <Field label="Full name"><TextInput value={form.name} onChange={(e) => setField('name', e.target.value)} /></Field>
            <Field label="Email"><TextInput value={form.email} onChange={(e) => setField('email', e.target.value)} /></Field>
            <Field label="Phone"><TextInput value={form.phone} onChange={(e) => setField('phone', e.target.value)} /></Field>
            <Field label="Location"><TextInput value={form.location} onChange={(e) => setField('location', e.target.value)} /></Field>
          </div>{editBar('details')}</div> : <div className="card-pad grid-2">
            <InfoRow label="Full name">{currentUser.name}</InfoRow><InfoRow label="Email"><span className="row" style={{ gap: 5 }}><Mail size={14} />{currentUser.email}</span></InfoRow>
            <InfoRow label="Phone"><span className="row" style={{ gap: 5 }}><Phone size={14} />{currentUser.phone || 'Not provided'}</span></InfoRow><InfoRow label="Location"><span className="row" style={{ gap: 5 }}><MapPin size={14} />{currentUser.location || 'Not provided'}</span></InfoRow>
          </div>}
        </Card>
        <Card>
          <CardHeader title="Professional summary" icon={BriefcaseBusiness} action={editing !== 'summary' && <Button size="sm" variant="secondary" icon={Pencil} onClick={() => start('summary')}>Edit</Button>} />
          {editing === 'summary' ? <div className="card-pad stack">
            <Field label="Headline"><TextInput value={form.headline || ''} onChange={(e) => setField('headline', e.target.value)} /></Field>
            <Field label="Summary"><TextArea value={form.summary || ''} onChange={(e) => setField('summary', e.target.value)} /></Field>
            <Field label="Subjects taught (comma separated)"><TextInput value={(form.subjects || []).join(', ')} onChange={(e) => setField('subjects', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} /></Field>
            {editBar('summary')}
          </div> : <div className="card-pad"><h3 style={{ fontSize: 14 }}>{currentUser.headline || 'Add a professional headline'}</h3><p className="muted small">{currentUser.summary || 'No summary added yet.'}</p><div className="row row-wrap" style={{ marginTop: 10 }}>{(currentUser.subjects || []).map((s) => <span className="badge badge-blue" key={s}><BookOpen size={12} />{s}</span>)}</div></div>}
        </Card>
        <Card>
          <CardHeader title="Education" icon={GraduationCap} action={editing !== 'education' && <Button size="sm" variant="secondary" icon={Pencil} onClick={() => start('education')}>Edit</Button>} />
          {editing === 'education' ? <div className="card-pad stack">
            {(form.education || []).map((row, i) => <Card className="card-pad" key={row.id || i} style={{ boxShadow: 'none' }}><div className="row between"><strong>Qualification {i + 1}</strong><Button size="sm" variant="ghost" icon={Trash2} onClick={() => removeRow('education', i)}>Remove</Button></div><div className="form-grid" style={{ marginTop: 10 }}>
              <Field label="Degree"><TextInput value={row.degree} onChange={(e) => setArray('education', i, 'degree', e.target.value)} /></Field>
              <Field label="Institution"><TextInput value={row.school} onChange={(e) => setArray('education', i, 'school', e.target.value)} /></Field>
              <Field label="Year"><TextInput value={row.year} onChange={(e) => setArray('education', i, 'year', e.target.value)} /></Field>
              <Field label="Result"><TextInput value={row.result} onChange={(e) => setArray('education', i, 'result', e.target.value)} /></Field>
            </div></Card>)}
            <Button size="sm" variant="secondary" icon={Plus} onClick={() => addRow('education', { id: `e_${Date.now()}`, degree: '', school: '', year: '', result: '' })}>Add qualification</Button>
            {editBar('education')}
          </div> : <div className="card-pad">{(currentUser.education || []).length === 0 ? <p className="muted small">No education added.</p> : currentUser.education.map((e) => <div className="profile-row" key={e.id}><strong>{e.degree}</strong><span className="muted small">{e.school} / {e.year} {e.result ? `/ ${e.result}` : ''}</span></div>)}</div>}
        </Card>
        <Card>
          <CardHeader title="Teaching experience" icon={BriefcaseBusiness} action={editing !== 'experience' && <Button size="sm" variant="secondary" icon={Pencil} onClick={() => start('experience')}>Edit</Button>} />
          {editing === 'experience' ? <div className="card-pad stack">
            {(form.experience || []).map((row, i) => <Card className="card-pad" key={row.id || i} style={{ boxShadow: 'none' }}><div className="row between"><strong>Role {i + 1}</strong><Button size="sm" variant="ghost" icon={Trash2} onClick={() => removeRow('experience', i)}>Remove</Button></div><div className="form-grid" style={{ marginTop: 10 }}>
              <Field label="Role"><TextInput value={row.role} onChange={(e) => setArray('experience', i, 'role', e.target.value)} /></Field>
              <Field label="Organisation"><TextInput value={row.org} onChange={(e) => setArray('experience', i, 'org', e.target.value)} /></Field>
              <Field label="Period"><TextInput value={row.period} onChange={(e) => setArray('experience', i, 'period', e.target.value)} /></Field>
              <Field label="Details"><TextInput value={row.detail} onChange={(e) => setArray('experience', i, 'detail', e.target.value)} /></Field>
            </div></Card>)}
            <Button size="sm" variant="secondary" icon={Plus} onClick={() => addRow('experience', { id: `x_${Date.now()}`, role: '', org: '', period: '', detail: '' })}>Add experience</Button>
            {editBar('experience')}
          </div> : <div className="card-pad">{(currentUser.experience || []).length === 0 ? <p className="muted small">No experience added.</p> : currentUser.experience.map((x) => <div className="profile-row" key={x.id}><strong>{x.role}, {x.org}</strong><span className="muted small">{x.period}{x.detail ? ` / ${x.detail}` : ''}</span></div>)}</div>}
        </Card>
        <Card>
          <CardHeader title="CV & contact preferences" icon={FileText} action={editing !== 'documents' && <Button size="sm" variant="secondary" icon={Pencil} onClick={() => start('documents')}>Edit</Button>} />
          {editing === 'documents' ? <div className="card-pad"><div className="form-grid"><Field label="CV file name"><TextInput value={form.cv || ''} onChange={(e) => setField('cv', e.target.value)} /></Field><Field label="Preferred contact method"><select className="input" value={form.contactPref} onChange={(e) => setField('contactPref', e.target.value)}><option>Email</option><option>Phone</option></select></Field></div>{editBar('details')}</div> : <div className="card-pad grid-2"><InfoRow label="CV">{currentUser.cv || 'Not provided'}</InfoRow><InfoRow label="Preferred contact">{currentUser.contactPref || 'Email'}</InfoRow></div>}
        </Card>
      </div>
    </div>
  );
}
