import { useEffect, useState } from 'react';
import {
  Bell, BriefcaseBusiness, CheckCircle2, ClipboardList, FileCheck2, FileText, History,
  LayoutDashboard, LogOut, Menu, Search, Settings, ShieldCheck, UserRound, UsersRound,
  Building2, Flag, AlertTriangle, ChevronDown, GraduationCap,
} from 'lucide-react';
import { AppProvider, useApp, dateLabel } from './store.jsx';
import { useRoute, navigate } from './router.jsx';
import { Avatar, Button, EmptyState, IconButton, ToastHost } from './ui.jsx';

import LandingPage from './pages/public/LandingPage.jsx';
import HowItWorksPage from './pages/public/HowItWorksPage.jsx';
import LoginPage from './pages/public/LoginPage.jsx';
import RegisterPage from './pages/public/RegisterPage.jsx';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage.jsx';

import JobsPage from './pages/applicant/JobsPage.jsx';
import JobDetailsPage from './pages/applicant/JobDetailsPage.jsx';
import VerificationPage from './pages/applicant/VerificationPage.jsx';
import ApplyPage from './pages/applicant/ApplyPage.jsx';
import ApplicationsPage from './pages/applicant/ApplicationsPage.jsx';
import ApplicationDetailsPage from './pages/applicant/ApplicationDetailsPage.jsx';
import ProfilePage from './pages/applicant/ProfilePage.jsx';

import CollegeOverviewPage from './pages/college/CollegeOverviewPage.jsx';
import VacanciesPage from './pages/college/VacanciesPage.jsx';
import VacancyEditorPage from './pages/college/VacancyEditorPage.jsx';
import ApplicantsPage from './pages/college/ApplicantsPage.jsx';
import CandidateDetailsPage from './pages/college/CandidateDetailsPage.jsx';
import InstitutionPage from './pages/college/InstitutionPage.jsx';

import AdminOverviewPage from './pages/admin/AdminOverviewPage.jsx';
import VerificationQueuePage from './pages/admin/VerificationQueuePage.jsx';
import VerificationReviewPage from './pages/admin/VerificationReviewPage.jsx';
import CollegeApprovalsPage from './pages/admin/CollegeApprovalsPage.jsx';
import ModerationPage from './pages/admin/ModerationPage.jsx';
import AuditPage from './pages/admin/AuditPage.jsx';

import NotificationsPage from './pages/shared/NotificationsPage.jsx';
import SettingsPage from './pages/shared/SettingsPage.jsx';

const homeFor = (role) => role === 'applicant' ? '/app/jobs' : role === 'college' ? '/app/college/overview' : '/app/admin/overview';

const NAV = {
  applicant: [
    { label: 'Find jobs', path: '/app/jobs', icon: Search, section: 'Explore' },
    { label: 'My applications', path: '/app/applications', icon: ClipboardList, section: 'Explore' },
    { label: 'Verification', path: '/app/verification', icon: ShieldCheck, section: 'Your account' },
    { label: 'Profile', path: '/app/profile', icon: UserRound, section: 'Your account' },
    { label: 'Notifications', path: '/app/notifications', icon: Bell, section: 'Your account' },
    { label: 'Settings', path: '/app/settings', icon: Settings, section: 'Your account' },
  ],
  college: [
    { label: 'Overview', path: '/app/college/overview', icon: LayoutDashboard, section: 'Workspace' },
    { label: 'Manage vacancies', path: '/app/college/vacancies', icon: BriefcaseBusiness, section: 'Workspace' },
    { label: 'Applicants', path: '/app/college/applicants', icon: UsersRound, section: 'Workspace' },
    { label: 'Browse jobs', path: '/app/jobs', icon: Search, section: 'Explore' },
    { label: 'Institution profile', path: '/app/college/institution', icon: Building2, section: 'Your account' },
    { label: 'Notifications', path: '/app/notifications', icon: Bell, section: 'Your account' },
    { label: 'Settings', path: '/app/settings', icon: Settings, section: 'Your account' },
  ],
  admin: [
    { label: 'Overview', path: '/app/admin/overview', icon: LayoutDashboard, section: 'Administration' },
    { label: 'Verification queue', path: '/app/admin/verification', icon: FileCheck2, section: 'Administration' },
    { label: 'College approvals', path: '/app/admin/colleges', icon: Building2, section: 'Administration' },
    { label: 'Vacancy moderation', path: '/app/admin/moderation', icon: Flag, section: 'Administration' },
    { label: 'Audit history', path: '/app/admin/audit', icon: History, section: 'Administration' },
    { label: 'Browse jobs', path: '/app/jobs', icon: Search, section: 'Explore' },
    { label: 'Notifications', path: '/app/notifications', icon: Bell, section: 'Your account' },
    { label: 'Settings', path: '/app/settings', icon: Settings, section: 'Your account' },
  ],
};

