import { useState } from 'react';
import { CalendarDays, CheckCircle2, Eye, Flag, Search, Trash2 } from 'lucide-react';
import { useApp, dateLabel, dateTimeLabel } from '../../store.jsx';
import {
  Badge, Button, ConfirmDialog, EmptyState, Modal, SearchInput, SectionTitle,
  StatusPill, Table, Tabs,
} from '../../ui.jsx';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'flagged', label: 'Flagged' },
  { id: 'closed', label: 'Closed' },
];

export default function ModerationPage() {
  const { vacancies, users, setVacancyStatus, deleteVacancy } = useApp();
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const collegeName = (vacancy) => users.find((u) => u.id === vacancy?.collegeId)?.name || 'Institution';
  const rows = vacancies.filter((v) => {
    const text = `${v.title} ${v.department} ${v.location} ${collegeName(v)}`.toLowerCase();
    return (tab === 'all' || v.status === tab) && text.includes(query.trim().toLowerCase());
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div>
      <SectionTitle title="Vacancy moderation" subtitle="Review reported listings and manage their visibility." />
      <div style={{ marginBottom: 16 }}>
        <Tabs
          tabs={FILTERS.map((f) => ({ ...f, count: f.id === 'all' ? vacancies.length : vacancies.filter((v) => v.status === f.id).length }))}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div className="filter-bar"><SearchInput value={query} onChange={setQuery} placeholder="Search vacancies, colleges or departments" /></div>
      {rows.length === 0 ? (
        <EmptyState icon={Search} title="No vacancies found" description="Try another search term or status filter." action={<Button variant="secondary" onClick={() => { setTab('all'); setQuery(''); }}>Clear filters</Button>} />
      ) : (
        <div className="card-flush">
          <Table>
            <thead><tr><th>Vacancy</th><th>Status</th><th>Reports</th><th>Deadline</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
            <tbody>{rows.map((v) => (
              <tr key={v.id}>
                <td>
                  <strong>{v.title}</strong>
                  <div className="small muted">{collegeName(v)} / {v.department} / {v.location}</div>
                </td>
                <td><StatusPill status={v.status} /></td>
                <td>
                  {(v.reports || []).length === 0 ? <span className="small muted">No reports</span> : (
                    <div className="stack" style={{ gap: 4 }}>
                      <Badge tone="amber">{v.reports.length} report{v.reports.length === 1 ? '' : 's'}</Badge>
                      {v.reports.slice(0, 2).map((r) => <span key={r.id} className="small muted">{r.reason}</span>)}
                      {v.reports.length > 2 && <span className="small muted">+{v.reports.length - 2} more</span>}
                    </div>
                  )}
                </td>
                <td><span className="row small muted" style={{ gap: 5 }}><CalendarDays size={14} />{dateLabel(v.deadline)}</span></td>
                <td>
                  <div className="row" style={{ justifyContent: 'flex-end' }}>
                    <Button size="sm" variant="ghost" icon={Eye} onClick={() => setDetail(v)}>View</Button>
                    {v.status !== 'flagged' && <Button size="sm" variant="ghost" icon={Flag} onClick={() => setVacancyStatus(v.id, 'flagged')}>Flag</Button>}
                    {v.status !== 'published' && <Button size="sm" variant="ghost" icon={CheckCircle2} onClick={() => setVacancyStatus(v.id, 'published')}>{v.status === 'flagged' ? 'Unflag' : 'Publish'}</Button>}
                    {v.status !== 'closed' && <Button size="sm" variant="ghost" onClick={() => setVacancyStatus(v.id, 'closed')}>Close</Button>}
                    <Button size="sm" variant="ghost" icon={Trash2} onClick={() => setToDelete(v)} />
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </Table>
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.title || 'Vacancy preview'}
        subtitle={detail ? `${collegeName(detail)} / ${detail.location} / ${detail.type}` : ''}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setDetail(null)}>Close preview</Button>}
      >
        {detail && (
          <div className="stack">
            <div className="row between row-wrap">
              <StatusPill status={detail.status} />
              <span className="small muted">Posted {dateLabel(detail.createdAt)} / Deadline {dateLabel(detail.deadline)}</span>
            </div>
            <div><h3>Description</h3><p className="muted small" style={{ margin: 0 }}>{detail.description || 'No description supplied.'}</p></div>
            <div>
              <h3>Responsibilities</h3>
              {(detail.responsibilities || []).length ? <ul className="muted small" style={{ paddingLeft: 18, margin: 0 }}>{detail.responsibilities.map((r, i) => <li key={i} style={{ marginBottom: 5 }}>{r}</li>)}</ul> : <p className="muted small">None listed.</p>}
            </div>
            <div>
              <h3>Eligibility</h3>
              {(detail.eligibility || []).length ? <ul className="muted small" style={{ paddingLeft: 18, margin: 0 }}>{detail.eligibility.map((r, i) => <li key={i} style={{ marginBottom: 5 }}>{r}</li>)}</ul> : <p className="muted small">None listed.</p>}
            </div>
            <div>
              <h3>Reports</h3>
              {(detail.reports || []).length === 0 ? <p className="muted small" style={{ margin: 0 }}>No reports submitted for this vacancy.</p> : detail.reports.map((r) => (
                <div className="profile-row" key={r.id}>
                  <strong className="small">{r.reason}</strong>
                  <span className="small muted">Reported by {users.find((u) => u.id === r.by)?.name || 'a user'} / {dateTimeLabel(r.at)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Remove this vacancy?"
        message={`“${toDelete?.title || ''}” and its applications will be permanently removed from this prototype.`}
        confirmLabel="Remove vacancy"
        destructive
        onConfirm={() => deleteVacancy(toDelete.id)}
      />
    </div>
  );
}
