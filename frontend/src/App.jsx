import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from './api.js';

const MAX_SKILLS = 20;
const MAX_SKILL_LENGTH = 50;

function Icon({ name, size = 18 }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    applications: <><path d="M4 7h16v13H4z" /><path d="M8 7V4h8v3" /><path d="M4 12h16" /></>,
    skills: <><path d="M12 3l2.2 4.4 4.8.7-3.5 3.4.8 4.8L12 14l-4.3 2.3.8-4.8L5 8.1l4.8-.7z" /></>,
    goals: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><path d="M12 12l7-7" /></>,
    insights: <><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.6v.2h-4V21a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 00.3-1.9A1.7 1.7 0 003 14H2.8v-4H3a1.7 1.7 0 001.6-1 1.7 1.7 0 00-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 001.9.3A1.7 1.7 0 0010 3V2.8h4V3a1.7 1.7 0 001 1.6 1.7 1.7 0 001.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 00-.3 1.9A1.7 1.7 0 0021 10h.2v4H21a1.7 1.7 0 00-1.6 1z" /></>,
    notifications: <><path d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  };
  return (
    <svg aria-hidden="true" fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">{paths[name]}</g>
    </svg>
  );
}

function AppShell({ children, onLogout, upcomingDeadlineCount = 0, user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') ?? '');
  const query = searchParams.get('q') ?? '';
  const titles = {
    '/dashboard': 'Overview',
    '/applications': 'Applications',
    '/skills': 'Skills',
    '/career-goals': 'Career Goals',
    '/insights': 'Insights',
    '/settings': 'Settings',
  };
  const title = titles[location.pathname] ?? 'Overview';

  useEffect(() => {
    setSearchTerm(query);
  }, [query]);

  function handleSearch(event) {
    event.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/applications?q=${encodeURIComponent(query)}` : '/applications');
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link aria-label="Career Tracker dashboard" className="sidebar-brand" to="/dashboard">
          <img className="sidebar-logo" src="/ApplicationTrackerApp.jpeg" alt="" />
          <span>Career Tracker</span>
        </Link>
        <nav className="sidebar-nav" aria-label="Primary navigation">
          <NavLink aria-label="Dashboard" className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} end to="/dashboard">
            <Icon name="overview" />
            <span>Overview</span>
          </NavLink>
          <NavLink aria-label="Applications" className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/applications">
            <Icon name="applications" />
            <span>Applications</span>
          </NavLink>
          <NavLink aria-label="Skills" className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/skills">
            <Icon name="skills" />
            <span>Skills</span>
          </NavLink>
          <NavLink aria-label="Career Goals" className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/career-goals">
            <Icon name="goals" />
            <span>Career Goals</span>
          </NavLink>
          <NavLink aria-label="Insights" className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/insights">
            <Icon name="insights" />
            <span>Insights</span>
          </NavLink>
          <NavLink aria-label="Settings" className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/settings">
            <Icon name="settings" />
            <span>Settings</span>
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="sidebar-avatar" aria-hidden="true">{user.username.charAt(0).toUpperCase()}</span>
            <span><strong>{user.username}</strong><small>Career workspace</small></span>
          </div>
          <button className="sidebar-signout" onClick={onLogout} type="button">Sign out</button>
        </div>
      </aside>
      <div className="app-workspace">
        <header className="app-topbar">
          <div><p className="topbar-eyebrow">CAREER WORKSPACE</p><h1>{title}</h1></div>
          <div className="topbar-actions">
            <form className="topbar-search" onSubmit={handleSearch}>
              <label className="visually-hidden" htmlFor="global-application-search">Search applications</label>
              <input
                id="global-application-search"
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search applications"
                type="search"
                value={searchTerm}
              />
            </form>
            <Link aria-label={`${upcomingDeadlineCount} upcoming deadlines`} className="topbar-notifications" to="/dashboard#upcoming-deadlines">
              <Icon name="notifications" />
              {upcomingDeadlineCount > 0 && <span>{upcomingDeadlineCount}</span>}
            </Link>
            <Link className="topbar-user" to="/settings">
              <span className="topbar-avatar" aria-hidden="true">{user.username.charAt(0).toUpperCase()}</span>
              <span>{user.username}</span>
            </Link>
          </div>
        </header>
        <main className="app-page">{children}</main>
      </div>
    </div>
  );
}

function parseSkillInput(value) {
  const seen = new Set();
  return value.split(',').reduce((skills, skill) => {
    const normalizedSkill = skill.trim();
    const key = normalizedSkill.toLowerCase();
    if (normalizedSkill && !seen.has(key)) {
      seen.add(key);
      skills.push(normalizedSkill);
    }
    return skills;
  }, []);
}

function AuthPage({ mode, onAuthenticated }) {
  const navigate = useNavigate();
  const isSignup = mode === 'signup';
  const [form, setForm] = useState({ username: '', email: '', identifier: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await apiRequest(`/api/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(isSignup
          ? { username: form.username, email: form.email, password: form.password }
          : { identifier: form.identifier, password: form.password }),
      });
      onAuthenticated(result.user);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="intro">
        <img className="brand-mark" src="/ApplicationTrackerApp.jpeg" alt="Application Tracker App" />
        <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
        <h1>Make your next move a little more manageable.</h1>
        <p className="intro-copy">
          Keep every opportunity, deadline, and next step together in one private workspace.
        </p>
        <div className="feature-note"><span>01</span> A clear view of your career journey</div>
        <div className="feature-note"><span>02</span> Every application, right where you need it</div>
      </section>

      <section className="form-panel">
        <div className="form-heading">
          <p className="eyebrow">{isSignup ? 'GET STARTED' : 'WELCOME BACK'}</p>
          <h2>{isSignup ? 'Create your account' : 'Sign in to your space'}</h2>
          <p>{isSignup ? 'Your job search, organized from day one.' : 'Pick up right where you left off.'}</p>
        </div>
        <form onSubmit={handleSubmit}>
          {isSignup ? (
            <>
              <label htmlFor="username">Username</label>
              <input
                autoComplete="username"
                id="username"
                maxLength={30}
                minLength={3}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
                pattern="[A-Za-z0-9_]{3,30}"
                placeholder="jane_doe"
                required
                value={form.username}
              />
              <label htmlFor="email">Email address</label>
              <input
                autoComplete="email"
                id="email"
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="you@example.com"
                required
                type="email"
                value={form.email}
              />
            </>
          ) : (
            <>
              <label htmlFor="identifier">Username or email</label>
              <input
                autoComplete="username"
                id="identifier"
                onChange={(event) => setForm({ ...form, identifier: event.target.value })}
                placeholder="Your username or email"
                required
                value={form.identifier}
              />
            </>
          )}
          <label htmlFor="password">Password</label>
          <input
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            id="password"
            minLength={isSignup ? 8 : undefined}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
            required
            type="password"
            value={form.password}
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" disabled={submitting} type="submit">
            {submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
            <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="switch-mode">
          {isSignup ? 'Already have an account?' : 'New to Career Tracker?'}{' '}
          <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link>
        </p>
        <p className="privacy-note"><span aria-hidden="true">●</span> Your career journey is yours alone.</p>
      </section>
    </main>
  );
}

