'use client';

import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { type AttemptResult, type Question, api } from '../../lib/api';
import { getSupabase } from '../../lib/supabase';

const SUBJECTS = ['social-science', 'science', 'maths', 'english'];

export default function PracticePage() {
  const [subject, setSubject] = useState('social-science');
  const [chapter, setChapter] = useState(8);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setError(null);
    api
      .questions(6, subject, chapter)
      .then((r) => setQuestions(r.questions))
      .catch((e: Error) => setError(e.message));
  }, [subject, chapter]);

  return (
    <section>
      <h1>Practice</h1>
      <div className="toolbar">
        <label>
          Subject{' '}
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Chapter{' '}
          <input type="number" min={1} max={20} value={chapter} onChange={(e) => setChapter(Number(e.target.value) || 1)} />
        </label>
        <SignIn session={session} />
      </div>

      {error && <p className="error">{error}</p>}
      {!error && questions.length === 0 && <p>No questions for this chapter yet.</p>}
      <ol className="questions">
        {questions.map((q) => (
          <QuestionCard key={q.id} question={q} token={session?.access_token} />
        ))}
      </ol>
    </section>
  );
}

function SignIn({ session }: { session: Session | null }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const supabase = getSupabase();
  if (!supabase) return <span className="muted">Sign-in is not configured.</span>;
  if (session) {
    return (
      <span>
        {session.user.email}{' '}
        <button type="button" onClick={() => void supabase.auth.signOut()}>Sign out</button>
      </span>
    );
  }
  if (sent) return <span>Check your email for a sign-in link.</span>;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } });
        if (!error) setSent(true);
      }}
    >
      <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit">Sign in</button>
    </form>
  );
}

function QuestionCard({ question, token }: { question: Question; token?: string }) {
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const choice = question.type === 'mcq' || question.type === 'true_false';
  const options = question.options?.length
    ? question.options
    : question.type === 'true_false'
      ? [{ key: 'True', text: 'True' }, { key: 'False', text: 'False' }]
      : [];

  async function submit() {
    if (!token) return setError('Sign in to submit answers.');
    setBusy(true);
    setError(null);
    try {
      setResult(await api.attempt(token, question.id, answer));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="card">
      <p className="meta">{question.sub_topic} · {question.marks} mark{question.marks === 1 ? '' : 's'} · {question.difficulty}</p>
      <p className="stem">{question.stem}</p>
      {choice ? (
        <div className="options">
          {options.map((o) => (
            <label key={o.key}>
              <input type="radio" name={question.id} value={o.key} checked={answer === o.key} onChange={() => setAnswer(o.key)} disabled={!!result} />
              {question.type === 'mcq' ? `${o.key}. ${o.text}` : o.text}
            </label>
          ))}
        </div>
      ) : (
        <textarea rows={question.type === 'long' ? 8 : 4} value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={!!result} />
      )}
      {!result && (
        <button type="button" onClick={submit} disabled={busy || !answer.trim()}>
          {busy ? 'Checking…' : 'Submit'}
        </button>
      )}
      {error && <p className="error">{error}</p>}
      {result && (
        <div className={result.correct ? 'result good' : 'result'}>
          <strong>{result.marks_awarded} / {result.max_marks}</strong>
          {result.feedback && <p>{result.feedback}</p>}
          <p className="muted">{result.explanation}</p>
        </div>
      )}
    </li>
  );
}
