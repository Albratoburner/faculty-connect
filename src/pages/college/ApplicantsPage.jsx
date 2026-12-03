import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  Avatar, Button, EmptyState, Pagination, SearchInput, SectionTitle,
  StatusPill, Table, Tabs,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const PER_PAGE = 8;
const STAGES = ['All', 'Submitted', 'Under review', 'Shortlisted', 'Interview', 'Selected', 'Not selected', 'Withdrawn'];

export default function ApplicantsPage() {
  const { currentUser, vacancies, applications, users, verifications } = useApp();
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const mine = vacancies.filter((v) => v.collegeId === currentUser.id);
  const rows = applications.filter((a) => {
    const vacancy = mine.find((v) => v.id === a.vacancyId);
    const applicant = users.find((u) => u.id === a.applicantId);
    return vacancy && (tab === 'All' || a.status === tab)
      && `${applicant?.name || ''} ${vacancy.title}`.toLowerCase().includes(query.toLowerCase());
  }).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  const verificationStatus = (app) => verifications.find((v) => v.applicantId === app.applicantId)?.status || 'none';

  return (
    <div>
      <SectionTitle title="Applicants" subtitle="Review candidates who applied to your vacancies and move them through hiring." />
      <Tabs
        tabs={STAGES.map((s) => ({ id: s, label: s, count: s === 'All' ? rows.length : applications.filter((a) => mine.some((v) => v.id === a.vacancyId) && a.status === s).length }))}
        value={tab}
        onChange={(t) => { setTab(t); setPage(1); }}
        style={{ marginBottom: 14 }}
      />
      <div className="filter-bar"><SearchInput value={query} onChange={(q) => { setQuery(q); setPage(1); }} placeholder="Search candidates or vacancies" /></div>
      {rows.length === 0 ? <EmptyState
        icon={Search}
        title="No applicants found"
        description={mine.length ? 'Try a different search or hiring stage.' : 'Publish a vacancy to start receiving applications.'}
        action={mine.length
          ? <Button variant="secondary" onClick={() => { setTab('All'); setQuery(''); setPage(1); }}>Clear filters</Button>
          : <Button onClick={() => navigate('/app/college/vacancies/new')}>Post a vacancy</Button>}
      /> : (
        <div className="card-flush">
          <Table>
            <thead><tr>
              <th>Candidate</th><th>Vacancy</th><th>Qualification</th><th>Relevant experience</th>
              <th>Verification</th><th>Hiring stage</th><th style={{ textAlign: 'right' }}>Profile</th>
            </tr></thead>
            <tbody>{rows.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((a) => {
              const applicant = users.find((u) => u.id === a.applicantId);
              const vacancy = mine.find((v) => v.id === a.vacancyId);
              const education = applicant?.education?.[0];
              const experience = applicant?.experience?.[0];
              return (
                <tr key={a.id}>
                  <td><div className="row"><Avatar name={applicant?.name} size="sm" /><div><strong>{applicant?.name || 'Applicant'}</strong><div className="small muted">{dateLabel(a.submittedAt)}</div></div></div></td>
                  <td><strong>{vacancy?.title || 'Vacancy'}</strong><div className="small muted">{vacancy?.department || ''}</div></td>
                  <td>{education?.degree || 'Not provided'}{education?.school && <div className="small muted">{education.school}{education.year ? ` / ${education.year}` : ''}</div>}</td>
                  <td>{experience ? `${experience.role}${experience.org ? `, ${experience.org}` : ''}` : 'Not provided'}{experience?.period && <div className="small muted">{experience.period}</div>}</td>
                  <td><StatusPill status={verificationStatus(a)} /></td>
                  <td><StatusPill status={a.status} /></td>
                  <td style={{ textAlign: 'right' }}><Button size="sm" variant="secondary" onClick={() => navigate(`/app/college/applicants/${a.id}`)}>View profile</Button></td>
                </tr>
              );
            })}</tbody>
          </Table>
          <Pagination page={page} total={rows.length} perPage={PER_PAGE} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
