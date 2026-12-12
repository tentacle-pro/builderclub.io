import { useEffect, useRef, useState } from 'react';

const defaults = {
  target: { sweepMs: 4600, scale: 1, hitRatio: 0.42 },
  arrow: { flightMs: 220 },
  score: { hit: 10 },
};
const examples = [
  { title: '靶子快一点', prompt: '让靶子左右移动的速度变成两倍。', path: 'target.sweepMs', value: 2300 },
  { title: '靶子小一点', prompt: '把靶子缩小到原来的 70%。', path: 'target.scale', value: 0.7 },
  { title: '命中加 20 分', prompt: '每次命中都加 20 分。', path: 'score.hit', value: 20 },
];
const fields = [
  ['target', 'sweepMs', 500, 12000],
  ['target', 'scale', 0.35, 1.4],
  ['target', 'hitRatio', 0.1, 1],
  ['arrow', 'flightMs', 80, 1500],
  ['score', 'hit', 1, 100],
] as const;
const stringify = (rules: typeof defaults) => JSON.stringify(rules, null, 2);
const logic = `// 箭到达时，检查靶心离准星有多远。
const distance = Math.abs(targetCenter - aimCenter);
const hit = distance <= targetRadius * rules.target.hitRatio;

if (hit) {
  score += rules.score.hit;
}`;

function exampleRules(index: number) {
  const rules = structuredClone(defaults);
  const value = examples[index].value;
  if (index === 0) rules.target.sweepMs = value;
  if (index === 1) rules.target.scale = value;
  if (index === 2) rules.score.hit = value;
  return rules;
}

export default function ArcheryDemo() {
  const [rules, setRules] = useState(() => exampleRules(0));
  const [draft, setDraft] = useState(() => stringify(exampleRules(0)));
  const [example, setExample] = useState<number | null>(0);
  const [showLogic, setShowLogic] = useState(false);
  const [score, setScore] = useState(0);
  const [logs, setLogs] = useState(['已应用指令示例 · 靶子每 2.30 秒往返一次']);
  const [error, setError] = useState('');
  const [flying, setFlying] = useState(false);
  const [result, setResult] = useState('');
  const target = useRef<HTMLDivElement>(null);
  const aim = useRef<HTMLDivElement>(null);
  const shot = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(shot.current), []);

  const changes = fields.flatMap(([group, key]) => {
    const original = Reflect.get(defaults[group], key);
    const current = Reflect.get(rules[group], key);
    return original === current ? [] : [{ path: group + '.' + key, original, current }];
  });

  function log(message: string) {
    setLogs(previous => [message, ...previous].slice(0, 3));
  }

  function apply(next: typeof defaults, message: string) {
    window.clearTimeout(shot.current);
    setFlying(false);
    setResult('');
    setRules(next);
    setDraft(stringify(next));
    setError('');
    log(message);
  }

  function run() {
    try {
      const next = JSON.parse(draft) as typeof defaults;
      for (const [group, key, min, max] of fields) {
        const value = next?.[group] && Reflect.get(next[group], key);
        if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
          setError(`${group}.${key} 必须在 ${min}–${max} 之间。`);
          return;
        }
      }
      apply(next, '已运行规则，可以试射。');
    } catch {
      setError('规则需要有效的 JSON。请检查引号、逗号和括号。');
    }
  }

  function fire() {
    if (flying) return;
    setFlying(true);
    setResult('');
    shot.current = window.setTimeout(() => {
      const mark = aim.current?.getBoundingClientRect();
      const disk = target.current?.getBoundingClientRect();
      if (!mark || !disk) return;
      const distance = Math.abs(disk.x + disk.width / 2 - (mark.x + mark.width / 2));
      const hit = distance <= disk.width / 2 * rules.target.hitRatio;
      if (hit) setScore(previous => previous + rules.score.hit);
      const message = hit ? `命中！+${rules.score.hit} 分` : '这一箭偏了，再试一次。';
      setFlying(false);
      setResult(message);
      log(message);
    }, rules.arrow.flightMs);
  }

  return (
    <section className="archery-demo" aria-labelledby="archery-demo-title">
      <p className="demo-eyebrow">亲子 AI Coding</p>
      <h2 id="archery-demo-title">改一句，跑一遍，试一箭。</h2>
      <p className="demo-description">选一句想对 AI 说的指令，看看哪一行规则变了。也可以直接改规则，点「运行规则」再试射。</p>
      <div className="demo-grid">
        <div className="demo-panel">
          <h3 className="demo-bar">给 AI 的示例指令</h3>
          <div className="demo-examples">
            <div className="demo-buttons">
              {examples.map((item, index) => (
                <button key={item.path} type="button" aria-pressed={index === example} onClick={() => {
                  setExample(index);
                  setShowLogic(false);
                  apply(exampleRules(index), `已应用指令示例 · ${item.title}`);
                }}>{item.title}</button>
              ))}
            </div>
            <blockquote>{example === null ? '选择一个示例，或直接编辑下方的规则。' : `「${examples[example].prompt}」`}</blockquote>
          </div>
          <div className="demo-bar demo-code-nav">
            <div className="demo-buttons">
              <button type="button" aria-pressed={!showLogic} onClick={() => setShowLogic(false)}>规则 JSON</button>
              <button type="button" aria-pressed={showLogic} onClick={() => setShowLogic(true)}>游戏逻辑 JS</button>
            </div>
            <span>{draft === stringify(rules) ? '规则已运行' : '规则待运行'}</span>
          </div>
          {showLogic ? <pre className="demo-editor">{logic}</pre> : (
            <textarea aria-label="规则 JSON 编辑器" className="demo-editor" value={draft} wrap="off" spellCheck={false}
              onChange={e => { setDraft(e.target.value); setError(''); setExample(null); }} />
          )}
          <div className="demo-actions demo-buttons">
            <button className="demo-primary" type="button" onClick={run}>运行规则</button>
            <button type="button" onClick={() => {
              setExample(null);
              setShowLogic(false);
              setScore(0);
              apply(defaults, '已恢复默认规则。');
            }}>恢复默认</button>
          </div>
          {error && <p className="demo-error" role="alert">{error}</p>}
          <div className="demo-changes">
            <strong>本次改动</strong>
            {changes.length ? changes.map(change => (
              <div key={change.path}><code>{change.path}</code><del>{change.original}</del><span aria-hidden="true">→</span><ins>{change.current}</ins></div>
            )) : <p>当前使用默认规则。</p>}
          </div>
        </div>
        <div className="demo-panel">
          <h3 className="demo-bar demo-preview-title">游戏预览 <span>得分 {score}</span></h3>
          <div className="demo-arena" aria-hidden="true">
            <div className="demo-target-track" style={{animationDuration: rules.target.sweepMs + 'ms'}}>
              <div className="demo-target" ref={target} style={{transform: `scale(${rules.target.scale})`}} />
            </div>
            <div className={flying ? 'demo-crosshair demo-firing' : 'demo-crosshair'} ref={aim} />
          </div>
          <div className="demo-actions demo-shoot">
            <span role="status">{result || '靶子快到准星时，点「试射」。'}</span>
            <button className="demo-primary" type="button" disabled={flying} onClick={fire}>试射</button>
          </div>
          <h3 className="demo-bar">运行记录</h3>
          <ul className="demo-log">{logs.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
