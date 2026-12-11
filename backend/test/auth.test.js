import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createAiInterviewQuestionGenerator, createAiSkillExtractor } from '../src/ai.js';

const JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';
const users = [];
const stages = [];
const applications = [];
const applicationSkills = [];
let nextId = 1;
let nextStageId = 1;
let nextApplicationId = 1;

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const pool = {
  async execute(query, values) {
    if (query.startsWith('INSERT INTO users')) {
      const [username, email, passwordHash] = values;
      if (users.some((user) => user.username === username || user.email === email)) {
        const error = new Error('Duplicate user');
        error.code = 'ER_DUP_ENTRY';
        throw error;
      }
      const user = { id: nextId++, username, email, password_hash: passwordHash };
      users.push(user);
      return [{ insertId: user.id }];
    }
    if (query.startsWith('INSERT INTO stages')) {
      for (let index = 0; index < values.length; index += 3) {
        stages.push({ id: nextStageId++, user_id: Number(values[index]), name: values[index + 1], position: values[index + 2] });
      }
      return [{ affectedRows: values.length / 3, insertId: stages.at(-1)?.id }];
    }
    if (query.includes('SELECT COALESCE(MAX(position)')) {
      const userStages = stages.filter((stage) => stage.user_id === Number(values[0]));
      return [[{ position: userStages.length ? Math.max(...userStages.map((stage) => stage.position)) + 1 : 0 }]];
    }
    if (query.startsWith('SELECT id, name, position FROM stages WHERE user_id')) {
      return [stages
        .filter((stage) => stage.user_id === Number(values[0]))
        .sort((left, right) => left.position - right.position || left.id - right.id)
        .map(({ id, name, position }) => ({ id, name, position }))];
    }
    if (query.startsWith('SELECT id, name, position FROM stages WHERE id')) {
      return [stages
        .filter((stage) => stage.id === Number(values[0]) && stage.user_id === Number(values[1]))
        .map(({ id, name, position }) => ({ id, name, position }))];
    }
    if (query.startsWith('SELECT id FROM stages WHERE id')) {
      return [stages
        .filter((stage) => stage.id === Number(values[0]) && stage.user_id === Number(values[1]))
        .map(({ id }) => ({ id }))];
    }
    if (query.startsWith('UPDATE stages')) {
      const stage = stages.find((item) => item.id === Number(values[1]) && item.user_id === Number(values[2]));
      if (stage && stages.some((item) => item.user_id === stage.user_id && item.id !== stage.id && item.name.toLowerCase() === values[0].toLowerCase())) {
        const error = new Error('Duplicate stage');
        error.code = 'ER_DUP_ENTRY';
        throw error;
      }
      if (stage) stage.name = values[0];
      return [{ affectedRows: stage ? 1 : 0 }];
    }
    if (query.startsWith('DELETE FROM stages')) {
      const index = stages.findIndex((stage) => stage.id === Number(values[0]) && stage.user_id === Number(values[1]));
      if (index >= 0) stages.splice(index, 1);
      return [{ affectedRows: index >= 0 ? 1 : 0 }];
    }
    if (query.startsWith('INSERT INTO applications')) {
      const [user_id, stage_id, company_name, role_title, job_link, deadline, notes, job_description] = values;
      const application = {
        id: nextApplicationId++, user_id: Number(user_id), stage_id: stage_id == null ? null : Number(stage_id),
        company_name, role_title, job_link, deadline, notes, job_description,
      };
      applications.push(application);
      return [{ insertId: application.id }];
    }
    if (query.startsWith('DELETE FROM application_skills')) {
      for (let index = applicationSkills.length - 1; index >= 0; index -= 1) {
        if (applicationSkills[index].application_id === Number(values[0])) {
          applicationSkills.splice(index, 1);
        }
      }
      return [{ affectedRows: 1 }];
    }
    if (query.startsWith('INSERT INTO application_skills')) {
      for (let index = 0; index < values.length; index += 2) {
        applicationSkills.push({
          application_id: Number(values[index]),
          skill_name: values[index + 1],
        });
      }
      return [{ affectedRows: values.length / 2 }];
    }
    if (query.includes('FROM applications') && query.includes('LEFT JOIN stages') && !query.includes('CURRENT_DATE()')) {
      const filtered = query.includes('applications.id = ?')
        ? applications.filter((application) => application.id === Number(values[0]) && application.user_id === Number(values[1]))
        : applications.filter((application) => application.user_id === Number(values[0]));
      return [filtered.map((application) => ({
        id: application.id,
        companyName: application.company_name,
        roleTitle: application.role_title,
        jobLink: application.job_link,
        deadline: application.deadline,
        notes: application.notes,
        jobDescription: application.job_description,
        stageId: application.stage_id,
        stageName: stages.find((stage) => stage.id === application.stage_id && stage.user_id === application.user_id)?.name ?? null,
        skills: applicationSkills
          .filter((skill) => skill.application_id === application.id)
          .map((skill) => skill.skill_name),
        createdAt: '2026-01-01 00:00:00',
        updatedAt: '2026-01-01 00:00:00',
      }))];
    }
    if (query.startsWith('SELECT id FROM applications')) {
      return [applications
        .filter((application) => application.id === Number(values[0]) && application.user_id === Number(values[1]))
        .map(({ id }) => ({ id }))];
    }
    if (query.startsWith('SELECT COUNT(*) AS totalApplications')) {
      return [[{ totalApplications: applications.filter((application) => application.user_id === Number(values[0])).length }]];
    }
    if (query.startsWith('SELECT stages.id AS stageId')) {
      return [stages
        .filter((stage) => stage.user_id === Number(values[0]))
        .sort((left, right) => left.position - right.position || left.id - right.id)
        .map((stage) => ({
          stageId: stage.id,
          stageName: stage.name,
          count: applications.filter((application) => application.user_id === stage.user_id && application.stage_id === stage.id).length,
        }))];
    }
    if (query.startsWith('SELECT MAX(application_skills.skill_name)')) {
      const counts = new Map();
      applicationSkills.forEach((skill) => {
        const application = applications.find((item) => item.id === skill.application_id);
        if (application?.user_id !== Number(values[0])) return;
        const key = skill.skill_name.toLowerCase();
        const current = counts.get(key);
        counts.set(key, {
          skillName: current?.skillName ?? skill.skill_name,
          count: (current?.count ?? 0) + 1,
        });
      });
      return [[...counts.values()].sort((left, right) => right.count - left.count
        || left.skillName.toLowerCase().localeCompare(right.skillName.toLowerCase()))];
    }
    if (query.includes('CURRENT_DATE()')) {
      return [applications
        .filter((application) => application.user_id === Number(values[0])
          && application.deadline
          && application.deadline >= dateOffset(0)
          && application.deadline <= dateOffset(7))
        .sort((left, right) => left.deadline.localeCompare(right.deadline) || left.id - right.id)
        .map((application) => ({
          id: application.id,
          companyName: application.company_name,
          roleTitle: application.role_title,
          jobLink: application.job_link,
          deadline: application.deadline,
          notes: application.notes,
          jobDescription: application.job_description,
          stageId: application.stage_id,
          stageName: stages.find((stage) => stage.id === application.stage_id && stage.user_id === application.user_id)?.name ?? null,
          skills: applicationSkills
            .filter((skill) => skill.application_id === application.id)
            .map((skill) => skill.skill_name),
          createdAt: '2026-01-01 00:00:00',
          updatedAt: '2026-01-01 00:00:00',
        }))];
    }
    if (query.startsWith('UPDATE applications')) {
      const application = applications.find((item) => item.id === Number(values[values.length - 2]) && item.user_id === Number(values[values.length - 1]));
      if (!application) return [{ affectedRows: 0 }];
      if (query.includes('company_name = ?')) {
        [application.stage_id, application.company_name, application.role_title,
          application.job_link, application.deadline, application.notes, application.job_description] = values;
      } else {
        application.stage_id = values[0] == null ? null : Number(values[0]);
      }
      return [{ affectedRows: 1 }];
    }
    if (query.startsWith('DELETE FROM applications')) {
      const index = applications.findIndex((application) => application.id === Number(values[0]) && application.user_id === Number(values[1]));
      if (index >= 0) applications.splice(index, 1);
      for (let skillIndex = applicationSkills.length - 1; skillIndex >= 0; skillIndex -= 1) {
        if (applicationSkills[skillIndex].application_id === Number(values[0])) {
          applicationSkills.splice(skillIndex, 1);
        }
      }
      return [{ affectedRows: index >= 0 ? 1 : 0 }];
    }
    if (query.includes('WHERE username = ? OR email = ?')) {
      return [users.filter((user) => (
        user.username === values[0] || user.email === values[1]
      ))];
    }
    if (query.includes('WHERE id = ?')) {
      return [users.filter((user) => user.id === Number(values[0]))];
    }
    throw new Error(`Unexpected query: ${query}`);
  },
};

