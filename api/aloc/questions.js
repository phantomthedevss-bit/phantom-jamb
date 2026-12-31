const SUBJECTS = new Set([
  'Use of English',
  'Mathematics',
  'Biology',
  'Chemistry',
  'Physics',
  'Government',
  'Economics',
  'Commerce',
  'Geography',
  'Literature-in-English',
  'Christian Religious Studies',
  'Agricultural Science',
  'Accounting'
]);

const LETTERS = ['A','B','C','D'];
const ALOC_SUBJECT_NAMES = {
  'Use of English':'english',
  'Accounting':'financial accounting',
  'Christian Religious Studies':'crk'
};

function optionText(options, letter, index) {
  if (Array.isArray(options)) {
    const item = options[index];
    return typeof item === 'string' ? item : item?.text ?? item?.value ?? '';
  }
  if (!options || typeof options !== 'object') return '';
  return options[letter] ?? options[letter.toLowerCase()] ?? options[String(index)] ?? '';
}

function answerLetter(value, options) {
  const raw = String(value ?? '').trim();
  const upper = raw.toUpperCase();
  const direct = upper.match(/^(?:OPTION[_\s-]*)?([A-D])$/);
  if (direct) return direct[1];
  const numeric = Number(raw);
  if (Number.isInteger(numeric) && numeric >= 1 && numeric <= 4) return LETTERS[numeric - 1];
  const match = LETTERS.find((letter,index) =>
    String(optionText(options,letter,index)).trim().toLowerCase() === raw.toLowerCase()
  );
  return match || null;
}

function normaliseQuestion(item, requestedSubject) {
  if (!item || typeof item !== 'object') return null;
  const question = String(item.text ?? item.question ?? item.questionText ?? '').trim();
  const rawOptions = item.options ?? item.choices;
  const options = Object.fromEntries(LETTERS.map((letter,index) => [
    letter,
    String(optionText(rawOptions,letter,index) ?? '').trim()
  ]));
  const correct = answerLetter(item.correctAnswer ?? item.correct_answer ?? item.answer,rawOptions);
  if (!question || LETTERS.some(letter=>!options[letter]) || !correct || !item.id) return null;
  const yearValue = item.year ?? null;
  const year = yearValue !== null && yearValue !== '' && Number.isInteger(Number(yearValue)) ? Number(yearValue) : null;
  const source = item.provenance?.contentSource || 'historical';
  return {
    id:`aloc-${String(item.id)}`,
    subject:requestedSubject,
    topic:item.topic ?? item.topicName ?? null,
    year,
    question,
    options,
    correct_option:correct,
    explanation:item.explanation || 'ALOC’s question-search endpoint does not include a worked explanation for this item.',
    source_label:`ALOC · JAMB ${source}${year ? ` · ${year}` : ''}`,
    is_published:true,
    source:'ALOC',
    source_id:String(item.id)
  };
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store, max-age=0');
  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return res.status(405).json({error:'Method not allowed.'});
  }

  const apiKey = process.env.ALOC_API_KEY;
  const baseUrl = (process.env.ALOC_BASE_URL || 'https://dev.aloc.com.ng/api/v1').replace(/\/+$/,'');
  if (!apiKey) return res.status(503).json({error:'ALOC is not configured yet. Add ALOC_API_KEY to the Vercel server environment.'});

  const authorization = req.headers.authorization || '';
  if (!/^Bearer\s+[^\s]+$/i.test(authorization)) {
    return res.status(401).json({error:'Sign in to search ALOC questions.'});
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return res.status(503).json({error:'Candidate authentication is not configured on the server.'});
  }

  try {
    const authResponse = await fetch(`${supabaseUrl.replace(/\/+$/,'')}/auth/v1/user`,{
      headers:{apikey:supabaseAnonKey,Authorization:authorization}
    });
    if (!authResponse.ok) return res.status(401).json({error:'Your sign-in session is invalid or has expired. Sign in again.'});

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const subject = String(body.subject || '').trim();
    if (!SUBJECTS.has(subject)) return res.status(400).json({error:'Choose a supported subject.'});

    const year = body.year === null || body.year === undefined || body.year === '' ? null : Number(body.year);
    if (year !== null && (!Number.isInteger(year) || year < 1990 || year > 2030)) {
      return res.status(400).json({error:'Year must be a whole number between 1990 and 2030.'});
    }
    const cursor = body.cursor ? String(body.cursor) : '';
    if (cursor.length > 2048) return res.status(400).json({error:'The pagination cursor is invalid.'});

    const url = new URL(`${baseUrl}/questions`);
    url.searchParams.set('subject',ALOC_SUBJECT_NAMES[subject] || subject.toLowerCase());
    url.searchParams.set('examType','jamb');
    url.searchParams.set('country','NG');
    url.searchParams.set('contentSource','historical');
    url.searchParams.set('limit','15');
    if (year !== null) url.searchParams.set('year',String(year));
    if (cursor) url.searchParams.set('cursor',cursor);

    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    let upstream;
    try {
      upstream = await fetch(url,{
        method:'GET',
        headers:{'X-API-Key':apiKey,Accept:'application/json'},
        signal:controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }

    const result = await upstream.json().catch(()=>({}));
    if (!upstream.ok) {
      const message = result?.error?.message || result?.message || 'ALOC could not complete the question search.';
      const status = upstream.status === 429 ? 429 : upstream.status === 401 || upstream.status === 403 ? 502 : 502;
      return res.status(status).json({error:String(message).slice(0,220)});
    }

    const rawQuestions = Array.isArray(result?.data) ? result.data : [];
    const questions = rawQuestions.map(item=>normaliseQuestion(item,subject)).filter(Boolean);
    return res.status(200).json({
      questions,
      pagination:{
        nextCursor:result?.pagination?.nextCursor || null,
        hasMore:Boolean(result?.pagination?.hasMore)
      },
      meta:{
        creditsUsed:result?.meta?.creditsUsed ?? 1,
        creditsRemaining:result?.meta?.creditsRemaining ?? null
      }
    });
  } catch(error) {
    const timeout = error?.name === 'AbortError';
    return res.status(502).json({
      error:timeout ? 'ALOC took too long to respond. Please try again.' : 'Could not connect to ALOC. Please try again.'
    });
  }
}
