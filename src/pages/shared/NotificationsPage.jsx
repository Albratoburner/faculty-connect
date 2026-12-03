import { useState } from 'react';
import { Bell, CheckCheck, Inbox } from 'lucide-react';
import { Button, Card, EmptyState, SectionTitle, Tabs } from '../../ui.jsx';
import { useApp, dateTimeLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

export default function NotificationsPage() {
  const { notifications, currentUser, markNotification, markAllNotifications, toast } = useApp();
  const [tab, setTab] = useState('all');
  const mine = notifications.filter((n) => n.userId === currentUser?.id);
  const filtered = tab === 'unread' ? mine.filter((n) => !n.read) : mine;

  return (
    <div>
      <SectionTitle title="Notifications" subtitle="Status changes, requests and updates across your account." action={
        <Button variant="secondary" size="sm" icon={CheckCheck} disabled={!mine.some((n) => !n.read)} onClick={() => { markAllNotifications(currentUser.id); toast('All notifications marked as read.'); }}>Mark all read</Button>
      } />
      <Tabs tabs={[{ id: 'all', label: 'All', count: mine.length }, { id: 'unread', label: 'Unread', count: mine.filter((n) => !n.read).length }]} value={tab} onChange={setTab} style={{ marginBottom: 16 }} />
      {filtered.length === 0 ? <EmptyState icon={Inbox} title={tab === 'unread' ? 'No unread notifications' : 'No notifications yet'} description="Updates about applications, verification and institution approvals will appear here." /> : (
        <Card>
          {filtered.map((n) => (
            <button key={n.id} className={`notif-row ${n.read ? '' : 'unread'}`} onClick={() => { markNotification(n.id); if (n.link) navigate(n.link.replace(/^#/, '')); }}>
              <span className="notif-icon"><Bell size={17} /></span>
              <span className="notif-body"><strong>{n.title}</strong><span>{n.body}</span><time>{dateTimeLabel(n.at)}</time></span>
              {!n.read && <span className="notif-new" aria-label="Unread" />}
            </button>
          ))}
        </Card>
      )}
    </div>
  );
}
