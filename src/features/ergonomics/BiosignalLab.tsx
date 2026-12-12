import { useMemo, useState } from 'react'

// 서술형 개념을 손으로 확인하는 체험입니다. 숫자와 신호는 모두 이해를 위한 예시 데이터입니다.
const fmt = (value: number, digits = 1) => Number.isFinite(value) ? value.toFixed(digits) : '-'
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length
const sd = (values: number[]) => { const m = mean(values); return Math.sqrt(values.reduce((s, v) => s + (v - m) ** 2, 0) / (values.length - 1)) }

function Toggle<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (value: T) => void }) {
  return <div className="ergo-toggle">{options.map(([id, label]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>)}</div>
}

const rrSets = {
  relax: [820, 870, 845, 900, 860, 880, 810, 835, 790, 850, 870, 815],
  stress: [645, 655, 640, 660, 650, 662, 648, 655, 640, 652, 646, 658],
}

function HrvLab() {
  const [state, setState] = useState<'relax' | 'stress'>('relax')
  const rr = rrSets[state]
  const diffs = rr.slice(1).map((v, i) => v - rr[i]!)
  const sdnn = sd(rr), rmssd = Math.sqrt(mean(diffs.map(d => d * d)))
  const nn50 = diffs.filter(d => Math.abs(d) > 50).length, pnn50 = nn50 / rr.length * 100
  const max = 950, min = 550, w = 560, h = 150, bw = w / rr.length
  return <>
    <h3>RR 간격 12개로 시간 영역 지표 계산하기</h3>
    <Toggle value={state} onChange={setState} options={[['relax', '이완 상태 (예시)'], ['stress', '스트레스 상태 (예시)']]} />
    <svg className="ergo-chart" viewBox={`0 0 ${w} ${h + 26}`} role="img" aria-label="RR 간격 막대 그래프">
      {rr.map((v, i) => { const y = h - (v - min) / (max - min) * h, big = i > 0 && Math.abs(diffs[i - 1]!) > 50; return <g key={i}><rect x={i * bw + 6} y={y} width={bw - 12} height={h - y} rx="4" className={big ? 'hot' : ''} /><text x={i * bw + bw / 2} y={h + 16} textAnchor="middle">{v}</text></g> })}
    </svg>
    <p className="ergo-small">진한 막대: 직전 간격과의 차이가 50ms를 넘는 박동 (NN50에 포함)</p>
    <div className="ergo-metrics">
      <div><span>평균 NN</span><strong>{fmt(mean(rr), 0)} ms</strong></div>
      <div><span>SDNN · 전체 활동</span><strong>{fmt(sdnn)} ms</strong></div>
      <div><span>RMSSD · 부교감</span><strong>{fmt(rmssd)} ms</strong></div>
      <div><span>NN50</span><strong>{nn50}회</strong></div>
      <div><span>pNN50</span><strong>{fmt(pnn50)}%</strong></div>
    </div>
    <p className="ergo-result" aria-live="polite">{state === 'relax' ? '간격이 들쭉날쭉 → 변이도가 높음. 부교감신경이 우세한 이완 상태로 해석합니다.' : '간격이 짧고(심박수 ↑) 일정 → 변이도가 낮음. 교감신경이 우세한 스트레스 상태로 해석합니다.'}</p>
    <p className="ergo-small">pNN50 = NN50 ÷ 전체 NN 간격 수 (강의 정의). RMSSD = √(연속 차이²의 평균)</p>
  </>
}

const edaArtifacts = {
  move: ['신체 움직임', '움직이는 순간 짧고 날카로운 변화가 생깁니다.'],
  breath: ['심호흡', '자극이 없어도 SCR처럼 보이는 변화가 생깁니다 → 호흡을 함께 기록합니다.'],
  detach: ['전극 분리·압력', '전극이 떨어지거나 눌리면 신호가 끊기거나 튑니다. 과도한 땀도 전극을 분리시킬 수 있습니다.'],
  heat: ['높은 주변 온도', '기본 수준(Tonic)이 전체적으로 올라갑니다. 습도 증가는 반대 효과를 낼 수 있습니다.'],
} as const
type EdaArtifact = keyof typeof edaArtifacts

function EdaLab() {
  const [on, setOn] = useState<EdaArtifact[]>([])
  const w = 560, h = 150, n = 140
  const points = useMemo(() => Array.from({ length: n }, (_, i) => {
    const scr = (t0: number, a: number) => i > t0 ? a * (Math.exp(-(i - t0) / 14) - Math.exp(-(i - t0) / 3)) : 0
    let v = 2 + i / n * 0.8 + scr(25, 2.2) + scr(80, 1.6)
    if (on.includes('heat')) v += 1.2
    if (on.includes('breath')) v += scr(110, 1.4)
    if (on.includes('move')) v += i === 55 ? 2.4 : i === 56 ? -1.6 : 0
    if (on.includes('detach') && i >= 95 && i < 102) v = 0.3
    return v
  }), [on])
  const path = points.map((v, i) => `${i ? 'L' : 'M'}${(i / (n - 1) * w).toFixed(1)},${(h - v / 6 * h).toFixed(1)}`).join(' ')
  const tonic = Array.from({ length: n }, (_, i) => `${i ? 'L' : 'M'}${(i / (n - 1) * w).toFixed(1)},${(h - ((2 + i / n * 0.8 + (on.includes('heat') ? 1.2 : 0)) / 6) * h).toFixed(1)}`).join(' ')
  const toggle = (id: EdaArtifact) => setOn(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id])
  return <>
    <h3>Phasic과 Tonic, 그리고 아티팩트</h3>
    <svg className="ergo-chart" viewBox={`0 0 ${w} ${h + 20}`} role="img" aria-label="피부전도도 예시 신호">
      <path d={tonic} className="dash" /><path d={path} className="line" />
      {[25, 80].map(t => <g key={t}><line x1={t / (n - 1) * w} x2={t / (n - 1) * w} y1="0" y2={h} className="mark" /><text x={t / (n - 1) * w + 4} y="12">자극</text></g>)}
      <text x="4" y={h + 16}>점선 = Tonic(SCL, 느린 기본 수준) · 봉우리 = Phasic(SCR, 자극 직후 빠른 반응)</text>
    </svg>
    <p className="ergo-small">아티팩트를 켜서 신호가 어떻게 오염되는지 확인하세요.</p>
    <div className="ergo-toggle">{(Object.keys(edaArtifacts) as EdaArtifact[]).map(id => <button key={id} type="button" aria-pressed={on.includes(id)} onClick={() => toggle(id)}>{edaArtifacts[id][0]}</button>)}</div>
    <div className="ergo-result" aria-live="polite">{on.length ? on.map(id => <p key={id}><strong>{edaArtifacts[id][0]}</strong> · {edaArtifacts[id][1]}</p>) : <p>깨끗한 신호: 자극 두 번에 SCR이 나타나고, 기본 수준은 천천히 변합니다.</p>}</div>
  </>
}

