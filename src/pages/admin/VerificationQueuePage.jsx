import { useState } from 'react';
import { ArrowRight, FileCheck2, Search } from 'lucide-react';
import {
  Button, EmptyState, SearchInput, SectionTitle, StatusPill, Table, Tabs,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'in_review', label: 'Under review' },
  { id: 'verified', label: 'Approved' },
  { id: 'needs_info', label: 'Needs info' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'expired', label: 'Expired' },
];

export default function VerificationQueuePage() {
  const { verifications, users } = useApp();
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const submitted = verifications.filter((v) => v.submittedAt);
  const rows = submitted.filter((v) => {
    const applicant = users.find((u) => u.id === v.applicantId);
    const text = `${applicant?.name || ''} ${applicant?.email || ''}`.toLowerCase();
    return (tab === 'all' || v.status === tab) && text.includes(query.trim().toLowerCase());
  }).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  const clearFilters = () => { setTab('all'); setQuery(''); };

  return (
    <div>
      <SectionTitle title="Verification queue" subtitle="Review submitted credentials and record a decision for each applicant." />
      <div style={{ marginBottom: 16 }}>
        <Tabs
          tabs={FILTERS.map((f) => ({ ...f, count: f.id === 'all' ? submitted.length : submitted.filter((v) => v.status === f.id).length }))}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div className="filter-bar"><SearchInput value={query} onChange={setQuery} placeholder="Search by applicant name or email" /></div>
      {rows.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No verification requests found"
          description={submitted.length ? 'Try another search term or status filter.' : 'No credentials have been submitted for review yet.'}
          action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
        />
      ) : (
        <div className="card-flush">
          <Table>
            <thead><tr><th>Applicant</th><th>Status</th><th>Submitted</th><th>Assigned reviewer</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
            <tbody>{rows.map((v) => {
              const applicant = users.find((u) => u.id === v.applicantId);
              return (
                <tr key={v.id}>
                  <td>
                    <div className="row">
                      <span className="avatar avatar-sm">{applicant?.name?.slice(0, 2).toUpperCase() || '??'}</span>
                      <div><strong>{applicant?.name || 'Applicant'}</strong><div className="small muted">{applicant?.email || 'Not provided'}</div></div>
                    </div>
                  </td>
                  <td><StatusPill status={v.status} /></td>
                  <td className="small muted">{dateLabel(v.submittedAt)}</td>
                  <td className="small muted">{v.reviewer || 'Unassigned'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/app/admin/verification/${v.id}`)}>Review</Button>
                  </td>
                </tr>
              );
            })}</tbody>
          </Table>
        </div>
      )}
      <p className="small muted row" style={{ gap: 6, marginTop: 14 }}><Search size={14} /> Showing {rows.length} of {submitted.length} submitted requests.</p>
    </div>
  );
}
