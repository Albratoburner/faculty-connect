import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'facultyconnect.ui.v1';
const AppContext = createContext(null);

const iso = (offsetDays = 0, hour = 9) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};
const uid = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
export const dateLabel = (value) => {
  if (!value) return 'Not provided';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const dateTimeLabel = (value) => {
  if (!value) return 'Not provided';
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

function seed() {
  const users = [
    {
      id: 'u1', role: 'applicant', email: 'anisha@demo.edu', password: 'demo1234', name: 'Anisha Shrestha',
      phone: '+977 98412 34567', location: 'Kathmandu, Nepal', headline: 'Lecturer / Computer Science',
      summary: 'Computer Science lecturer with 6 years of teaching experience in data structures, software engineering and applied AI. Passionate about accessible, practice-led teaching.',
      subjects: ['Computer Science', 'Data Structures', 'Software Engineering'],
      education: [{ id: 'e1', degree: 'M.Sc. Computer Science', school: 'Tribhuvan University', year: '2019', result: 'Distinction' }, { id: 'e2', degree: 'B.Sc. Computer Science', school: 'Amrit Science College', year: '2017', result: 'First division' }],
      experience: [{ id: 'x1', role: 'Lecturer', org: 'Kathmandu Engineering College', period: '2020 – Present', detail: 'Teaching undergraduate courses in programming and databases; supervising final-year projects.' }, { id: 'x2', role: 'Teaching Assistant', org: 'Tribhuvan University', period: '2019 – 2020', detail: 'Lab instruction and grading for data structures.' }],
      cv: 'Anisha_Shrestha_CV.pdf', contactPref: 'Email', verificationStatus: 'verified',
    },
    {
      id: 'u2', role: 'applicant', email: 'bibek@demo.edu', password: 'demo1234', name: 'Bibek Rao',
      phone: '+977 98510 11223', location: 'Pokhara, Nepal', headline: 'Mathematics lecturer',
      summary: 'Mathematics educator focused on making analysis and statistics approachable for first-year undergraduates.',
      subjects: ['Mathematics', 'Statistics'], education: [{ id: 'e3', degree: 'M.Sc. Mathematics', school: 'Pokhara University', year: '2021', result: 'First class' }],
      experience: [{ id: 'x3', role: 'Guest Lecturer', org: 'Pokhara University', period: '2022 – Present', detail: 'Calculus and linear algebra instruction.' }],
      cv: 'Bibek_Rao_CV.pdf', contactPref: 'Email', verificationStatus: 'in_review',
    },
    {
      id: 'u3', role: 'applicant', email: 'samjhana@demo.edu', password: 'demo1234', name: 'Samjhana Karki',
      phone: '+977 98612 44556', location: 'Lalitpur, Nepal', headline: 'English instructor',
      summary: 'English language instructor with workshop design experience.', subjects: ['English', 'Communication'],
      education: [{ id: 'e4', degree: 'M.A. English', school: 'Kathmandu University', year: '2020', result: 'Second class' }], experience: [], cv: 'Samjhana_Karki_CV.pdf',
      contactPref: 'Phone', verificationStatus: 'needs_info',
    },
    {
      id: 'u4', role: 'applicant', email: 'rajan@demo.edu', password: 'demo1234', name: 'Rajan Thapa',
      phone: '+977 98133 77889', location: 'Chitwan, Nepal', headline: 'Physics lecturer', summary: 'Physics lecturer interested in laboratory-based teaching.',
      subjects: ['Physics'], education: [{ id: 'e5', degree: 'B.Sc. Physics', school: 'Chitwan Science College', year: '2018', result: 'Pass' }], experience: [], cv: 'Rajan_Thapa_CV.pdf',
      contactPref: 'Email', verificationStatus: 'rejected',
    },
    {
      id: 'u5', role: 'applicant', email: 'meera@demo.edu', password: 'demo1234', name: 'Meera Joshi',
      phone: '+977 98455 66778', location: 'Biratnagar, Nepal', headline: 'Management faculty', summary: 'Business management faculty with industry and teaching background.',
      subjects: ['Management', 'Marketing'], education: [{ id: 'e6', degree: 'MBA', school: 'Biratnagar University', year: '2016', result: 'First class' }], experience: [], cv: 'Meera_Joshi_CV.pdf',
      contactPref: 'Email', verificationStatus: 'expired',
    },
    {
      id: 'u6', role: 'applicant', email: 'suman@demo.edu', password: 'demo1234', name: 'Suman Tamang',
      phone: '+977 98011 22334', location: 'Kathmandu, Nepal', headline: 'Aspiring lecturer', summary: 'Finalising academic credentials before applying for lecturer roles.',
      subjects: ['Computer Science'], education: [], experience: [], cv: '', contactPref: 'Email', verificationStatus: 'none',
    },
    {
      id: 'c1', role: 'college', email: 'college@demo.edu', password: 'demo1234', name: 'Example College',
      contactName: 'Dr. Priya Malhotra', phone: '+977 1 4 200 100', location: 'Kathmandu, Nepal',
      description: 'Example College is a private institution offering undergraduate and postgraduate programmes in engineering, management and humanities. We value teaching excellence, inclusive learning and community engagement.',
      website: 'examplecollege.edu.np', logo: 'EC', approvalStatus: 'approved', evidence: 'Registration certificate and institutional affiliation letter',
    },
    {
      id: 'c2', role: 'college', email: 'newhorizon@demo.edu', password: 'demo1234', name: 'New Horizon Institute',
      contactName: 'Ramesh Bhandari', phone: '+977 1 4 500 900', location: 'Pokhara, Nepal',
      description: 'A growing institute focused on technology and applied sciences programmes.', website: 'newhorizon.edu.np', logo: 'NH',
      approvalStatus: 'pending', evidence: 'Trade licence and campus photographs',
    },
    {
      id: 'a1', role: 'admin', email: 'admin@demo.edu', password: 'demo1234', name: 'Platform Administrator',
      contactName: 'Admin Team', location: 'Kathmandu, Nepal', logo: 'FC',
    },
  ];

  const vacancies = [
    { id: 'v1', collegeId: 'c1', title: 'Lecturer, Computer Science', department: 'Computer Science', location: 'Kathmandu', type: 'Full-time', qualification: "Master's degree required", deadline: iso(21), createdAt: iso(-9), status: 'published',
      description: 'We are seeking a motivated Computer Science lecturer to teach undergraduate courses, supervise projects and contribute to curriculum development in a collaborative department.',
      responsibilities: ['Teach undergraduate courses in data structures, databases and software engineering', 'Supervise final-year projects and lab sessions', 'Contribute to curriculum review and student assessment'],
      eligibility: ["Master's degree in Computer Science or a related field", 'At least 2 years of teaching or relevant industry experience', 'Strong communication and academic writing skills'],
      questions: [{ id: 'q1', label: 'Briefly describe a course you designed or redesigned.', required: true }], reports: [], salary: 'Negotiable' },
    { id: 'v2', collegeId: 'c1', title: 'Assistant Professor, Mathematics', department: 'Mathematics', location: 'Kathmandu', type: 'Full-time', qualification: 'PhD preferred, Master\'s required', deadline: iso(12), createdAt: iso(-7), status: 'published',
      description: 'Join our mathematics department to teach calculus, linear algebra and statistics, and support student-led learning initiatives.',
      responsibilities: ['Deliver lectures and tutorials across undergraduate programmes', 'Mentor junior faculty and support student clubs', 'Participate in departmental research activities'],
      eligibility: ["Master's in Mathematics; PhD preferred", 'Published research or teaching portfolio', 'Experience with inclusive teaching practices'],
      questions: [{ id: 'q2', label: 'What is your approach to supporting students who struggle with core concepts?', required: false }], reports: [], salary: 'Competitive' },
    { id: 'v3', collegeId: 'c1', title: 'Part-time Instructor, English', department: 'Humanities', location: 'Kathmandu', type: 'Part-time', qualification: "Master's degree required", deadline: iso(5), createdAt: iso(-4), status: 'published',
      description: 'Teach academic English and communication skills to first-year students on a part-time, evening schedule.',
      responsibilities: ['Deliver evening communication workshops', 'Assess written and oral coursework', 'Coordinate with the humanities department'],
      eligibility: ["Master's in English, Linguistics or Education", 'Experience teaching academic writing', 'Availability for evening classes'],
      questions: [], reports: [], salary: 'Per contact hour' },
    { id: 'v4', collegeId: 'c1', title: 'Lecturer, Management', department: 'Management', location: 'Lalitpur', type: 'Full-time', qualification: 'MBA required', deadline: iso(40), createdAt: iso(-2), status: 'published',
      description: 'Teach management and marketing modules to undergraduate business students with a blend of case studies and applied projects.',
      responsibilities: ['Teach core management and marketing modules', 'Guide student consultancy projects', 'Build links with industry partners'],
      eligibility: ['MBA or equivalent postgraduate qualification', 'Industry or teaching experience in management', 'Strong facilitation skills'],
      questions: [], reports: [], salary: 'Negotiable' },
    { id: 'v5', collegeId: 'c1', title: 'Guest Lecturer, Statistics', department: 'Mathematics', location: 'Pokhara', type: 'Contract', qualification: "Master's degree required", deadline: iso(2), createdAt: iso(-11), status: 'published',
      description: 'Short-term teaching engagement for an applied statistics course for final-year undergraduates.',
      responsibilities: ['Deliver eight guest lectures on applied statistics', 'Set and grade coursework in consultation with the coordinator'],
      eligibility: ["Master's in Statistics or related discipline", 'Prior teaching experience', 'Available on specified dates'],
      questions: [], reports: [], salary: 'Fixed fee' },
    { id: 'v6', collegeId: 'c1', title: 'Lecturer, Electronics & Communication', department: 'Electronics', location: 'Biratnagar', type: 'Full-time', qualification: "Master's degree required", deadline: iso(-3), createdAt: iso(-30), status: 'published',
      description: 'This vacancy has now closed for applications. It is retained for reference.',
      responsibilities: ['Teaching and lab supervision'], eligibility: ["Master's in ECE"], questions: [], reports: [], salary: 'Negotiable' },
    { id: 'v7', collegeId: 'c1', title: 'Visiting Faculty, Design Thinking', department: 'Humanities', location: 'Kathmandu', type: 'Contract', qualification: 'Portfolio review required', deadline: iso(18), createdAt: iso(-1), status: 'draft',
      description: 'Draft vacancy, reserved for a visiting faculty role in design thinking.',
      responsibilities: ['Design and deliver a short studio course'], eligibility: ['Relevant professional portfolio'], questions: [], reports: [], salary: 'Fixed fee' },
    { id: 'v8', collegeId: 'c1', title: 'Lecturer, Computer Science', department: 'Computer Science', location: 'Kathmandu', type: 'Full-time', qualification: "Master's degree required", deadline: iso(9), createdAt: iso(-14), status: 'flagged',
      description: 'Reported duplicate listing under review by the moderation team.',
      responsibilities: ['Teaching and supervision'], eligibility: ["Master's degree"], questions: [], reports: [{ id: 'r1', reason: 'Possible duplicate listing', by: 'u2', at: iso(-2) }], salary: 'Negotiable' },
  ];

  const applications = [
    { id: 'ap1', vacancyId: 'v2', applicantId: 'u1', submittedAt: iso(-5), status: 'Under review', coverLetter: 'I am excited about the opportunity to contribute to your mathematics department...', cv: 'Anisha_Shrestha_CV.pdf', answers: [{ question: 'What is your approach to supporting students who struggle with core concepts?', answer: 'I use diagnostic checks and peer-supported problem-solving sessions.' }], timeline: [{ label: 'Application submitted', at: iso(-5), note: 'Your application was received.' }, { label: 'Under review', at: iso(-3), note: 'The college is reviewing your profile.' }], interview: null },
    { id: 'ap2', vacancyId: 'v3', applicantId: 'u1', submittedAt: iso(-2), status: 'Shortlisted', coverLetter: 'My experience running academic writing workshops aligns well with this role.', cv: 'Anisha_Shrestha_CV.pdf', answers: [], timeline: [{ label: 'Application submitted', at: iso(-2), note: 'Your application was received.' }, { label: 'Shortlisted', at: iso(-1), note: 'The college shortlisted your profile.' }], interview: null },
    { id: 'ap3', vacancyId: 'v1', applicantId: 'u2', submittedAt: iso(-1), status: 'Submitted', coverLetter: 'I would welcome the chance to teach computer science courses.', cv: 'Bibek_Rao_CV.pdf', answers: [{ question: 'Briefly describe a course you designed or redesigned.', answer: 'I redesigned the introductory programming course around weekly labs.' }], timeline: [{ label: 'Application submitted', at: iso(-1), note: 'Your application was received.' }], interview: null },
    { id: 'ap4', vacancyId: 'v1', applicantId: 'u3', submittedAt: iso(-4), status: 'Interview', coverLetter: 'I am keen to discuss my teaching approach with your team.', cv: 'Samjhana_Karki_CV.pdf', answers: [], timeline: [{ label: 'Application submitted', at: iso(-4), note: 'Your application was received.' }, { label: 'Shortlisted', at: iso(-2), note: 'Profile shortlisted.' }, { label: 'Interview', at: iso(-1), note: 'Interview scheduled.' }], interview: { date: iso(4, 15), mode: 'Video call', details: 'A 30-minute conversation with the department head. A meeting link will be shared before the interview.' } },
    { id: 'ap5', vacancyId: 'v2', applicantId: 'u4', submittedAt: iso(-8), status: 'Not selected', coverLetter: 'Please consider my application.', cv: 'Rajan_Thapa_CV.pdf', answers: [], timeline: [{ label: 'Application submitted', at: iso(-8), note: 'Your application was received.' }, { label: 'Not selected', at: iso(-3), note: 'The college proceeded with other candidates.' }], interview: null },
  ];

  const verifications = [
    { id: 'vr1', applicantId: 'u1', status: 'verified', submittedAt: iso(-25), reviewer: 'A. Admin', completedAt: iso(-20), notes: 'All evidence checked. Credentials confirmed.', requestedCorrections: [], checklist: { identity: true, qualification: true, experience: true }, timeline: [{ label: 'Submitted', at: iso(-25), note: 'Credentials submitted for review.' }, { label: 'Under review', at: iso(-23), note: 'Assigned to a reviewer.' }, { label: 'Review completed', at: iso(-20), note: 'Verification approved. Active for 24 months.' }], draft: null },
    { id: 'vr2', applicantId: 'u2', status: 'in_review', submittedAt: iso(-3), reviewer: 'A. Admin', completedAt: null, notes: '', requestedCorrections: [], checklist: { identity: true, qualification: false, experience: false }, timeline: [{ label: 'Submitted', at: iso(-3), note: 'Credentials submitted for review.' }, { label: 'Under review', at: iso(-2), note: 'Assigned to a reviewer.' }], draft: null },
    { id: 'vr3', applicantId: 'u3', status: 'needs_info', submittedAt: iso(-7), reviewer: 'A. Admin', completedAt: null, notes: 'Please provide a clear copy of your degree certificate.', requestedCorrections: ['Upload a legible copy of your M.A. degree certificate', 'Add the dates of your most recent teaching role'], checklist: { identity: true, qualification: false, experience: true }, timeline: [{ label: 'Submitted', at: iso(-7), note: 'Credentials submitted for review.' }, { label: 'Under review', at: iso(-6), note: 'Assigned to a reviewer.' }, { label: 'More information required', at: iso(-2), note: 'The reviewer requested corrections.' }], draft: null },
    { id: 'vr4', applicantId: 'u4', status: 'rejected', submittedAt: iso(-30), reviewer: 'A. Admin', completedAt: iso(-24), notes: 'Submitted qualification does not meet the minimum criteria for verification.', requestedCorrections: [], checklist: { identity: true, qualification: false, experience: false }, timeline: [{ label: 'Submitted', at: iso(-30), note: 'Credentials submitted for review.' }, { label: 'Review completed', at: iso(-24), note: 'Verification was not approved.' }], draft: null },
    { id: 'vr5', applicantId: 'u5', status: 'expired', submittedAt: iso(-800), reviewer: 'A. Admin', completedAt: iso(-795), notes: 'Verification validity period ended. Renewal required.', requestedCorrections: [], checklist: { identity: true, qualification: true, experience: true }, timeline: [{ label: 'Submitted', at: iso(-800), note: 'Credentials submitted for review.' }, { label: 'Review completed', at: iso(-795), note: 'Verification approved.' }, { label: 'Expired', at: iso(-30), note: 'Validity period ended; renewal required.' }], draft: null },
  ];

  const collegeApprovals = [
    { id: 'ca1', collegeId: 'c1', status: 'approved', submittedAt: iso(-60), reviewedAt: iso(-55), reviewer: 'A. Admin', notes: 'Institution evidence verified.' },
    { id: 'ca2', collegeId: 'c2', status: 'pending', submittedAt: iso(-2), reviewedAt: null, reviewer: null, notes: '' },
  ];

  const notifications = [
    { id: 'n1', userId: 'u1', title: 'You were shortlisted', body: 'Example College shortlisted your application for Part-time Instructor, English.', at: iso(-1), read: false, link: '#/app/applications/ap2' },
    { id: 'n2', userId: 'u1', title: 'Application under review', body: 'Example College is reviewing your application for Assistant Professor, Mathematics.', at: iso(-3), read: true, link: '#/app/applications/ap1' },
    { id: 'n3', userId: 'u3', title: 'More information required', body: 'The verification team requested additional documents. Please review and resubmit.', at: iso(-2), read: false, link: '#/app/verification' },
    { id: 'n4', userId: 'u2', title: 'Verification submitted', body: 'Your credentials are now under review.', at: iso(-3), read: true, link: '#/app/verification' },
    { id: 'n5', userId: 'c1', title: 'New application received', body: 'Bibek Rao applied for Lecturer, Computer Science.', at: iso(-1), read: false, link: '#/app/college/applicants' },
    { id: 'n6', userId: 'c2', title: 'Approval pending', body: 'Your institution is awaiting administrator approval. You can prepare draft vacancies.', at: iso(-1), read: false, link: '#/app/college/institution' },
    { id: 'n7', userId: 'a1', title: 'Verification request submitted', body: 'Bibek Rao submitted credentials for review.', at: iso(-3), read: false, link: '#/admin/verification/vr2' },
  ];

  const audit = [
    { id: 'au1', at: iso(-2), reviewer: 'A. Admin', action: 'Requested information', record: 'Verification request #vr3', detail: 'Requested legible degree certificate.' },
    { id: 'au2', at: iso(-5), reviewer: 'A. Admin', action: 'Approved institution', record: 'Example College', detail: 'Institution evidence verified.' },
    { id: 'au3', at: iso(-20), reviewer: 'A. Admin', action: 'Approved verification', record: 'Anisha Shrestha', detail: 'All evidence checked.' },
  ];

  return { users, vacancies, applications, verifications, collegeApprovals, notifications, audit, sessionUserId: null };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.users)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export function AppProvider({ children }) {
  const [data, setData] = useState(load);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* storage unavailable */ }
  }, [data]);

  const toast = (message, type = 'success') => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  };
  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const notify = (userId, title, body, link = '#/app') => setData((d) => ({
    ...d, notifications: [{ id: uid('n'), userId, title, body, link, at: new Date().toISOString(), read: false }, ...d.notifications],
  }));
  const auditLog = (reviewer, action, record, detail) => setData((d) => ({
    ...d, audit: [{ id: uid('au'), at: new Date().toISOString(), reviewer, action, record, detail }, ...d.audit],
  }));

  const actions = useMemo(() => ({
    toast, dismissToast, notify, auditLog,
    login(email, password) {
      const user = data.users.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
      if (!user || user.password !== password) return { ok: false, error: 'Incorrect email or password.' };
      setData((d) => ({ ...d, sessionUserId: user.id }));
      return { ok: true, role: user.role };
    },
    quickLogin(userId) {
      const user = data.users.find((u) => u.id === userId);
      if (user) setData((d) => ({ ...d, sessionUserId: user.id }));
      return !!user;
    },
    logout() { setData((d) => ({ ...d, sessionUserId: null })); },
    register(payload) {
      const exists = data.users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
      if (exists) return { ok: false, error: 'An account with this email already exists.' };
      const id = uid(payload.role === 'college' ? 'c' : 'u');
      const user = payload.role === 'college'
        ? { id, role: 'college', email: payload.email, password: payload.password, name: payload.organisation, contactName: payload.name, phone: payload.phone, location: payload.location || '', description: '', website: '', logo: (payload.organisation || 'CO').slice(0, 2).toUpperCase(), approvalStatus: 'pending', evidence: '' }
        : { id, role: 'applicant', email: payload.email, password: payload.password, name: payload.name, phone: payload.phone || '', location: payload.location || '', headline: '', summary: '', subjects: [], education: [], experience: [], cv: '', contactPref: 'Email', verificationStatus: 'none' };
      setData((d) => ({
        ...d,
        users: [...d.users, user],
        sessionUserId: id,
        collegeApprovals: payload.role === 'college' ? [...d.collegeApprovals, { id: uid('ca'), collegeId: id, status: 'pending', submittedAt: new Date().toISOString(), reviewedAt: null, reviewer: null, notes: '' }] : d.collegeApprovals,
        notifications: [{ id: uid('n'), userId: id, title: payload.role === 'college' ? 'Welcome to FacultyConnect' : 'Complete your verification', body: payload.role === 'college' ? 'Submit institution evidence to request approval before publishing vacancies.' : 'Get verified to apply for teaching positions.', at: new Date().toISOString(), read: false, link: payload.role === 'college' ? '#/app/college/institution' : '#/app/verification' }, ...d.notifications],
      }));
      return { ok: true };
    },
    requestReset(email) { return data.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()); },
    resetPassword(email, password) {
      setData((d) => ({ ...d, users: d.users.map((u) => u.email.toLowerCase() === email.trim().toLowerCase() ? { ...u, password } : u) }));
    },
    updateUser(userId, patch) {
      setData((d) => ({ ...d, users: d.users.map((u) => u.id === userId ? { ...u, ...patch } : u) }));
    },
    saveVerificationDraft(userId, draft) {
      setData((d) => {
        const existing = d.verifications.find((v) => v.applicantId === userId);
        if (existing) return { ...d, verifications: d.verifications.map((v) => v.applicantId === userId ? { ...v, draft } : v) };
        return { ...d, verifications: [...d.verifications, { id: uid('vr'), applicantId: userId, status: 'none', submittedAt: null, reviewer: null, completedAt: null, notes: '', requestedCorrections: [], checklist: { identity: false, qualification: false, experience: false }, timeline: [], draft }] };
      });
    },
    submitVerification(userId, draft) {
      const at = new Date().toISOString();
      setData((d) => {
        const existing = d.verifications.find((v) => v.applicantId === userId);
        const base = existing || { id: uid('vr'), applicantId: userId, checklist: { identity: false, qualification: false, experience: false }, timeline: [] };
        const resubmit = existing && ['needs_info', 'rejected', 'expired'].includes(existing.status);
        const updated = {
          ...base, status: 'in_review', submittedAt: at, completedAt: null, notes: '', requestedCorrections: [],
          reviewer: 'A. Admin', draft,
          checklist: base.checklist,
          timeline: [...(base.timeline || []).filter((t) => t.label !== 'Submitted' && t.label !== 'Under review'), { label: resubmit ? 'Resubmitted' : 'Submitted', at, note: 'Credentials submitted for review.' }, { label: 'Under review', at, note: 'Assigned to a reviewer.' }],
        };
        return {
          ...d,
          users: d.users.map((u) => u.id === userId ? { ...u, verificationStatus: 'in_review' } : u),
          verifications: existing ? d.verifications.map((v) => v.applicantId === userId ? updated : v) : [...d.verifications, updated],
          notifications: [{ id: uid('n'), userId: 'a1', title: 'Verification request submitted', body: `${d.users.find((u) => u.id === userId)?.name || 'An applicant'} submitted credentials for review.`, at, read: false, link: `#/admin/verification/${base.id}` }, ...d.notifications],
        };
      });
      toast('Verification submitted successfully.');
    },
    reviewVerification(requestId, decision, { notes = '', reasons = [], checklist } = {}) {
      const at = new Date().toISOString();
      setData((d) => {
        const vr = d.verifications.find((v) => v.id === requestId);
        if (!vr) return d;
        const status = decision === 'approve' ? 'verified' : decision === 'reject' ? 'rejected' : 'needs_info';
        const label = decision === 'approve' ? 'Review completed' : decision === 'reject' ? 'Verification not approved' : 'More information required';
        const updated = {
          ...vr, status, notes, completedAt: decision === 'needs_info' ? null : at,
          checklist: checklist || vr.checklist,
          requestedCorrections: decision === 'request_info' ? reasons : [],
          timeline: [...(vr.timeline || []).filter((t) => t.label !== label), { label, at, note: notes || 'Decision recorded by the verification team.' }],
        };
        return {
          ...d,
          users: d.users.map((u) => u.id === vr.applicantId ? { ...u, verificationStatus: status } : u),
          verifications: d.verifications.map((v) => v.id === requestId ? updated : v),
          notifications: [{ id: uid('n'), userId: vr.applicantId, title: decision === 'approve' ? 'Verification approved' : decision === 'reject' ? 'Verification decision' : 'More information required', body: notes || 'Please check your verification status for details.', at, read: false, link: '#/app/verification' }, ...d.notifications],
        };
      });
      auditLog('A. Admin', decision === 'approve' ? 'Approved verification' : decision === 'reject' ? 'Rejected verification' : 'Requested information', `Verification #${requestId}`, notes || 'Decision recorded.');
      toast(decision === 'approve' ? 'Verification approved.' : decision === 'reject' ? 'Verification rejected.' : 'Information request sent.');
    },
    submitApplication(payload) {
      const at = new Date().toISOString();
      const id = uid('ap');
      setData((d) => {
        const vacancy = d.vacancies.find((v) => v.id === payload.vacancyId);
        const applicant = d.users.find((u) => u.id === payload.applicantId);
        const application = { id, ...payload, submittedAt: at, status: 'Submitted', timeline: [{ label: 'Application submitted', at, note: 'Your application was received.' }], interview: null };
        return {
          ...d,
          applications: [application, ...d.applications],
          notifications: [
            { id: uid('n'), userId: payload.applicantId, title: 'Application submitted', body: `Your application for ${vacancy?.title || 'a vacancy'} has been received.`, at, read: false, link: `#/app/applications/${id}` },
            { id: uid('n'), userId: vacancy?.collegeId, title: 'New application received', body: `${applicant?.name || 'An applicant'} applied for ${vacancy?.title || 'a vacancy'}.`, at, read: false, link: '#/app/college/applicants' },
          ],
        };
      });
      toast('Application submitted successfully.');
      return id;
    },
    updateApplicationStatus(appId, status, note = '', interview = undefined) {
      setData((d) => {
        const app = d.applications.find((a) => a.id === appId);
        if (!app) return d;
        const at = new Date().toISOString();
        return {
          ...d,
          applications: d.applications.map((a) => a.id === appId ? { ...a, status, interview: interview !== undefined ? interview : a.interview, timeline: [...a.timeline, { label: status, at, note: note || 'Status updated by the college.' }] } : a),
          notifications: [{ id: uid('n'), userId: app.applicantId, title: `Application update: ${status}`, body: note || 'The college updated your application status.', at, read: false, link: `#/app/applications/${appId}` }, ...d.notifications],
        };
      });
      toast(`Application marked as ${status.toLowerCase()}.`);
    },
    withdrawApplication(appId) {
      setData((d) => {
        const app = d.applications.find((a) => a.id === appId);
        if (!app) return d;
        const at = new Date().toISOString();
        return {
          ...d,
          applications: d.applications.map((a) => a.id === appId ? { ...a, status: 'Withdrawn', timeline: [...a.timeline, { label: 'Withdrawn', at, note: 'You withdrew this application.' }] } : a),
          notifications: [{ id: uid('n'), userId: app.applicantId, title: 'Application withdrawn', body: 'Your application was withdrawn.', at, read: false, link: `#/app/applications/${appId}` }, ...d.notifications],
        };
      });
      toast('Application withdrawn.');
    },
    saveVacancy(payload, { publish = false } = {}) {
      const at = new Date().toISOString();
      const id = payload.id || uid('v');
      setData((d) => {
        const existing = d.vacancies.find((v) => v.id === id);
        const base = existing || { id, collegeId: payload.collegeId, createdAt: at, reports: [], questions: [] };
        const next = { ...base, ...payload, id };
        if (publish) next.status = 'published';
        else if (!existing || existing.status === 'draft') next.status = 'draft';
        return { ...d, vacancies: existing ? d.vacancies.map((v) => v.id === id ? next : v) : [next, ...d.vacancies] };
      });
      toast(publish ? 'Vacancy published.' : 'Draft saved.');
      return id;
    },
    setVacancyStatus(id, status) {
      setData((d) => ({ ...d, vacancies: d.vacancies.map((v) => v.id === id ? { ...v, status } : v) }));
      toast(`Vacancy ${status === 'closed' ? 'closed' : status === 'published' ? 'published' : status === 'flagged' ? 'flagged for review' : 'updated'}.`);
    },
    deleteVacancy(id) {
      setData((d) => ({ ...d, vacancies: d.vacancies.filter((v) => v.id !== id), applications: d.applications.filter((a) => a.vacancyId !== id) }));
      toast('Vacancy deleted.');
    },
    reportVacancy(id, reason) {
      setData((d) => ({ ...d, vacancies: d.vacancies.map((v) => v.id === id ? { ...v, status: 'flagged', reports: [...(v.reports || []), { id: uid('r'), reason, by: d.sessionUserId, at: new Date().toISOString() }] } : v) }));
      toast('Report submitted for moderation.');
    },
    submitCollegeOnboarding(collegeId, payload) {
      const at = new Date().toISOString();
      setData((d) => ({
        ...d,
        users: d.users.map((u) => u.id === collegeId ? { ...u, ...payload } : u),
        collegeApprovals: d.collegeApprovals.some((c) => c.collegeId === collegeId)
          ? d.collegeApprovals.map((c) => c.collegeId === collegeId ? { ...c, status: 'pending', submittedAt: at, reviewedAt: null, reviewer: null, notes: '' } : c)
          : [...d.collegeApprovals, { id: uid('ca'), collegeId, status: 'pending', submittedAt: at, reviewedAt: null, reviewer: null, notes: '' }],
        notifications: [{ id: uid('n'), userId: 'a1', title: 'Institution approval request', body: `${payload.name} submitted institution evidence.`, at, read: false, link: '#/admin/colleges' }, ...d.notifications],
      }));
      toast('Institution details submitted for approval.');
    },
    reviewCollegeApproval(collegeId, decision, notes) {
      const at = new Date().toISOString();
      const status = decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'needs_info';
      setData((d) => ({
        ...d,
        users: d.users.map((u) => u.id === collegeId ? { ...u, approvalStatus: status } : u),
        collegeApprovals: d.collegeApprovals.map((c) => c.collegeId === collegeId ? { ...c, status, reviewedAt: at, reviewer: 'A. Admin', notes } : c),
        notifications: [{ id: uid('n'), userId: collegeId, title: `Institution ${status === 'needs_info' ? 'information required' : status}`, body: notes || 'Please check your institution status.', at, read: false, link: '#/app/college/institution' }, ...d.notifications],
      }));
      auditLog('A. Admin', `College ${decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'info requested'}`, data.users.find((u) => u.id === collegeId)?.name || collegeId, notes || 'Decision recorded.');
      toast('Institution decision recorded.');
    },
    markNotification(id) {
      setData((d) => ({ ...d, notifications: d.notifications.map((n) => n.id === id ? { ...n, read: true } : n) }));
    },
    markAllNotifications(userId) {
      setData((d) => ({ ...d, notifications: d.notifications.map((n) => n.userId === userId ? { ...n, read: true } : n) }));
    },
  }), [data, toast, auditLog]);

  const value = { ...data, ...actions, toasts, currentUser: data.users.find((u) => u.id === data.sessionUserId) || null };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export const STATUS_COLORS = {
  verified: 'green', approved: 'green', Selected: 'green', published: 'green',
  in_review: 'amber', 'Under review': 'amber', pending: 'amber', needs_info: 'amber', Shortlisted: 'amber', Interview: 'amber', flagged: 'amber', draft: 'neutral',
  rejected: 'red', 'Not selected': 'red', expired: 'red', closed: 'red',
  none: 'neutral', Submitted: 'blue', Withdrawn: 'neutral',
};