const TITLES = {
  '/app/jobs': ['Find teaching opportunities', 'Browse published teaching vacancies'],
  '/app/applications': ['My applications', 'Track everything you have applied for'],
  '/app/verification': ['Verification center', 'Complete and track your credential review'],
  '/app/profile': ['My profile', 'The information colleges can see'],
  '/app/notifications': ['Notifications', 'Your latest updates'],
  '/app/settings': ['Settings', 'Account preferences'],
  '/app/college/overview': ['Workspace overview', 'Your institution at a glance'],
  '/app/college/vacancies': ['Manage vacancies', 'Create, publish and maintain your listings'],
  '/app/college/vacancies/new': ['Post a vacancy', 'Describe the role and publish when ready'],
  '/app/college/applicants': ['Applicants', 'Review verified candidates'],
  '/app/college/institution': ['Institution profile', 'Details and approval status'],
  '/app/admin/overview': ['Admin overview', 'Platform review activity'],
  '/app/admin/verification': ['Verification queue', 'Review applicant evidence'],
  '/app/admin/colleges': ['College approvals', 'Institution verification requests'],
  '/app/admin/moderation': ['Vacancy moderation', 'Review reports and listings'],
  '/app/admin/audit': ['Audit history', 'Record of review decisions'],
};

function titleFor(path, parts) {
  if (TITLES[path]) return TITLES[path];
  if (parts[1] === 'jobs' && parts[2]) return ['Vacancy details', 'Full job description and application options'];
  if (parts[1] === 'apply') return ['Apply for this role', 'A short form using your verified profile'];
  if (parts[1] === 'applications' && parts[2]) return ['Application details', 'Timeline and hiring updates'];
  if (parts[1] === 'college' && parts[2] === 'vacancies' && parts[3] !== 'new') return ['Edit vacancy', 'Update your listing'];
  if (parts[1] === 'college' && parts[2] === 'applicants' && parts[3]) return ['Candidate details', 'Profile and hiring actions'];
  if (parts[1] === 'admin' && parts[2] === 'verification' && parts[3]) return ['Verification review', 'Evidence checklist and decision'];
  return ['FacultyConnect', ''];
}

function PublicLayout({ path }) {
  return (
    <>
      <header className="public-header">
        <nav className="public-nav" aria-label="Main">
          <button className="logo" style={{ border: 0, background: 'none' }} onClick={() => navigate('/')}><span className="logo-mark">FC</span>Faculty<span className="logo-accent">Connect</span></button>
          <div className="public-links">
            <a href="#/how-it-works">How it works</a>
            <a href="#/login">Sign in</a>
            <Button size="sm" variant="navy" onClick={() => navigate('/register')}>Create account</Button>
          </div>
        </nav>
      </header>
      {path === '/how-it-works' ? <HowItWorksPage /> : path === '/login' ? <LoginPage /> : path === '/register' || path.startsWith('/register/') ? <RegisterPage /> : path === '/forgot-password' ? <ForgotPasswordPage /> : <LandingPage />}
      <footer className="public-footer"><div className="public-footer-inner">
        <div><div className="logo"><span className="logo-mark">FC</span>Faculty<span className="logo-accent" style={{ color: '#bdcfe5' }}>Connect</span></div><p style={{ fontSize: 12, marginTop: 8 }}>Teaching careers and college recruitment in Nepal.</p></div>
        <div className="row" style={{ gap: 20 }}><a style={{ color: '#cbd5e1' }} href="#/how-it-works">How it works</a><a style={{ color: '#cbd5e1' }} href="#/login">Sign in</a><button className="link-btn" style={{ color: '#bdcfe5' }} onClick={() => navigate('/register')}>Register</button></div>
      </div></footer>
    </>
  );
}