function ApplicationForm({ application, stages, onCancel, onSaved }) {
  const dialogRef = useRef(null);
  const [form, setForm] = useState({
    companyName: application?.companyName ?? '',
    roleTitle: application?.roleTitle ?? '',
    stageId: application ? (application.stageId == null ? '' : String(application.stageId)) : (stages[0] ? String(stages[0].id) : ''),
    jobLink: application?.jobLink ?? '',
    deadline: application?.deadline ?? '',
    notes: application?.notes ?? '',
    skills: application?.skills?.join(', ') ?? '',
    jobDescription: application?.jobDescription ?? '',
  });
  const [error, setError] = useState('');
  const [extractionError, setExtractionError] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [interviewTips, setInterviewTips] = useState([]);
  const [tipsError, setTipsError] = useState('');
  const [tipsLoading, setTipsLoading] = useState(false);
  const [tipsSaving, setTipsSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape' && !submitting) onCancel();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = [...dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onCancel, submitting]);

  async function handleGetInterviewTips() {
    setTipsError('');
    setTipsLoading(true);
    try {
      const { questions } = await apiRequest('/api/ai/interview-tips', {
        method: 'POST',
        body: JSON.stringify({
          roleTitle: form.roleTitle,
          skills: parseSkillInput(form.skills),
          jobDescription: form.jobDescription,
        }),
      });
      setInterviewTips(questions);
    } catch (requestError) {
      setTipsError(requestError.message);
    } finally {
      setTipsLoading(false);
    }
  }

  async function handleCopyInterviewTips() {
    setTipsError('');
    try {
      await navigator.clipboard.writeText(interviewTips.map((question, index) => `${index + 1}. ${question}`).join('\n'));
    } catch {
      setTipsError('Copy failed. Select the questions and copy them manually.');
    }
  }

  async function handleSaveInterviewTipsToNotes() {
    setTipsError('');
    const questionText = `Interview questions:\n${interviewTips.map((question) => `• ${question}`).join('\n')}`;
    const notes = form.notes.trim()
      ? `${form.notes.trim()}\n\n${questionText}`
      : questionText;
    if (notes.length > 10000) {
      setTipsError('The questions do not fit in the notes field.');
      return;
    }
    setTipsSaving(true);
    try {
      const applicationDetails = { ...form, notes };
      delete applicationDetails.skills;
      const { application: savedApplication } = await apiRequest(`/api/applications/${application.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...applicationDetails,
          skills: parseSkillInput(form.skills),
        }),
      });
      onSaved(savedApplication);
    } catch (requestError) {
      setTipsError(requestError.message);
    } finally {
      setTipsSaving(false);
    }
  }

  async function handleExtractSkills() {
    setExtractionError('');
    if (!form.jobDescription.trim()) {
      setExtractionError('Paste a job description to extract skills.');
      return;
    }

    setExtracting(true);
    try {
      const { skills } = await apiRequest('/api/ai/extract-skills', {
        method: 'POST',
        body: JSON.stringify({ jobDescription: form.jobDescription }),
      });
      setForm((current) => ({ ...current, skills: skills.join(', ') }));
    } catch (requestError) {
      setExtractionError(requestError.message);
    } finally {
      setExtracting(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.companyName.trim() || !form.roleTitle.trim()) {
      setError('Company name and role title are required.');
      return;
    }

    setError('');
    setSubmitting(true);
    const isEditing = Boolean(application);
    const skills = parseSkillInput(form.skills);
    if (skills.length > MAX_SKILLS) {
      setError(`Add up to ${MAX_SKILLS} skills.`);
      setSubmitting(false);
      return;
    }
    if (skills.some((skill) => skill.length > MAX_SKILL_LENGTH)) {
      setError(`Each skill must be ${MAX_SKILL_LENGTH} characters or fewer.`);
      setSubmitting(false);
      return;
    }
    try {
      const applicationDetails = { ...form };
      delete applicationDetails.skills;
      const { application: savedApplication } = await apiRequest(
        isEditing ? `/api/applications/${application.id}` : '/api/applications',
        {
          method: isEditing ? 'PATCH' : 'POST',
          body: JSON.stringify({
            ...applicationDetails,
            companyName: form.companyName.trim(),
            roleTitle: form.roleTitle.trim(),
            skills,
          }),
        },
      );
      onSaved(savedApplication);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <div className="application-form-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !submitting) onCancel();
    }}>
      <section ref={dialogRef} className="application-form-dialog" aria-labelledby="application-form-title" aria-modal="true" role="dialog">
        <div className="application-form-heading">
          <div>
            <p className="eyebrow">APPLICATION DETAILS</p>
            <h2 id="application-form-title">{application ? 'Edit application' : 'Add an application'}</h2>
          </div>
          <button className="close-button" disabled={submitting} onClick={onCancel} type="button" aria-label="Close form">×</button>
        </div>
        <form className="application-form" onInvalid={(event) => {
          if (['companyName', 'roleTitle'].includes(event.target.name)) {
            setError('Company name and role title are required.');
          }
        }} onSubmit={handleSubmit}>
          <div className="application-form-grid">
            <div className="field-group">
              <label htmlFor="company-name">Company name <span aria-hidden="true">*</span></label>
              <input autoFocus id="company-name" maxLength={150} name="companyName" onChange={updateField} required value={form.companyName} />
            </div>
            <div className="field-group">
              <label htmlFor="role-title">Role title <span aria-hidden="true">*</span></label>
              <input id="role-title" maxLength={150} name="roleTitle" onChange={updateField} required value={form.roleTitle} />
            </div>
            <div className="field-group">
              <label htmlFor="application-stage">Stage</label>
              <select id="application-stage" name="stageId" onChange={updateField} value={form.stageId}>
                <option value="">No stage</option>
                {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="job-link">Job link</label>
              <input id="job-link" name="jobLink" onChange={updateField} placeholder="https://…" type="url" value={form.jobLink} />
            </div>
            <div className="field-group">
              <label htmlFor="application-deadline">Deadline</label>
              <input id="application-deadline" name="deadline" onChange={updateField} type="date" value={form.deadline} />
            </div>
            <div className="field-group field-full-width">
              <label htmlFor="application-notes">Notes</label>
              <textarea id="application-notes" maxLength={10000} name="notes" onChange={updateField} placeholder="People to follow up with, interview notes, and more…" rows={4} value={form.notes} />
            </div>
            <div className="field-group field-full-width">
              <label htmlFor="application-skills">Skills</label>
              <input
                id="application-skills"
                maxLength={1000}
                name="skills"
                onChange={updateField}
                placeholder="React, SQL, Python"
                value={form.skills}
              />
              <p className="field-help">Separate skills with commas.</p>
            </div>
            <div className="field-group field-full-width ai-extraction">
              <label htmlFor="job-description">Job description</label>
              <textarea
                id="job-description"
                maxLength={20000}
                name="jobDescription"
                onChange={updateField}
                placeholder="Paste the raw job description here…"
                rows={7}
                value={form.jobDescription}
              />
              <button
                className="secondary-button extract-skills-button"
                disabled={extracting || submitting}
                onClick={handleExtractSkills}
                type="button"
              >
                {extracting ? 'Extracting skills…' : 'Extract Skills with AI'}
              </button>
              {extractionError && <p className="form-error" role="alert">{extractionError}</p>}
            </div>
            {application && (
              <div className="field-group field-full-width interview-tips">
                <span className="field-label">Interview preparation</span>
                <button
                  className="secondary-button extract-skills-button"
                  disabled={tipsLoading || submitting}
                  onClick={handleGetInterviewTips}
                  type="button"
                >
                  {tipsLoading ? 'Generating tips…' : 'Get Interview Tips'}
                </button>
                {tipsError && <p className="form-error" role="alert">{tipsError}</p>}
                {interviewTips.length > 0 && (
                  <div className="interview-tips-result">
                    <ol>
                      {interviewTips.map((question) => <li key={question}>{question}</li>)}
                    </ol>
                    <div className="interview-tips-actions">
                      <button className="text-button" onClick={handleCopyInterviewTips} type="button">Copy questions</button>
                      <button className="text-button" disabled={tipsSaving} onClick={handleSaveInterviewTipsToNotes} type="button">
                        {tipsSaving ? 'Saving…' : 'Save to notes'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="application-form-actions">
            <button className="secondary-button" disabled={submitting} onClick={onCancel} type="button">Cancel</button>
            <button className="primary-button" disabled={submitting} type="submit">{submitting ? 'Saving…' : application ? 'Save changes' : 'Save application'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function PageIntro({ description, eyebrow, title }) {
  return (
    <section className="workspace-intro">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  );
}

function SkillsSection({ dashboardSummary }) {
  return (
    <section className="skills-section" aria-labelledby="most-requested-skills-title">
      <div className="skills-section-heading">
        <div>
          <p className="eyebrow">SKILLS IN DEMAND</p>
          <h2 id="most-requested-skills-title">Most Requested Skills</h2>
          <p>See which skills appear most often across your saved applications.</p>
        </div>
      </div>
      {!dashboardSummary ? (
        <p className="skills-empty">Loading skill counts…</p>
      ) : dashboardSummary.mostRequestedSkills.length ? (
        <ol className="skill-ranking">
          {dashboardSummary.mostRequestedSkills.map((skill) => (
            <li key={skill.skillName.toLowerCase()}>
              <span>{skill.skillName}</span>
              <strong>{skill.count} {skill.count === 1 ? 'job' : 'jobs'}</strong>
            </li>
          ))}
        </ol>
      ) : (
        <p className="skills-empty">No skills have been added yet.</p>
      )}
    </section>
  );
}

function ApplicationDetailsModal({ application, onClose, onEdit }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = [...dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  if (!application) return null;
  return (
    <div className="application-form-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section ref={dialogRef} className="application-details-dialog" aria-labelledby="application-details-title" aria-modal="true" role="dialog">
        <div className="application-form-heading">
          <div>
            <p className="eyebrow">APPLICATION DETAILS</p>
            <h2 id="application-details-title">{application.roleTitle}</h2>
            <p className="application-details-company">{application.companyName}</p>
          </div>
          <button autoFocus className="close-button" onClick={onClose} type="button" aria-label="Close application details">×</button>
        </div>
        <dl className="application-details-grid">
          <div><dt>Stage</dt><dd>{application.stageName ?? 'No stage'}</dd></div>
          <div><dt>Applied</dt><dd>{application.createdAt ? new Date(application.createdAt).toLocaleDateString() : 'Not available'}</dd></div>
          <div><dt>Deadline</dt><dd>{application.deadline ? new Date(`${application.deadline}T00:00:00`).toLocaleDateString() : 'No deadline'}</dd></div>
          <div><dt>Job link</dt><dd>{application.jobLink ? <a href={application.jobLink} rel="noreferrer" target="_blank">Open original job ↗</a> : 'No job link'}</dd></div>
        </dl>
        {application.skills?.length > 0 && (
          <div className="application-details-block">
            <h3>Skills</h3>
            <ul className="application-skills">{application.skills.map((skill) => <li key={skill.toLowerCase()}>{skill}</li>)}</ul>
          </div>
        )}
        {application.jobDescription && (
          <div className="application-details-block"><h3>Job description</h3><p>{application.jobDescription}</p></div>
        )}
        {application.notes && (
          <div className="application-details-block"><h3>Notes</h3><p>{application.notes}</p></div>
        )}
        <div className="application-form-actions">
          <button className="secondary-button" onClick={onClose} type="button">Close</button>
          <button className="primary-button" onClick={() => onEdit(application)} type="button">Edit application</button>
        </div>
      </section>
    </div>
  );
}

function ApplicationsWorkspace({
  applications,
  applicationsLoading,
  deadlineFilter,
  onClearFilters,
  onDelete,
  onEdit,
  onOpenDetails,
  onStageChange,
  onStageFilterChange,
  savingStageId,
  searchTerm,
  setDeadlineFilter,
  setSearchTerm,
  setSortBy,
  sortBy,
  stageFilter,
  stages,
}) {
  const [view, setView] = useState('list');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filtered = applications.filter((application) => {
    const matchesSearch = !normalizedSearch
      || application.companyName.toLowerCase().includes(normalizedSearch)
      || application.roleTitle.toLowerCase().includes(normalizedSearch);
    const matchesStage = !stageFilter
      || (application.stageId != null && String(application.stageId) === stageFilter);
    const deadline = application.deadline ? new Date(`${application.deadline}T00:00:00`) : null;
    const matchesDeadline = deadlineFilter === 'all'
      || (deadlineFilter === 'none' && !deadline)
      || (deadlineFilter === 'upcoming' && deadline && deadline >= today)
      || (deadlineFilter === 'past' && deadline && deadline < today);
    return matchesSearch && matchesStage && matchesDeadline;
  }).sort((left, right) => {
    if (sortBy === 'company') return left.companyName.localeCompare(right.companyName);
    if (sortBy === 'deadline') {
      if (!left.deadline) return 1;
      if (!right.deadline) return -1;
      return left.deadline.localeCompare(right.deadline);
    }
    if (sortBy === 'oldest') return new Date(left.createdAt) - new Date(right.createdAt);
    return new Date(right.createdAt) - new Date(left.createdAt);
  });
  const hasFilters = Boolean(normalizedSearch || stageFilter || deadlineFilter !== 'all' || sortBy !== 'newest');

  function ApplicationActions({ application }) {
    return (
      <div className="application-row-actions">
        <button className="text-button" onClick={() => onOpenDetails(application)} type="button">View</button>
        <button className="text-button" onClick={() => onEdit(application)} type="button">Edit</button>
        {application.jobLink && <a className="text-button" href={application.jobLink} rel="noreferrer" target="_blank">Job ↗</a>}
        <button className="danger-button" onClick={() => onDelete(application)} type="button">Delete</button>
      </div>
    );
  }

  function StageSelect({ application }) {
    return (
      <select
        aria-label={`Stage for ${application.roleTitle} at ${application.companyName}`}
        className="application-stage-select"
        disabled={savingStageId !== null || !stages.length}
        onChange={(event) => onStageChange(application, event.target.value)}
        value={application.stageId == null ? '' : String(application.stageId)}
      >
        <option value="">No stage</option>
        {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
      </select>
    );
  }

  return (
    <section className="applications-workspace" aria-labelledby="applications-title">
      <div className="applications-workspace-heading">
        <div>
          <p className="eyebrow">APPLICATION MANAGEMENT</p>
          <h2 id="applications-title">Applications</h2>
          <p>Search, organize, and update every opportunity in one workspace.</p>
        </div>
        <button className="primary-button add-application-button" onClick={() => onEdit(null)} type="button">
          Add Application <span aria-hidden="true">+</span>
        </button>
      </div>

      <div className="application-toolbar">
        <div className="application-search-field">
          <label htmlFor="application-search">Search</label>
          <input
            id="application-search"
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Company or job title"
            type="search"
            value={searchTerm}
          />
        </div>
        <div className="application-filter-field">
          <label htmlFor="application-stage-filter">Stage</label>
          <select id="application-stage-filter" onChange={onStageFilterChange} value={stageFilter}>
            <option value="">All stages</option>
            {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
          </select>
        </div>
        <div className="application-filter-field">
          <label htmlFor="application-deadline-filter">Deadline</label>
          <select id="application-deadline-filter" onChange={(event) => setDeadlineFilter(event.target.value)} value={deadlineFilter}>
            <option value="all">Any deadline</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="none">No deadline</option>
          </select>
        </div>
        <div className="application-filter-field">
          <label htmlFor="application-sort">Sort</label>
          <select id="application-sort" onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
            <option value="newest">Newest applied</option>
            <option value="oldest">Oldest applied</option>
            <option value="deadline">Nearest deadline</option>
            <option value="company">Company A-Z</option>
          </select>
        </div>
        <button className="secondary-button clear-filters" disabled={!hasFilters} onClick={onClearFilters} type="button">Clear filters</button>
      </div>

      <div className="application-workspace-bar">
        <span aria-live="polite"><strong>{filtered.length}</strong> {filtered.length === 1 ? 'application' : 'applications'}</span>
        <div className="view-toggle" aria-label="Application view">
          <button className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')} type="button">List</button>
          <button className={view === 'board' ? 'is-active' : ''} onClick={() => setView('board')} type="button">Board</button>
        </div>
      </div>

      {applicationsLoading ? (
        <p className="applications-empty">Loading your applications…</p>
      ) : filtered.length ? view === 'list' ? (
        <>
          <div className="application-table-wrap">
            <table className="application-table">
              <thead><tr><th>Company</th><th>Job title</th><th>Applied</th><th>Stage</th><th>Next action</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((application) => (
                  <tr key={application.id}>
                    <td><button className="application-company-link" onClick={() => onOpenDetails(application)} type="button">{application.companyName}</button></td>
                    <td><strong>{application.roleTitle}</strong></td>
                    <td>{application.createdAt ? new Date(application.createdAt).toLocaleDateString() : '—'}</td>
                    <td><StageSelect application={application} /></td>
                    <td>{application.deadline ? new Date(`${application.deadline}T00:00:00`).toLocaleDateString() : 'No deadline'}</td>
                    <td><ApplicationActions application={application} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="application-mobile-list">
            {filtered.map((application) => (
              <article className="application-mobile-card" key={application.id}>
                <button className="application-mobile-title" onClick={() => onOpenDetails(application)} type="button">
                  <strong>{application.roleTitle}</strong><span>{application.companyName}</span>
                </button>
                <dl><div><dt>Applied</dt><dd>{application.createdAt ? new Date(application.createdAt).toLocaleDateString() : '—'}</dd></div><div><dt>Next action</dt><dd>{application.deadline ? new Date(`${application.deadline}T00:00:00`).toLocaleDateString() : 'No deadline'}</dd></div></dl>
                <StageSelect application={application} />
                <ApplicationActions application={application} />
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="application-kanban">
          {stages.map((stage) => (
            <section className="kanban-column" key={stage.id}>
              <div className="kanban-column-heading"><h3>{stage.name}</h3><span>{filtered.filter((application) => String(application.stageId) === String(stage.id)).length}</span></div>
              {filtered.filter((application) => String(application.stageId) === String(stage.id)).map((application) => (
                <article className="kanban-card" key={application.id}>
                  <button onClick={() => onOpenDetails(application)} type="button"><strong>{application.roleTitle}</strong><span>{application.companyName}</span></button>
                  {application.deadline && <small>Deadline {new Date(`${application.deadline}T00:00:00`).toLocaleDateString()}</small>}
                  <StageSelect application={application} />
                  <ApplicationActions application={application} />
                </article>
              ))}
            </section>
          ))}
          {filtered.some((application) => application.stageId == null) && (
            <section className="kanban-column">
              <div className="kanban-column-heading"><h3>No stage</h3><span>{filtered.filter((application) => application.stageId == null).length}</span></div>
              {filtered.filter((application) => application.stageId == null).map((application) => (
                <article className="kanban-card" key={application.id}>
                  <button onClick={() => onOpenDetails(application)} type="button"><strong>{application.roleTitle}</strong><span>{application.companyName}</span></button>
                  <StageSelect application={application} />
                  <ApplicationActions application={application} />
                </article>
              ))}
            </section>
          )}
        </div>
      ) : (
        <div className="applications-empty">
          <h3>{applications.length ? 'No matching applications found' : 'No applications yet'}</h3>
          <p>{applications.length ? 'Try clearing filters or changing your search.' : 'Add your first application to start tracking your job search.'}</p>
          {applications.length ? <button className="secondary-button" onClick={onClearFilters} type="button">Clear filters</button> : null}
        </div>
      )}
    </section>
  );
}

function getStageStatus(stageName) {
  const name = stageName.toLowerCase();
  if (name.includes('offer')) return 'offer';
  if (name.includes('interview')) return 'interview';
  if (name.includes('reject')) return 'rejected';
  if (name.includes('applied')) return 'applied';
  return 'saved';
}

function getDeadlineUrgency(deadline) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(`${deadline}T00:00:00`);
  const days = Math.round((deadlineDate - today) / 86400000);
  if (days === 0) return { label: 'Due today', tone: 'urgent' };
  if (days === 1) return { label: 'Due tomorrow', tone: 'warning' };
  if (days <= 7) return { label: `Due in ${days} days`, tone: 'warning' };
  return { label: `Due in ${days} days`, tone: 'normal' };
}

function DashboardOverview({
  applicationsLoading,
  dashboardSummary,
  onOpenApplication,
  stages,
  totalApplications,
  username,
}) {
  const stageCounts = dashboardSummary?.stageCounts ?? [];
  const findStageCount = (name) => stageCounts.find((stage) => stage.stageName.toLowerCase() === name)?.count ?? 0;
  const interviewCount = findStageCount('interview');
  const offerCount = findStageCount('offer');
  const savedCount = findStageCount('saved');
  const responseRate = totalApplications > 0 && savedCount > 0
    ? Math.round(((totalApplications - savedCount) / totalApplications) * 100)
    : null;
  const interviewStage = stages.find((stage) => stage.name.toLowerCase() === 'interview');
  const offerStage = stages.find((stage) => stage.name.toLowerCase() === 'offer');
  const metrics = [
    { label: 'Total applications', value: totalApplications, detail: 'in your pipeline', href: '/applications' },
    { label: 'Interviews', value: interviewCount, detail: 'interview stage', href: interviewStage ? `/applications?stage=${interviewStage.id}` : '/applications' },
    { label: 'Offers', value: offerCount, detail: 'offer stage', href: offerStage ? `/applications?stage=${offerStage.id}` : '/applications' },
    { label: 'Response rate', value: responseRate == null ? 'N/A' : `${responseRate}%`, detail: responseRate == null ? 'needs a Saved stage' : 'past Saved stage', href: '/applications' },
  ];

  return (
    <>
      <section className="dashboard-greeting">
        <div>
          <p className="eyebrow">YOUR JOB SEARCH</p>
          <h2>Welcome back, {username}.</h2>
          <p>Here is the latest view of your applications and upcoming work.</p>
        </div>
        <Link className="secondary-button" to="/applications">View applications</Link>
      </section>

      <section className="dashboard-metrics" aria-label="Application metrics">
        {metrics.map((metric) => (
          <Link className="dashboard-metric" key={metric.label} to={metric.href}>
            <span>{metric.label}</span>
            <strong>{applicationsLoading ? '—' : metric.value}</strong>
            <small>{metric.detail}</small>
          </Link>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="dashboard-panel pipeline-panel" aria-labelledby="pipeline-title">
          <div className="dashboard-panel-heading">
            <div><p className="eyebrow">CURRENT PIPELINE</p><h2 id="pipeline-title">Application stages</h2></div>
            <Link to="/applications">View all</Link>
          </div>
          {dashboardSummary ? (
            stageCounts.length ? (
              <div className="pipeline-stage-list">
                {stageCounts.map((stage) => (
                  <Link
                    className={`pipeline-stage pipeline-${getStageStatus(stage.stageName)}`}
                    key={stage.stageId}
                    to={`/applications?stage=${stage.stageId}`}
                  >
                    <span className="pipeline-stage-name"><span aria-hidden="true" />{stage.stageName}</span>
                    <strong>{stage.count}</strong>
                  </Link>
                ))}
              </div>
            ) : <p className="dashboard-empty">No stages have been added yet.</p>
          ) : <p className="dashboard-empty">Loading pipeline…</p>}
        </section>

        <section className="dashboard-panel deadlines-panel" id="upcoming-deadlines" aria-labelledby="deadlines-title">
          <div className="dashboard-panel-heading">
            <div><p className="eyebrow">NEXT ACTIONS</p><h2 id="deadlines-title">Upcoming deadlines</h2></div>
            <span>{dashboardSummary?.upcomingDeadlines.length ?? 0}</span>
          </div>
          {!dashboardSummary ? (
            <p className="dashboard-empty">Loading deadlines…</p>
          ) : dashboardSummary.upcomingDeadlines.length ? (
            <div className="deadline-card-list">
              {dashboardSummary.upcomingDeadlines.map((application) => {
                const urgency = getDeadlineUrgency(application.deadline);
                return (
                  <button
                    className="deadline-card"
                    key={application.id}
                    onClick={() => onOpenApplication(application)}
                    type="button"
                  >
                    <span className="deadline-card-date">
                      {new Date(`${application.deadline}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                    <span className="deadline-card-content">
                      <strong>{application.roleTitle}</strong>
                      <small>{application.companyName}</small>
                    </span>
                    <span className={`deadline-urgency urgency-${urgency.tone}`}>{urgency.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty deadline-empty">
              <strong>No upcoming deadlines</strong>
              <span>Applications with future deadlines will appear here.</span>
            </div>
          )}
        </section>

        <SkillsSection dashboardSummary={dashboardSummary} />
      </div>
    </>
  );
}

function CareerGoalsWorkspace({ applications, dashboardSummary, stages }) {
  const skillCount = dashboardSummary?.mostRequestedSkills.length ?? 0;
  const upcomingCount = dashboardSummary?.upcomingDeadlines.length ?? 0;
  const metrics = [
    { label: 'Applications tracked', value: applications.length, detail: 'saved opportunities' },
    { label: 'Upcoming deadlines', value: upcomingCount, detail: 'in the next 7 days' },
    { label: 'Skills identified', value: skillCount, detail: 'across your applications' },
    { label: 'Pipeline stages', value: stages.length, detail: 'in your workflow' },
  ];

  return (
    <>
      <PageIntro
        description="Use your real application activity to review the progress you have made and the areas that need attention."
        eyebrow="CAREER GOALS"
        title="Progress snapshot"
      />
      <section className="workspace-metrics" aria-label="Career goal progress">
        {metrics.map((metric) => (
          <article className="workspace-metric" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            <small>{metric.detail}</small>
          </article>
        ))}
      </section>
      <section className="workspace-panel">
        <h2>Pipeline progress</h2>
        <p>Current application distribution across your stages.</p>
        <div className="workspace-stage-list">
          {dashboardSummary?.stageCounts.map((stage) => (
            <div key={stage.stageId}>
              <span>{stage.stageName}</span>
              <strong>{stage.count}</strong>
            </div>
          ))}
          {!dashboardSummary?.stageCounts.length && <p className="summary-muted">No stage activity yet.</p>}
        </div>
      </section>
    </>
  );
}

function InsightsWorkspace({ dashboardSummary }) {
  return (
    <>
      <PageIntro
        description="A concise view of your pipeline and the deadlines that need attention."
        eyebrow="INSIGHTS"
        title="Application analytics"
      />
      <section className="workspace-panel">
        <h2>Applications by stage</h2>
        <div className="workspace-stage-list">
          {dashboardSummary?.stageCounts.map((stage) => (
            <div key={stage.stageId}>
              <span>{stage.stageName}</span>
              <strong>{stage.count}</strong>
            </div>
          ))}
          {!dashboardSummary?.stageCounts.length && <p className="summary-muted">No stage activity yet.</p>}
        </div>
      </section>
      <section className="workspace-panel">
        <h2>Upcoming deadlines</h2>
        {dashboardSummary?.upcomingDeadlines.length ? (
          <ul className="workspace-deadline-list">
            {dashboardSummary.upcomingDeadlines.map((application) => (
              <li key={application.id}>
                <strong>{application.roleTitle}</strong>
                <span>{application.companyName} · {new Date(`${application.deadline}T00:00:00`).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        ) : <p className="summary-muted">No deadlines in the next 7 days.</p>}
      </section>
    </>
  );
}

function SettingsWorkspace({ onLogout, user }) {
  return (
    <>
      <PageIntro
        description="Review your account details and manage this workspace session."
        eyebrow="SETTINGS"
        title="Account settings"
      />
      <section className="workspace-panel settings-panel">
        <div className="settings-profile">
          <span className="settings-avatar" aria-hidden="true">{user.username.charAt(0).toUpperCase()}</span>
          <div><h2>{user.username}</h2><p>Career Tracker account</p></div>
        </div>
        <div className="settings-actions">
          <div><strong>Session</strong><span>Sign out from this browser session.</span></div>
          <button className="secondary-button" onClick={onLogout} type="button">Sign out</button>
        </div>
      </section>
    </>
  );
}

function ProtectedDashboard({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const stageQuery = searchParams.get('stage') ?? '';
  const page = location.pathname;
  const isDashboardPage = page === '/dashboard';
  const isApplicationsPage = page === '/applications';
  const isSkillsPage = page === '/skills';
  const isCareerGoalsPage = page === '/career-goals';
  const isInsightsPage = page === '/insights';
  const isSettingsPage = page === '/settings';
  const [error, setError] = useState('');
  const [stages, setStages] = useState([]);
  const [stageError, setStageError] = useState('');
  const [stageLoading, setStageLoading] = useState(true);
  const [stageBusy, setStageBusy] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [editingStageId, setEditingStageId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [applicationError, setApplicationError] = useState('');
  const [applicationForm, setApplicationForm] = useState(null);
  const [applicationDetails, setApplicationDetails] = useState(null);
  const [savingStageId, setSavingStageId] = useState(null);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [deadlineFilter, setDeadlineFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setSearchTerm(query);
  }, [query]);

  useEffect(() => {
    setStageFilter(stageQuery);
  }, [stageQuery]);

  useEffect(() => {
    apiRequest('/api/stages')
      .then(({ stages: savedStages }) => setStages(savedStages))
      .catch((requestError) => setStageError(requestError.message))
      .finally(() => setStageLoading(false));
  }, []);

  useEffect(() => {
    apiRequest('/api/applications')
      .then(({ applications: savedApplications }) => setApplications(savedApplications))
      .catch((requestError) => setApplicationError(requestError.message))
      .finally(() => setApplicationsLoading(false));
  }, []);

  useEffect(() => {
    apiRequest('/api/applications/summary')
      .then(setDashboardSummary)
      .catch((requestError) => setApplicationError(requestError.message));
  }, []);

  async function refreshDashboardSummary() {
    try {
      const summary = await apiRequest('/api/applications/summary');
      setDashboardSummary(summary);
    } catch (requestError) {
      setApplicationError(requestError.message);
    }
  }

  async function handleLogout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
      onLogout();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleAddStage(event) {
    event.preventDefault();
    setStageError('');
    setStageBusy(true);
    try {
      const { stage } = await apiRequest('/api/stages', {
        method: 'POST',
        body: JSON.stringify({ name: newStageName }),
      });
      setStages((current) => [...current, stage]);
      setNewStageName('');
      await refreshDashboardSummary();
    } catch (requestError) {
      setStageError(requestError.message);
    } finally {
      setStageBusy(false);
    }
  }

  async function handleRenameStage(event, stageId) {
    event.preventDefault();
    setStageError('');
    setStageBusy(true);
    try {
      const { stage } = await apiRequest(`/api/stages/${stageId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: editingName }),
      });
      setStages((current) => current.map((item) => item.id === stage.id ? stage : item));
      setEditingStageId(null);
      setEditingName('');
      await refreshDashboardSummary();
    } catch (requestError) {
      setStageError(requestError.message);
    } finally {
      setStageBusy(false);
    }
  }

  async function handleDeleteStage(stageId) {
    setStageError('');
    setStageBusy(true);
    try {
      await apiRequest(`/api/stages/${stageId}`, { method: 'DELETE' });
      setStages((current) => current.filter((stage) => stage.id !== stageId));
      if (stageFilter === String(stageId)) setStageFilter('');
      setApplications((current) => current.map((application) => (
        String(application.stageId) === String(stageId)
          ? { ...application, stageId: null, stageName: null }
          : application
      )));
      await refreshDashboardSummary();
    } catch (requestError) {
      setStageError(requestError.message);
    } finally {
      setStageBusy(false);
    }
  }

  async function handleChangeApplicationStage(application, nextStageId) {
    const previousStageId = application.stageId == null ? '' : String(application.stageId);
    setApplicationError('');
    setSavingStageId(application.id);
    setApplications((current) => current.map((item) => (
      String(item.id) === String(application.id)
        ? { ...item, stageId: nextStageId || null, stageName: stages.find((stage) => String(stage.id) === nextStageId)?.name ?? null }
        : item
    )));
    try {
      const { application: updated } = await apiRequest(`/api/applications/${application.id}/stage`, {
        method: 'PATCH',
        body: JSON.stringify({ stageId: nextStageId || null }),
      });
      setApplications((current) => current.map((item) => String(item.id) === String(updated.id) ? updated : item));
      await refreshDashboardSummary();
    } catch (requestError) {
      setApplications((current) => current.map((item) => (
        String(item.id) === String(application.id)
          ? { ...item, stageId: previousStageId || null, stageName: application.stageName }
          : item
      )));
      setApplicationError(requestError.message);
    } finally {
      setSavingStageId(null);
    }
  }

  async function handleDeleteApplication(application) {
    if (!window.confirm(`Permanently delete the application at ${application.companyName}?`)) return;
    setApplicationError('');
    try {
      await apiRequest(`/api/applications/${application.id}`, { method: 'DELETE' });
      setApplications((current) => current.filter((item) => String(item.id) !== String(application.id)));
      await refreshDashboardSummary();
    } catch (requestError) {
      setApplicationError(requestError.message);
    }
  }

  function handleApplicationSaved(savedApplication) {
    setApplications((current) => {
      const exists = current.some((item) => String(item.id) === String(savedApplication.id));
      return exists
        ? current.map((item) => String(item.id) === String(savedApplication.id) ? savedApplication : item)
        : [savedApplication, ...current];
    });
    setApplicationForm(null);
    setApplicationError('');
    refreshDashboardSummary();
  }

  function handleStageFilterChange(event) {
    const nextStage = event.target.value;
    setStageFilter(nextStage);
    const params = new URLSearchParams(searchParams);
    if (nextStage) params.set('stage', nextStage);
    else params.delete('stage');
    navigate(`/applications${params.toString() ? `?${params.toString()}` : ''}`);
  }

  function handleClearFilters() {
    setSearchTerm('');
    setStageFilter('');
    setDeadlineFilter('all');
    setSortBy('newest');
    navigate('/applications');
  }

  function handleOpenApplicationForm(application) {
    setApplicationDetails(null);
    setApplicationForm(application ? { mode: 'edit', application } : { mode: 'create' });
  }

  return (
    <AppShell
      onLogout={handleLogout}
      upcomingDeadlineCount={dashboardSummary?.upcomingDeadlines.length ?? 0}
      user={user}
    >
      {error && <p className="form-error application-list-error" role="alert">{error}</p>}
      {applicationError && <p className="form-error application-list-error" role="alert">{applicationError}</p>}
      {isDashboardPage ? (
        <DashboardOverview
          applicationsLoading={applicationsLoading}
          dashboardSummary={dashboardSummary}
          onOpenApplication={setApplicationDetails}
          stages={stages}
          totalApplications={dashboardSummary?.totalApplications ?? applications.length}
          username={user.username}
        />
      ) : isApplicationsPage ? (
        <>
        <ApplicationsWorkspace
          applications={applications}
          applicationsLoading={applicationsLoading}
          deadlineFilter={deadlineFilter}
          onClearFilters={handleClearFilters}
          onDelete={handleDeleteApplication}
          onEdit={handleOpenApplicationForm}
          onOpenDetails={setApplicationDetails}
          onStageChange={handleChangeApplicationStage}
          onStageFilterChange={handleStageFilterChange}
          savingStageId={savingStageId}
          searchTerm={searchTerm}
          setDeadlineFilter={setDeadlineFilter}
          setSearchTerm={setSearchTerm}
          setSortBy={setSortBy}
          sortBy={sortBy}
          stageFilter={stageFilter}
          stages={stages}
        />
      <section className="stage-manager" aria-labelledby="stage-manager-title">
        <div className="stage-manager-heading">
          <div>
            <p className="eyebrow">YOUR APPLICATION PIPELINE</p>
            <h2 id="stage-manager-title">Manage stages</h2>
            <p>Add or rename stages to match your personal process.</p>
          </div>
          <span className="stage-count">{stages.length} {stages.length === 1 ? 'stage' : 'stages'}</span>
        </div>

        {stageLoading ? (
          <p className="stage-empty">Loading your stages…</p>
        ) : (
          <ul className="stage-list">
            {stages.map((stage) => (
              <li className="stage-row" key={stage.id}>
                {editingStageId === stage.id ? (
                  <form className="stage-rename-form" onSubmit={(event) => handleRenameStage(event, stage.id)}>
                    <label className="visually-hidden" htmlFor={`stage-${stage.id}`}>Stage name</label>
                    <input
                      autoFocus
                      id={`stage-${stage.id}`}
                      maxLength={50}
                      onChange={(event) => setEditingName(event.target.value)}
                      required
                      value={editingName}
                    />
                    <div className="stage-actions">
                      <button className="secondary-button" disabled={stageBusy} type="submit">Save</button>
                      <button className="text-button" disabled={stageBusy} onClick={() => setEditingStageId(null)} type="button">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <span className="stage-name"><span className="stage-dot" aria-hidden="true" />{stage.name}</span>
                    <div className="stage-actions">
                      <button
                        className="text-button"
                        disabled={stageBusy}
                        onClick={() => { setEditingStageId(stage.id); setEditingName(stage.name); }}
                        type="button"
                      >
                        Rename
                      </button>
                      <button className="danger-button" disabled={stageBusy} onClick={() => handleDeleteStage(stage.id)} type="button">
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
            {!stages.length && <li className="stage-empty">No stages yet. Add one to get started.</li>}
          </ul>
        )}

        <form className="stage-add-form" onSubmit={handleAddStage}>
          <label className="visually-hidden" htmlFor="new-stage-name">New stage name</label>
          <input
            id="new-stage-name"
            maxLength={50}
            onChange={(event) => setNewStageName(event.target.value)}
            placeholder="e.g. Final Interview"
            required
            value={newStageName}
          />
          <button className="primary-button" disabled={stageBusy || !newStageName.trim()} type="submit">Add stage <span aria-hidden="true">+</span></button>
        </form>
        {stageError && <p className="form-error" role="alert">{stageError}</p>}
      </section>
        </>
      ) : isSkillsPage ? (
        <>
          <PageIntro
            description="Review the skills appearing most often across your saved applications."
            eyebrow="SKILLS"
            title="Most Requested Skills"
          />
          <SkillsSection dashboardSummary={dashboardSummary} />
        </>
      ) : isCareerGoalsPage ? (
        <CareerGoalsWorkspace
          applications={applications}
          dashboardSummary={dashboardSummary}
          stages={stages}
        />
      ) : isInsightsPage ? (
        <InsightsWorkspace dashboardSummary={dashboardSummary} />
      ) : isSettingsPage ? (
        <SettingsWorkspace onLogout={handleLogout} user={user} />
      ) : null}
      {applicationDetails && (
        <ApplicationDetailsModal
          application={applicationDetails}
          onClose={() => setApplicationDetails(null)}
          onEdit={handleOpenApplicationForm}
        />
      )}
      {applicationForm && (
        <ApplicationForm
          application={applicationForm.application}
          onCancel={() => setApplicationForm(null)}
          onSaved={handleApplicationSaved}
          stages={stages}
        />
      )}
    </AppShell>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    apiRequest('/api/auth/me')
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch((requestError) => {
        if (requestError.status === 401) {
          setUser(null);
        } else {
          setSessionError(requestError.message);
        }
      })
      .finally(() => setCheckingSession(false));
  }, []);

  if (checkingSession) {
    return <main className="loading" aria-label="Loading">Loading your workspace…</main>;
  }
  if (sessionError) {
    return (
      <main className="loading session-error" role="alert">
        <div>
          <p>We couldn’t verify your session: {sessionError}</p>
          <button className="primary-button" onClick={() => window.location.reload()} type="button">Try again</button>
        </div>
      </main>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" onAuthenticated={setUser} />}
      />
      <Route
        path="/signup"
        element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="signup" onAuthenticated={setUser} />}
      />
      <Route
        path="/dashboard"
        element={user ? <ProtectedDashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/applications"
        element={user ? <ProtectedDashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/skills"
        element={user ? <ProtectedDashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/career-goals"
        element={user ? <ProtectedDashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/insights"
        element={user ? <ProtectedDashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/settings"
        element={user ? <ProtectedDashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
