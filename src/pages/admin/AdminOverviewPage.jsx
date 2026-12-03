import {
  ArrowRight, Building2, ClipboardCheck, Flag, History, ShieldCheck,
} from 'lucide-react';
import {
  Button, Card, CardHeader, EmptyState, StatCard,
} from '../../ui.jsx';
import { useApp, dateLabel, dateTimeLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const auditPath = (entry) => {
  const text = `${entry.action} ${entry.record}`.toLowerCase();
  return text.includes('college') || text.includes('institution')
    ? '/app/admin/colleges'
    : '/app/admin/verification';
};

export default function AdminOverviewPage() {
  const { verifications, collegeApprovals, vacancies, audit } = useApp();
  const pendingReviews = verifications.filter((v) => v.submittedAt && v.status === 'in_review').length;
  const pendingColleges = collegeApprovals.filter((a) => a.status === 'pending').length;
  const flagged = vacancies.filter((v) => v.status === 'flagged').length;
  const recent = [...audit].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);

  return (
    <div>
      <div className="page-heading">
        <h1>Admin overview</h1>
        <p>Review queues, institution approvals and moderation activity at a glance.</p>
      </div>
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <StatCard label="Pending verification reviews" value={String(pendingReviews).padStart(2, '0')} hint="Submitted and awaiting review" icon={ClipboardCheck} tone="amber" />
        <StatCard label="Pending college approvals" value={String(pendingColleges).padStart(2, '0')} hint="Institutions awaiting a decision" icon={Building2} tone="blue" />
        <StatCard label="Flagged vacancies" value={String(flagged).padStart(2, '0')} hint="Reported listings for moderation" icon={Flag} tone="amber" />
        <StatCard label="Decisions recorded" value={String(audit.length).padStart(2, '0')} hint="Total audit entries" icon={History} tone="green" />
      </div>
      <div className="grid-2">
        <Card>
          <CardHeader title="Recent decisions" subtitle="Latest actions recorded in the audit trail" icon={History} action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/admin/audit')}>View audit history</Button>} />
          {recent.length === 0 ? (
            <EmptyState compact icon={History} title="No decisions recorded yet" description="Verification and institution decisions will appear here once recorded." />
          ) : recent.map((entry) => {
            const path = auditPath(entry);
            return (
              <button className="app-row" key={entry.id} onClick={() => navigate(path)}>
                <span className="notif-icon"><History size={17} /></span>
                <span className="app-row-main">
                  <strong>{entry.action}</strong>
                  <span className="muted small">{entry.record} / {dateLabel(entry.at)}</span>
                  <span className="muted small">{entry.detail}</span>
                </span>
                <span className="small muted">{path.includes('colleges') ? 'Institutions' : 'Verification'}</span>
                <ArrowRight size={16} color="var(--muted)" />
              </button>
            );
          })}
        </Card>
        <div className="stack">
          <Card>
            <CardHeader title="Quick actions" subtitle="Go straight to a review queue" icon={ShieldCheck} />
            <div className="card-pad stack">
              <Button variant="secondary" icon={ClipboardCheck} onClick={() => navigate('/app/admin/verification')}>Open verification queue</Button>
              <Button variant="secondary" icon={Building2} onClick={() => navigate('/app/admin/colleges')}>Review college approvals</Button>
              <Button variant="secondary" icon={Flag} onClick={() => navigate('/app/admin/moderation')}>Moderate vacancies</Button>
            </div>
          </Card>
          <Card className="card-pad">
            <h3>Review policy</h3>
            <p className="muted small">Check identity, qualifications and experience before recording a decision. Consequential decisions require a reason and appear in the audit history.</p>
            <p className="small muted" style={{ marginBottom: 0 }}>Last recorded activity: {recent.length ? dateTimeLabel(recent[0].at) : 'Not provided'}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
