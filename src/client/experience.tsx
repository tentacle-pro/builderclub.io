import { apiPath } from '../shared/paths';
import {useEffect,useState, type FormEvent} from 'react';
import ControllerStage from './controller-stage';
import Montage from './montage';
import {event,modes} from '../shared/event';
import {saveArtwork,type Ticket} from './artwork';
function Icon({name}:{name:string}){return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{name==='game'?<><path d="M9 10h14c5 0 8 15 4 15-2 0-5-5-7-5h-8c-2 0-5 5-7 5-4 0-1-15 4-15Z"/><path d="M10 12v8M6 16h8M22 14h1M25 18h1"/></>:name==='cursor'?<path d="m7 4 19 14-10 1-4 9Z"/>:name==='voice'?<><rect x="12" y="3" width="8" height="17" rx="4"/><path d="M7 14v3a9 9 0 0 0 18 0v-3M16 26v4M11 30h10"/></>:name==='screen'?<><rect x="3" y="4" width="26" height="19" rx="2"/><path d="M16 23v6M9 29h14M10 11h12M10 16h8"/></>:<><path d="m3 15 13-11 13 11M7 12v16h18V12M13 28v-9h6v9"/></>}</svg>}
const registrationDeadline = new Intl.DateTimeFormat('zh-CN', {
  timeZone: event.timezone,
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
}).format(new Date(event.registrationClosesAt));

