import type { Character } from '../types';

// Dev: talk to the local backend directly. Production: same-origin relative
// URLs, proxied to the backend by Vercel (see vercel.json) so the session
// cookie stays first-party.
const API_BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:3001' : '');

type CharacterInput = Omit<Character, 'id' | 'ownerId' | 'updatedAt'>;

// While a sleeping backend boots (a minute or more), requests fail with a network
// error or a 502/503/504 from the proxy. Reads are safe to repeat, so retry
// them for about two minutes; writes are never retried (they could duplicate).
const WAKE_RETRY_DELAYS_MS = [2000, 3000, ...Array<number>(22).fill(5000)];
const TRANSIENT_STATUSES = [502, 503, 504];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const isRead = !options.method || options.method === 'GET';
  const retries = isRead ? WAKE_RETRY_DELAYS_MS.length : 0;

  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...options.headers },
      });
      if (attempt < retries && TRANSIENT_STATUSES.includes(res.status)) {
        await sleep(WAKE_RETRY_DELAYS_MS[attempt]);
        continue;
      }
      return res;
    } catch {
      if (attempt >= retries) {
        throw new Error('サーバーに接続できませんでした。時間をおいて再度お試しください。');
      }
      await sleep(WAKE_RETRY_DELAYS_MS[attempt]);
    }
  }
}

export async function signup(username: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await apiFetch('/api/auth/signup', { method: 'POST', body: JSON.stringify({ username, password }) });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { ok: false, error: body.error ?? '登録に失敗しました。' };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : '通信エラーが発生しました。' };
  }
}

export async function login(username: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { ok: false, error: body.error ?? 'ログインに失敗しました。' };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : '通信エラーが発生しました。' };
  }
}

export async function logout(): Promise<void> {
  await apiFetch('/api/auth/logout', { method: 'POST' });
}

export async function getCurrentUserId(): Promise<string | null> {
  const res = await apiFetch('/api/auth/me');
  if (!res.ok) return null;
  const body = await res.json();
  return body.id ?? null;
}

// Only "not logged in" / "no such character" are answers; any other failure is a
// server problem and must surface as an error. Returning [] or undefined for
// those made a connection failure look like lost data or a missing character.
export async function getCharacters(): Promise<Character[]> {
  const res = await apiFetch('/api/characters');
  if (res.status === 401) return [];
  if (!res.ok) throw new Error('サーバーに接続できませんでした。');
  return res.json();
}

export async function getCharacter(id: string): Promise<Character | undefined> {
  const res = await apiFetch(`/api/characters/${id}`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error('サーバーに接続できませんでした。');
  return res.json();
}

export async function createCharacter(input: CharacterInput): Promise<Character> {
  const res = await apiFetch('/api/characters', { method: 'POST', body: JSON.stringify(input) });
  if (!res.ok) throw new Error('キャラクターの作成に失敗しました。');
  return res.json();
}

export async function saveCharacter(character: Character): Promise<Character> {
  const { basicInfo, design, parts, memoryFragments, attachments, sessionRecords, memo } = character;
  const res = await apiFetch(`/api/characters/${character.id}`, {
    method: 'PUT',
    body: JSON.stringify({ basicInfo, design, parts, memoryFragments, attachments, sessionRecords, memo }),
  });
  if (!res.ok) throw new Error('保存に失敗しました。');
  return res.json();
}

export async function deleteCharacter(id: string): Promise<void> {
  const res = await apiFetch(`/api/characters/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('削除に失敗しました。');
}
