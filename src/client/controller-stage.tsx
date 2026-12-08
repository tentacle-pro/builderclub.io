'use client';

import {useEffect, useRef, useState} from 'react';
import type {Angle, mountControllerViewer} from './controller-viewer';

export default function ControllerStage() {
 const host = useRef<HTMLDivElement>(null);
 const viewer = useRef<ReturnType<typeof mountControllerViewer> | null>(null);
 const [mode, setMode] = useState<'gallery' | 'model'>('gallery');
 const [started, setStarted] = useState(false);
 const [ready, setReady] = useState(false);
 const [failed, setFailed] = useState(false);
 const [playing, setPlaying] = useState(false);

 // The static gallery does not download Three.js or start WebGL.
 useEffect(() => {
  if (!started) return;
  let cancelled = false;
  import('./controller-viewer').then(({mountControllerViewer}) => {
   if (cancelled || !host.current) return;
   viewer.current = mountControllerViewer(host.current, () => setPlaying(false));
   setPlaying(viewer.current.isPlaying());
   setReady(true);
  }).catch(() => {
   if (!cancelled) setFailed(true);
  });
  return () => {
   cancelled = true;
   viewer.current?.dispose();
   viewer.current = null;
  };
 }, [started]);

 function explore() {
  setStarted(true);
  setMode('model');
 }
 function showAngle(angle: Angle) {
  viewer.current?.showAngle(angle);
  setPlaying(false);
 }
 function toggleRotation() {
  const next = !playing;
  viewer.current?.setPlaying(next);
  setPlaying(next);
 }

 return (
  <div className={'three-installation view-' + mode}>
   <div ref={host} className="webgl-stage" role="img" aria-label="可拖动360度查看的手柄外观示意"
    style={{visibility: mode === 'model' && ready ? 'visible' : 'hidden'}}/>
   {mode === 'gallery' && (
    <div className="gallery-stage">
     <img src="/portal.webp" width={1086} height={1448} fetchPriority="high"
      alt="手柄穿过折射光门的活动概念视觉"/>
     <span className="gallery-glint"/>
    </div>
   )}
   {mode === 'model' && !ready && (
    <>
     <img className="stage-fallback" src="/controller-cutout.webp" width={1448} height={1086} alt="手柄外观"/>
     <p className="scene-note" role="status">{failed ? '此浏览器暂时无法显示三维模型。' : '正在加载三维模型…'}</p>
    </>
   )}
   <div className="stage-mode">
    <button aria-pressed={mode === 'gallery'} onClick={() => setMode('gallery')}>光影展厅</button>
    <button aria-pressed={mode === 'model'} onClick={explore}>360°旋转探索</button>
   </div>
   {mode === 'model' && ready && (
    <>
     <div className="scene-controls" aria-label="手柄观看角度">
      <button onClick={() => showAngle('front')}>正面</button>
      <button onClick={() => showAngle('side')}>侧面</button>
      <button onClick={() => showAngle('back')}>背面</button>
      <button onClick={toggleRotation}>{playing ? '暂停旋转' : '自动旋转'}</button>
     </div>
     <p className="scene-note">拖动旋转 · 依据实拍制作的外观示意</p>
    </>
   )}
  </div>
 );
}
