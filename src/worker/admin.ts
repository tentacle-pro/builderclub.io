import { event } from '../shared/event';
import type { Env } from './index';

const headers = { 'Cache-Control': 'no-store' };

export async function listRegistrations(request: Request, env: Env, eventId = event.id) {
  const key = env.ADMIN_KEY;
  if (!key || !/^[a-f0-9]{64}$/i.test(key)) {
    return Response.json({ error: '名单管理入口尚未配置。' }, { status: 503, headers });
  }

  const supplied = request.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1];
  if (supplied) {
    const encoder = new TextEncoder();
    const digest = async (value: string) =>
      new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
    const [expected, actual] = await Promise.all([digest(key), digest(supplied)]);
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ actual[i];
    if (diff === 0) {
      try {
        const { results } = await env.DB.prepare(`
          SELECT id, name, contact_type, contact, interests, created_at
          FROM registrations WHERE event_id = ? ORDER BY created_at DESC
        `).bind(eventId).all();
        return Response.json({ rows: results }, { headers });
      } catch {
        return Response.json({ error: '名单读取失败，请稍后再试。' }, { status: 503, headers });
      }
    }
  }

  return Response.json({ error: '管理口令不正确。' }, { status: 401, headers });
}
