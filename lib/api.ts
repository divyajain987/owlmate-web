// The browser talks only to owlmate-gateway. It never calls internal services directly.
const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:8080';

export interface Question {
  id: string;
  chapter_no: number;
  chapter_title: string | null;
  sub_topic: string;
  type: string;
  difficulty: string;
  stem: string;
  options: { key: string; text: string }[] | null;
  marks: number;
}

export interface AttemptResult {
  attempt_id: string;
  marks_awarded: number;
  max_marks: number;
  correct: boolean;
  feedback?: string;
  correct_answer: string | string[];
  explanation: string;
}

async function call<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
  const { token, ...rest } = init;
  const response = await fetch(`${GATEWAY_URL}${path}`, {
    ...rest,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? `Request failed (${response.status})`);
  return body as T;
}

export const api = {
  questions: (grade: number, subject: string, chapter?: number) =>
    call<{ questions: Question[] }>(
      `/v1/questions?grade=${grade}&subject=${encodeURIComponent(subject)}${chapter ? `&chapter=${chapter}` : ''}`,
    ),
  attempt: (token: string, questionId: string, answer: string) =>
    call<AttemptResult>('/v1/attempts', {
      method: 'POST',
      token,
      body: JSON.stringify({ question_id: questionId, answer }),
    }),
};