const people = [
  { name: 'A', mvc: 520 },
  { name: 'B', mvc: 260 },
]

function MvcLab() {
  const [percent, setPercent] = useState(30)
  return <>
    <h3>같은 강도라도 원시 진폭은 다르다</h3>
    <p>A와 B가 각자 최대 힘의 <strong>{percent}%</strong>로 같은 동작을 했다고 가정합니다. (RMS 단위 μV, 예시 값)</p>
    <label className="ergo-range" htmlFor="mvc-percent">상대 강도 <input id="mvc-percent" type="range" min="5" max="100" value={percent} onChange={e => setPercent(Number(e.target.value))} /></label>
    <div className="ergo-mvc">{people.map(p => { const raw = p.mvc * percent / 100; return <div key={p.name}>
      <strong>참가자 {p.name}</strong>
      <span>MVC 측정값 <b>{p.mvc} μV</b> = 100%</span>
      <div className="ergo-bar"><i style={{ width: `${raw / 520 * 100}%` }} /></div>
      <span>과업 중 RMS <b>{fmt(raw, 0)} μV</b></span>
      <span className="ergo-pill">{fmt(raw, 0)} ÷ {p.mvc} × 100 = {percent}%MVC</span>
    </div> })}</div>
    <p className="ergo-result" aria-live="polite">원시 RMS는 A가 B의 2배지만 %MVC는 둘 다 {percent}%입니다. MVC로 표준화해야 개인 간·조건 간·시간 경과에 따른 비교가 가능합니다.</p>
    <p className="ergo-small">강의 예: 맨손 사이드 레터럴 레이즈 20–30%MVIC 유지, 5kg 아령은 약 50%→80%MVIC로 증가</p>
  </>
}

