import { useState } from 'react';
import { Building2, GraduationCap } from 'lucide-react';
import { Button, Checkbox, Field, Select, TextInput } from '../../ui.jsx';
import { useApp } from '../../store.jsx';
import { useRoute, navigate } from '../../router.jsx';

const homeFor = (role) => role === 'applicant' ? '/app/jobs' : '/app/college/institution';

export default function RegisterPage() {
  const { parts } = useRoute();
  const { register, toast } = useApp();
  const [role, setRole] = useState(parts[1] === 'college' ? 'college' : 'applicant');
  const [form, setForm] = useState({ name: '', organisation: '', email: '', phone: '', location: '', password: '', confirm: '', terms: false, privacy: false });
  const [error, setError] = useState('');
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.email.includes('@') || form.password.length < 8) { setError('Enter a valid email and a password of at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (!form.terms || !form.privacy) { setError('Please accept the terms and privacy notice.'); return; }
    if (role === 'applicant' && !form.name.trim()) { setError('Enter your full name.'); return; }
    if (role === 'college' && !form.organisation.trim()) { setError('Enter your institution name.'); return; }
    const result = register({ role, name: role === 'applicant' ? form.name : form.name || form.organisation, organisation: form.organisation, email: form.email, password: form.password, phone: form.phone, location: form.location });
    if (!result.ok) { setError(result.error); return; }
    toast('Account created. Welcome to FacultyConnect!');
    navigate(homeFor(role));
  };

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <h1>Create your account</h1>
        <p>Choose how you will use FacultyConnect. You can explore vacancies right after registering.</p>
        <div className="role-cards" style={{ marginBottom: 22 }}>
          <button type="button" className={`role-card ${role === 'applicant' ? 'selected' : ''}`} onClick={() => setRole('applicant')}>
            <GraduationCap size={24} /><strong>I'm looking for a role</strong><small>Browse jobs, verify credentials and apply as an educator.</small>
          </button>
          <button type="button" className={`role-card ${role === 'college' ? 'selected' : ''}`} onClick={() => setRole('college')}>
            <Building2 size={24} /><strong>I'm hiring educators</strong><small>Create an institution profile, publish vacancies and review candidates.</small>
          </button>
        </div>
        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            {role === 'college' ? (
              <Field label="Institution name" htmlFor="org" required><TextInput id="org" value={form.organisation} onChange={(e) => set('organisation', e.target.value)} placeholder="Example College" /></Field>
            ) : null}
            <Field label={role === 'college' ? 'Representative name' : 'Full name'} htmlFor="name" required><TextInput id="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" /></Field>
            <Field label="Email address" htmlFor="reg-email" required><TextInput id="reg-email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" /></Field>
            <Field label="Phone number" htmlFor="phone"><TextInput id="phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+977 " /></Field>
            <Field label="Location" htmlFor="location"><TextInput id="location" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="City, country" /></Field>
            {role === 'college' ? <div /> : null}
            <Field label="Password" htmlFor="reg-password" required hint="At least 8 characters"><TextInput id="reg-password" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} /></Field>
            <Field label="Confirm password" htmlFor="reg-confirm" required><TextInput id="reg-confirm" type="password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} /></Field>
          </div>
          <div className="stack" style={{ marginTop: 18 }}>
            <Checkbox label="I agree to the Terms of Service" checked={form.terms} onChange={(e) => set('terms', e.target.checked)} />
            <Checkbox label="I have read the Privacy Notice and consent to processing of the information I provide" checked={form.privacy} onChange={(e) => set('privacy', e.target.checked)} />
            {error && <div className="callout callout-danger" style={{ margin: 0 }}>{error}</div>}
            <Button type="submit" size="lg">Create account</Button>
          </div>
        </form>
        <div className="auth-foot">Already have an account? <button className="link-btn" onClick={() => navigate('/login')}>Sign in</button></div>
      </div>
    </div>
  );
}
