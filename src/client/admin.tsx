import { apiPath, archeryAdminPath, archeryApiPath, archeryPath, eventPath } from '../shared/paths';
import {useState} from 'react';
import { ageGroups } from '../shared/archery';
import {modes} from '../shared/event';
type Row={id:string;name:string;contact_type:string;contact:string;interests:string;created_at:string};
export default function Admin(){
 const isArchery = window.location.pathname === archeryAdminPath;
 const activityApiPath = isArchery ? archeryApiPath : apiPath;
 const choices = isArchery ? ageGroups : modes;
 const choiceLabel = isArchery ? '孩子年龄段' : '兴趣';
 const [key,setKey]=useState(''),[rows,setRows]=useState<Row[]|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function load(){setError('');setBusy(true);try{const r=await fetch(activityApiPath + '/admin',{headers:{Authorization:'Bearer '+key}});const d=await r.json() as {error?:string;rows?:Row[]};if(!r.ok||!d.rows)throw new Error(d.error||'读取失败');setRows(d.rows)}catch(e){setRows(null);setError(e instanceof Error?e.message:'读取失败')}finally{setBusy(false)}}
 const names=(s:string)=>JSON.parse(s).map((id:string)=>choices.find(m=>m.id===id)?.name||id).join('、');
 function csv(){const cell=(v:string)=>'"'+(/^[=+@\-\t\r\n]/.test(v)?"'"+v:v).replaceAll('"','""')+'"';const lines=[['编号','称呼','联系方式类型','联系方式',choiceLabel,'报名时间'],...(rows||[]).map(r=>[r.id,r.name,r.contact_type==='phone'?'手机':'微信',r.contact,names(r.interests),new Date(r.created_at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})])];const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(l=>l.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=isArchery?'射箭工作坊_报名名单.csv':'AI超级玩家_报名名单.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <main className="admin"><a href={isArchery ? archeryPath : eventPath}>返回活动页面</a><h1 style={{fontSize:38,margin:'30px 0'}}>{isArchery ? '射箭工作坊报名名单' : '活动报名名单'}</h1><p>名单仅供本次活动联络与现场安排使用。</p><form onSubmit={e=>{e.preventDefault();load()}}><label htmlFor="key">管理口令</label><br/><input id="key" type="password" value={key} onChange={e=>setKey(e.target.value)} required autoComplete="off"/><br/><button className="primary" disabled={busy}>{busy?'读取中…':'查看名单'}</button></form>{error&&<p className="error">{error}</p>}{rows&&<><p>已收到 {rows.length} 份报名</p><button className="primary" onClick={csv}>导出CSV</button><button className="text-button" onClick={()=>{setRows(null);setKey('')}}>清空本页名单</button><div className="table-scroll"><table><thead><tr>{['编号','称呼','联系方式',choiceLabel,'报名时间'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.id}</td><td>{r.name}</td><td>{r.contact_type==='phone'?'手机':'微信'}：{r.contact}</td><td>{names(r.interests)}</td><td>{new Date(r.created_at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})}</td></tr>)}</tbody></table></div></>}</main>
}
