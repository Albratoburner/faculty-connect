import { useState } from 'react';
import { Download, History, Search } from 'lucide-react';
import {
  Button, EmptyState, SearchInput, SectionTitle, Table,
} from '../../ui.jsx';
import { useApp, dateTimeLabel } from '../../store.jsx';

export default function AuditPage() {
  const { audit, toast } = useApp();
  const [query, setQuery] = useState('');
  const rows = [...audit]
    .filter((entry) => `${entry.action} ${entry.record} ${entry.reviewer} ${entry.detail || ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => new Date(b.at) - new Date(a.at));

  const exportCsv = () => {
    const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const header = ['Timestamp', 'Reviewer', 'Action', 'Affected record', 'Detail'];
    const lines = [header, ...rows.map((entry) => [
      dateTimeLabel(entry.at), entry.reviewer, entry.action, entry.record, entry.detail,
    ])].map((row) => row.map(escape).join(','));
    const blob = new Blob([`\ufeff${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'facultyconnect-audit.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast(`Exported ${rows.length} audit entries as CSV.`);
  };

  return (
    <div>
      <SectionTitle
        title="Audit history"
        subtitle="A record of reviewer actions across verification, approvals and moderation."
        action={<Button variant="secondary" icon={Download} disabled={rows.length === 0} onClick={exportCsv}>Export CSV</Button>}
      />
      <div className="filter-bar"><SearchInput value={query} onChange={setQuery} placeholder="Filter by action, record or reviewer" /></div>
      {rows.length === 0 ? (
        <EmptyState
          icon={History}
          title={audit.length ? 'No audit entries match' : 'No audit history yet'}
          description={audit.length ? 'Try a different action or record name.' : 'Decisions recorded by administrators will appear here.'}
          action={<Button variant="secondary" onClick={() => setQuery('')}>Clear search</Button>}
        />
      ) : (
        <div className="card-flush">
          <Table>
            <thead><tr><th>Timestamp</th><th>Reviewer</th><th>Action</th><th>Affected record</th><th>Detail</th></tr></thead>
            <tbody>{rows.map((entry) => (
              <tr key={entry.id}>
                <td className="small muted"><time dateTime={entry.at}>{dateTimeLabel(entry.at)}</time></td>
                <td>{entry.reviewer || 'Not provided'}</td>
                <td><strong>{entry.action}</strong></td>
                <td>{entry.record}</td>
                <td className="small muted">{entry.detail || 'Not provided'}</td>
              </tr>
            ))}</tbody>
          </Table>
        </div>
      )}
      <p className="small muted row" style={{ gap: 6, marginTop: 14 }}><Search size={14} /> Showing {rows.length} of {audit.length} recorded entries.</p>
    </div>
  );
}
