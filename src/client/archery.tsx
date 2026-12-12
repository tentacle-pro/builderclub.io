import ArcheryDemo from './archery-demo';
import { useEffect, useState, type FormEvent } from 'react';
import { ageGroups, archery } from '../shared/archery';
import { archeryApiPath } from '../shared/paths';

const deadline = Date.parse(archery.registrationClosesAt);
const dateTime = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const deadlineLabel = dateTime.format(deadline);
const startLabel = dateTime.format(new Date(archery.startsAt));

export default function Archery() {
  const [closed, setClosed] = useState(() => Date.now() >= deadline);
  const [busy, setBusy] = useState(false);
  const [contactType, setContactType] = useState('wechat');
  const [registrationId, setRegistrationId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = '稳在 128｜亲子射箭小游戏工作坊';
    const remaining = deadline - Date.now();
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setClosed(true), remaining);
    return () => window.clearTimeout(timer);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (Date.now() >= deadline) {
      setClosed(true);
      return;
    }
    const form = new FormData(e.currentTarget);
    const ages = form.getAll('ageGroup');
    if (ages.length === 0) {
      setError('请至少选择一个孩子的年龄段。');
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(archeryApiPath + '/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'),
          contactType,
          contact: form.get('contact'),
          interests: ages,
          consent: form.has('consent'),
          website: form.get('website'),
        }),
      });
      const result: { ticket?: { id: string }; error?: string } = await response.json();
      if (response.status === 410) setClosed(true);
      if (!response.ok || !result.ticket) throw new Error(result.error || '报名未保存，请重试。');
      setRegistrationId(result.ticket.id);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : '网络暂时不可用，请稍后重试。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="archery-page">
      <header className="archery-header">
        <a className="archery-brand" href="#top"><span aria-hidden="true">✦</span> AI 超级玩家</a>
        <a className="archery-nav-link" href="#registration">报名信息</a>
      </header>
      <main id="top" className="archery-shell">
        <section className="archery-hero" aria-labelledby="archery-title">
          <div className="archery-intro">
            <p className="archery-kicker">亲子 Vibe Coding 工坊</p>
            <h1 id="archery-title">稳在 <strong>128</strong></h1>
            <p className="archery-lead">和孩子一起做个<br />用手柄玩的射箭小游戏。</p>
            <p>从一条玩法规则开始，和 AI 一起写出第一版，再拿起手柄试一箭。</p>
            <div className="archery-hero-actions">
              <a className="archery-button" href="#registration">{closed ? '查看活动信息' : '家庭报名'}</a>
              <time dateTime={archery.startsAt}>{startLabel} · 周六</time>
            </div>
          </div>
          <img className="archery-hero-image" src="/archery-controller.webp" width="960" height="1200"
            alt="双手握着手柄，屏幕里是一座紫色霓虹射箭场" fetchPriority="high" />
        </section>

        <div className="archery-facts">
          <div><strong>左摇杆</strong><span>开弓前瞄准</span></div>
          <div><strong>右扳机</strong><span>控制开弓力度</span></div>
          <div><strong>松手时机</strong><span>拉弓太久，准星会晃</span></div>
        </div>

        <ArcheryDemo />

        <section className="archery-registration" id="registration" aria-labelledby="registration-title">
          <div>
            <h2 id="registration-title">家庭报名</h2>
            <p>由家长填写。同一家庭带多位孩子，可以勾选多个年龄段。</p>
            <dl>
              <div><dt>开场时间</dt><dd><time dateTime={archery.startsAt}>2026 年 {startLabel}（周六，北京时间）</time></dd></div>
              <div><dt>活动地点</dt><dd>{archery.venue}</dd></div>
              <div><dt>报名截止</dt><dd><time dateTime={archery.registrationClosesAt}>{deadlineLabel}（北京时间）</time></dd></div>
            </dl>
          </div>
          {registrationId ? (
            <div className="archery-form" role="status">
              <h3>报名成功</h3>
              <p>报名编号 <strong>{registrationId}</strong></p>
              <p>请留意你填写的联系方式，活动安排将通过该方式通知。</p>
            </div>
          ) : closed ? (
            <div className="archery-form" role="status"><h3>报名已截止</h3></div>
          ) : (
            <form className="archery-form" onSubmit={submit}>
              <label htmlFor="guardian-name">家长称呼</label>
              <input id="guardian-name" name="name" autoComplete="nickname" maxLength={16} required />

              <fieldset>
                <legend>联系方式</legend>
                <div className="archery-choices">
                  <label><input type="radio" name="contactType" checked={contactType === 'wechat'}
                    onChange={() => setContactType('wechat')} />微信</label>
                  <label><input type="radio" name="contactType" checked={contactType === 'phone'}
                    onChange={() => setContactType('phone')} />手机号</label>
                </div>
              </fieldset>
              <label className="sr-only" htmlFor="guardian-contact">{contactType === 'phone' ? '家长手机号' : '家长微信号'}</label>
              <input key={contactType} id="guardian-contact" name="contact"
                type={contactType === 'phone' ? 'tel' : 'text'} maxLength={30}
                autoComplete={contactType === 'phone' ? 'tel' : 'off'}
                placeholder={contactType === 'phone' ? '请输入手机号' : '请输入微信号，非微信昵称'} required />

              <fieldset>
                <legend>孩子年龄段</legend>
                <div className="archery-choices">
                  {ageGroups.map(group => (
                    <label key={group.id}><input name="ageGroup" type="checkbox" value={group.id} />{group.name}</label>
                  ))}
                </div>
              </fieldset>
              <label className="archery-consent">
                <input name="consent" type="checkbox" required />
                <span>同意将家长称呼、联系方式和孩子年龄段用于本次报名、联络及工作坊安排。</span>
              </label>
              <label hidden>网站<input name="website" tabIndex={-1} autoComplete="off" /></label>
              {error && <p className="archery-error" role="alert">{error}</p>}
              <button className="archery-button" type="submit" disabled={busy}>{busy ? '正在提交…' : '提交报名'}</button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
