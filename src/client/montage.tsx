'use client';

import {useEffect, useRef, useState} from 'react';

const shots = [
 {
  src: '/scenes/signal.webp',
  alt: '手柄按键发出的光信号沿亚克力轨道连接屏幕、声波和台灯',
  tag: '一个按键',
  title: ['按一下，', '还能发生什么？'],
  body: '一次熟悉的按键，可以连到游戏、电脑，也可以连到桌边的灯。',
 },
 {
  src: '/scenes/hands.webp',
  alt: '侧光下玩家转动手柄，手指正摸到肩键',
  tag: '上手试试',
  title: ['摇杆和按键，', '也能帮你做日常操作。'],
  body: '试试控制电脑、语音办公，或者用手柄给大屏翻页。',
 },
 {
  src: '/scenes/collective.webp',
  alt: '两位创客看见自己刚刚调试的测试灯亮起',
  tag: '一起做点什么',
  title: ['带一个点子，', '来和其他玩家聊聊。'],
  body: '从自主开发模块到智能家居，看看一个小想法能接上什么。',
 },
];

export default function Montage() {
 const root = useRef<HTMLElement>(null);
 const [frame, setFrame] = useState(0);
 const [progress, setProgress] = useState(0);

 useEffect(() => {
  let raf = 0;
  const update = () => {
   cancelAnimationFrame(raf);
   raf = requestAnimationFrame(() => {
    const bounds = root.current?.getBoundingClientRect();
    if (!bounds || bounds.height <= innerHeight) return;
    const p = Math.max(0, Math.min(1, -bounds.top / (bounds.height - innerHeight)));
    setProgress(p);
    setFrame(Math.min(shots.length - 1, Math.floor(p * shots.length)));
   });
  };
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', update);
  update();
  return () => {
   removeEventListener('scroll', update);
   removeEventListener('resize', update);
   cancelAnimationFrame(raf);
  };
 }, []);

 const shot = shots[frame];
 function goToFrame(index: number) {
  const bounds = root.current?.getBoundingClientRect();
  if (!bounds) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || bounds.height <= innerHeight) {
   setFrame(index);
   setProgress(index / shots.length);
   return;
  }
  window.scrollTo({
   top: scrollY + bounds.top + (bounds.height - innerHeight) * ((index + .25) / shots.length),
   behavior: 'smooth',
  });
 }

 return (
  <section className="montage-section" ref={root} aria-label="探索按键如何连接不同场景">
   <div className="montage-sticky">
    <div className="film-visual">
     {shots.map((item, index) => (
      <img key={item.src} src={item.src} alt={item.alt} aria-hidden={index !== frame}
       className={index === frame ? 'on' : ''} loading="lazy" decoding="async"/>
     ))}
     <span className="film-corner top-left"/><span className="film-corner bottom-right"/>
    </div>
    <div className="film-copy">
     <p className="eyebrow">{shot.tag}</p>
     <h2>{shot.title.map(line => <span key={line}>{line}<br/></span>)}</h2>
     <p>{shot.body}</p>
     <div className="film-track" aria-hidden="true"><i style={{width: (progress * 100) + '%'}}/></div>
     <div className="film-tabs">
      {shots.map((item, index) => (
       <button key={item.src} aria-pressed={index === frame} onClick={() => goToFrame(index)}>{item.tag}</button>
      ))}
     </div>
    </div>
    <span className="montage-caption">继续滑动，切换视角</span>
   </div>
  </section>
 );
}
