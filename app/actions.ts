'use server';

import { database } from '@/lib/storage';

export type Post = { id: number; pilot: string; message: string };
export type Result = { error?: string; success?: string; posts?: Post[] };
const unavailable = 'The server couldn’t save your entry. Please try again.';

function read(form: FormData, field: string) {
  const value = form.get(field);
  return typeof value === 'string' ? value.trim() : '';
}

function validateEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function register(_: Result, form: FormData): Promise<Result> {
  const email = read(form, 'email');
  if (!validateEmail(email)) return { error: 'Enter a valid email address.' };
  try {
    database().prepare('INSERT INTO beta (email) VALUES (?) ON CONFLICT DO NOTHING').run(email);
    return { success: 'You’re on the beta list.' };
  } catch {
    return { error: unavailable };
  }
}

export async function contact(_: Result, form: FormData): Promise<Result> {
  const email = read(form, 'email');
  const message = read(form, 'message');
  if (!validateEmail(email)) return { error: 'Enter a valid email address.' };
  if (!message || message.length > 2000) return { error: 'Write a message of up to 2,000 characters.' };
  try {
    database().prepare('INSERT INTO contact (email, message) VALUES (?, ?)').run(email, message);
    return { success: 'Your message has been saved for the team.' };
  } catch {
    return { error: unavailable };
  }
}

export async function readForum(): Promise<Post[]> {
  const rows = database()
    .prepare('SELECT id, pilot, message FROM posts ORDER BY id DESC LIMIT 30')
    .all();
  // SQLite rows have a null prototype; send plain values across the server boundary.
  return rows.map(({ id, pilot, message }) => ({
    id: Number(id),
    pilot: String(pilot),
    message: String(message),
  }));
}

export async function publish(form: FormData): Promise<Result> {
  const pilot = read(form, 'pilot');
  const message = read(form, 'message');
  if (!/^[\p{L}\p{N}_ .-]{2,24}$/u.test(pilot))
    return {
      error: 'Use 2–24 letters, numbers, spaces, dots, hyphens or underscores for your call sign.',
    };
  if (!message || message.length > 400) return { error: 'Write a post of up to 400 characters.' };
  if (/https?:|www\.|\S+@\S+/i.test(message))
    return { error: 'Please remove links and email addresses before posting.' };
  try {
    const result = database()
      .prepare(
        `
      INSERT INTO posts (pilot, message) SELECT ?, ?
      WHERE NOT EXISTS (
        SELECT 1 FROM posts WHERE pilot = ? COLLATE NOCASE AND created_at > datetime('now', '-10 seconds')
      )
    `,
      )
      .run(pilot, message, pilot);
    if (!result.changes) return { error: 'Wait a few seconds before posting again.' };
    return { success: 'Posted to the forum.', posts: await readForum() };
  } catch {
    return { error: unavailable };
  }
}