const app = createApp({ pool, jwtSecret: JWT_SECRET });

before(() => {
  users.length = 0;
  stages.length = 0;
  applications.length = 0;
  applicationSkills.length = 0;
  nextId = 1;
  nextStageId = 1;
  nextApplicationId = 1;
});

after(() => {
  users.length = 0;
  stages.length = 0;
  applications.length = 0;
  applicationSkills.length = 0;
});

test('health endpoint reports that the API is ready', async () => {
  const response = await request(app).get('/api/health').expect(200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('production app serves the frontend for client-side routes but not unknown API routes', async () => {
  const staticDir = await mkdtemp(path.join(os.tmpdir(), 'career-tracker-static-'));
  try {
    await writeFile(path.join(staticDir, 'index.html'), '<!doctype html><title>Career Tracker</title>');
    const productionApp = createApp({ pool, jwtSecret: JWT_SECRET, staticDir });

    await request(productionApp)
      .get('/dashboard')
      .expect(200)
      .expect(/Career Tracker/);
    await request(productionApp).get('/api/unknown').expect(404);
  } finally {
    await rm(staticDir, { recursive: true, force: true });
  }
});

test('signup hashes the password and creates a session', async () => {
  const response = await request(app)
    .post('/api/auth/signup')
    .send({ username: 'jane_doe', email: 'Jane@example.com', password: 'a-strong-password' });

  assert.equal(response.status, 201);
  assert.equal(response.body.user.email, 'jane@example.com');
  assert.notEqual(users[0].password_hash, 'a-strong-password');
  assert.equal(await bcrypt.compare('a-strong-password', users[0].password_hash), true);
  assert.deepEqual(stages.filter((stage) => stage.user_id === users[0].id).map((stage) => stage.name), [
    'Saved', 'Applied', 'Interview', 'Offer', 'Rejected',
  ]);
  assert.match(response.headers['set-cookie'][0], /HttpOnly/);
});

test('secure sessions mark the authentication cookie Secure', async () => {
  const secureApp = createApp({ pool, jwtSecret: JWT_SECRET, cookieSecure: true });
  const response = await request(secureApp)
    .post('/api/auth/signup')
    .send({ username: 'secure_user', email: 'secure@example.com', password: 'a-strong-password' })
    .expect(201);

  assert.match(response.headers['set-cookie'][0], /Secure/);
});

test('users can create, rename, delete, and reload their own stages', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup')
    .send({ username: 'stage_user', email: 'stages@example.com', password: 'a-strong-password' })
    .expect(201);

  const initial = await agent.get('/api/stages').expect(200);
  assert.deepEqual(initial.body.stages.map((stage) => stage.name), [
    'Saved', 'Applied', 'Interview', 'Offer', 'Rejected',
  ]);

  const created = await agent.post('/api/stages').send({ name: 'Phone Screen' }).expect(201);
  assert.equal(created.body.stage.name, 'Phone Screen');
  const renamed = await agent.patch(`/api/stages/${created.body.stage.id}`).send({ name: 'Screening' }).expect(200);
  assert.equal(renamed.body.stage.name, 'Screening');
  const afterRename = await agent.get('/api/stages').expect(200);
  assert.equal(afterRename.body.stages.some((stage) => stage.name === 'Screening'), true);
  await agent.delete(`/api/stages/${created.body.stage.id}`).expect(204);

  const refreshed = await agent.get('/api/stages').expect(200);
  assert.equal(refreshed.body.stages.some((stage) => stage.name === 'Screening'), false);
  await request(app).get('/api/stages').expect(401);
});

test('users can create, view, edit, move, and delete applications', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup')
    .send({ username: 'app_user', email: 'apps@example.com', password: 'a-strong-password' })
    .expect(201);
  const { stages: userStages } = (await agent.get('/api/stages').expect(200)).body;

  await agent.post('/api/applications').send({ roleTitle: 'Engineer' }).expect(400);
  const created = await agent.post('/api/applications').send({
    companyName: 'Northstar',
    roleTitle: 'Software Engineer',
    stageId: String(userStages[0].id),
    jobLink: 'https://example.com/jobs/1',
    deadline: '2026-12-01',
    notes: 'Follow up next week',
    jobDescription: 'Build React applications with SQL.',
    skills: ['React', 'SQL'],
  }).expect(201);
  const applicationId = created.body.application.id;
  assert.equal(created.body.application.companyName, 'Northstar');
  assert.equal(created.body.application.stageName, 'Saved');
  assert.equal(created.body.application.jobDescription, 'Build React applications with SQL.');
  assert.deepEqual(created.body.application.skills, ['React', 'SQL']);

  await agent.patch(`/api/applications/${applicationId}/stage`)
    .send({ stageId: userStages[1].id })
    .expect(200)
    .then(({ body }) => assert.equal(body.application.stageName, 'Applied'));
  const edited = await agent.patch(`/api/applications/${applicationId}`).send({
    companyName: 'Northstar Labs', roleTitle: 'Senior Engineer', stageId: userStages[1].id,
    jobLink: '', deadline: '', notes: 'Interview scheduled',
    jobDescription: 'Build Python services.', skills: ['Python'],
  }).expect(200);
  assert.equal(edited.body.application.companyName, 'Northstar Labs');
  assert.equal(edited.body.application.notes, 'Interview scheduled');
  assert.equal(edited.body.application.jobDescription, 'Build Python services.');
  assert.deepEqual(edited.body.application.skills, ['Python']);
  await agent.get('/api/applications').expect(200).then(({ body }) => assert.equal(body.applications.length, 1));
  await request(app).get(`/api/applications/${applicationId}`).expect(401);
  await agent.delete(`/api/applications/${applicationId}`).expect(204);
  await agent.get(`/api/applications/${applicationId}`).expect(404);
});

test('application skills update the most requested skill counts', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup')
    .send({ username: 'skills_user', email: 'skills@example.com', password: 'a-strong-password' })
    .expect(201);
  const { stages: userStages } = (await agent.get('/api/stages').expect(200)).body;

  const first = await agent.post('/api/applications').send({
    companyName: 'First',
    roleTitle: 'Engineer',
    stageId: userStages[0].id,
    skills: ['React', 'SQL'],
  }).expect(201);
  await agent.post('/api/applications').send({
    companyName: 'Second',
    roleTitle: 'Engineer',
    stageId: userStages[0].id,
    skills: ['React', 'Python'],
  }).expect(201);

  const summary = await agent.get('/api/applications/summary').expect(200);
  assert.deepEqual(summary.body.mostRequestedSkills, [
    { skillName: 'React', count: 2 },
    { skillName: 'Python', count: 1 },
    { skillName: 'SQL', count: 1 },
  ]);

  await agent.patch(`/api/applications/${first.body.application.id}`).send({
    companyName: 'First',
    roleTitle: 'Engineer',
    stageId: userStages[0].id,
    skills: ['Python'],
  }).expect(200);
  const updatedSummary = await agent.get('/api/applications/summary').expect(200);
  assert.deepEqual(updatedSummary.body.mostRequestedSkills, [
    { skillName: 'Python', count: 2 },
    { skillName: 'React', count: 1 },
  ]);
});