const routes = {
  round: { label: '작업대를 오가다 복귀', points: [[0, 0], [3, 1], [5, 3], [3, 4], [1, 3], [0, 1]] },
  straight: { label: '한 방향으로 이동', points: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]] },
  zigzag: { label: '지그재그로 이동', points: [[0, 0], [2, 3], [3, 0], [4, 4], [5, 1], [6, 5]] },
} as const
type Route = keyof typeof routes

function PositionLab() {
  const [route, setRoute] = useState<Route>('round')
  const pts = routes[route].points
  const start = pts[0], end = pts[pts.length - 1]!
  const dx = end[0] - start[0], dy = end[1] - start[1]
  const steps = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]))
  const path = steps.reduce((s, v) => s + v, 0)
  const axisX = pts.slice(1).reduce((s, p, i) => s + Math.abs(p[0] - pts[i]![0]), 0), axisY = pts.slice(1).reduce((s, p, i) => s + Math.abs(p[1] - pts[i]![1]), 0)
  const scale = 42, pad = 24, to = (p: readonly number[]) => [pad + p[0]! * scale, 240 - pad - p[1]! * scale]
  return <>
    <h3>변위와 이동 경로 길이 비교 (단위 m, 예시)</h3>
    <Toggle value={route} onChange={setRoute} options={(Object.keys(routes) as Route[]).map(id => [id, routes[id].label])} />
    <svg className="ergo-chart" viewBox="0 0 320 240" role="img" aria-label="이동 궤적">
      {Array.from({ length: 7 }, (_, i) => <line key={`v${i}`} x1={pad + i * scale} x2={pad + i * scale} y1={pad - 10} y2={240 - pad} className="grid" />)}
      {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1={pad} x2={pad + 6 * scale} y1={240 - pad - i * scale} y2={240 - pad - i * scale} className="grid" />)}
      <polyline points={pts.map(p => to(p).join(',')).join(' ')} className="line" />
      {pts.map((p, i) => { const [x, y] = to(p); return <g key={i}><circle cx={x} cy={y} r="5" className={i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'dot'} /><text x={x! + 7} y={y! - 6}>t{i}</text></g> })}
      <line x1={to(start)[0]} y1={to(start)[1]} x2={to(end)[0]} y2={to(end)[1]} className="vector" markerEnd="url(#ergo-arrow)" />
      <defs><marker id="ergo-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" className="vector-head" /></marker></defs>
    </svg>
    <div className="ergo-metrics">
      <div><span>변위 (시작→끝)</span><strong>({dx}, {dy}) · {fmt(Math.hypot(dx, dy), 2)} m</strong></div>
      <div><span>이동 경로 길이 (총거리)</span><strong>{fmt(path, 2)} m</strong></div>
      <div><span>X축 누적 이동량</span><strong>{axisX} m</strong></div>
      <div><span>Y축 누적 이동량</span><strong>{axisY} m</strong></div>
    </div>
    <p className="ergo-result" aria-live="polite">{route === 'round' ? '많이 움직였지만 출발점 근처로 돌아와 변위는 작습니다. 경로 길이는 움직인 총량을 보여 줍니다.' : route === 'straight' ? '곧게 움직이면 변위의 크기와 경로 길이가 같습니다. 경로 길이는 항상 변위의 크기 이상입니다.' : '방향을 자주 바꾸면 경로 길이가 변위보다 훨씬 커집니다. 축별 누적 이동량으로 방향별 움직임도 비교합니다.'}</p>
    <p className="ergo-small">빨간 점선 화살표 = 변위 · 파란 선 = 경로. 같은 측정시간에서 비교해야 합니다.</p>
  </>
}

function seeded(seed: number) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

function copTrace(spread: number, seed: number) {
  const rand = seeded(seed), pts: [number, number][] = []
  let ml = 0, ap = 0, vml = 0, vap = 0
  for (let i = 0; i < 200; i++) {
    vml = vml * 0.85 + (rand() - 0.5) * spread * 1.1 - ml * 0.04
    vap = vap * 0.85 + (rand() - 0.5) * spread * 0.8 - ap * 0.04
    ml += vml; ap += vap; pts.push([ml, ap])
  }
  return pts
}

