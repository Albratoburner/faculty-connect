import { useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { Button, Callout, Field, TextInput } from '../../ui.jsx';
import { useApp } from '../../store.jsx';
import { navigate } from '../../router.jsx';

export default function ForgotPasswordPage() {
  const { requestReset, resetPassword, toast } = useApp();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const send = (e) => {
    e.preventDefault();
    if (!requestReset(email)) { setError('We could not find an account with that email.'); return; }
    setError(''); setStep(2);
  };
  const verify = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) { setError('Enter the 6-digit code shown below.'); return; }
    setError(''); setStep(3);
  };
  const finish = (e) => {
    e.preventDefault();
    if (password.length < 8 || password !== confirm) { setError('Use at least 8 characters and make sure both passwords match.'); return; }
    resetPassword(email, password);
    toast('Password reset. You can sign in now.');
    navigate('/login');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="feature-icon"><KeyRound size={22} /></div>
        <h1>Reset your password</h1>
        <p>{step === 1 ? 'Enter your account email and we will guide you through the reset.' : step === 2 ? 'Verify the code to continue.' : 'Choose a new password.'}</p>
        {step === 1 && <form onSubmit={send}><div className="stack">
          <Field label="Email address" htmlFor="reset-email" required error={error}><TextInput id="reset-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          <Button type="submit" size="lg" icon={Mail}>Send reset code</Button>
        </div></form>}
        {step === 2 && <form onSubmit={verify}><div className="stack">
          <Callout tone="info" title="Demo reset code"><span className="mono" style={{ fontSize: 18, letterSpacing: 4 }}>482916</span>, no email is actually sent in this prototype.</Callout>
          <Field label="6-digit code" htmlFor="reset-code" required error={error}><TextInput id="reset-code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" /></Field>
          <Button type="submit" size="lg">Verify code</Button>
        </div></form>}
        {step === 3 && <form onSubmit={finish}><div className="stack">
          <Field label="New password" htmlFor="new-password" required><TextInput id="new-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Field label="Confirm new password" htmlFor="new-confirm" required error={error}><TextInput id="new-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
          <Button type="submit" size="lg" icon={CheckCircle2}>Set new password</Button>
        </div></form>}
        <div className="auth-foot"><button className="link-btn" onClick={() => navigate('/login')}><ArrowLeft size={14} /> Back to sign in</button></div>
      </div>
    </div>
  );
}