function PortalLayout({ path, parts }) {
  const { currentUser, notifications, quickLogin, logout, markNotification } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const role = currentUser.role;
  const mine = notifications.filter((n) => n.userId === currentUser.id);
  const unread = mine.filter((n) => !n.read).length;
  const [title, subtitle] = titleFor(path, parts);

  useEffect(() => { setMobileOpen(false); setNotifOpen(false); setAccountOpen(false); }, [path]);

  const isActive = (itemPath) => itemPath === path || (itemPath === '/app/college/vacancies' && path.startsWith('/app/college/vacancies/')) || (itemPath === '/app/college/applicants' && path.startsWith('/app/college/applicants/')) || (itemPath === '/app/admin/verification' && path.startsWith('/app/admin/verification/')) || (itemPath === '/app/applications' && path.startsWith('/app/applications/')) || (itemPath === '/app/jobs' && (path.startsWith('/app/jobs/') || path.startsWith('/app/apply/')));

  const groups = [...new Set(NAV[role].map((n) => n.section))];
  const demoAccounts = [
    { id: 'u1', label: 'Applicant / Verified' }, { id: 'u6', label: 'Applicant / Unverified' },
    { id: 'c1', label: 'College / Approved' }, { id: 'c2', label: 'College / Pending' }, { id: 'a1', label: 'Administrator' },
  ];

  return (
    <div className="app-shell">
      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <button className="logo" style={{ border: 0, background: 'none', cursor: 'pointer' }} onClick={() => navigate(homeFor(role))}><span className="logo-mark">FC</span>Faculty<span className="logo-accent" style={{ color: '#bdcfe5' }}>Connect</span></button>
        <div className="sidebar-scroll">
          {groups.map((group) => (
            <div key={group}>
              <div className="nav-group-label">{group}</div>
              {NAV[role].filter((n) => n.section === group).map(({ label, path: p, icon: Icon }) => (
                <button key={p} className={`nav-item ${isActive(p) ? 'active' : ''}`} onClick={() => navigate(p)}><Icon size={17} /><span>{label}</span>{label === 'Notifications' && unread > 0 && <span className="nav-count">{unread}</span>}</button>
              ))}
            </div>
          ))}
        </div>
        <div className="sidebar-foot"><div className="sidebar-user"><Avatar name={currentUser.name} logo={currentUser.logo} /><div><strong>{currentUser.name}</strong><small>{role === 'applicant' ? 'Applicant' : role === 'college' ? 'College representative' : 'Administrator'}</small></div></div></div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <IconButton icon={Menu} label="Open navigation" className="mobile-menu" onClick={() => setMobileOpen(true)} />
            <div><h1>{title}</h1><div className="topbar-subtitle">{subtitle}</div></div>
          </div>
          <div className="topbar-actions">
            <div className="notif-wrap">
              <IconButton icon={Bell} label={`Notifications${unread ? `, ${unread} unread` : ''}`} onClick={() => { setNotifOpen(!notifOpen); setAccountOpen(false); }} />
              {unread > 0 && <span className="notif-dot" />}
              {notifOpen && <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 45 }} onClick={() => setNotifOpen(false)} />
                <div className="popover">
                  <div className="popover-head"><strong>Notifications</strong><button className="link-btn" onClick={() => { navigate('/app/notifications'); setNotifOpen(false); }}>View all</button></div>
                  <div className="popover-list">
                    {mine.length === 0 ? <div style={{ padding: 22, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>No notifications yet.</div> : mine.slice(0, 8).map((n) => (
                      <button key={n.id} className={`popover-item ${n.read ? '' : 'unread'}`} onClick={() => { markNotification(n.id); setNotifOpen(false); if (n.link) navigate(n.link.replace(/^#/, '')); }}>
                        <strong>{n.title}</strong><p>{n.body}</p><time>{dateLabel(n.at)}</time>
                      </button>
                    ))}
                  </div>
                </div>
              </>}
            </div>
            <div className="notif-wrap">
              <button className="account-btn" onClick={() => { setAccountOpen(!accountOpen); setNotifOpen(false); }}><Avatar name={currentUser.name} logo={currentUser.logo} size="sm" /><div><strong>{currentUser.name}</strong><small>{role.replace(/^./, (c) => c.toUpperCase())}</small></div><ChevronDown size={14} color="var(--muted)" /></button>
              {accountOpen && <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 45 }} onClick={() => setAccountOpen(false)} />
                <div className="popover" style={{ width: 260 }}>
                  <div className="popover-head"><strong>{currentUser.name}</strong><small className="muted">{currentUser.email}</small></div>
                  <div style={{ padding: 8 }}>
                    {role === 'applicant' && <button className="nav-item" style={{ color: 'var(--text)' }} onClick={() => navigate('/app/profile')}><UserRound size={16} /> My profile</button>}
                    {role === 'college' && <button className="nav-item" style={{ color: 'var(--text)' }} onClick={() => navigate('/app/college/institution')}><Building2 size={16} /> Institution profile</button>}
                    <button className="nav-item" style={{ color: 'var(--text)' }} onClick={() => navigate('/app/settings')}><Settings size={16} /> Settings</button>
                    <div className="nav-group-label" style={{ color: '#94a3b8' }}>Switch demo account</div>
                    {demoAccounts.filter((a) => a.id !== currentUser.id).map((a) => <button key={a.id} className="nav-item" style={{ color: 'var(--text)', fontSize: 12 }} onClick={() => { quickLogin(a.id); setAccountOpen(false); navigate(homeFor(a.id.startsWith('c') ? 'college' : a.id.startsWith('a') ? 'admin' : 'applicant')); }}><GraduationCap size={15} /> {a.label}</button>)}
                    <div className="divider" style={{ margin: '8px 0' }} />
                    <button className="nav-item" style={{ color: 'var(--red)' }} onClick={() => { logout(); setAccountOpen(false); navigate('/'); }}><LogOut size={16} /> Sign out</button>
                  </div>
                </div>
              </>}
            </div>
          </div>
        </header>
        <main className="page-content"><PortalContent path={path} parts={parts} role={role} /></main>
      </div>
    </div>
  );
}

function PortalContent({ path, parts, role }) {
  const denied = (area) => (
    <EmptyState icon={AlertTriangle} title="Permission denied" description={`This area is reserved for ${area}. Switch to a ${area} demo account from the account menu to explore it.`} action={<Button onClick={() => navigate(homeFor(role))}>Back to my home</Button>} />
  );
  if (path.startsWith('/app/college') && role !== 'college') return denied('college representatives');
  if (path.startsWith('/app/admin') && role !== 'admin') return denied('administrators');
  if (['/app/verification', '/app/profile', '/app/applications', '/app/apply'].some((p) => path === p || path.startsWith(`${p}/`)) && role !== 'applicant') return denied('applicants');

  if (parts[1] === 'jobs' && parts[2]) return <JobDetailsPage id={parts[2]} />;
  if (parts[1] === 'jobs') return <JobsPage />;
  if (parts[1] === 'apply') return <ApplyPage id={parts[2]} />;
  if (parts[1] === 'applications' && parts[2]) return <ApplicationDetailsPage id={parts[2]} />;
  if (parts[1] === 'applications') return <ApplicationsPage />;
  if (parts[1] === 'verification') return <VerificationPage />;
  if (parts[1] === 'profile') return <ProfilePage />;
  if (parts[1] === 'notifications') return <NotificationsPage />;
  if (parts[1] === 'settings') return <SettingsPage />;
  if (parts[1] === 'college' && parts[2] === 'overview') return <CollegeOverviewPage />;
  if (parts[1] === 'college' && parts[2] === 'vacancies' && parts[3] === 'new') return <VacancyEditorPage id={null} />;
  if (parts[1] === 'college' && parts[2] === 'vacancies' && parts[3]) return <VacancyEditorPage id={parts[3]} />;
  if (parts[1] === 'college' && parts[2] === 'vacancies') return <VacanciesPage />;
  if (parts[1] === 'college' && parts[2] === 'applicants' && parts[3]) return <CandidateDetailsPage id={parts[3]} />;
  if (parts[1] === 'college' && parts[2] === 'applicants') return <ApplicantsPage />;
  if (parts[1] === 'college' && parts[2] === 'institution') return <InstitutionPage />;
  if (parts[1] === 'admin' && parts[2] === 'overview') return <AdminOverviewPage />;
  if (parts[1] === 'admin' && parts[2] === 'verification' && parts[3]) return <VerificationReviewPage id={parts[3]} />;
  if (parts[1] === 'admin' && parts[2] === 'verification') return <VerificationQueuePage />;
  if (parts[1] === 'admin' && parts[2] === 'colleges') return <CollegeApprovalsPage />;
  if (parts[1] === 'admin' && parts[2] === 'moderation') return <ModerationPage />;
  if (parts[1] === 'admin' && parts[2] === 'audit') return <AuditPage />;
  return <EmptyState icon={CheckCircle2} title="Page not found" description="This page does not exist. Use the navigation to find your way." action={<Button onClick={() => navigate(homeFor(role))}>Go home</Button>} />;
}

function Root() {
  const { currentUser } = useApp();
  const { path, parts } = useRoute();

  useEffect(() => {
    const isPublic = ['/', '/login', '/register', '/how-it-works', '/forgot-password'].includes(path) || path.startsWith('/register/');
    if (!currentUser && !isPublic) navigate('/login');
    else if (currentUser && (path === '/' || path === '/login' || path === '/register')) navigate(homeFor(currentUser.role));
  }, [currentUser, path]);

  const isPublic = ['/', '/login', '/register', '/how-it-works', '/forgot-password'].includes(path) || path.startsWith('/register/');
  if (!isPublic && !currentUser) return null;
  return (
    <>
      {isPublic ? <PublicLayout path={path} /> : <PortalLayout path={path} parts={parts} />}
      <ToastHost />
    </>
  );
}

export default function App() {
  return <AppProvider><Root /></AppProvider>;
}