function CopLab() {
  const [cond, setCond] = useState<'narrow' | 'full'>('narrow')
  const pts = useMemo(() => cond === 'narrow' ? copTrace(1.2, 7) : copTrace(2.4, 11), [cond])
  const seconds = 10
  const ml = pts.map(p => p[0]), ap = pts.map(p => p[1])
  const tsl = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]), 0)
  const rms = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map(x => (x - m) ** 2))) }
  const cov = mean(pts.map(p => (p[0] - mean(ml)) * (p[1] - mean(ap))))
  const vml = rms(ml) ** 2, vap = rms(ap) ** 2
  const sea = 2 * Math.PI * 3.0 * Math.sqrt(Math.max(vml * vap - cov * cov, 0))
  const tr = vml + vap, det = vml * vap - cov * cov, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr / 2 - Math.sqrt(tr * tr / 4 - det)
  const angle = Math.atan2(l1 - vml, cov || 1e-9) * 180 / Math.PI, k = Math.sqrt(2 * 3.0)
  const size = 240, s = 6, cx = size / 2, cy = size / 2
  return <>
    <h3>CoP 궤적으로 자세 안정성 지표 계산하기 (단위 mm, 10초, 예시)</h3>
    <Toggle value={cond} onChange={setCond} options={[['narrow', '덜 흔들리는 조건'], ['full', '많이 흔들리는 조건']]} />
    <div className="ergo-cop">
      <svg className="ergo-chart" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="CoP 궤적">
        <line x1="0" x2={size} y1={cy} y2={cy} className="grid" /><line x1={cx} x2={cx} y1="0" y2={size} className="grid" />
        <text x={size - 26} y={cy - 6}>ML</text><text x={cx + 6} y="14">AP</text>
        <ellipse cx={cx + mean(ml) * s} cy={cy - mean(ap) * s} rx={k * Math.sqrt(l1) * s} ry={k * Math.sqrt(Math.max(l2, 0)) * s} transform={`rotate(${-angle} ${cx + mean(ml) * s} ${cy - mean(ap) * s})`} className="ellipse" />
        <rect x={cx + Math.min(...ml) * s} y={cy - Math.max(...ap) * s} width={(Math.max(...ml) - Math.min(...ml)) * s} height={(Math.max(...ap) - Math.min(...ap)) * s} className="range" />
        <polyline points={pts.map(p => `${(cx + p[0] * s).toFixed(1)},${(cy - p[1] * s).toFixed(1)}`).join(' ')} className="line thin" />
      </svg>
      <div className="ergo-metrics column">
        <div><span>총 흔들림 길이 (TSL)</span><strong>{fmt(tsl)} mm</strong></div>
        <div><span>평균 CoP 속도 = TSL ÷ {seconds}s</span><strong>{fmt(tsl / seconds)} mm/s</strong></div>
        <div><span>RMS AP / ML</span><strong>{fmt(rms(ap), 2)} / {fmt(rms(ml), 2)} mm</strong></div>
        <div><span>범위 AP / ML (max − min)</span><strong>{fmt(Math.max(...ap) - Math.min(...ap))} / {fmt(Math.max(...ml) - Math.min(...ml))} mm</strong></div>
        <div><span>95% 흔들림 타원 면적</span><strong>{fmt(sea)} mm²</strong></div>
      </div>
    </div>
    <p className="ergo-result" aria-live="polite">{cond === 'narrow' ? 'CoP가 좁은 영역에서 조금씩 움직입니다. 지표 값이 작을수록 안정적입니다.' : '모든 지표가 커졌습니다 → 균형 유지를 위한 조정이 많고 흔들림이 넓어 자세 안정성이 낮습니다.'}</p>
    <p className="ergo-small">초록 타원 = 흔들림 타원 · 회색 상자 = AP/ML 범위 · 타원 면적은 F(0.95)≈3으로 근사</p>
  </>
}

export default function BiosignalLab({ id }: { id: string }) {
  if (id === 'hrv') return <HrvLab />
  if (id === 'eda') return <EdaLab />
  if (id === 'mvc') return <MvcLab />
  if (id === 'position') return <PositionLab />
  return <CopLab />
}