const modeScenes: Record<(typeof modes)[number]['id'], {src: string; alt: string}> = {
 game: {src: 'game', alt: '玩家拨动手柄摇杆，浏览器里的小赛车驶过弯道'},
 computer: {src: 'desktop', alt: '用手柄操控电脑，屏幕光标正选中一个窗口'},
 voice: {src: 'voice', alt: '玩家开口说话，笔记本上显示声波和文档'},
 screen: {src: 'slides', alt: '讲者手持手柄，为现场观众切换投影片'},
 home: {src: 'maker-module', alt: '创客在工作台调试开发板，桌上的智能灯亮起'},
};
export default function Experience(){
 const [active,setActive]=useState(0),[interests,setInterests]=useState<string[]>([]),[contactType,setContactType]=useState('wechat'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[ticket,setTicket]=useState<Ticket|null>(null),[showTicket,setShowTicket]=useState(false),[art,setArt]=useState(''),[artKind,setArtKind]=useState<'poster'|'invitation'>('invitation'),[preview,setPreview]=useState(false);
 useEffect(()=>{const token=new URLSearchParams(location.hash.slice(1)).get('ticket')||(()=>{try{return localStorage.getItem('ai-player-ticket')}catch{return null}})();if(token)fetch(apiPath + '/ticket?token='+encodeURIComponent(token)).then(r=>r.json() as Promise<{ticket?:Ticket}>).then(d=>{if(d.ticket){setTicket(d.ticket);if(location.hash.includes('ticket='))setShowTicket(true)}}).catch(()=>{});},[]);
 const toggle=(id:string)=>setInterests(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setError('');if(!interests.length){setError('请至少选择一项想体验的内容。');return}const f=new FormData(e.currentTarget);setBusy(true);try{const r=await fetch(apiPath + '/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.get('name'),contactType,contact:f.get('contact'),interests,consent:f.get('consent')==='on',website:f.get('website')})});const d=await r.json() as {error?:string;ticket?:Ticket};if(!r.ok||!d.ticket)throw new Error(d.error||'报名未保存，请重试。');setTicket(d.ticket);try{localStorage.setItem('ai-player-ticket',d.ticket.token)}catch{};setPreview(false);setShowTicket(true);setArt('');}catch(e){setError(e instanceof Error?e.message:'网络暂时不可用，请稍后重试。')}finally{setBusy(false)}}
 async function exportArt(kind:'poster'|'invitation'){setBusy(true);setError('');try{setArt(await saveArtwork(kind,preview?undefined:ticket||undefined));setArtKind(kind);if(kind==='poster')setShowTicket(true)}catch{setError('图片生成未完成，请稍后重试。')}finally{setBusy(false)}}
 useEffect(()=>{if(!showTicket)return;const before=document.activeElement as HTMLElement|null;const old=document.body.style.overflow;document.body.style.overflow='hidden';const close=document.querySelector<HTMLButtonElement>('.close');close?.focus();const handler=(e:KeyboardEvent)=>{if(e.key==='Escape'){setShowTicket(false);return}if(e.key==='Tab'){const nodes=Array.from(document.querySelectorAll<HTMLElement>('.modal button:not(:disabled),.modal a[href]'));const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};document.addEventListener('keydown',handler);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',handler);before?.focus()}},[showTicket,art]);
 const registrationOpen = event.registrationOpen && Date.now() < Date.parse(event.registrationClosesAt);
 const selected=modes[active];
 const scene=modeScenes[selected.id];
 return <><header className="topbar"><a className="brand" href="#top"><span className="brand-mark">AI<span>✳</span></span><span>超级玩家<small>新奇体验日</small></span></a><nav><a href="#explore">探索玩法</a><a href="#register">活动信息</a></nav><a className="small-cta" href="#register">领取玩家席位</a></header>
 <main id="top"><section className="hero"><div className="hero-heading"><p className="eyebrow">AI超级玩家 · 线下新奇体验日</p><h1>想象不到的<br/><em>手柄。</em></h1><p className="hero-desc">游戏，只是开始。<br/>这一次，把你的好奇心带到现场。</p><a className="primary" href="#register">报名 · 领取专属邀请函</a></div><div className="hero-showcase"><div className="stage-word" aria-hidden="true">PLAY<br/><span>BEYOND.</span></div><ControllerStage/><div className="spec-label"><b>一只手柄 / 五种打开方式</b><span>从会玩，到会用，再到会创造</span></div></div><div className="event-strip"><div className="date-block"><b>12.11</b><span>FRIDAY / 周五</span></div><div><span>开放体验</span><b>14:00—17:00</b></div><div className="venue-block"><span>北京 · 朝阳</span><b>万利中心A座101</b><span>铜领科创中心</span></div><div className="event-seal" aria-hidden="true">LET'S<br/>PLAY ✳</div></div></section>
 <section className="intro-video" aria-labelledby="intro-video-title">
   <h2 id="intro-video-title">活动短片</h2>
   <video
     aria-labelledby="intro-video-title"
     controls
     playsInline
     preload="none"
     poster="/play-lab.webp"
     width={1920}
     height={1080}
   >
     <source src="/intro_short.mp4" type="video/mp4" />
     <a href="/intro_short.mp4">打开活动短片</a>
   </video>
 </section>
 <Montage/>
 <section className="playground" id="explore"><div className="section-title"><p className="eyebrow">从会玩，到会用，再到会创造</p><h2>你想先解锁哪一种？</h2><p>五项现场演示，打开手柄的更多可能。</p></div><div className="mode-tabs" role="tablist" aria-label="选择体验项目">{modes.map((m,i)=><button key={m.id} id={'tab-'+m.id} aria-selected={i===active} role="tab" aria-controls="mode-panel" onClick={()=>setActive(i)}><Icon name={m.icon}/>{m.name}</button>)}</div><div className={'mode-panel mode-'+selected.id} id="mode-panel" role="tabpanel" aria-labelledby={'tab-'+selected.id}><div><span className="mode-label">{selected.name}</span><h3>{selected.tag}</h3><p>{selected.detail}</p><button className="text-button" onClick={()=>{if(!interests.includes(selected.id))toggle(selected.id);document.getElementById('register')?.scrollIntoView({behavior:'smooth'})}}>我想体验这个</button></div><figure className="mode-scene">
  <img key={scene.src} src={'/scenes/'+scene.src+'.webp'} alt={scene.alt} width={1100} height={825} loading={active===0?'lazy':'eager'} decoding="async"/>
  <figcaption>场景示意</figcaption>
 </figure></div><p className="scope-note">以上为活动团队配置的现场演示，包含软件适配与自主开发模块。</p></section>
 <section className="invitation-editorial"><div className="invite-art-object" aria-hidden="true"><div className="mini-pass"><div className="lanyard"/><span>PLAYER ACCESS</span><div className="foil-mark">AI手柄</div><h3>超级玩家<br/>专属邀请函</h3><div className="mini-pass-bottom">12.11 / BEIJING<br/>YOUR NEXT POSSIBILITY</div></div></div><div><p className="eyebrow">给好奇心，一张入场凭证</p><h2>下一位玩家，<br/>值得被郑重邀请。</h2><p>报名后，你将收到一张专属数字邀请函。<br/>写着你的名字，带着你的玩家编号。<br/>到现场，把想法变成一次新的体验。</p><button className="text-button" onClick={()=>{setPreview(true);setShowTicket(true);setArt('')}}>打开邀请函预览</button></div></section>
 <section className="registration" id="register"><div className="registration-intro"><p className="eyebrow">下一位超级玩家，就是你</p><h2>留个名字，<br/><em>一起开玩。</em></h2><dl><div><dt>时间</dt><dd>2026年12月11日（周五）14:00–17:00</dd></div><div><dt>报名截止</dt><dd>{registrationDeadline}（北京时间）</dd></div><div><dt>地点</dt><dd>{event.venue||'具体地点即将公布'}</dd></div>{event.host&&<div><dt>主办</dt><dd>{event.host}</dd></div>}{event.fee&&<div><dt>费用</dt><dd>{event.fee}</dd></div>}{event.capacity&&<div><dt>名额</dt><dd>{event.capacity}人</dd></div>}</dl><div className="invitation-teaser"><span>✳</span><p>报名成功，即获专属邀请函<br/><small>姓名 · 唯一编号 · 活动信息 · 一键保存</small></p></div><button className="text-button" onClick={()=>{setPreview(true);setShowTicket(true);setArt('')}}>预览玩家邀请函</button></div><form onSubmit={submit} className="signup"><div className="form-heading"><h3>报名新奇体验日</h3><span>{registrationOpen?'报名开放':'报名已关闭'}</span></div>{!registrationOpen&&<p className="notice">现在可浏览体验内容与邀请函样式。</p>}<label htmlFor="name">怎么称呼你</label><input id="name" name="name" autoComplete="nickname" placeholder="昵称或姓名（最多16字）" required maxLength={16}/><fieldset className="contact-choice"><legend>留下一个联系方式</legend><label><input type="radio" name="contactType" checked={contactType==='wechat'} onChange={()=>setContactType('wechat')}/>微信</label><label><input type="radio" name="contactType" checked={contactType==='phone'} onChange={()=>setContactType('phone')}/>手机号</label></fieldset><label className="sr-only" htmlFor="contact">{contactType==='wechat'?'微信号':'手机号'}</label><input key={contactType} id="contact" name="contact" type={contactType==='phone'?'tel':'text'} autoComplete={contactType==='phone'?'tel':'off'} maxLength={30} required placeholder={contactType==='wechat'?'填写微信号，不是昵称':'填写手机号'}/><fieldset className="interests"><legend>最想体验什么 <span>可多选</span></legend>{modes.map(m=><label className={interests.includes(m.id)?'chosen':''} key={m.id}><input type="checkbox" checked={interests.includes(m.id)} onChange={()=>toggle(m.id)}/>{m.name}</label>)}</fieldset><label className="consent"><input name="consent" type="checkbox" required/><span>同意将称呼、联系方式和体验兴趣用于本次活动报名、联络与现场安排，不公开展示联系方式。</span></label><div className="honeypot" aria-hidden="true"><label>网站<input name="website" tabIndex={-1} autoComplete="off"/></label></div>{error&&<p className="error" role="alert">{error}</p>}<button className="primary submit" disabled={busy||!registrationOpen} type="submit">{busy?'正在保存…':registrationOpen?'提交报名 · 领取邀请函':'报名已关闭'}</button>{ticket&&<button type="button" className="text-button" onClick={()=>{setPreview(false);setArt('');setShowTicket(true)}}>查看我的邀请函</button>}</form></section>
 <footer><span>AI超级玩家 · 想象不到的手柄</span><span>新奇体验日 / 2026.12.11</span><button onClick={()=>exportArt('poster')}>查看活动海报</button></footer></main>
 <div className="mobile-dock"><div><b>12.11 · 14:00–17:00</b><span>想象不到的手柄</span></div><a className="primary" href="#register">报名体验</a></div>
 {showTicket&&<div className="modal" role="dialog" aria-modal="true" aria-label={artKind==='poster'&&art?'活动海报':'专属玩家邀请函'} onClick={e=>{if(e.target===e.currentTarget)setShowTicket(false)}}><div className="modal-box"><button className="close" aria-label="关闭邀请函" onClick={()=>{setShowTicket(false);setArt('')}}>×</button>{art?<><img className="exported-art" src={art} alt={artKind==='poster'?'3:4活动海报':'9:16专属邀请函'}/><a className="primary" href={art} download={artKind==='poster'?'AI超级玩家_活动海报.png':'AI超级玩家_专属邀请函.png'}>保存图片</a><p className="save-note">微信中可长按上方图片保存到相册</p></>:<><div className="ticket-card"><div className="ticket-kicker">PLAYER ACCESS<span>{preview?'PREVIEW':'INVITATION'}</span></div><div className="pass-foil"><span>AI手柄</span></div><p className="ticket-label">{preview?'专属邀请函 · 样式预览':'欢迎成为这一次的超级玩家'}</p><h2>玩家，请入场。</h2><div className="ticket-name">{preview?'未来玩家':ticket?.name}</div><p className="pass-message">你的好奇心，就是入场装备。</p><div className="ticket-event"><b>12月11日 · 周五</b><strong>14:00—17:00</strong><span>北京市朝阳区万利中心A座101<br/>（铜领科创中心）</span></div><div className="ticket-number"><span>{preview?'样式预览 · 非有效凭证':'专属玩家编号'}</span><b>{preview?'PREVIEW':ticket?.id}</b></div><div className="ticket-sign">AI超级玩家 · 想象不到的手柄</div></div><button className="primary" onClick={()=>exportArt('invitation')} disabled={busy}>{busy?'正在制作图片…':'保存专属邀请函'}</button></>}{error&&<p className="error">{error}</p>}</div></div>}
 </>;
}
