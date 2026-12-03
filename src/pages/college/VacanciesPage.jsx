import { useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Pencil, Plus, Search, Trash2, XCircle } from 'lucide-react';
import {
  Button, ConfirmDialog, EmptyState, Pagination, SearchInput, SectionTitle,
  StatusPill, Table, Tabs,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const PER_PAGE = 8;

export default function VacanciesPage() {
  const { vacancies, applications, currentUser, setVacancyStatus, deleteVacancy } = useApp();
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const mine = vacancies.filter((v) => v.collegeId === currentUser.id);
  const rows = mine.filter((v) => (tab === 'All' || v.status === tab.toLowerCase()) && `${v.title} ${v.location} ${v.department}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div>
      <SectionTitle title="Manage vacancies" subtitle="Create, publish and maintain your listings." action={<Button icon={Plus} onClick={() => navigate('/app/college/vacancies/new')}>Post vacancy</Button>} />
      <CalloutApproval />
      <Tabs tabs={['All', 'Published', 'Draft', 'Closed', 'Flagged'].map((s) => ({ id: s, label: s, count: s === 'All' ? mine.length : mine.filter((v) => v.status === s.toLowerCase()).length }))} value={tab} onChange={(t) => { setTab(t); setPage(1); }} style={{ marginBottom: 14 }} />
      <div className="filter-bar"><SearchInput value={query} onChange={(q) => { setQuery(q); setPage(1); }} placeholder="Search vacancies" /></div>
      {rows.length === 0 ? <EmptyState icon={Search} title="No vacancies found" description={mine.length ? 'Try another search or status filter.' : 'Post your first vacancy to start recruiting.'} action={<Button onClick={() => navigate('/app/college/vacancies/new')}>Post vacancy</Button>} /> : (
        <div className="card-flush">
          <Table>
            <thead><tr><th>Vacancy</th><th>Status</th><th>Deadline</th><th>Applicants</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
            <tbody>{rows.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((v) => (
              <tr key={v.id}>
                <td><strong>{v.title}</strong><div className="small muted">{v.department} / {v.location} / {v.type}</div></td>
                <td><StatusPill status={v.status} /></td>
                <td><span className="row small" style={{ gap: 5 }}><CalendarDays size={14} />{dateLabel(v.deadline)}</span></td>
                <td>{applications.filter((a) => a.vacancyId === v.id).length}</td>
                <td><div className="row" style={{ justifyContent: 'flex-end' }}>
                  <Button size="sm" variant="ghost" icon={Pencil} onClick={() => navigate(`/app/college/vacancies/${v.id}/edit`)}>Edit</Button>
                  {v.status === 'published' ? <Button size="sm" variant="ghost" icon={XCircle} onClick={() => setVacancyStatus(v.id, 'closed')}>Close</Button>
                    : v.status === 'closed' || v.status === 'flagged' ? <Button size="sm" variant="ghost" onClick={() => setVacancyStatus(v.id, 'published')}>Reopen</Button> : null}
                  <Button size="sm" variant="ghost" icon={Trash2} onClick={() => setToDelete(v)} />
                </div></td>
              </tr>
            ))}</tbody>
          </Table>
          <Pagination page={page} total={rows.length} perPage={PER_PAGE} onChange={setPage} />
        </div>
      )}
      <ConfirmDialog open={Boolean(toDelete)} onClose={() => setToDelete(null)} title="Delete this vacancy?" message={`“${toDelete?.title || ''}” and its applications will be permanently removed from this prototype.`} confirmLabel="Delete vacancy" destructive onConfirm={() => deleteVacancy(toDelete.id)} />
    </div>
  );
}

function CalloutApproval() {
  const { currentUser } = useApp();
  if (currentUser.approvalStatus === 'approved') return null;
  return <div className="callout callout-warning"><BriefcaseBusiness size={19} className="callout-icon" /><div className="callout-text"><strong>Publishing is locked</strong><p>Your institution is not approved yet. You can save drafts now and publish after approval.</p></div><button className="link-btn" onClick={() => navigate('/app/college/institution')}>Institution profile</button></div>;
}
