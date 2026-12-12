import { event, modes } from '../shared/event';
import { archery, ageGroups } from '../shared/archery';
import type { Env } from './index';

const maxBodySize = 8192;
const rateWindowMs = 10 * 60 * 1000;
const maxRequestsPerWindow = 12;

const reply = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function register(request: Request, env: Env, activity: typeof event | typeof archery = event) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return reply({ error: '请求来源不匹配，请重新打开报名页面。' }, 403);
  }
  const isArchery = activity.id === archery.id;
  const choices = isArchery ? ageGroups : modes;
  if (!activity.registrationOpen) {
    return reply({ error: '报名尚未开放，请等待活动信息确认。' }, 409);
  }
  if (Date.now() >= Date.parse(activity.registrationClosesAt)) {
    return reply({ error: '本次活动报名已截止。' }, 410);
  }
  if (Number(request.headers.get('content-length') || 0) > maxBodySize) {
    return reply({ error: '提交内容过长。' }, 413);
  }

  let payload: unknown;
  try {
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > maxBodySize) return reply({ error: '提交内容过长。' }, 413);
    payload = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return reply({ error: '提交格式有误。' }, 400);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return reply({ error: '提交格式有误。' }, 400);
  }

  const data = payload as Record<string, unknown>;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const type = data.contactType;
  const contact = typeof data.contact === 'string' ? data.contact.trim() : '';
  const interests = Array.isArray(data.interests) ? [...new Set(data.interests)] : [];

  if (data.website) return reply({ error: '请正常填写报名信息。' }, 400);
  if (name.length < 1 || name.length > 16 || /[\u0000-\u001f<>]/.test(name)) {
    return reply({ error: '请填写 1–16 字的称呼。' }, 400);
  }
  const validContact = type === 'phone'
    ? /^\+?[0-9][0-9 -]{5,19}$/.test(contact)
    : type === 'wechat' && /^[a-zA-Z][a-zA-Z0-9_-]{4,29}$/.test(contact);
  if (!validContact) {
    return reply({ error: type === 'phone' ? '请填写有效手机号。' : '请填写有效微信号（不是微信昵称）。' }, 400);
  }
  if (!interests.length || interests.some(id => !choices.some(choice => choice.id === id))) {
    return reply({ error: isArchery ? '请选择孩子的年龄段。' : '请至少选择一项想体验的内容。' }, 400);
  }
  if (data.consent !== true) {
    return reply({ error: '请先同意报名信息仅用于本次活动联络。' }, 400);
  }

  const normalized = type === 'phone' ? contact.replace(/[ -]/g, '') : contact.toLowerCase();
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
  const key = 'register:' + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');

  try {
    const now = Date.now();
    const windowCutoff = now - rateWindowMs;
    const rate = await env.DB.prepare(`
      INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1)
      ON CONFLICT(key) DO UPDATE SET
        count = CASE WHEN window_start < ? THEN 1 ELSE count + 1 END,
        window_start = CASE WHEN window_start < ? THEN excluded.window_start ELSE window_start END
      RETURNING count
    `).bind(key, now, windowCutoff, windowCutoff).first<{ count: number }>();
    if ((rate?.count || 0) > maxRequestsPerWindow) {
      return reply({ error: '提交较频繁，请 10 分钟后再试。' }, 429);
    }

    const id = 'AI-' + crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase();
    const token = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
    const createdAt = new Date(now).toISOString();
    const inserted = await env.DB.prepare(`
      INSERT INTO registrations
        (id, event_id, name, contact_type, contact, interests, ticket_token, created_at, consent_version)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?
      WHERE (? IS NULL OR (SELECT COUNT(*) FROM registrations WHERE event_id = ?) < ?)
      ON CONFLICT(event_id, contact_type, contact) DO NOTHING RETURNING id
    `).bind(
      id, activity.id, name, type, normalized, JSON.stringify(interests), token, createdAt, isArchery ? '2026-12-10' : '2026-12-07',
      activity.capacity, activity.id, activity.capacity,
    ).first();

    if (!inserted) {
      const exists = await env.DB.prepare(
        'SELECT id FROM registrations WHERE event_id = ? AND contact_type = ? AND contact = ?',
      ).bind(activity.id, type, normalized).first();
      const duplicateMessage = isArchery ? '该联系方式已报名。' : '该联系方式已报名。请在原报名设备查看邀请函，或联系活动组织方。';
      return reply({
        error: exists ? duplicateMessage : '本次活动名额已满。',
      }, 409);
    }

    return reply({ ticket: { id, name, token, interests, createdAt } }, 201);
  } catch {
    return reply({ error: '报名未能保存，请稍后重试。' }, 503);
  }
}
