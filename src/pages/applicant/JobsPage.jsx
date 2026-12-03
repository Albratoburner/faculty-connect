import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, BookOpen, BriefcaseBusiness, Clock3, Filter, GraduationCap, MapPin,
  Plus, Search, ShieldCheck, SlidersHorizontal, X,
} from 'lucide-react';
import {
  Button, Callout, Card, Drawer, EmptyState, ErrorState, Field, Pagination,
  SearchInput, Select, SkeletonCards, StatusPill,
} from '../../ui.jsx';
import { useApp, dateLabel } from '../../store.jsx';
import { navigate } from '../../router.jsx';

const PER_PAGE = 5;
const today = () => new Date().setHours(0, 0, 0, 0);

export default function JobsPage() {
  const { vacancies, users, currentUser } = useApp();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [subject, setSubject] = useState('');
  const [type, setType] = useState('');
  const [qualification, setQualification] = useState('');
  const [deadline, setDeadline] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [simulateError, setSimulateError] = useState(false);
  const [failed, setFailed] = useState(false);

  const filterKey = [query, location, subject, type, qualification, deadline, sort, simulateError].join('|');
  useEffect(() => {
    setLoading(true);
    setFailed(false);
    const t = setTimeout(() => { setLoading(false); if (simulateError) setFailed(true); }, 380);
    return () => clearTimeout(t);
  }, [filterKey]);

  const options = useMemo(() => {
    const pool = vacancies.filter((v) => v.status === 'published');
    const uniq = (key) => [...new Set(pool.map((v) => v[key]).filter(Boolean))].sort();
    return { locations: uniq('location'), subjects: uniq('department'), types: uniq('type'), qualifications: uniq('qualification') };
  }, [vacancies]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = vacancies.filter((v) => {
      if (v.status !== 'published') return false;
      if (new Date(v.deadline).getTime() < today()) return false;
      const college = users.find((u) => u.id === v.collegeId)?.name || '';
      if (q && !`${v.title} ${v.department} ${college} ${v.description}`.toLowerCase().includes(q)) return false;
      if (location && v.location !== location) return false;
      if (subject && v.department !== subject) return false;
      if (type && v.type !== type) return false;
      if (qualification && v.qualification !== qualification) return false;
      if (deadline === 'week' && new Date(v.deadline).getTime() > Date.now() + 7 * 864e5) return false;
      if (deadline === 'month' && new Date(v.deadline).getTime() > Date.now() + 30 * 864e5) return false;
      return true;
    });
    return list.sort((a, b) => sort === 'closing'
      ? new Date(a.deadline) - new Date(b.deadline)
      : new Date(b.createdAt) - new Date(a.createdAt));
  }, [vacancies, users, query, location, subject, type, qualification, deadline, sort]);

  useEffect(() => { setPage(1); }, [filterKey]);

  const clear = () => { setQuery(''); setLocation(''); setSubject(''); setType(''); setQualification(''); setDeadline(''); setSimulateError(false); };
  const vStatus = currentUser.verificationStatus;
  const banner = {
    none: { tone: 'warning', title: 'Get verified to apply', text: 'You can browse freely. Complete verification before submitting an application.', cta: 'Start verification' },
    in_review: { tone: 'info', title: 'Verification under review', text: 'We are checking your credentials. You can keep exploring while you wait.', cta: 'View status' },
    needs_info: { tone: 'warning', title: 'More information required', text: 'The verification team requested additional details. Complete them to apply.', cta: 'Complete verification' },
    rejected: { tone: 'danger', title: 'Verification not approved', text: 'Review the decision and resubmit your evidence if permitted.', cta: 'Review decision' },
    expired: { tone: 'warning', title: 'Verification expired', text: 'Renew your verification to apply for new vacancies.', cta: 'Renew verification' },
    verified: { tone: 'success', title: 'You are verified', text: 'Your credentials are confirmed. You can apply directly to any open vacancy.', cta: null },
  }[vStatus] || { tone: 'info', title: 'Verification', text: '', cta: 'View status' };

  const filterFields = (
    <>
      <Field label="Location"><Select value={location} onChange={(e) => setLocation(e.target.value)}><option value="">All locations</option>{options.locations.map((o) => <option key={o}>{o}</option>)}</Select></Field>
      <Field label="Department / subject"><Select value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">All subjects</option>{options.subjects.map((o) => <option key={o}>{o}</option>)}</Select></Field>
      <Field label="Employment type"><Select value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option>{options.types.map((o) => <option key={o}>{o}</option>)}</Select></Field>
      <Field label="Qualification"><Select value={qualification} onChange={(e) => setQualification(e.target.value)}><option value="">Any qualification</option>{options.qualifications.map((o) => <option key={o}>{o}</option>)}</Select></Field>
      <Field label="Application deadline"><Select value={deadline} onChange={(e) => setDeadline(e.target.value)}><option value="">Any deadline</option><option value="week">Closing within 7 days</option><option value="month">Closing within 30 days</option></Select></Field>
      <Field label="Demo state"><label className="checkbox"><input type="checkbox" checked={simulateError} onChange={(e) => setSimulateError(e.target.checked)} /><span className="checkbox-box" /><span className="checkbox-text"><span>Simulate a loading error</span><small>Preview the error and retry state</small></span></label></Field>
    </>
  );

  return (
    <div>
      <div className="page-heading"><h1>Find teaching opportunities</h1><p>Browse verified vacancies from colleges and institutions.</p></div>
      <Callout tone={banner.tone} icon={ShieldCheck} title={banner.title} action={banner.cta && <Button size="sm" variant="secondary" onClick={() => navigate('/app/verification')}>{banner.cta}</Button>}>{banner.text}</Callout>

      <div className="filter-bar">
        <SearchInput value={query} onChange={setQuery} placeholder="Search jobs, colleges or subjects" />
        <Select aria-label="Sort jobs" value={sort} onChange={(e) => setSort(e.target.value)} style={{ minWidth: 160 }}><option value="newest">Newest first</option><option value="closing">Closing soon</option></Select>
        <Button variant="secondary" icon={SlidersHorizontal} onClick={() => setDrawer(true)}>More filters</Button>
      </div>
      <div className="row row-wrap small muted" style={{ marginBottom: 16 }}>
        <span><strong style={{ color: 'var(--text)' }}>{results.length}</strong> open vacancies</span>
        {(location || subject || type || qualification || deadline) && <button className="link-btn" onClick={clear}>Clear filters</button>}
      </div>

      {loading ? <SkeletonCards count={4} /> : failed ? <ErrorState message="The vacancy directory could not be loaded. Check the demo error toggle or try again." onRetry={() => { setSimulateError(false); setFailed(false); setLoading(true); setTimeout(() => setLoading(false), 300); }} /> : results.length === 0 ? (
        <EmptyState icon={Search} title="No vacancies found" description="Try a different search term or clear your filters to see all open roles." action={<Button variant="secondary" onClick={clear}>Clear filters</Button>} />
      ) : (
        <>
          <div className="stack">
            {results.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((v) => {
              const college = users.find((u) => u.id === v.collegeId);
              return (
                <Card className="job-card" key={v.id}>
                  <div className="job-card-top">
                    <div>
                      <h3><button onClick={() => navigate(`/app/jobs/${v.id}`)}>{v.title}</button></h3>
                      <p className="muted small" style={{ margin: '0 0 8px' }}>{college?.name || 'Institution'}</p>
                      <div className="job-meta"><span><MapPin size={14} /> {v.location}</span><span><BriefcaseBusiness size={14} /> {v.type}</span><span><BookOpen size={14} /> {v.department}</span><span><Clock3 size={14} /> Apply by {dateLabel(v.deadline)}</span></div>
                    </div>
                    <StatusPill status="published" label="Open" />
                  </div>
                  <div className="job-card-foot"><span className="job-qual"><GraduationCap size={14} style={{ verticalAlign: -2, marginRight: 5 }} />{v.qualification}</span><Button size="sm" variant="secondary" onClick={() => navigate(`/app/jobs/${v.id}`)}>View details</Button></div>
                </Card>
              );
            })}
          </div>
          <Pagination page={page} total={results.length} perPage={PER_PAGE} onChange={setPage} />
        </>
      )}

      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Filter vacancies" footer={<><Button variant="secondary" onClick={clear}>Clear all</Button><Button onClick={() => setDrawer(false)}>Show {results.length} results</Button></>}>
        {filterFields}
      </Drawer>
    </div>
  );
}
