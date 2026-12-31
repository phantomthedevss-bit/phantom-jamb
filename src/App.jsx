import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  ArrowRight, ArrowLeft, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, GraduationCap, LayoutDashboard, LogIn, LogOut, Menu,
  ShieldCheck, Sparkles, Target, Trophy, UserRound, X, Flag, CheckCircle2,
  Play, RotateCcw, Eye, EyeOff, BarChart3,
  CalendarDays, BookMarked, AlertCircle, LoaderCircle, ListChecks, Home,
  Settings, LockKeyhole, TimerReset, Flame, ChartNoAxesCombined, NotebookPen,
  CircleDot, CircleCheck, BookOpenCheck, ArrowUpRight, House, ChevronRight as Right
} from 'lucide-react';
import { starterQuestions, otherSubjects } from './data/questions';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://phantom-jamb.vercel.app';
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const OWNER_CREDIT = 'Made by Oreoluwa (phantomoxo4)';

const pastQuestionDownloads = [
  {subject:'Use of English',type:'Questions + answers',url:'https://myschoolgist.com/wp-content/uploads/2024/11/Use-of-English-JAMB-Past-Questions-And-Answers.pdf'},
  {subject:'Biology',type:'Questions + answers',url:'https://myschoolgist.com/wp-content/uploads/2024/11/JAMB-Biology-Past-Questions-and-Answers.pdf'},
  {subject:'Chemistry',type:'Questions PDF',url:'https://myschoolgist.com/wp-content/uploads/2024/11/CHEMISTRY-JAMB-Past-Questions.pdf'},
  {subject:'Christian Religious Studies',type:'Questions PDF',url:'https://myschoolgist.com/wp-content/uploads/2024/11/CRK-JAMB-Past-Questions.pdf'},
  {subject:'Commerce',type:'Questions PDF',url:'https://myschoolgist.com/wp-content/uploads/2024/11/COMMERCE-JAMB-Past-Questions.pdf'},
  {subject:'Economics',type:'Questions + answers',url:'https://myschoolgist.com/wp-content/uploads/2024/11/JAMB-Economics-Past-Questions-and-Answers.pdf'},
  {subject:'Government',type:'Questions + answers',url:'https://myschoolgist.com/wp-content/uploads/2024/11/Government-JAMB-Past-Questions-And-Answers.pdf'},
  {subject:'Literature-in-English',type:'Questions + answers',url:'https://myschoolgist.com/wp-content/uploads/2024/11/Literature-In-English-JAMB-Past-Questions-and-Answers.pdf'},
  {subject:'Mathematics',type:'Questions PDF',url:'https://myschoolgist.com/wp-content/uploads/2024/11/MATHEMATICS-JAMB-Past-Questions.pdf'},
  {subject:'Physics',type:'Questions PDF',url:'https://myschoolgist.com/wp-content/uploads/2024/11/Physics-JAMB-Past-Questions.pdf'},
  {subject:'Principles of Accounts',type:'Questions PDF',url:'https://myschoolgist.com/wp-content/uploads/2024/11/Principles-of-Accounts-JAMB-Past-Questions.pdf'}
];
const LOCAL_ATTEMPTS_KEY = 'phantom-jamb-v2-attempts';

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
const formatTime = (value) => {
  const n = Math.max(0, value);
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = n % 60;
  return h ? [h,m,s].map(v => String(v).padStart(2,'0')).join(':') : [m,s].map(v => String(v).padStart(2,'0')).join(':');
};
const initials = (name) => (name || 'P').split(/[\s@]/).filter(Boolean).slice(0,2).map(v=>v[0]).join('').toUpperCase();
const pageFromPath = (path) => {
  if (path === '/login' || path === '/register') return 'auth';
  if (path === '/dashboard') return 'dashboard';
  if (path === '/practice' || path === '/exam') return 'practice';
  if (path === '/results' || path === '/results/review') return 'results';
  if (path === '/account') return 'account';
  if (path === '/about') return 'about';
  if (path === '/help') return 'help';
  return 'home';
};

const pathFromPage = (page, authMode) => {
  if (page === 'auth') return authMode === 'signup' ? '/register' : '/login';
  return ({
    home:'/', dashboard:'/dashboard', practice:'/practice', exam:'/exam',
    results:'/results', result:'/results/review', account:'/account',
    about:'/about', help:'/help'
  })[page] || '/';
};

const readLocalAttempts = () => {
  try { return JSON.parse(localStorage.getItem(LOCAL_ATTEMPTS_KEY) || '[]'); }
  catch { return []; }
};

function Brand({ compact=false }) {
  return <div className={'brand'+(compact?' compact':'')}>
    <div className="brand-symbol">P<span>.</span></div>
    <div className="brand-copy"><b>PHANTOM CBT</b><small>UTME PREPARATION SYSTEM <i>V2</i></small></div>
  </div>;
}

function OwnerSignature({ light=false }) {
  return <div className={'owner-signature'+(light?' light':'')}>
    <span className="owner-mark">P.</span>
    <span><b>MADE BY OREOLUWA</b><small>(PHANTOMOXO4)</small></span>
  </div>;
}

function Toast({ value, onClose }) {
  if (!value) return null;
  return <div className={'toast '+(value.type || 'info')} role="status">
    <span className="toast-icon"><AlertCircle size={17}/></span>
    <span>{value.message}</span>
    <button onClick={onClose} aria-label="Close message"><X size={16}/></button>
  </div>;
}

