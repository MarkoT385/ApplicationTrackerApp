import { useEffect, useState } from 'react';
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
        <Link className="sidebar-brand" to="/dashboard">
          <img className="sidebar-logo" src="/ApplicationTrackerApp.jpeg" alt="" />
          <span>Career Tracker</span>
        </Link>
        <nav className="sidebar-nav" aria-label="Primary navigation">
          <NavLink className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} end to="/dashboard">
            <Icon name="overview" />
            <span>Overview</span>
          </NavLink>
          <NavLink className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/applications">
            <Icon name="applications" />
            <span>Applications</span>
          </NavLink>
          <NavLink className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/skills">
            <Icon name="skills" />
            <span>Skills</span>
          </NavLink>
          <NavLink className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/career-goals">
            <Icon name="goals" />
            <span>Career Goals</span>
          </NavLink>
          <NavLink className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/insights">
            <Icon name="insights" />
            <span>Insights</span>
          </NavLink>
          <NavLink className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`} to="/settings">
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

  async function handleExtractSkills() {
    setExtractionError('');
    if (!form.jobDescription.trim()) {
      setExtractionError('Paste a job description to extract skills.');
      return;
    }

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
      <section className="application-form-dialog" aria-labelledby="application-form-title" aria-modal="true" role="dialog">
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
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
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
  const [savingStageId, setSavingStageId] = useState(null);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('');

  useEffect(() => {
    setSearchTerm(query);
  }, [query]);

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

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredApplications = applications.filter((application) => {
    const matchesSearch = !normalizedSearchTerm
      || application.companyName.toLowerCase().includes(normalizedSearchTerm)
      || application.roleTitle.toLowerCase().includes(normalizedSearchTerm);
    const matchesStage = !stageFilter
      || (application.stageId != null && String(application.stageId) === stageFilter);
    return matchesSearch && matchesStage;
  });

  return (
    <AppShell
      onLogout={handleLogout}
      upcomingDeadlineCount={dashboardSummary?.upcomingDeadlines.length ?? 0}
      user={user}
    >
      {error && <p className="form-error application-list-error" role="alert">{error}</p>}
      {applicationError && <p className="form-error application-list-error" role="alert">{applicationError}</p>}
      {isDashboardPage ? (
        <>
      <section className="welcome-card page-heading">
        <p className="eyebrow">YOUR PRIVATE WORKSPACE</p>
        <h1>Welcome, {user.username}.</h1>
        <p>Keep every opportunity and next step together in one place.</p>
      </section>
      <section className="dashboard-overview" aria-label="Application overview">
        <div className="summary-card summary-total">
          <p className="summary-label">Total applications</p>
          <strong className="summary-total-number">{dashboardSummary?.totalApplications ?? (applicationsLoading ? '—' : applications.length)}</strong>
          <span className="summary-caption">opportunities in your pipeline</span>
        </div>
        <div className="summary-card summary-stages">
          <div className="summary-section-heading">
            <h2>By stage</h2>
            <span>Current pipeline</span>
          </div>
          {dashboardSummary ? (
            <div className="stage-count-grid">
              {dashboardSummary.stageCounts.map((stage) => (
                <div className="stage-count-item" key={stage.stageId}>
                  <span>{stage.stageName}</span>
                  <strong>{stage.count}</strong>
                </div>
              ))}
              {!dashboardSummary.stageCounts.length && <p className="summary-muted">Add a stage to see your breakdown.</p>}
            </div>
          ) : <p className="summary-muted">Loading stage counts…</p>}
        </div>
        <div className="summary-card upcoming-card" id="upcoming-deadlines">
          <div className="summary-section-heading">
            <div>
              <p className="eyebrow">NEXT 7 DAYS</p>
              <h2>Upcoming deadlines</h2>
            </div>
            <span className="deadline-count">{dashboardSummary?.upcomingDeadlines.length ?? '—'}</span>
          </div>
          {!dashboardSummary ? (
            <p className="summary-muted">Loading deadlines…</p>
          ) : dashboardSummary.upcomingDeadlines.length ? (
            <ul className="deadline-list">
              {dashboardSummary.upcomingDeadlines.map((application) => (
                <li className="deadline-item" key={application.id}>
                  <span className="deadline-date">{new Date(`${application.deadline}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <div className="deadline-details">
                    <strong>{application.roleTitle}</strong>
                    <span>{application.companyName}{application.stageName ? ` · ${application.stageName}` : ''}</span>
                  </div>
                  <button className="text-button" onClick={() => setApplicationForm({ mode: 'edit', application })} type="button">Edit</button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="summary-muted deadline-empty">Nothing due in the next 7 days. You’re all caught up.</p>
          )}
        </div>
      </section>
      <SkillsSection dashboardSummary={dashboardSummary} />
        </>
      ) : isApplicationsPage ? (
        <>
      <section className="applications-section" aria-labelledby="applications-title">
        <div className="applications-heading">
          <div>
            <p className="eyebrow">YOUR JOB SEARCH</p>
            <h2 id="applications-title">Applications</h2>
            <p>Track each opportunity from first look to final decision.</p>
          </div>
          <button className="primary-button add-application-button" onClick={() => setApplicationForm({ mode: 'create' })} type="button">
            Add application <span aria-hidden="true">+</span>
          </button>
        </div>
        <div className="application-filters">
          <div className="application-search">
            <label htmlFor="application-search">Search applications</label>
            <input
              id="application-search"
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by company or role"
              type="search"
              value={searchTerm}
            />
          </div>
          <div className="application-stage-filter">
            <label htmlFor="application-stage-filter">Filter by stage</label>
            <select
              id="application-stage-filter"
              onChange={(event) => setStageFilter(event.target.value)}
              value={stageFilter}
            >
              <option value="">All Stages</option>
              {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
            </select>
          </div>
        </div>
        {applicationsLoading ? (
          <p className="applications-empty">Loading your applications…</p>
        ) : filteredApplications.length ? (
          <div className="application-list">
            {filteredApplications.map((application) => (
              <article className="application-card" key={application.id}>
                <div className="application-card-main">
                  <div className="application-card-title">
                    <h3>{application.roleTitle}</h3>
                    <p>{application.companyName}</p>
                  </div>
                  {application.deadline && <p className="application-deadline">Deadline <strong>{new Date(`${application.deadline}T00:00:00`).toLocaleDateString()}</strong></p>}
                  {application.jobLink && <a className="application-link" href={application.jobLink} rel="noreferrer" target="_blank">View job ↗</a>}
                  {application.notes && <p className="application-notes">{application.notes}</p>}
                  {application.skills?.length > 0 && (
                    <ul className="application-skills" aria-label="Required skills">
                      {application.skills.map((skill) => <li key={skill.toLowerCase()}>{skill}</li>)}
                    </ul>
                  )}
                </div>
                <div className="application-card-actions">
                  <label className="visually-hidden" htmlFor={`application-stage-${application.id}`}>Stage for {application.roleTitle} at {application.companyName}</label>
                  <select
                    className="application-stage-select"
                    disabled={savingStageId !== null || !stages.length}
                    id={`application-stage-${application.id}`}
                    onChange={(event) => handleChangeApplicationStage(application, event.target.value)}
                    value={application.stageId == null ? '' : String(application.stageId)}
                  >
                    <option value="">No stage</option>
                    {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
                  </select>
                  <button className="text-button" onClick={() => setApplicationForm({ mode: 'edit', application })} type="button">Edit</button>
                  <button className="danger-button" onClick={() => handleDeleteApplication(application)} type="button">Delete</button>
                </div>
              </article>
            ))}
          </div>
        ) : applications.length ? (
          <div className="applications-empty">
            <h3>No matching applications found</h3>
          </div>
        ) : (
          <div className="applications-empty">
            <span className="empty-mark" aria-hidden="true">✳</span>
            <h3>Your next opportunity starts here.</h3>
            <p>Add your first application to keep its details and progress together.</p>
          </div>
        )}
      </section>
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
