import { useState } from 'react';
import { Building2, CheckCircle2, History, MessageSquare, XCircle } from 'lucide-react';
import {
  Button, Card, CardHeader, ConfirmDialog, EmptyState, SectionTitle, StatusPill, Table,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';

const DECISIONS = {
  approve: {
    title: 'Approve this institution?',
    message: 'The institution will be approved to publish vacancies and recruit through the platform.',
    confirmLabel: 'Approve institution',
    note: 'Institution evidence verified by the administrator.',
  },
  request_info: {
    title: 'Request more information?',
    message: 'The institution will be asked to provide clearer or additional supporting evidence.',
    confirmLabel: 'Request information',
    requireReason: true,
    reasonLabel: 'Information required',
  },
  reject: {
    title: 'Reject this institution?',
    message: 'The institution will not be approved. Give a reason that explains the decision.',
    confirmLabel: 'Reject institution',
    destructive: true,
    requireReason: true,
    reasonLabel: 'Reason for rejection',
  },
};

export default function CollegeApprovalsPage() {
  const { collegeApprovals, users, reviewCollegeApproval } = useApp();
  const [target, setTarget] = useState(null);
  const rows = [...collegeApprovals].sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
  const meta = target ? DECISIONS[target.decision] : null;

  const commit = (reason) => {
    if (!target) return;
    const notes = target.decision === 'approve' ? meta.note : reason;
    reviewCollegeApproval(target.approval.collegeId, target.decision, notes);
    setTarget(null);
  };

  return (
    <div>
      <SectionTitle title="College approvals" subtitle="Review institution evidence and record an approval decision." />
      {rows.length === 0 ? (
        <EmptyState icon={Building2} title="No approval requests" description="Institution requests will appear here when colleges submit their evidence." />
      ) : (
        <>
          <div className="card-flush">
            <Table>
              <thead><tr><th>Institution</th><th>Status</th><th>Submitted</th><th>Evidence</th><th>Reviewer notes</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
              <tbody>{rows.map((a) => {
                const college = users.find((u) => u.id === a.collegeId);
                return (
                  <tr key={a.id}>
                    <td>
                      <div className="row">
                        <span className="notif-icon"><Building2 size={17} /></span>
                        <div>
                          <strong>{college?.name || a.collegeId}</strong>
                          <div className="small muted">{college?.location || 'Not provided'}{college?.contactName ? ` / ${college.contactName}` : ''}</div>
                        </div>
                      </div>
                    </td>
                    <td><StatusPill status={a.status} /></td>
                    <td className="small muted">{dateLabel(a.submittedAt)}</td>
                    <td className="small muted" style={{ maxWidth: 220 }}>{college?.evidence || 'No evidence submitted.'}</td>
                    <td className="small muted" style={{ maxWidth: 220 }}>{a.notes || 'Not provided'}</td>
                    <td>
                      <div className="row" style={{ justifyContent: 'flex-end' }}>
                        <Button size="sm" variant="success" icon={CheckCircle2} onClick={() => setTarget({ approval: a, decision: 'approve' })}>Approve</Button>
                        <Button size="sm" variant="secondary" icon={MessageSquare} onClick={() => setTarget({ approval: a, decision: 'request_info' })}>Request information</Button>
                        <Button size="sm" variant="outline-danger" icon={XCircle} onClick={() => setTarget({ approval: a, decision: 'reject' })}>Reject</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}</tbody>
            </Table>
          </div>
          <p className="small muted row" style={{ gap: 6, marginTop: 14 }}><History size={14} /> Every decision is recorded in the audit history.</p>
        </>
      )}
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={meta?.title || ''}
        message={meta?.message || ''}
        confirmLabel={meta?.confirmLabel || 'Confirm'}
        destructive={Boolean(meta?.destructive)}
        requireReason={Boolean(meta?.requireReason)}
        reasonLabel={meta?.reasonLabel || 'Reason'}
        onConfirm={commit}
      />
    </div>
  );
}