function App() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState(() => pageFromPath(window.location.pathname));
  const [authMode, setAuthMode] = useState(() => window.location.pathname === '/register' ? 'signup' : 'login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [bank, setBank] = useState(starterQuestions);
  const [attempts, setAttempts] = useState(readLocalAttempts);
  const [selectedSubjects, setSelectedSubjects] = useState(['Mathematics','Biology','Chemistry']);
  const [mode, setMode] = useState('practice');
  const [examQuestions, setExamQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState([]);
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(1200);
  const [startedAt, setStartedAt] = useState(null);
  const [result, setResult] = useState(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [bankLoading, setBankLoading] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [alocSubject, setAlocSubject] = useState('Use of English');
  const [alocYear, setAlocYear] = useState('');
  const [alocQuestions, setAlocQuestions] = useState([]);
  const [alocLoading, setAlocLoading] = useState(false);
  const [alocNextCursor, setAlocNextCursor] = useState(null);
  const [alocLastQuery, setAlocLastQuery] = useState(null);
  const [alocInfo, setAlocInfo] = useState(null);

  const navigate = useCallback((nextPage, explicitPath) => {
    setPage(nextPage);
    const nextPath = explicitPath || pathFromPage(nextPage, authMode);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({page:nextPage}, '', nextPath);
    }
    window.scrollTo({top:0,behavior:'smooth'});
    setMobileMenu(false);
  }, [authMode]);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      if (path === '/register') setAuthMode('signup');
      else if (path === '/login') setAuthMode('login');
      if (path === '/exam') {
        window.history.replaceState({page:'practice'}, '', '/practice');
        setPage('practice');
        return;
      }
      if (path === '/results/review') {
        window.history.replaceState({page:'results'}, '', '/results');
        setPage('results');
        return;
      }
      setPage(pageFromPath(path));
    };
    if (window.location.pathname === '/exam') {
      window.history.replaceState({page:'practice'}, '', '/practice');
      setPage('practice');
    }
    if (window.location.pathname === '/results/review') {
      window.history.replaceState({page:'results'}, '', '/results');
      setPage('results');
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const notify = useCallback((message, type='info') => {
    setToast({message,type});
    window.clearTimeout(window.__phantomToast);
    window.__phantomToast = window.setTimeout(() => setToast(null), 6500);
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({data}) => setSession(data?.session || null));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setAttempts(readLocalAttempts());
        setProfileName('');
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let alive = true;
    const loadQuestions = async () => {
      if (!supabase) return;
      setBankLoading(true);
      const {data,error} = await supabase.from('question_bank').select('*').eq('is_published',true).limit(2500);
      if (alive && !error && Array.isArray(data) && data.length) setBank(data);
      if (alive) setBankLoading(false);
    };
    loadQuestions();
    return () => { alive = false; };
  }, []);

  const loadAttempts = useCallback(async (userId) => {
    if (!supabase || !userId) return;
    const {data,error} = await supabase.from('exam_attempts').select('*').eq('user_id',userId).order('created_at',{ascending:false}).limit(30);
    if (!error && data) setAttempts(data);
    else if (error) notify('Could not load your saved results. Check your connection and try again.','error');
  }, [notify]);

  useEffect(() => {
    if (session?.user?.id) {
      setProfileName(session.user.user_metadata?.full_name || '');
      loadAttempts(session.user.id);
    }
  }, [session?.user?.id,loadAttempts]);

  const userName = profileName || session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || session?.user?.phone || 'Candidate';
  const signedIn = Boolean(session?.user);
  const questionPool = useMemo(() => {
    const unique = new Map();
    [...bank,...alocQuestions].forEach(question => {
      if (question?.id) unique.set(question.id,question);
    });
    return [...unique.values()];
  },[bank,alocQuestions]);
  const subjectCounts = useMemo(() => questionPool.reduce((acc,q) => {
    acc[q.subject] = (acc[q.subject] || 0) + 1;
    return acc;
  },{}),[questionPool]);
  const completedCount = examQuestions.filter((_,index)=>Boolean(answers[index])).length;
  const averageScore = attempts.length ? Math.round(attempts.reduce((sum,item)=>sum+(item.total ? item.score/item.total*100 : 0),0)/attempts.length) : 0;
  const bestScore = attempts.length ? Math.max(...attempts.map(item=>item.total ? Math.round(item.score/item.total*100) : 0)) : 0;

  const startAuth = (nextMode='login') => {
    setAuthMode(nextMode);
    navigate('auth', nextMode === 'signup' ? '/register' : '/login');
  };

  const authenticate = async (event) => {
    event.preventDefault();
    if (!supabase) return notify('Account services are not connected. Please check the deployment settings.','error');
    const value = identifier.trim().toLowerCase();
    if (!value || !value.includes('@')) return notify('Enter a valid email address.','error');
    if (password.length < 6) return notify('Use a password with at least 6 characters.','error');
    setBusy(true);
    try {
      if (authMode === 'signup') {
        if (!fullName.trim()) throw new Error('Enter your name to create your account.');
        const {data,error} = await supabase.auth.signUp({
          email:value,
          password,
          options:{
            data:{full_name:fullName.trim()},
            emailRedirectTo:`${SITE_URL}/dashboard`
          }
        });
        if (error) throw error;
        if (!data.session) {
          setAuthMode('login');
          navigate('auth','/login');
          notify('Account created. Check your email for the Phantom JAMB confirmation link.','success');
        } else {
          navigate('dashboard');
          notify('Your Phantom CBT account is ready. Welcome!','success');
        }
      } else {
        const {error} = await supabase.auth.signInWithPassword({email:value,password});
        if (error) throw error;
        navigate('dashboard');
        notify('You are signed in. Welcome back.','success');
      }
    } catch(error) {
      notify(error.message || 'Sign-in could not be completed. Please try again.','error');
    } finally {
      setBusy(false);
    }
  };

  const sendPasswordReset = async () => {
    if (!supabase) return notify('Account services are not connected yet.','error');
    if (!identifier.includes('@')) return notify('Enter the email address on your account to reset your password.','error');
    setBusy(true);
    const {error} = await supabase.auth.resetPasswordForEmail(identifier.trim(),{redirectTo:`${SITE_URL}/login`});
    setBusy(false);
    notify(error ? error.message : 'Password reset email sent. Check your inbox.',error?'error':'success');
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    navigate('home');
    setMobileMenu(false);
    notify('You have been signed out.','success');
  };

  const toggleSubject = (subject) => {
    setSelectedSubjects(previous => {
      if (previous.includes(subject)) return previous.filter(item=>item!==subject);
      if (previous.length >= 3) {
        notify('Choose exactly three other subjects. Remove one before adding another.','info');
        return previous;
      }
      return [...previous,subject];
    });
  };

  const fetchAlocQuestions = async (loadMore=false) => {
    if (!session?.access_token) {
      notify('Sign in to search ALOC historical questions.','error');
      return;
    }
    if (loadMore && (!alocNextCursor || !alocLastQuery)) return;
    const query = loadMore ? alocLastQuery : {
      subject:alocSubject,
      year:alocYear.trim() ? Number(alocYear) : null
    };
    if (!loadMore && query.year !== null && (!Number.isInteger(query.year) || query.year < 1990 || query.year > 2030)) {
      notify('Enter a valid examination year between 1990 and 2030.','error');
      return;
    }
    setAlocLoading(true);
    try {
      const response = await fetch('/api/aloc/questions',{
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Bearer ${session.access_token}`
        },
        body:JSON.stringify({
          subject:query.subject,
          year:query.year,
          cursor:loadMore ? alocNextCursor : null,
          limit:15
        })
      });
      const payload = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(payload.error || 'ALOC question search failed. Please try again.');
      const incoming = Array.isArray(payload.questions) ? payload.questions : [];
      setAlocQuestions(previous => {
        const known = new Set(previous.map(item=>item.id));
        return [...previous,...incoming.filter(item=>item?.id && !known.has(item.id))];
      });
      if (!loadMore) setAlocLastQuery(query);
      setAlocNextCursor(payload.pagination?.nextCursor || null);
      setAlocInfo({
        subject:query.subject,
        year:query.year || null,
        creditsUsed:payload.meta?.creditsUsed ?? 1,
        returned:incoming.length
      });
      if (incoming.length) {
        notify(`Added ${incoming.length} ALOC historical question${incoming.length===1?'':'s'} to your practice pool.`,'success');
      } else {
        notify('ALOC returned no new questions for that filter. Try another year or subject.','info');
      }
    } catch(error) {
      notify(error.message || 'Could not connect to ALOC. Please try again.','error');
    } finally {
      setAlocLoading(false);
    }
  };

  const getSubjectQuestions = (subject,count) => shuffle(questionPool.filter(item=>item.subject===subject)).slice(0,count);

  const beginExam = (examMode) => {
    if (selectedSubjects.length !== 3) return notify('Choose exactly three other subjects. Use of English is compulsory.','error');
    const required = [['Use of English',60],...selectedSubjects.map(subject=>[subject,40])];
    if (examMode === 'full') {
      const unavailable = required.filter(([subject,count])=>(subjectCounts[subject] || 0) < count);
      if (unavailable.length) {
        notify('Full mock is not ready yet. Add 60 English questions and 40 questions for each selected subject to the question bank.','error');
        return;
      }
    }
    const questionSet = examMode === 'full'
      ? required.flatMap(([subject,count])=>getSubjectQuestions(subject,count))
      : ['Use of English',...selectedSubjects].flatMap(subject=>getSubjectQuestions(subject,10));
    if (questionSet.length < (examMode === 'full' ? 180 : 40)) {
      notify('There are not enough questions for this subject combination yet.','error');
      return;
    }
    setMode(examMode);
    setExamQuestions(shuffle(questionSet));
    setAnswers({});
    setFlagged([]);
    setCurrent(0);
    setSecondsLeft(examMode === 'full' ? 7200 : 2400);
    setStartedAt(Date.now());
    setSubmitOpen(false);
    navigate('exam');
    try { document.documentElement.requestFullscreen?.(); } catch {}
  };

  const finishExam = useCallback(async (automatic=false) => {
    if (!examQuestions.length) return;
    const score = examQuestions.reduce((total,question,index)=>total+(answers[index]===question.correct_option?1:0),0);
    const elapsed = startedAt ? Math.max(0,Math.round((Date.now()-startedAt)/1000)) : 0;
    const selected = ['Use of English',...selectedSubjects];
    const payload = {
      score,
      total:examQuestions.length,
      mode,
      subjects:selected,
      duration_seconds:elapsed,
      answers:examQuestions.map((question,index)=>({
        question_id:question.id,
        selected:answers[index] || null,
        correct:question.correct_option,
        subject:question.subject
      }))
    };
    const completed = {...payload,questions:examQuestions,automatic,created_at:new Date().toISOString()};
    setResult(completed);
    navigate('result');
    setSubmitOpen(false);
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
    if (supabase && session?.user) {
      const {error} = await supabase.from('exam_attempts').insert({
        user_id:session.user.id,
        score:payload.score,
        total:payload.total,
        mode:payload.mode,
        subjects:payload.subjects,
        duration_seconds:payload.duration_seconds,
        answers:payload.answers
      });
      if (error) notify('Your result was calculated, but saving it failed. Please check your connection.','error');
      else loadAttempts(session.user.id);
    } else {
      const next = [completed,...readLocalAttempts()].slice(0,30);
      localStorage.setItem(LOCAL_ATTEMPTS_KEY,JSON.stringify(next));
      setAttempts(next);
    }
  },[examQuestions,answers,startedAt,selectedSubjects,mode,session,loadAttempts,notify]);

  useEffect(() => {
    if (page !== 'exam') return undefined;
    if (secondsLeft <= 0) {
      finishExam(true);
      return undefined;
    }
    const interval = window.setInterval(() => {
      setSecondsLeft(value => {
        if (value <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return value - 1;
      });
    },1000);
    return () => window.clearInterval(interval);
  },[page,secondsLeft,finishExam]);

  useEffect(() => {
    if (page !== 'exam') return undefined;
    const onKeyDown = (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (['a','b','c','d'].includes(event.key.toLowerCase())) {
        const key = event.key.toUpperCase();
        if (examQuestions[current]?.options?.[key]) {
          setAnswers(prev=>({...prev,[current]:key}));
        }
      }
      if (event.key === 'ArrowRight') setCurrent(prev=>Math.min(examQuestions.length-1,prev+1));
      if (event.key === 'ArrowLeft') setCurrent(prev=>Math.max(0,prev-1));
    };
    window.addEventListener('keydown',onKeyDown);
    return () => window.removeEventListener('keydown',onKeyDown);
  },[page,current,examQuestions]);

  const navItems = [
    {id:'dashboard',label:'Overview',icon:LayoutDashboard},
    {id:'practice',label:'Practice hub',icon:BookOpenCheck},
    {id:'results',label:'My results',icon:ChartNoAxesCombined},
    {id:'account',label:'My account',icon:UserRound}
  ];

  const HomeHeader = () => <header className="site-header">
    <Brand/>
    <nav className={mobileMenu?'nav open':'nav'}>
      <button className={page==='home'?'active':''} onClick={()=>navigate('home')}>Home</button>
      <button className={page==='practice'?'active':''} onClick={()=>navigate('practice')}>Practice</button>
      <button className={page==='about'?'active':''} onClick={()=>navigate('about')}>About</button>
      <button className={page==='help'?'active':''} onClick={()=>navigate('help')}>Help</button>
    </nav>
    <div className="header-right">
      {signedIn ? <button className="account-chip" onClick={()=>navigate('dashboard')}><span>{initials(userName)}</span>{userName.split(' ')[0]}<ChevronDown size={14}/></button> :
        <button className="signin-link" onClick={()=>startAuth('login')}>Sign in</button>}
      <button className="primary-btn small-btn" onClick={()=>signedIn?navigate('practice'):startAuth('signup')}>{signedIn?'Open dashboard':'Create free account'}<ArrowRight size={15}/></button>
      <button className="mobile-menu" onClick={()=>setMobileMenu(value=>!value)} aria-label="Toggle navigation"><Menu/></button>
    </div>
  </header>;

  const AuthScreen = () => <main className="auth-screen">
    <section className="auth-art">
      <button className="back-home" onClick={()=>navigate('home')}><ArrowLeft size={16}/> Back to home</button>
      <Brand/>
      <div className="auth-art-copy">
        <span className="eyebrow">V2 · BUILT FOR YOUR NEXT STEP</span>
        <h1>Preparation is<br/>a <em>superpower.</em></h1>
        <p>Practise with purpose. Build speed, understand your weak areas and get comfortable with the CBT flow before exam day.</p>
        <div className="auth-perks"><span><CheckCircle2/> Save your results</span><span><CheckCircle2/> Track your progress</span><span><CheckCircle2/> Practise across subjects</span></div>
      </div>
      <OwnerSignature light/>
      <div className="auth-orb orb-one"/><div className="auth-orb orb-two"/>
    </section>
    <section className="auth-form-side">
      <div className="auth-card">
          <div className="auth-topline"><span className="eyebrow">{authMode==='signup'?'GET STARTED':'WELCOME BACK'}</span><span className="secure-label"><LockKeyhole size={12}/> SECURE SIGN-IN</span></div>
          <h2>{authMode==='signup'?'Create your account':'Sign in to Phantom'}</h2>
          <p className="muted">{authMode==='signup'?'Keep your exam history and progress in one place.':'Your preparation dashboard is right where you left it.'}</p>
          <div className="divider"><span>SECURE EMAIL SIGN-IN</span></div>
          <form className="form-stack" onSubmit={authenticate}>
            {authMode==='signup' && <><label>Your name</label><input value={fullName} onChange={event=>setFullName(event.target.value)} placeholder="Enter your full name" autoComplete="name" required/> </>}
            <label>Email address</label>
            <input type="email" value={identifier} onChange={event=>setIdentifier(event.target.value)} placeholder="name@example.com" autoComplete="username" required/>
            <div className="label-line"><label>Password</label>{authMode==='login'&&<button type="button" className="inline-link" onClick={sendPasswordReset}>Forgot password?</button>}</div>
            <div className="password-input"><input type={showPassword?'text':'password'} value={password} onChange={event=>setPassword(event.target.value)} placeholder="At least 6 characters" autoComplete={authMode==='signup'?'new-password':'current-password'} required/><button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div>
            <button className="primary-btn full-btn" disabled={busy}>{busy?<><LoaderCircle className="spin" size={16}/> Please wait…</>:authMode==='signup'?'Create my account':'Sign in'}<ArrowRight size={16}/></button>
          </form>
          <p className="auth-switch">{authMode==='signup'?'Already have an account?':'New here?'} <button onClick={()=>{const next=authMode==='signup'?'login':'signup';setAuthMode(next);navigate('auth',next==='signup'?'/register':'/login');}}>{authMode==='signup'?'Sign in':'Create an account'}</button></p>
          <p className="auth-footnote">Independent study platform. Your password is handled by Supabase Auth.</p>
      </div>
      <div className="auth-bottom"><span>PHANTOM CBT V2</span><OwnerSignature/></div>
    </section>
  </main>;

  if (page==='auth') return <>{AuthScreen()}<Toast value={toast} onClose={()=>setToast(null)}/></>;

  if (page==='exam') {
    const question = examQuestions[current];
    const subjectsInTest = [...new Set(examQuestions.map(item=>item.subject))];
    const sectionNumber = examQuestions.slice(0,current+1).filter(item=>item.subject===question.subject).length;
    const sectionTotal = examQuestions.filter(item=>item.subject===question.subject).length;
    const percent = examQuestions.length ? Math.round(completedCount/examQuestions.length*100) : 0;
    return <div className="cbt-page">
      <header className="cbt-header">
        <div className="cbt-header-brand"><div className="cbt-mark">P.</div><div><b>PHANTOM CBT</b><small>COMPUTER-BASED PRACTICE · V2</small></div></div>
        <div className="cbt-session-label"><span className="session-live"/> PRACTICE SESSION <i>·</i> {mode==='full'?'FULL MOCK':'QUICK PRACTICE'}</div>
        <div className={'cbt-timer '+(secondsLeft<300?'danger':'')}><Clock3 size={16}/><span>{formatTime(secondsLeft)}</span></div>
        <button className="cbt-exit" onClick={()=>setSubmitOpen(true)}><X size={16}/><span>Exit</span></button>
      </header>
      <div className="cbt-details">
        <div><span>SUBJECT</span><b>{question.subject}</b></div>
        <div><span>QUESTION</span><b>{current+1} <i>/ {examQuestions.length}</i></b></div>
        <div><span>ANSWERED</span><b>{completedCount} <i>/ {examQuestions.length}</i></b></div>
        <div className="cbt-progress"><div className="cbt-progress-copy"><span>SESSION PROGRESS</span><b>{percent}%</b></div><div className="progress-line"><i style={{width:percent+'%'}}/></div></div>
      </div>
      <main className="cbt-content">
        <section className="cbt-question-panel">
          <div className="cbt-question-title">
            <div><span className="eyebrow">{question.subject.toUpperCase()} <i>•</i> {question.topic || 'GENERAL'}</span><h1>Question {current+1}</h1></div>
            <button className={'review-flag '+(flagged.includes(current)?'on':'')} onClick={()=>setFlagged(prev=>prev.includes(current)?prev.filter(index=>index!==current):[...prev,current])}><Flag size={15}/>{flagged.includes(current)?'Marked for review':'Mark for review'}</button>
          </div>
          <div className="cbt-question-body">
            <p className="cbt-prompt">{question.question}</p>
            <div className="cbt-options">{Object.entries(question.options || {}).map(([key,value])=><button key={key} className={'cbt-option '+(answers[current]===key?'chosen':'')} onClick={()=>setAnswers(prev=>({...prev,[current]:key}))}><span className="option-key">{key}</span><span className="option-value">{value}</span>{answers[current]===key&&<CheckCircle2 size={18}/>}</button>)}</div>
          </div>
          <div className="cbt-controls"><button className="secondary-btn" onClick={()=>setCurrent(value=>Math.max(0,value-1))} disabled={current===0}><ChevronLeft size={17}/> Previous</button><div className="keyboard-hint">TIP: USE <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> <kbd>D</kbd> TO ANSWER</div>{current===examQuestions.length-1?<button className="finish-session" onClick={()=>setSubmitOpen(true)}>Finish session <CheckCircle2 size={16}/></button>:<button className="primary-btn next-btn" onClick={()=>setCurrent(value=>Math.min(examQuestions.length-1,value+1))}>Next question <ChevronRight size={17}/></button>}</div>
        </section>
        <aside className="cbt-navigator">
          <div className="navigator-heading"><div><b>Question palette</b><small>Choose a question to jump to</small></div><ListChecks size={19}/></div>
          <div className="palette-legend"><span><i className="legend-answered"/> Answered</span><span><i className="legend-current"/> Current</span><span><i className="legend-flagged"/> Review</span></div>
          {subjectsInTest.map(subject=><div className="palette-section" key={subject}><div className="palette-section-title">{subject}</div><div className="palette-grid">{examQuestions.map((item,index)=>item.subject===subject?<button key={item.id+'-'+index} className={[answers[index]?'answered':'',current===index?'current':'',flagged.includes(index)?'flagged':''].join(' ')} onClick={()=>setCurrent(index)}>{index+1}</button>:null)}</div></div>)}
          <div className="navigator-bottom"><div className="navigator-stat"><span>ANSWERED</span><b>{completedCount}/{examQuestions.length}</b></div><button onClick={()=>setSubmitOpen(true)}>Submit examination <ArrowRight size={15}/></button></div>
        </aside>
      </main>
      <footer className="cbt-footer"><span>{OWNER_CREDIT.toUpperCase()}</span><span>INDEPENDENT UTME PRACTICE ENVIRONMENT</span></footer>
      {submitOpen&&<div className="modal-backdrop"><div className="submit-modal"><button className="modal-close" onClick={()=>setSubmitOpen(false)}><X/></button><div className="modal-icon"><CheckCircle2/></div><span className="eyebrow">END THIS SESSION</span><h2>Ready to submit?</h2><p>You have answered <b>{completedCount}</b> of <b>{examQuestions.length}</b> questions. Unanswered questions will be marked as skipped.</p><div className="submit-summary"><div><b>{completedCount}</b><span>Answered</span></div><div><b>{examQuestions.length-completedCount}</b><span>Unanswered</span></div><div><b>{flagged.length}</b><span>For review</span></div></div><div className="modal-actions"><button className="secondary-btn" onClick={()=>setSubmitOpen(false)}>Return to exam</button><button className="finish-session" onClick={()=>finishExam(false)}>Submit now <ArrowRight size={16}/></button></div></div></div>}
      <Toast value={toast} onClose={()=>setToast(null)}/>
    </div>;
  }

  if (page==='result' && result) {
    const percent = Math.round(result.score/result.total*100);
    return <div className="results-page">
      <header className="results-top"><Brand compact/><button className="secondary-btn" onClick={()=>navigate(signedIn?'dashboard':'home')}><House size={15}/> Back to hub</button></header>
      <main className="results-wrap">
        <div className="results-title"><span className="eyebrow">SESSION COMPLETE · V2</span><h1>Your effort counts.</h1><p>Here is your score and a review of every question in this session.</p></div>
        <section className="score-summary">
          <div className="score-donut" style={{'--score':percent+'%'}}><div><b>{percent}%</b><small>YOUR SCORE</small></div></div>
          <div className="score-main"><span className="score-label">{percent>=80?'EXCELLENT MOMENTUM':percent>=60?'GOOD PROGRESS':'KEEP BUILDING'}</span><h2>{result.score}<small> / {result.total}</small></h2><p>Questions answered correctly</p><div className="score-detail-grid"><div><CheckCircle2/><b>{result.score}</b><span>Correct</span></div><div><X/><b>{result.total-result.score}</b><span>Wrong / skipped</span></div><div><Clock3/><b>{formatTime(result.duration_seconds)}</b><span>Time used</span></div></div></div>
        </section>
        <div className="review-section-heading"><div><span className="eyebrow">LEARN FROM EACH QUESTION</span><h2>Answer review</h2><p>Correct answers and explanations are shown below.</p></div><button className="primary-btn" onClick={()=>{setResult(null);navigate('practice');}}>New practice session <ArrowRight size={16}/></button></div>
        <div className="answer-review-list">{result.questions.map((question,index)=>{
          const selected=result.answers[index]?.selected;
          const correct=selected===question.correct_option;
          return <article className="answer-review-card" key={question.id+'-'+index}>
            <div className="review-card-head"><span>Q{index+1} · {question.subject}</span><b className={correct?'correct-label':'wrong-label'}>{correct?'CORRECT':'NOT CORRECT'}</b></div>
            <p className="review-question-text">{question.question}</p>
            <div className="review-answer-grid">{Object.entries(question.options||{}).map(([key,value])=><div key={key} className={'review-answer '+(key===question.correct_option?'right':key===selected&&!correct?'wrong':'')}><b>{key}</b><span>{value}</span>{key===question.correct_option&&<Check size={15}/>}</div>)}</div>
            <div className="answer-explanation"><b>EXPLANATION</b><p>{question.explanation || 'Review this topic in your study notes.'}</p></div>
          </article>;
        })}</div>
      </main>
      <footer className="results-footer"><OwnerSignature/><span>Independent practice platform · Not affiliated with JAMB</span></footer>
      <Toast value={toast} onClose={()=>setToast(null)}/>
    </div>;
  }

  const DashboardHeader = () => <header className="dashboard-topbar"><div className="topbar-left"><Brand compact/><span className="topbar-divider"/><span className="topbar-context">CANDIDATE WORKSPACE</span></div><div className="topbar-right"><span className="online-tag"><i/> ACCOUNT READY</span><button className="topbar-avatar" onClick={()=>navigate('account')}>{initials(userName)}</button></div></header>;

  if (page === 'about') return <div className="information-page">
    <HomeHeader/>
    <main className="information-main">
      <section className="information-hero">
        <span className="eyebrow">ABOUT PHANTOM CBT · VERSION 2</span>
        <h1>Practice with purpose.<br/><em>Prepare with confidence.</em></h1>
        <p>Phantom CBT is an independent UTME preparation platform designed to help candidates get familiar with computer-based testing, practise with a timer and learn from every answer.</p>
      </section>
      <section className="information-feature">
        <img src="https://images.unsplash.com/photo-1778041738445-a62c167e98f4?auto=format&fit=crop&w=1600&q=80" alt="Students studying in a spacious library" loading="lazy"/>
        <div><span className="eyebrow">WHY PHANTOM CBT EXISTS</span><h2>Confidence comes from knowing the process.</h2><p>Practising on a computer helps candidates become comfortable selecting answers, moving between questions, managing time and reviewing their work.</p><p>The platform provides practice sessions, explanations and a place to track progress. It is independent and is not an official JAMB service.</p><button className="primary-btn" onClick={()=>navigate('practice')}>Explore practice <ArrowRight size={15}/></button></div>
      </section>
      <section className="information-cards"><article><BookOpenCheck/><h3>Practice</h3><p>Choose a subject combination and take a timed session.</p></article><article><ChartNoAxesCombined/><h3>Review</h3><p>Check your performance and understand answer explanations.</p></article><article><ShieldCheck/><h3>Progress</h3><p>Keep your personal results in your candidate workspace.</p></article></section>
      <p className="image-credit">Photography: <a href="https://unsplash.com/photos/people-studying-at-long-tables-in-a-modern-library-Qzn1_t80vjI" target="_blank" rel="noreferrer">Unsplash</a> and <a href="https://unsplash.com/photos/someone-is-typing-on-a-laptop-keyboard-Kkh9CwrFFR8" target="_blank" rel="noreferrer">Unsplash</a>.</p>
    </main>
    <footer className="site-footer"><Brand compact/><span>Independent UTME practice. Not an official JAMB website.</span><OwnerSignature/></footer>
  </div>;

  if (page === 'help') return <div className="information-page">
    <HomeHeader/>
    <main className="information-main help-main">
      <section className="information-hero">
        <span className="eyebrow">CANDIDATE SUPPORT</span>
        <h1>Need a hand?</h1>
        <p>Quick answers to common questions about using Phantom CBT.</p>
      </section>
      <section className="help-layout">
        <div className="help-image"><img src="https://images.unsplash.com/photo-1753613648109-791ed9c85b82?auto=format&fit=crop&w=1200&q=80" alt="A student using a laptop while studying" loading="lazy"/></div>
        <div className="faq-list">
          <article><b>How do I start a practice test?</b><p>Create an account or sign in, open Practice, choose three other subjects and start Quick Practice.</p></article>
          <article><b>How do I start a full mock?</b><p>Open Practice, choose your three other subjects, then select Start full mock. Phantom checks that 60 Use of English questions and 40 questions for each selected subject are available before the exam begins. If anything is missing, the app tells you what is needed.</p></article>
          <article><b>Why should my confirmation link return to Phantom JAMB?</b><p>Phantom JAMB requests its own dashboard URL when an account is created. The Phantom URL must also be listed under Supabase Authentication → URL Configuration → Redirect URLs.</p><a href="https://supabase.com/dashboard/project/bmtvkpugazahzujxnrzc/auth/url-configuration" target="_blank" rel="noreferrer">Open redirect settings <ArrowUpRight size={13}/></a></article>
          <article><b>Are all questions official JAMB past questions?</b><p>No. The starter bank contains original practice questions. Only question materials authorised for distribution should be added and labelled as past questions.</p></article>
          <article><b>Can I use Phantom CBT on my phone?</b><p>Yes. The site layout adapts to mobile and desktop screens.</p></article>
        </div>
      </section>
      <div className="help-bottom"><span>Ready to practise?</span><button className="primary-btn" onClick={()=>navigate('practice')}>Go to practice <ArrowRight size={15}/></button></div>
    </main>
    <footer className="site-footer"><Brand compact/><span>Independent UTME practice. Not an official JAMB website.</span><OwnerSignature/></footer>
  </div>;

  return <div className="workspace">
    {page==='home' ? <>
      <HomeHeader/>
      <main className="landing">
        <section className="hero">
          <div className="hero-copy"><div className="hero-tag"><i/> PHANTOM CBT V2 <span>UTME PRACTICE ENVIRONMENT</span></div>
            <h1>Walk into the exam<br/>with <em>confidence.</em></h1>
            <p className="hero-lead">Get comfortable with the computer-based test experience. Practise with timed questions, understand your mistakes and build the confidence to do your best.</p>
            <div className="hero-buttons"><button className="primary-btn hero-cta" onClick={()=>signedIn?navigate('practice'):startAuth('signup')}>Start practising <ArrowRight size={18}/></button><button className="text-play" onClick={()=>navigate('about')}><span><Play size={13} fill="currentColor"/></span> Explore how it works</button></div>
            <div className="hero-micro"><span><ShieldCheck size={15}/> Candidate progress saved</span><span><CircleDot size={5} fill="currentColor"/> Mobile & desktop ready</span></div>
          </div>
          <div className="hero-visual"><div className="hero-halo"/><div className="exam-preview">
            <div className="preview-top"><div className="preview-brand"><span>P.</span><b>PHANTOM CBT</b></div><span className="preview-status"><i/> PREVIEW MODE</span></div>
            <div className="preview-meta"><span>USE OF ENGLISH</span><b>QUESTION 04 <i>OF 60</i></b><span className="preview-time"><Clock3 size={13}/> 01:42:18</span></div>
            <div className="preview-body"><p>Choose the option nearest in meaning to the word <b>“diligent”</b>.</p><div className="preview-choice"><i>A</i> Careless</div><div className="preview-choice selected"><i>B</i> Hardworking <Check size={15}/></div><div className="preview-choice"><i>C</i> Confused</div><div className="preview-choice"><i>D</i> Uncertain</div></div>
            <div className="preview-bottom"><span><i/> ANSWER SAVED</span><span>PHANTOM V2 <ArrowRight size={13}/></span></div>
          </div><div className="floating-card float-ready"><div className="float-icon"><Target/></div><div><b>Exam-ready mindset</b><small>One question at a time.</small></div><Sparkles/></div><div className="floating-card float-score"><Trophy/><div><b>Track every attempt</b><small>See your progress grow.</small></div></div><div className="hero-stamp">PHΛNTOM<span>OXO4</span></div></div>
        </section>
        <section className="quick-stats"><div><b>180</b><span>Full mock questions</span></div><div><b>120 <i>min</i></b><span>Mock exam duration</span></div><div><b>4</b><span>Answer options</span></div><div><b>V2</b><span>Built to keep improving</span></div></section>
        <section className="photo-showcase">
          <div className="photo-showcase-heading">
            <span className="eyebrow">A SPACE FOR SERIOUS PREPARATION</span>
            <h2>Build the habits.<br/><em>Own the exam.</em></h2>
            <p>Use focused study time and realistic computer-based practice to make every session count.</p>
            <button className="text-play" onClick={()=>navigate('about')}><span><ArrowRight size={14}/></span> Discover the platform</button>
          </div>
          <figure className="photo-card photo-library">
            <img src="https://images.unsplash.com/photo-1778041738445-a62c167e98f4?auto=format&fit=crop&w=1400&q=80" alt="Students working at long tables inside a modern library" loading="lazy"/>
            <figcaption><b>Make room for focus.</b><span>A quieter place to work toward your goals.</span></figcaption>
            <span className="photo-index">01 / STUDY</span>
          </figure>
          <figure className="photo-card photo-laptop">
            <img src="https://images.unsplash.com/photo-1753613648109-791ed9c85b82?auto=format&fit=crop&w=1200&q=80" alt="Student working on a laptop in a library" loading="lazy"/>
            <figcaption><b>Get comfortable with CBT.</b><span>Practise navigating questions on a screen.</span></figcaption>
            <span className="photo-index">02 / PRACTISE</span>
          </figure>
        </section>
        <section className="feature-section" id="features"><div className="section-lead"><span className="eyebrow">THE PRACTICE EXPERIENCE</span><h2>More than a question bank.<br/><em>A place to get exam-ready.</em></h2><p>Get familiar with the flow, timing and decisions that make up a computer-based examination.</p></div>
          <div className="feature-grid">
            <article><div className="feature-icon icon-lime"><Clock3/></div><span className="feature-number">01 / TIMING</span><h3>Timed test sessions</h3><p>Practise under a visible countdown and learn to pace yourself through each question.</p></article>
            <article><div className="feature-icon icon-violet"><ListChecks/></div><span className="feature-number">02 / NAVIGATION</span><h3>Question palette</h3><p>Move between questions, revisit flagged items and track answered questions instantly.</p></article>
            <article><div className="feature-icon icon-amber"><ChartNoAxesCombined/></div><span className="feature-number">03 / FEEDBACK</span><h3>Understand your score</h3><p>See your performance and check each explanation after submitting your practice.</p></article>
            <article><div className="feature-icon icon-blue"><ShieldCheck/></div><span className="feature-number">04 / PROGRESS</span><h3>Your own learning space</h3><p>Save practice history to your account and follow your improvement over time.</p></article>
          </div>
        </section>
        <section className="dark-callout"><div><span className="eyebrow">YOUR NEXT STEP STARTS HERE</span><h2>Make every practice<br/>session count.</h2><p>Choose your subjects. Start a session. Learn from the result.</p></div><button className="lime-btn" onClick={()=>signedIn?navigate('practice'):startAuth('signup')}>Enter the practice hub <ArrowRight size={17}/></button><div className="callout-orbit"/></section>
      </main>
      <footer className="site-footer"><Brand compact/><span>Independent UTME practice. Not an official JAMB website.</span><OwnerSignature/></footer>
    </> : <>
      <DashboardHeader/>
      <div className="workspace-body">
        <aside className="workspace-sidebar">
          <div className="candidate-card"><div className="candidate-avatar-large">{initials(userName)}</div><div><b>{userName}</b><small>UTME CANDIDATE</small></div><span className="verified-dot"><Check size={10}/></span></div>
          <span className="side-section-label">YOUR WORKSPACE</span>
          {navItems.map(item=><button key={item.id} className={'side-nav '+(page===item.id?'active':'')} onClick={()=>navigate(item.id)}><item.icon size={17}/>{item.label}{item.id==='results'&&attempts.length>0&&<i>{attempts.length}</i>}</button>)}
          <div className="sidebar-bottom"><div className="support-card"><div className="support-icon"><CircleHelp/></div><b>Keep your focus.</b><p>Small steps today make a difference on exam day.</p><button onClick={()=>navigate('practice')}>Start a test <ArrowRight size={13}/></button></div><button className="signout-link" onClick={signOut}><LogOut size={16}/> Sign out</button><OwnerSignature light/></div>
        </aside>
        <main className="workspace-main">
          {page==='dashboard'&&<>
            <div className="workspace-heading"><div><span className="eyebrow">CANDIDATE OVERVIEW</span><h1>Welcome back, {userName.split(' ')[0]}.</h1><p>Your preparation is a process. Keep showing up.</p></div><button className="primary-btn" onClick={()=>navigate('practice')}>New practice session <ArrowRight size={16}/></button></div>
            <section className="welcome-banner"><div><span className="eyebrow">A LITTLE PROGRESS GOES A LONG WAY</span><h2>Prepare with purpose.<br/><em>Show up with confidence.</em></h2><p>Pick your subject combination and turn your study time into focused practice.</p><button className="lime-btn" onClick={()=>navigate('practice')}>Choose your subjects <ArrowRight size={15}/></button></div><div className="banner-art"><div className="banner-ring ring-a"/><div className="banner-ring ring-b"/><div className="banner-book"><BookOpen size={44}/><Sparkles/></div><span>PREPARE · PRACTISE · PROGRESS</span></div></section>
            <section className="metric-row"><div className="metric-card"><div className="metric-icon icon-lime"><BookOpenCheck/></div><span>Completed sessions</span><b>{attempts.length}</b><small>Saved practice attempts</small></div><div className="metric-card"><div className="metric-icon icon-violet"><Trophy/></div><span>Average score</span><b>{attempts.length?averageScore+'%':'—'}</b><small>{attempts.length?'Across saved attempts':'Complete a test to begin'}</small></div><div className="metric-card"><div className="metric-icon icon-amber"><NotebookPen/></div><span>Question bank</span><b>{bank.length}</b><small>{bankLoading?'Syncing questions':'Available practice questions'}</small></div><div className="metric-card"><div className="metric-icon icon-blue"><Flame/></div><span>Personal best</span><b>{attempts.length?bestScore+'%':'—'}</b><small>Your highest session score</small></div></section>
            <section className="dashboard-panels"><div className="panel-card activity-panel"><div className="panel-heading"><div><h3>Recent activity</h3><p>Your latest practice sessions</p></div><button className="inline-link" onClick={()=>navigate('results')}>View history <ArrowRight size={14}/></button></div>
              {attempts.length?attempts.slice(0,5).map((item,index)=><div className="activity-row" key={item.id || item.created_at+index}><div className="activity-icon"><BookOpen/></div><div className="activity-copy"><b>{Array.isArray(item.subjects)?item.subjects.slice(0,3).join(' · '):'Practice session'}</b><span>{new Date(item.created_at || Date.now()).toLocaleDateString()} · {item.mode==='full'?'Full mock':'Quick practice'}</span></div><div className="activity-result"><b>{item.score}/{item.total}</b><span>{item.total?Math.round(item.score/item.total*100):0}%</span></div></div>):<div className="empty-activity"><div><BookOpen/></div><b>No sessions yet</b><span>Your completed practice tests will appear here.</span><button className="inline-link" onClick={()=>navigate('practice')}>Take your first test <ArrowRight size={14}/></button></div>}
            </div>
            <div className="panel-card routine-panel"><div className="panel-heading"><div><h3>Your preparation flow</h3><p>A simple way to get started</p></div><Target size={20}/></div><div className="routine-step"><i>01</i><div><b>Choose your combination</b><p>Use of English plus your three other subjects.</p></div></div><div className="routine-step"><i>02</i><div><b>Practise with a timer</b><p>Get comfortable answering under time pressure.</p></div></div><div className="routine-step"><i>03</i><div><b>Review every mistake</b><p>Understand the reason behind each answer.</p></div></div></div></section>
          </>}
          {page==='practice'&&<>
            <div className="workspace-heading"><div><span className="eyebrow">PRACTICE HUB</span><h1>Build your next session.</h1><p>Use of English is compulsory. Select three other subjects.</p></div><div className="selection-counter"><b>{selectedSubjects.length}<i>/3</i></b><span>SUBJECTS SELECTED</span></div></div>
            <section className="subject-selection"><div className="selection-head"><div><h2>Choose your subject combination</h2><p>Choose exactly three subjects from the list.</p></div><span className="compulsory-chip"><CheckCircle2 size={14}/> Use of English included</span></div><div className="subject-grid">{otherSubjects.map((subject,index)=><button key={subject} className={'subject-tile '+(selectedSubjects.includes(subject)?'selected':'')} onClick={()=>toggleSubject(subject)}><span className="subject-index">{selectedSubjects.includes(subject)?<Check size={15}/>:String(index+1).padStart(2,'0')}</span><b>{subject}</b><small>{subjectCounts[subject]||0} questions in bank</small></button>)}</div></section>
            <div className="test-mode-grid"><article className="test-mode-card recommended"><div className="mode-card-top"><span className="mode-chip">RECOMMENDED</span><div className="mode-card-icon"><Play/></div></div><h3>Quick practice</h3><p>A focused session with ten questions from each of your four selected subjects.</p><div className="mode-details"><span><BookOpen size={14}/> 40 questions</span><span><Clock3 size={14}/> 40 minutes</span></div><button className="primary-btn full-btn" onClick={()=>beginExam('practice')} disabled={bankLoading||selectedSubjects.length!==3}>{bankLoading?'Loading questions…':'Start quick practice'} <ArrowRight size={15}/></button></article>
              <article className="test-mode-card"><div className="mode-card-top"><span className="mode-chip neutral">FULL EXAM FORMAT</span><div className="mode-card-icon dark"><GraduationCap/></div></div><h3>Full UTME mock</h3><p>Exam-length practice using the 180-question, 120-minute structure.</p><div className="mode-details"><span><BookOpen size={14}/> 180 questions</span><span><Clock3 size={14}/> 120 minutes</span></div><button className="secondary-btn full-btn" onClick={()=>beginExam('full')} disabled={bankLoading||selectedSubjects.length!==3}>{bankLoading?'Loading questions…':'Start full mock'} <ArrowRight size={15}/></button><small className="mode-footnote">{bankLoading?'Loading your available questions…':'Needs 60 English questions + 40 per selected subject.'}</small></article></div>
            <div className="question-source-note"><ShieldCheck size={18}/><div><b>Question source transparency</b><p>The bank includes original UTME-style practice questions written for PHANTOM CBT. They are not official JAMB past questions. ALOC questions are separately identified as historical questions supplied by ALOC.</p></div></div>
            <section className="aloc-panel">
              <div className="aloc-panel-heading">
                <div><span className="eyebrow">CONNECTED QUESTION SOURCE</span><h2>Search ALOC JAMB questions.</h2><p>Find historical questions by subject and optional year. Retrieved questions are added to your current practice pool.</p></div>
                <span className="past-library-credit">ALOC API</span>
              </div>
              <div className="aloc-controls">
                <label className="aloc-field"><span>Subject</span><select value={alocSubject} onChange={event=>setAlocSubject(event.target.value)}><option>Use of English</option>{otherSubjects.map(subject=><option key={subject}>{subject}</option>)}</select></label>
                <label className="aloc-field"><span>Year (optional)</span><input type="number" min="1990" max="2030" inputMode="numeric" placeholder="Any available year" value={alocYear} onChange={event=>setAlocYear(event.target.value)}/></label>
                <button className="primary-btn aloc-search-btn" onClick={()=>fetchAlocQuestions(false)} disabled={alocLoading}>{alocLoading?'Searching ALOC…':'Find historical questions'} <ArrowRight size={15}/></button>
              </div>
              <div className="aloc-status" role="status">
                <span><b>{alocQuestions.length}</b> ALOC questions added to this browser session</span>
                {alocInfo&&<span>Last search: {alocInfo.subject}{alocInfo.year? ` · ${alocInfo.year}`:''} · {alocInfo.creditsUsed} credit used</span>}
                {alocNextCursor&&<button className="inline-link" onClick={()=>fetchAlocQuestions(true)} disabled={alocLoading}>{alocLoading?'Loading…':'Load more from last search'}</button>}
              </div>
              <p className="aloc-note">Each search request uses 1 ALOC credit and returns up to 15 questions. Searches run only when you press the button. You must be signed in. Your ALOC key stays on the server and is never sent to the browser.</p>
            </section>
            <section className="past-question-library">
              <div className="past-library-heading">
                <div><span className="eyebrow">PAST QUESTION RESOURCES</span><h2>Study with the source papers.</h2><p>Open the subject PDFs from MySchoolGist. Files with answer keys are labelled below; question-only PDFs are provided for revision, not scored CBT marking.</p></div>
                <span className="past-library-credit">SOURCE: MYSCHOOLGIST</span>
              </div>
              <div className="past-question-grid">
                {pastQuestionDownloads.map(item=><a className="past-question-card" href={item.url} target="_blank" rel="noreferrer" key={item.subject}>
                  <span className="past-question-icon"><BookOpen size={17}/></span>
                  <span className="past-question-copy"><b>{item.subject}</b><small>{item.type}</small></span>
                  <ArrowUpRight size={15}/>
                </a>)}
              </div>
              <p className="past-library-note">PHANTOM CBT is independent and is not affiliated with JAMB or MySchoolGist. Past-paper questions will only appear in scored sessions after their question text, options and answer keys have been checked.</p>
            </section>
          </>}
          {page==='results'&&<>
            <div className="workspace-heading"><div><span className="eyebrow">YOUR PERFORMANCE</span><h1>Every attempt moves you forward.</h1><p>Review saved scores and track your progress over time.</p></div></div>
            <section className="results-summary-row"><div><span>SESSIONS COMPLETED</span><b>{attempts.length}</b></div><div><span>AVERAGE SCORE</span><b>{attempts.length?averageScore+'%':'—'}</b></div><div><span>PERSONAL BEST</span><b>{attempts.length?bestScore+'%':'—'}</b></div></section>
            <section className="history-card"><div className="panel-heading"><div><h3>Practice history</h3><p>Your most recent saved sessions</p></div><CalendarDays size={19}/></div>{attempts.length?<div className="history-table"><div className="history-head"><span>SESSION</span><span>DATE</span><span>MODE</span><span>SCORE</span><span>RESULT</span></div>{attempts.map((item,index)=><div className="history-row" key={item.id || item.created_at+index}><div><b>{Array.isArray(item.subjects)?item.subjects.slice(0,2).join(' · '):'Practice session'}</b><small>{Array.isArray(item.subjects)?item.subjects.length:0} subjects</small></div><span>{new Date(item.created_at || Date.now()).toLocaleDateString()}</span><span>{item.mode==='full'?'Full mock':'Quick practice'}</span><b>{item.score}/{item.total}</b><span className="history-percent">{item.total?Math.round(item.score/item.total*100):0}%</span></div>)}</div>:<div className="empty-activity large-empty"><div><ChartNoAxesCombined/></div><b>Your results will appear here.</b><span>Complete a practice session to create your first record.</span><button className="primary-btn" onClick={()=>navigate('practice')}>Go to practice <ArrowRight size={15}/></button></div>}</section>
          </>}
          {page==='account'&&<>
            <div className="workspace-heading"><div><span className="eyebrow">CANDIDATE PROFILE</span><h1>Your account.</h1><p>Manage your sign-in details and profile information.</p></div></div>
            <section className="account-card"><div className="account-avatar">{initials(userName)}</div><div className="account-info"><span className="eyebrow">SIGNED-IN CANDIDATE</span><h2>{userName}</h2><p>{session?.user?.email || session?.user?.phone || 'Connected account'}</p><span className="account-status"><i/> ACCOUNT ACTIVE</span></div><button className="secondary-btn" onClick={signOut}><LogOut size={15}/> Sign out</button></section>
            <section className="account-note"><ShieldCheck/><div><b>Your account security</b><p>Sign-in and password management are handled by Supabase Auth. Never share your password or verification codes with anyone.</p></div></section>
          </>}
          <footer className="workspace-footer"><span>PHANTOM CBT V2 · INDEPENDENT UTME PRACTICE</span><OwnerSignature/><span>Not an official JAMB service</span></footer>
        </main>
      </div>
    </>}
    <Toast value={toast} onClose={()=>setToast(null)}/>
  </div>;
}

export default App;