test('AI skill extraction validates text and returns a clean skill list', async () => {
  const aiApp = createApp({
    pool,
    jwtSecret: JWT_SECRET,
    extractSkills: async () => ['React', 'SQL', 'Python'],
  });
  const agent = request.agent(aiApp);
  await agent.post('/api/auth/signup')
    .send({ username: 'ai_user', email: 'ai@example.com', password: 'a-strong-password' })
    .expect(201);

  await agent.post('/api/ai/extract-skills').send({ jobDescription: '   ' }).expect(400);
  const extracted = await agent.post('/api/ai/extract-skills')
    .send({ jobDescription: 'Build React applications with SQL and Python.' })
    .expect(200);
  assert.deepEqual(extracted.body.skills, ['React', 'SQL', 'Python']);
});

test('AI skill extraction returns a friendly error when the service fails', async () => {
  const aiApp = createApp({
    pool,
    jwtSecret: JWT_SECRET,
    extractSkills: async () => {
      throw new Error('upstream failure');
    },
  });
  const agent = request.agent(aiApp);
  await agent.post('/api/auth/signup')
    .send({ username: 'ai_error_user', email: 'ai-error@example.com', password: 'a-strong-password' })
    .expect(201);

  const response = await agent.post('/api/ai/extract-skills')
    .send({ jobDescription: 'A job description.' })
    .expect(502);
  assert.equal(response.body.error, 'We couldn’t extract skills right now. Please try again.');
});

