import { useState } from 'react';
import { Bell, Database, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Button, Card, CardHeader, Checkbox, ConfirmDialog, SectionTitle, TextInput } from '../../ui.jsx';
import { useApp } from '../../store.jsx';

export default function SettingsPage() {
  const { currentUser, updateUser, toast } = useApp();
  const [prefs, setPrefs] = useState({ email: true, inApp: true, digest: false, marketing: false });
  const [resetOpen, setResetOpen] = useState(false);
  const [password, setPassword] = useState('');
  const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));
  const Switch = ({ on, onClick, label }) => <button className={`switch ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={onClick} />;

  return (
    <div>
      <SectionTitle title="Settings" subtitle="Manage your account preferences and communication choices." />
      <div className="stack">
        <Card>
          <CardHeader title="Account" subtitle="Your sign-in identity" icon={UserRound} />
          <div className="card-pad">
            <div className="form-grid">
              <div className="field"><label>Email address</label><TextInput value={currentUser.email} readOnly aria-label="Email address (read only)" /></div>
              <div className="field"><label>Account type</label><TextInput value={currentUser.role === 'college' ? 'College representative' : currentUser.role === 'admin' ? 'Administrator' : 'Applicant'} readOnly aria-label="Account type (read only)" /></div>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Notifications" subtitle="Choose which updates you receive" icon={Bell} />
          <div className="card-pad">
            <div className="settings-row"><div><strong>Email notifications</strong><div className="muted small">Receive status updates by email.</div></div><Switch on={prefs.email} onClick={() => toggle('email')} label="Email notifications" /></div>
            <div className="settings-row"><div><strong>In-app notifications</strong><div className="muted small">Show updates in the notification center.</div></div><Switch on={prefs.inApp} onClick={() => toggle('inApp')} label="In-app notifications" /></div>
            <div className="settings-row"><div><strong>Weekly digest</strong><div className="muted small">A summary of new vacancies and activity.</div></div><Switch on={prefs.digest} onClick={() => toggle('digest')} label="Weekly digest" /></div>
            <div className="settings-row"><div><strong>Product updates</strong><div className="muted small">Occasional news about FacultyConnect.</div></div><Switch on={prefs.marketing} onClick={() => toggle('marketing')} label="Product updates" /></div>
            <Button variant="secondary" onClick={() => toast('Notification preferences saved.')}>Save preferences</Button>
          </div>
        </Card>
        <Card>
          <CardHeader title="Privacy & security" subtitle="Keep your account secure" icon={LockKeyhole} />
          <div className="card-pad stack">
            <div className="form-grid">
              <div className="field"><label htmlFor="settings-password">New password</label><TextInput id="settings-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" /></div>
              <div className="field"><label>&nbsp;</label><Button variant="secondary" disabled={password.length < 8} onClick={() => { updateUser(currentUser.id, { password }); setPassword(''); toast('Password updated.'); }} icon={Mail}>Update password</Button></div>
            </div>
            <div className="callout callout-info" style={{ margin: 0 }}><LockKeyhole size={18} className="callout-icon" /><div className="callout-text"><strong>Document privacy</strong><p>Verification documents are restricted to the review team and are never shown on public pages.</p></div></div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Demo data" subtitle="This prototype stores your changes in this browser" icon={Database} />
          <div className="card-pad"><Button variant="outline-danger" onClick={() => setResetOpen(true)}>Reset demo data</Button></div>
        </Card>
      </div>
      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} title="Reset demo data?" message="This will restore all sample vacancies, applications and verification states, and sign you out." confirmLabel="Reset data" destructive onConfirm={() => { localStorage.removeItem('facultyconnect.ui.v1'); window.location.hash = '#/'; window.location.reload(); }} />
    </div>
  );
}
