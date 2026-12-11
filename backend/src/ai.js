import { Router } from 'express';

const MAX_JOB_DESCRIPTION_LENGTH = 20000;
const MAX_SKILLS = 20;
const MAX_SKILL_LENGTH = 50;
const MAX_QUESTIONS = 5;
const MIN_QUESTIONS = 3;

function normalizeQuestions(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.reduce((questions, question) => {
    if (typeof question !== 'string') return questions;
    const normalizedQuestion = question.trim();
    const key = normalizedQuestion.toLowerCase();
    if (normalizedQuestion && !seen.has(key)) {
      seen.add(key);
      questions.push(normalizedQuestion);
    }
    return questions;
  }, []).slice(0, MAX_QUESTIONS);
}

function normalizeSkills(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.reduce((skills, skill) => {
    if (typeof skill !== 'string') return skills;
    const normalizedSkill = skill.trim();
    const key = normalizedSkill.toLowerCase();
    if (normalizedSkill && normalizedSkill.length <= MAX_SKILL_LENGTH && !seen.has(key)) {
      seen.add(key);
      skills.push(normalizedSkill);
    }
    return skills;
  }, []).slice(0, MAX_SKILLS);
}

export function createAiSkillExtractor({ apiKey, fetchImpl = fetch }) {
  return async function extractSkills(jobDescription) {
    const response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0,
        messages: [
          {
            role: 'system',
            content: 'Extract the key technical and professional skills required by a job description. Return JSON with a "skills" array of concise skill names. Do not include explanations or duplicate skills.',
          },
          { role: 'user', content: jobDescription },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error('AI service request failed.');
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('AI service returned an invalid response.');
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error('AI service returned invalid JSON.');
    }
    return normalizeSkills(parsed.skills);
  };
}

export function createAiInterviewQuestionGenerator({ apiKey, fetchImpl = fetch }) {
  return async function generateInterviewQuestions({ roleTitle, skills, jobDescription }) {
    const response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content: `Suggest ${MIN_QUESTIONS}-${MAX_QUESTIONS} realistic interview questions tailored to the role, required skills, and job description. Return JSON with a "questions" array containing only the questions.`,
          },
          {
            role: 'user',
            content: JSON.stringify({ roleTitle, skills, jobDescription }),
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) throw new Error('AI service request failed.');
    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('AI service returned an invalid response.');

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error('AI service returned invalid JSON.');
    }
    const questions = normalizeQuestions(parsed.questions);
    if (questions.length < MIN_QUESTIONS) {
      throw new Error('AI service returned too few questions.');
    }
    return questions;
  };
}

export function createAiRouter({ extractSkills, generateInterviewQuestions }) {
  const router = Router();

  router.post('/extract-skills', async (req, res, next) => {
    const jobDescription = typeof req.body?.jobDescription === 'string'
      ? req.body.jobDescription.trim()
      : '';
    if (!jobDescription) {
      return res.status(400).json({ error: 'Paste a job description to extract skills.' });
    }
    if (jobDescription.length > MAX_JOB_DESCRIPTION_LENGTH) {
      return res.status(400).json({ error: `Job description must be ${MAX_JOB_DESCRIPTION_LENGTH.toLocaleString()} characters or fewer.` });
    }
    if (!extractSkills) {
      return res.status(503).json({ error: 'AI skill extraction is not configured.' });
    }

    try {
      const skills = await extractSkills(jobDescription);
      return res.json({ skills });
    } catch (error) {
      console.error('AI skill extraction failed:', error);
      return res.status(502).json({ error: 'We couldn’t extract skills right now. Please try again.' });
    }
  });

  router.post('/interview-tips', async (req, res, next) => {
    const roleTitle = typeof req.body?.roleTitle === 'string' ? req.body.roleTitle.trim() : '';
    const jobDescription = typeof req.body?.jobDescription === 'string'
      ? req.body.jobDescription.trim()
      : '';
    const skills = Array.isArray(req.body?.skills)
      ? req.body.skills.filter((skill) => typeof skill === 'string').map((skill) => skill.trim()).filter(Boolean)
      : [];
    if (!roleTitle) {
      return res.status(400).json({ error: 'A role title is required to generate interview tips.' });
    }
    if (jobDescription.length > MAX_JOB_DESCRIPTION_LENGTH) {
      return res.status(400).json({ error: `Job description must be ${MAX_JOB_DESCRIPTION_LENGTH.toLocaleString()} characters or fewer.` });
    }
    if (!generateInterviewQuestions) {
      return res.status(503).json({ error: 'AI interview tips are not configured.' });
    }

    try {
      const questions = await generateInterviewQuestions({ roleTitle, skills, jobDescription });
      return res.json({ questions });
    } catch (error) {
      console.error('AI interview tips failed:', error);
      return res.status(502).json({ error: 'We couldn’t generate interview tips right now. Please try again.' });
    }
  });

  return router;
}