test('AI extractor normalizes the OpenAI response', async () => {
  const extractSkills = createAiSkillExtractor({
    apiKey: 'test-key',
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({ skills: [' React ', 'SQL', 'react', '', 'A'.repeat(51)] }),
          },
        }],
      }),
    }),
  });

  assert.deepEqual(await extractSkills('A job description.'), ['React', 'SQL']);
});

test('AI interview tips validate input and return 3–5 questions', async () => {
  const aiApp = createApp({
    pool,
    jwtSecret: JWT_SECRET,
    generateInterviewQuestions: async () => [
      'Describe a challenging React project.',
      'How do you optimize SQL queries?',
      'Tell me about a production incident.',
    ],
  });

  test('AI interview tips return a friendly error when generation fails', async () => {
    const aiApp = createApp({
      pool,
      jwtSecret: JWT_SECRET,
      generateInterviewQuestions: async () => {
        throw new Error('upstream failure');
      },
    });
    const agent = request.agent(aiApp);
    await agent.post('/api/auth/signup')
      .send({ username: 'tips_error_user', email: 'tips-error@example.com', password: 'a-strong-password' })
      .expect(201);

    const response = await agent.post('/api/ai/interview-tips')
      .send({ roleTitle: 'Software Engineer' })
      .expect(502);
    assert.equal(response.body.error, 'We couldn’t generate interview tips right now. Please try again.');
  });
  const agent = request.agent(aiApp);
  await agent.post('/api/auth/signup')
    .send({ username: 'tips_user', email: 'tips@example.com', password: 'a-strong-password' })
    .expect(201);

  await agent.post('/api/ai/interview-tips').send({ roleTitle: '   ' }).expect(400);
  const tips = await agent.post('/api/ai/interview-tips').send({
    roleTitle: 'Senior Software Engineer',
    skills: ['React', 'SQL'],
    jobDescription: 'Build scalable applications.',
  }).expect(200);
  assert.equal(tips.body.questions.length, 3);
});

