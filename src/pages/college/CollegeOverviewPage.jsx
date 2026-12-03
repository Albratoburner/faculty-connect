import {
  ArrowRight, BriefcaseBusiness, Building2, CheckCircle2, ClipboardList, Plus,
  UsersRound,
} from 'lucide-react';
import { Button, Callout, Card, CardHeader, EmptyState, StatCard } from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

export default function CollegeOverviewPage() {
  const { currentUser, vacancies, applications, users } = useApp();
  const mine = vacancies.filter((v) => v.collegeId === currentUser.id);
  const ids = mine.map((v) => v.id);
  const received = applications.filter((a) => ids.includes(a.vacancyId));
  const shortlisted = received.filter((a) => ['Shortlisted', 'Interview', 'Selected'].includes(a.status));
  const pendingApproval = currentUser.approvalStatus !== 'approved';
  const recent = [...received].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).slice(0, 6);

  return (
    <div>
      <div className="page-heading row between row-wrap">
        <div><h1>Welcome, {currentUser.name}</h1><p>Here is what is happening in your recruitment workspace.</p></div>
        <Button icon={Plus} onClick={() => navigate('/app/college/vacancies/new')}>Post vacancy</Button>
      </div>
      {pendingApproval && <Callout tone="warning" icon={Building2} title="Institution approval pending" action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/college/institution')}>Institution profile</Button>}>
        You can prepare draft vacancies, but publishing is available once your institution is approved.
      </Callout>}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <StatCard label="Active vacancies" value={String(mine.filter((v) => v.status === 'published').length).padStart(2, '0')} hint="Published listings" icon={BriefcaseBusiness} />
        <StatCard label="Applications" value={String(received.length).padStart(2, '0')} hint="Received overall" icon={ClipboardList} tone="green" />
        <StatCard label="Shortlisted" value={String(shortlisted.length).padStart(2, '0')} hint="Moving forward" icon={UsersRound} tone="amber" />
        <StatCard label="Drafts" value={String(mine.filter((v) => v.status === 'draft').length).padStart(2, '0')} hint="Not yet published" icon={Building2} tone="red" />
      </div>
      <div className="grid-2">
        <Card>
          <CardHeader title="Recent applications" subtitle="Candidates who applied to your vacancies" icon={UsersRound} action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/college/applicants')}>View all</Button>} />
          {recent.length === 0 ? <EmptyState compact icon={UsersRound} title="No applications yet" description="Publish a vacancy to start receiving applications." action={<Button size="sm" onClick={() => navigate('/app/college/vacancies/new')}>Post a vacancy</Button>} /> : recent.map((a) => {
            const applicant = users.find((u) => u.id === a.applicantId);
            const vacancy = vacancies.find((v) => v.id === a.vacancyId);
            return <button className="app-row" key={a.id} onClick={() => navigate(`/app/college/applicants/${a.id}`)}><span className="avatar avatar-sm">{applicant?.name?.slice(0, 2).toUpperCase() || '??'}</span><span className="app-row-main"><strong>{applicant?.name || 'Applicant'}</strong><span className="muted small">{vacancy?.title || 'Vacancy'} / {dateLabel(a.submittedAt)}</span></span><ArrowRight size={16} color="var(--muted)" /></button>;
          })}
        </Card>
        <div className="stack">
          <Card>
            <CardHeader title="Your latest vacancies" subtitle="Listings and their current status" icon={BriefcaseBusiness} action={<Button size="sm" variant="secondary" onClick={() => navigate('/app/college/vacancies')}>Manage</Button>} />
            <div className="card-pad">{[...mine].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4).map((v) => <div className="info-row" key={v.id}><dt style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.title}</dt><dd className="small">{v.status} / {received.filter((a) => a.vacancyId === v.id).length} applicants</dd></div>)}{mine.length === 0 && <p className="muted small">No vacancies created yet.</p>}</div>
          </Card>
          <Card className="card-pad"><div className="row" style={{ alignItems: 'flex-start' }}><span className="feature-icon" style={{ marginBottom: 0 }}><CheckCircle2 size={20} /></span><div><h3>Build a strong shortlist</h3><p className="muted small">Review applicants, verify their summary and move candidates through your hiring stages.</p><Button variant="link-btn" onClick={() => navigate('/app/college/applicants')}>Review applicants</Button></div></div></Card>
        </div>
      </div>
    </div>
  );
}
