import { useState } from 'react';
import { Eye, EyeOff, GraduationCap, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Button, Checkbox, Field, TextInput } from '../../ui.jsx';
import { useApp } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const homeFor = (role) => role === 'applicant' ? '/app/jobs' : role === 'college' ? '/app/college/overview' : '/app/admin/overview';

export default function LoginPage() {
  const { login, quickLogin, toast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) { setError('Enter both your email and password.'); return; }
    const result = login(email, password);
    if (!result.ok) { setError(result.error); return; }
    toast(`Welcome back!`);
    navigate(homeFor(result.role));
  };
  const demo = (id) => {
    quickLogin(id);
    const role = id.startsWith('c') ? 'college' : id.startsWith('a') ? 'admin' : 'applicant';
    toast('Signed in with a demo account.');
    navigate(homeFor(role));
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="feature-icon"><GraduationCap size={22} /></div>
        <h1>Welcome back</h1>
        <p>Sign in to browse vacancies, manage applications or review candidates.</p>
        <form onSubmit={submit} noValidate>
          <div className="stack">
            <Field label="Email address" htmlFor="login-email" required error={error && !email ? error : ''}>
              <TextInput id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </Field>
            <Field label="Password" htmlFor="login-password" required error={error && email ? error : ''}>
              <div style={{ position: 'relative' }}>
                <TextInput id="login-password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" style={{ paddingRight: 44 }} />
                <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} style={{ position: 'absolute', right: 8, top: 6, border: 0, background: 'none', color: 'var(--muted)', padding: 6 }}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </Field>
            <div className="row between">
              <Checkbox label="Keep me signed in" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <button type="button" className="link-btn" onClick={() => navigate('/forgot-password')}>Forgot password?</button>
            </div>
            <Button type="submit" size="lg">Sign in</Button>
          </div>
        </form>
        <div className="demo-box">
          <h4>Explore with a demo account</h4>
          <div className="demo-chips">
            <button type="button" className="demo-chip" onClick={() => demo('u1')}>Applicant / Verified</button>
            <button type="button" className="demo-chip" onClick={() => demo('u6')}>Applicant / Unverified</button>
            <button type="button" className="demo-chip" onClick={() => demo('c1')}>College / Approved</button>
            <button type="button" className="demo-chip" onClick={() => demo('c2')}>College / Pending</button>
            <button type="button" className="demo-chip" onClick={() => demo('a1')}>Administrator</button>
          </div>
          <p className="small muted" style={{ margin: '10px 0 0' }}>Password for all demo accounts: <strong>demo1234</strong></p>
        </div>
        <div className="auth-foot">New here? <button className="link-btn" onClick={() => navigate('/register')}>Create an account</button></div>
        <div className="row" style={{ justifyContent: 'center', color: 'var(--muted)', fontSize: 12, marginTop: 14 }}><ShieldCheck size={14} /><span>Your credentials are private and never shared publicly.</span><LockKeyhole size={14} /></div>
      </div>
    </div>
  );
}