test('AI interview question generator normalizes the OpenAI response', async () => {
  const generateInterviewQuestions = createAiInterviewQuestionGenerator({
    apiKey: 'test-key',
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              questions: [
                '  How do you approach architecture?  ',
                '',
                'Explain a difficult bug.',
                'How do you handle a production incident?',
              ],
            }),
          },
        }],
      }),
    }),
  });

  assert.deepEqual(
    await generateInterviewQuestions({
      roleTitle: 'Software Engineer',
      skills: ['React'],
      jobDescription: 'Build web apps.',
    }),
    ['How do you approach architecture?', 'Explain a difficult bug.', 'How do you handle a production incident?'],
  );
});

test('summary counts applications by stage and lists only the next seven days in date order', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup')
    .send({ username: 'summary_user', email: 'summary@example.com', password: 'a-strong-password' })
    .expect(201);
  const { stages: userStages } = (await agent.get('/api/stages').expect(200)).body;
  const createApplication = (companyName, stageId, deadline) => agent.post('/api/applications').send({
    companyName,
    roleTitle: 'Engineer',
    stageId,
    deadline,
  });

  await createApplication('Due later', userStages[0].id, dateOffset(7)).expect(201);
  await createApplication('Due soon', userStages[0].id, dateOffset(1)).expect(201);
  await createApplication('No deadline', userStages[1].id, '').expect(201);
  await createApplication('Outside window', userStages[1].id, dateOffset(8)).expect(201);

  const summary = await agent.get('/api/applications/summary').expect(200);
  assert.equal(summary.body.totalApplications, 4);
  assert.deepEqual(summary.body.stageCounts.slice(0, 2).map(({ stageName, count }) => [stageName, count]), [
    ['Saved', 2],
    ['Applied', 2],
  ]);
  assert.deepEqual(summary.body.upcomingDeadlines.map((application) => application.companyName), [
    'Due soon', 'Due later',
  ]);
});

