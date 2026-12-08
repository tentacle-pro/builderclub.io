import { event } from '../shared/event';
import type { Env } from './index';

interface TicketRow {
  id: string;
  name: string;
  interests: string;
  created_at: string;
}

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

export async function readTicket(request: Request, env: Env) {
  const token = new URL(request.url).searchParams.get('token') || '';
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return Response.json({ error: '邀请函链接无效。' }, { status: 404, headers });
  }

  try {
    const row = await env.DB.prepare(`
      SELECT id, name, interests, created_at FROM registrations WHERE ticket_token = ? AND event_id = ?
    `).bind(token, event.id).first<TicketRow>();
    if (!row) {
      return Response.json({ error: '未找到邀请函。' }, { status: 404, headers });
    }

    return Response.json({
      ticket: { id: row.id, name: row.name, interests: JSON.parse(row.interests), createdAt: row.created_at, token },
    }, { headers });
  } catch {
    return Response.json({ error: '邀请函暂时无法读取。' }, { status: 503, headers });
  }
}
