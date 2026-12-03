import { useState } from 'react';
import { BriefcaseBusiness, CalendarDays, ChevronRight, FileText, Search } from 'lucide-react';
import { Button, Card, EmptyState, SearchInput, SectionTitle, StatusPill, Tabs } from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const STAGES = ['All', 'Submitted', 'Under review', 'Shortlisted', 'Interview', 'Selected', 'Not selected', 'Withdrawn'];

export default function ApplicationsPage() {
  const { applications, vacancies, users, currentUser } = useApp();
  const [stage, setStage] = useState('All');
  const [query, setQuery] = useState('');
  const mine = applications.filter((a) => a.applicantId === currentUser.id);
  const rows = mine.filter((a) => {
    const vacancy = vacancies.find((v) => v.id === a.vacancyId);
    const college = users.find((u) => u.id === vacancy?.collegeId)?.name || '';
    return (stage === 'All' || a.status === stage) && `${vacancy?.title || ''} ${college}`.toLowerCase().includes(query.toLowerCase());
  }).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  return (
    <div>
      <SectionTitle title="My applications" subtitle="Every role you have applied for, and where it stands." action={<Button icon={Search} variant="secondary" size="sm" onClick={() => navigate('/app/jobs')}>Find more jobs</Button>} />
      <Tabs tabs={STAGES.map((s) => ({ id: s, label: s, count: s === 'All' ? mine.length : mine.filter((a) => a.status === s).length }))} value={stage} onChange={setStage} style={{ marginBottom: 16 }} />
      <div className="filter-bar"><SearchInput value={query} onChange={setQuery} placeholder="Search by job title or college" /></div>
      {rows.length === 0 ? <EmptyState icon={FileText} title={mine.length ? 'No applications match' : 'No applications yet'} description={mine.length ? 'Try a different stage or search term.' : 'Once you apply for a vacancy, it will appear here with its current status.'} action={<Button onClick={() => navigate('/app/jobs')}>Browse vacancies</Button>} /> : (
        <Card>
          {rows.map((a) => {
            const vacancy = vacancies.find((v) => v.id === a.vacancyId);
            const college = users.find((u) => u.id === vacancy?.collegeId);
            return (
              <button className="app-row" key={a.id} onClick={() => navigate(`/app/applications/${a.id}`)}>
                <span className="notif-icon"><BriefcaseBusiness size={17} /></span>
                <span className="app-row-main"><strong>{vacancy?.title || 'Vacancy removed'}</strong><span className="muted small">{college?.name || 'Institution'} / Submitted {dateLabel(a.submittedAt)}</span></span>
                <StatusPill status={a.status} />
                <ChevronRight size={17} color="var(--muted)" />
              </button>
            );
          })}
        </Card>
      )}
      <p className="small muted row" style={{ gap: 6, marginTop: 14 }}><CalendarDays size={14} /> Statuses are updated by the institution as your application progresses.</p>
    </div>
  );
}