test('login accepts an email and rejects an incorrect password', async () => {
  const valid = await request(app)
    .post('/api/auth/login')
    .send({ identifier: 'jane@example.com', password: 'a-strong-password' });
  const invalid = await request(app)
    .post('/api/auth/login')
    .send({ identifier: 'jane@example.com', password: 'wrong-password' });

  assert.equal(valid.status, 200);
  assert.equal(invalid.status, 401);
  assert.match(invalid.body.error, /Invalid/);
});

test('private routes reject logged-out users and accept an authenticated user', async () => {
  const loggedOut = await request(app).get('/api/auth/me');
  const loggedIn = await request(app)
    .get('/api/auth/me')
    .set('Cookie', (await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'jane_doe', password: 'a-strong-password' }))
      .headers['set-cookie']);
  const privateApplications = await request(app).get('/api/applications');

  assert.equal(loggedOut.status, 401);
  assert.equal(loggedIn.status, 200);
  assert.equal(privateApplications.status, 401);
});

test('signup validates credentials and prevents duplicate accounts', async () => {
  const invalid = await request(app)
    .post('/api/auth/signup')
    .send({ username: 'jo', email: 'not-an-email', password: 'short' });
  const duplicate = await request(app)
    .post('/api/auth/signup')
    .send({ username: 'jane_doe', email: 'another@example.com', password: 'a-strong-password' });

  assert.equal(invalid.status, 400);
  assert.equal(duplicate.status, 409);
});

test('logout clears the authentication cookie', async () => {
  await request(app)
    .post('/api/auth/signup')
    .send({ username: 'john_test', email: 'john@example.com', password: 'another-strong-password' })
    .expect(201);
  const agent = request.agent(app);
  await agent.post('/api/auth/login')
    .send({ identifier: 'john_test', password: 'another-strong-password' })
    .expect(200);
  await agent.get('/api/auth/me').expect(200);
  await agent.post('/api/auth/logout').expect(204);
  await agent.get('/api/auth/me').expect(401);
});
