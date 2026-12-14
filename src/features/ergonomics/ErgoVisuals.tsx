import { useState, type ReactNode } from 'react'
import BiosignalLab from './BiosignalLab'
import { visualMeta, type VisualId } from './visualMeta'
import './ergoVisuals.css'

// 강의 개념을 그림으로 보여 주는 시각화입니다. 계수·곡선 모양은 이해를 위한 예시이며, 개념과 수치 기준은 강의 자료를 따릅니다.

function Toggle<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (value: T) => void }) {
  return <div className="ergo-toggle">{options.map(([id, label]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>)}</div>
}

function Arrow({ x1, y1, x2, y2, tone = '', dashed = false }: { x1: number; y1: number; x2: number; y2: number; tone?: string; dashed?: boolean }) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 8
  const head = [[x2, y2], [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)]]
  return <g className={`ev-arrow ${tone}`}><line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} strokeDasharray={dashed ? '5 4' : undefined} /><polygon points={head.map(p => p.join(',')).join(' ')} /></g>
}

function Box({ x, y, w, h, label, sub, tone = '', active = false }: { x: number; y: number; w: number; h: number; label: string; sub?: string; tone?: string; active?: boolean }) {
  return <g className={`ev-box ${tone} ${active ? 'active' : ''}`}><rect x={x} y={y} width={w} height={h} rx="9" /><text x={x + w / 2} y={y + h / 2 + (sub ? -3 : 4)} textAnchor="middle">{label}</text>{sub ? <text className="sub" x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle">{sub}</text> : null}</g>
}

const Note = ({ children }: { children: ReactNode }) => <p className="ergo-result" aria-live="polite">{children}</p>

/* ---------- 1강 ---------- */
function Goals() {
  const [focus, setFocus] = useState<'all' | 'safety' | 'performance' | 'satisfaction'>('all')
  const text = { all: '세 목표가 모두 겹치는 가운데 영역은 작습니다. 강의: “모든 목표가 동시에 만족되기는 어려우며, 상황에 따른 Trade-off를 고려해야 한다.”', safety: '안전(Safety): 부상이나 사망 등의 위험을 줄이는 것.', performance: '수행도(Performance): 생산성, 품질, 효율성 등을 높이는 것.', satisfaction: '만족도(Satisfaction): 수용, 편안함, 웰빙 등을 높이는 것.' }
  return <>
    <Toggle value={focus} onChange={setFocus} options={[['all', '세 목표 겹침'], ['safety', '안전'], ['performance', '수행도'], ['satisfaction', '만족도']]} />
    <svg className="ev-svg" viewBox="0 0 420 250" role="img" aria-label="안전, 수행도, 만족도 세 원이 겹치는 그림">
      {([['safety', 160, 95, '안전'], ['performance', 260, 95, '수행도'], ['satisfaction', 210, 170, '만족도']] as const).map(([id, cx, cy, label]) =>
        <g key={id} className={`ev-venn ${id} ${focus === id ? 'on' : focus === 'all' ? '' : 'off'}`}><circle cx={cx} cy={cy} r="78" /><text x={cx + (cx < 200 ? -30 : cx > 220 ? 30 : 0)} y={cy + (cy > 150 ? 40 : -30)} textAnchor="middle">{label}</text></g>)}
      <text x="210" y="128" textAnchor="middle" className="strong">동시 만족?</text>
    </svg>
    <Note>{text[focus]}</Note>
  </>
}

function History() {
  const eras = [['1900년대 초', '과학적 관리 · 생산성', '안전·만족도는 고려하지 않음'], ['1950–1980년대', '휴먼 에러 · 안전', '사고를 사람이 아닌 설계에서 찾기 시작'], ['2000년대 이후', '만족 · 사용자 경험(UX)', '사용성과 감성·가치까지']]
  return <ol className="ev-timeline">{eras.map(([when, what, note]) => <li key={when}><span>{when}</span><strong>{what}</strong><p>{note}</p></li>)}</ol>
}

/* ---------- 2강 ---------- */
function HfModel() {
  return <svg className="ev-svg" viewBox="0 0 560 230" role="img" aria-label="감각기, 뇌, 반응기와 인터페이스, 시스템의 흐름">
    <rect className="ev-zone" x="10" y="20" width="300" height="190" rx="14" /><text x="22" y="42" className="sub">인간 (Human)</text>
    <Box x={30} y={60} w={80} h={46} label="감각기" sub="Sensors" tone="blue" />
    <Box x={120} y={130} w={80} h={46} label="뇌" sub="Brain" tone="blue" />
    <Box x={210} y={60} w={80} h={46} label="반응기" sub="Responders" tone="blue" />
    <Arrow x1={80} y1={106} x2={140} y2={130} /><Arrow x1={180} y1={130} x2={240} y2={106} />
    <Box x={340} y={40} w={90} h={46} label="디스플레이" sub="Interface" tone="orange" />
    <Box x={340} y={140} w={90} h={46} label="컨트롤" sub="Interface" tone="orange" />
    <Box x={460} y={90} w={84} h={46} label="시스템" sub="System" />
    <Arrow x1={460} y1={102} x2={430} y2={68} /><Arrow x1={340} y1={60} x2={110} y2={78} />
    <Arrow x1={290} y1={90} x2={340} y2={158} /><Arrow x1={430} y1={160} x2={460} y2={126} />
  </svg>
}

const gazeTasks = {
  free: { label: '1) 자유롭게 보기', fix: [[120, 78, 320], [182, 70, 260], [300, 86, 300], [250, 120, 240], [420, 112, 220], [150, 150, 260], [380, 182, 240]] },
  money: { label: '2) 가족의 경제 상황 추정', fix: [[380, 190, 380], [450, 185, 340], [430, 110, 300], [150, 172, 320], [200, 180, 280], [300, 140, 260]] },
} as const
function Gaze() {
  const [task, setTask] = useState<keyof typeof gazeTasks>('free')
  const fix = gazeTasks[task].fix
  const sacc = fix.slice(1).map((_, i) => 40 + (i * 17) % 70)
  const total = fix.reduce((s, f) => s + f[2], 0) + sacc.reduce((s, v) => s + v, 0)
  let t = 0
  return <>
    <Toggle value={task} onChange={setTask} options={[['free', gazeTasks.free.label], ['money', gazeTasks.money.label]]} />
    <svg className="ev-svg" viewBox="0 0 540 300" role="img" aria-label="같은 장면을 과제에 따라 다르게 보는 시선 경로">
      <rect className="ev-scene" x="20" y="20" width="500" height="200" rx="10" />
      {[[120, 78], [182, 70], [300, 86]].map(([x, y]) => <g key={x} className="ev-face"><circle cx={x} cy={y} r="17" /><rect x={x! - 22} y={y! + 20} width="44" height="60" rx="10" /></g>)}
      <rect className="ev-furniture" x="340" y="165" width="150" height="38" rx="5" /><rect className="ev-furniture" x="405" y="90" width="70" height="50" rx="4" />
      <text x="120" y="45" textAnchor="middle" className="sub">사람 얼굴</text><text x="415" y="160" textAnchor="middle" className="sub">가구 · 물건</text><text x="150" y="212" textAnchor="middle" className="sub">옷차림</text>
      <polyline className="ev-scanpath" points={fix.map(f => `${f[0]},${f[1]}`).join(' ')} />
      {fix.map(([x, y, d], i) => <g key={i} className="ev-fix"><circle cx={x} cy={y} r={d / 22} /><text x={x} y={y! + 4} textAnchor="middle">{i + 1}</text></g>)}
      <text x="20" y="246" className="sub">시간 축 (총 {total}ms) · 파랑 = Fixation, 주황 = Saccade</text>
      {fix.map(([, , d], i) => { const x = 20 + t / total * 500; t += d!; const s = sacc[i] ?? 0; const sx = 20 + t / total * 500; t += s; return <g key={i}><rect className="ev-fixbar" x={x} y="256" width={d! / total * 500} height="18" /><rect className="ev-saccbar" x={sx} y="256" width={s / total * 500} height="18" /></g> })}
    </svg>
    <Note>Fixation(원, 크기 = 머문 시간)은 보통 최소 200ms 이상으로 실제 정보를 얻는 순간이고, Saccade(선)는 30–120ms의 빠른 이동입니다. 같은 그림이라도 과제가 바뀌면 보는 곳이 달라집니다(Yarbus) → 시선으로 정보 수용 과정을 알 수 있습니다. 좌표는 예시입니다.</Note>
  </>
}

const wickensStages = {
  perceive: ['지각', '감지된 자극을 선택·조직·해석해 의미를 부여합니다. 모호하거나 익숙하지 않으면 장기기억을 동원해 느리고 부정확해질 수 있습니다.'],
  cognition: ['인지', '지각된 정보로 계산·추론·유추를 하며 단기·장기기억을 사용합니다. 역량·경험·교육·훈련에 따라 정확성과 시간이 달라집니다.'],
  action: ['행동', '여러 후보 중 반응을 선택·결정하고, 신경명령으로 신체를 움직여 실행합니다.'],
} as const
function Wickens() {
  const [stage, setStage] = useState<keyof typeof wickensStages>('perceive')
  return <>
    <Toggle value={stage} onChange={setStage} options={[['perceive', '1단계 지각'], ['cognition', '2단계 인지'], ['action', '3단계 행동']]} />
    <svg className="ev-svg" viewBox="0 0 600 250" role="img" aria-label="Wickens 인간 정보처리 모델">
      <rect className="ev-attention" x="110" y="14" width="470" height="30" rx="8" /><text x="345" y="34" textAnchor="middle">주의자원용량 (Attention resources)</text>
      <Box x={10} y={88} w={70} h={46} label="외부 자극" />
      <Box x={100} y={88} w={80} h={46} label="감각보관" sub="단기" />
      <Box x={200} y={88} w={80} h={46} label="지각" tone="blue" active={stage === 'perceive'} />
      <Box x={300} y={88} w={120} h={46} label="의사결정 ·" sub="반응 선택" tone="blue" active={stage === 'cognition' || stage === 'action'} />
      <Box x={440} y={88} w={80} h={46} label="반응 실행" tone="blue" active={stage === 'action'} />
      <Box x={540} y={88} w={50} h={46} label="반응" />
      {[[80, 100], [180, 200], [280, 300], [420, 440], [520, 540]].map(([a, b]) => <Arrow key={a} x1={a!} y1={111} x2={b!} y2={111} />)}
      <Box x={250} y={180} w={110} h={42} label="단기기억" sub="작업기억" active={stage === 'cognition'} />
      <Box x={390} y={180} w={110} h={42} label="장기기억" active={stage === 'cognition' || stage === 'perceive'} />
      <Arrow x1={240} y1={134} x2={280} y2={180} dashed /><Arrow x1={330} y1={180} x2={350} y2={134} dashed /><Arrow x1={390} y1={200} x2={360} y2={200} dashed /><Arrow x1={260} y1={134} x2={420} y2={180} dashed />
      {[240, 360, 480].map(x => <Arrow key={x} x1={x} y1={44} x2={x} y2={88} dashed tone="muted" />)}
    </svg>
    <Note><strong>{wickensStages[stage][0]}</strong> · {wickensStages[stage][1]}</Note>
  </>
}

function Illusion() {
  const [kind, setKind] = useState<'ml' | 'ponzo' | 'necker'>('ml')
  const [guide, setGuide] = useState(false)
  const [front, setFront] = useState(false)
  return <>
    <Toggle value={kind} onChange={k => { setKind(k); setGuide(false) }} options={[['ml', '착각 · 뮐러-라이어'], ['ponzo', '착각 · 폰조'], ['necker', '모호성 · 네커 큐브']]} />
    <svg className="ev-svg narrow" viewBox="0 0 420 220" role="img" aria-label="착시 도형">
      {kind === 'ml' ? <g className="ev-figure">
        <line x1="110" y1="70" x2="310" y2="70" /><polyline points="135,48 110,70 135,92" /><polyline points="285,48 310,70 285,92" />
        <line x1="110" y1="160" x2="310" y2="160" /><polyline points="85,138 110,160 85,182" /><polyline points="335,138 310,160 335,182" />
        {guide ? <g className="ev-guide"><line x1="110" y1="30" x2="110" y2="200" /><line x1="310" y1="30" x2="310" y2="200" /></g> : null}
      </g> : kind === 'ponzo' ? <g className="ev-figure">
        <line x1="150" y1="10" x2="60" y2="215" /><line x1="270" y1="10" x2="360" y2="215" />
        {[40, 75, 110, 145, 180].map(y => <line key={y} className="thin" x1={150 - (y - 10) * 0.44} y1={y} x2={270 + (y - 10) * 0.44} y2={y} />)}
        <line className="hot" x1="170" y1="60" x2="250" y2="60" /><line className="hot" x1="170" y1="190" x2="250" y2="190" />
        {guide ? <g className="ev-guide"><line x1="170" y1="40" x2="170" y2="210" /><line x1="250" y1="40" x2="250" y2="210" /></g> : null}
      </g> : <g className="ev-figure" onClick={() => setFront(f => !f)}>
        <rect className={front ? 'face' : ''} x="140" y="70" width="110" height="110" fill="none" />
        <rect className={front ? '' : 'face'} x="180" y="35" width="110" height="110" fill="none" />
        <line x1="140" y1="70" x2="180" y2="35" /><line x1="250" y1="70" x2="290" y2="35" /><line x1="140" y1="180" x2="180" y2="145" /><line x1="250" y1="180" x2="290" y2="145" />
      </g>}
    </svg>
    {kind === 'necker' ? <button type="button" className="ev-button" onClick={() => setFront(f => !f)}>다른 면을 앞으로 보기</button> : <button type="button" className="ev-button" aria-pressed={guide} onClick={() => setGuide(g => !g)}>{guide ? '보조선 숨기기' : '보조선으로 길이 확인'}</button>}
    <Note>{kind === 'necker' ? '모호성(Ambiguity): 같은 정보도 사람(또는 순간)에 따라 다르게 해석됩니다. 칠해진 면이 앞일 수도, 뒤일 수도 있습니다.' : '착각(Illusion): 있는 그대로 지각하지 못하고 물리적 상태를 왜곡해 지각합니다. 두 선의 길이는 같습니다.'}</Note>
  </>
}

function Memory() {
  const [chunk, setChunk] = useState(false)
  const digits = '01045827316'
  const items = chunk ? ['010', '4582', '7316'] : digits.split('')
  return <>
    <svg className="ev-svg" viewBox="0 0 600 170" role="img" aria-label="감각기억에서 장기기억까지의 흐름">
      <Box x={10} y={50} w={100} h={50} label="정보 입력" />
      <Box x={140} y={50} w={110} h={50} label="감각기억" sub="잔상 · 만화영화" tone="blue" />
      <Box x={300} y={50} w={120} h={50} label="단기(작업)기억" sub="RAM · 7±2" tone="blue" />
      <Box x={470} y={50} w={120} h={50} label="장기기억" sub="하드디스크 / SSD" tone="blue" />
      <Arrow x1={110} y1={75} x2={140} y2={75} /><Arrow x1={250} y1={75} x2={300} y2={75} /><Arrow x1={420} y1={68} x2={470} y2={68} /><Arrow x1={470} y1={88} x2={420} y2={88} tone="orange" />
      <text x="275" y="42" textAnchor="middle" className="sub">주의</text><text x="445" y="45" textAnchor="middle" className="sub">부호화·리허설</text><text x="445" y="112" textAnchor="middle" className="sub orange">인출</text>
      <Arrow x1={195} y1={100} x2={195} y2={140} tone="muted" /><Arrow x1={360} y1={100} x2={360} y2={140} tone="muted" />
      <text x="195" y="158" textAnchor="middle" className="sub">주의 못 받으면 망각</text><text x="360" y="158" textAnchor="middle" className="sub">새 정보가 오면 금방 망각</text>
    </svg>
    <h4 className="ev-h4">Chunking: 단기기억에 넣을 항목 수 줄이기</h4>
    <div className="ev-chunks">{items.map((d, i) => <span key={i}>{d}</span>)}</div>
    <button type="button" className="ev-button" aria-pressed={chunk} onClick={() => setChunk(c => !c)}>{chunk ? '낱개로 다시 보기' : '묶어서 보기 (Chunking)'}</button>
    <Note>기억할 항목: <strong>{items.length}개</strong> {items.length > 9 ? '→ 7±2(5–9개)를 넘어서 외우기 어렵습니다.' : '→ 7±2 안에 들어와 외우기 쉬워집니다. 낮은 수준 정보를 높은 수준 정보로 묶은 것입니다.'}</Note>
  </>
}

function Reaction() {
  const data = [['청각', 150], ['시각', 200], ['후각', 300], ['통증', 700]] as const
  return <svg className="ev-svg" viewBox="0 0 560 170" role="img" aria-label="자극별 단순 반응 시간 막대 그래프">
    {data.map(([label, ms], i) => <g key={label}><text x="50" y={34 + i * 36} textAnchor="end">{label}</text><rect className={`ev-bar ${i === 0 ? 'hot' : ''}`} x="62" y={18 + i * 36} width={ms / 700 * 420} height="24" rx="5" /><text x={70 + ms / 700 * 420} y={35 + i * 36}>{ms}ms</text></g>)}
    <text x="62" y="162" className="sub">Bailey(1996) · 청각이 가장 빠르고 통증이 가장 느립니다.</text>
  </svg>
}

const srkStages = {
  knowledge: ['Knowledge-based', '처음 운전석에 앉음', '관련 지식이나 학습된 규칙이 거의 없어 기초적인 지식에 의존합니다. 페달·기어·계기판을 하나하나 생각하며 조작하고, 예상 못 한 상황에 당황합니다.', 100],
  rule: ['Rule-based', '연수 중 · 초보 운전', '배운 규칙·절차를 의식적으로 적용합니다. “방향지시등 → 미러 확인 → 차선 변경” 순서를 떠올리며 따라 합니다.', 60],
  skill: ['Skill-based', '숙련 운전자', '자극과 반응이 단순하게 연결되어 의식 없이 자동으로 수행합니다. 대화하면서도 자연스럽게 핸들과 페달을 조작합니다.', 20],
} as const
function Srk() {
  const [stage, setStage] = useState<keyof typeof srkStages>('knowledge')
  const ids = Object.keys(srkStages) as (keyof typeof srkStages)[]
  return <>
    <div className="ev-steps">{ids.map((id, i) => <button key={id} type="button" aria-pressed={stage === id} onClick={() => setStage(id)}><span>{i + 1}</span><strong>{srkStages[id][0]}</strong><em>{srkStages[id][1]}</em><i style={{ width: `${srkStages[id][3]}%` }} /></button>)}</div>
    <p className="ergo-small">막대 = 의식의 반영 정도. 숙련될수록 Knowledge → Rule → Skill로 이동하며 의식 개입이 줄어듭니다.</p>
    <Note><strong>{srkStages[stage][0]}</strong> · {srkStages[stage][2]}</Note>
  </>
}

function Stroop() {
  const [mode, setMode] = useState<'same' | 'diff'>('diff')
  const colors = [['빨강', '#d7263d'], ['파랑', '#0757ff'], ['초록', '#13a36b'], ['노랑', '#d9a400']] as const
  const words = Array.from({ length: 12 }, (_, i) => { const w = colors[(i * 3 + 1) % 4]!; const c = mode === 'same' ? w : colors[(i * 3 + 2) % 4]!; return { word: w[0], color: c[1] } })
  return <>
    <Toggle value={mode} onChange={setMode} options={[['same', '글자 = 색 (일치)'], ['diff', '글자 ≠ 색 (불일치)']]} />
    <div className="ev-stroop">{words.map((w, i) => <span key={i} style={{ color: w.color }}>{w.word}</span>)}</div>
    <Note>과제: 글자를 읽지 말고 <strong>글자의 색</strong>을 말해 보세요. 의미를 무시하고 하나의 자극(색)만 처리해야 하므로 선택 주의(Selective attention)의 예입니다. 불일치일 때 더 느리고 틀리기 쉽습니다. 칵테일 파티 효과도 선택 주의, 운전 중 문자 보내기는 분할 주의(Divided attention)입니다.</Note>
  </>
}

/* ---------- 3강 ---------- */
function MentalModel() {
  const [match, setMatch] = useState(false)
  return <>
    <Toggle value={match ? 'y' : 'n'} onChange={v => setMatch(v === 'y')} options={[['y', '멘탈 모델 일치'], ['n', '멘탈 모델 불일치']]} />
    <svg className="ev-svg" viewBox="0 0 560 200" role="img" aria-label="설계자와 사용자의 멘탈 모델">
      <Box x={20} y={20} w={150} h={52} label="설계자의 멘탈 모델" sub="이렇게 쓰겠지" tone="blue" />
      <Box x={390} y={20} w={150} h={52} label="사용자의 멘탈 모델" sub={match ? '이렇게 쓰는 거구나' : '이건 이렇게 하는 거 아냐?'} tone={match ? 'blue' : 'red'} />
      <Box x={205} y={120} w={150} h={56} label="시스템 이미지" sub="제품 · 화면 · 설명서" tone="orange" />
      <Arrow x1={95} y1={72} x2={230} y2={120} /><Arrow x1={330} y1={120} x2={465} y2={72} />
      <text x="280" y="50" textAnchor="middle" className={match ? 'sub' : 'sub red'}>{match ? '같은 그림을 공유' : '서로 다른 예측 ✕'}</text>
    </svg>
    <Note>{match ? '사용자는 과거 경험으로 만든 멘탈 모델로 “이걸 하면 저렇게 될 것”을 예측합니다. 설계와 일치하면 예측대로 동작합니다. 메타포(플로피 디스크 → 저장, 수화기 → 전화)는 익숙한 대상으로 둘을 연결합니다.' : '설계자와 사용자의 멘탈 모델이 일치하지 않으면 사용 과정에 문제가 생깁니다(오조작, 혼란). 예: 플로피 디스크를 본 적 없는 세대에게 저장 아이콘, 세대마다 다른 “전화하기” 손동작.'}</Note>
  </>
}

function Gulf() {
  return <>
    <svg className="ev-svg" viewBox="0 0 580 230" role="img" aria-label="평가의 간극과 실행의 간극 순환">
      <Box x={20} y={85} w={120} h={56} label="사용자의 목표" sub="원하는 상태" tone="blue" />
      <Box x={440} y={85} w={120} h={56} label="시스템" sub="실제 상태" />
      <Box x={230} y={20} w={120} h={46} label="컨트롤" tone="orange" />
      <Box x={230} y={162} w={120} h={46} label="디스플레이" tone="orange" />
      <Arrow x1={110} y1={85} x2={230} y2={45} tone="orange" /><Arrow x1={350} y1={45} x2={470} y2={85} tone="orange" />
      <Arrow x1={470} y1={141} x2={350} y2={185} tone="blue" /><Arrow x1={230} y1={185} x2={110} y2={141} tone="blue" />
      <text x="290" y="88" textAnchor="middle" className="strong orange">실행의 간극 (Gulf of execution)</text>
      <text x="290" y="106" textAnchor="middle" className="sub">무엇을 어떻게 조작해야 하나?</text>
      <text x="290" y="138" textAnchor="middle" className="strong blue">평가의 간극 (Gulf of evaluation)</text>
      <text x="290" y="154" textAnchor="middle" className="sub">지금 상태가 원하는 대로인가?</text>
    </svg>
    <Note>좋은 컨트롤은 실제 상태를 원하는 상태로 만드는 <strong>실행의 간극</strong>을, 좋은 디스플레이는 예측·지각·해석 과정을 줄여 <strong>평가의 간극</strong>을 최소화합니다.</Note>
  </>
}

function Alert() {
  const levels = [['DANGER', '피하지 않으면 즉각적인 사망·중상', 'danger'], ['WARNING', '피하지 않으면 사망·중상 가능', 'warning'], ['CAUTION', '피하지 않으면 경상·재산 피해 가능', 'caution'], ['NOTICE', '위험과 무관한 중요 정보', 'notice']]
  return <div className="ev-alert">{levels.map(([word, desc, tone], i) => <div key={word} className={tone} style={{ width: `${100 - i * 12}%` }}><strong>{word}</strong><span>{desc}</span></div>)}<p className="ergo-small">위로 갈수록 위험 수준이 높습니다: DANGER &gt; WARNING &gt; CAUTION &gt; NOTICE. 현저성(A1)은 중요도와 맞아야 합니다.</p></div>
}

/* ---------- 4강 ---------- */
const controls = ['Push Button', 'Toggle Switch', 'Lever', 'Selector Switch', 'Keyboard', 'Voice', 'Round Knob', 'Joystick · Mouse']
const controlTasks: [string, string, (string | null)[]][] = [
  ['비연속', 'Two states (on-off)', ['g', 'g', 'g', 'r', null, null, null, null]],
  ['비연속', 'Three states', [null, 'o', 'g', 'g', null, null, null, null]],
  ['비연속', 'Sequential states', [null, null, null, 'g', null, null, null, null]],
  ['비연속', '>24 discrete states', ['g', 'o', null, null, null, null, null, null]],
  ['비연속', 'Continuous setting', [null, null, 'o', null, null, null, 'g', null]],
  ['비연속', 'Entering text', [null, null, null, null, 'g', 'o', null, null]],
  ['연속', 'Point and select', [null, null, null, null, null, null, null, 'g']],
  ['연속', 'Track values (1D)', [null, null, 'g', null, null, null, 'r', 'o']],
  ['연속', 'Track values (2D)', [null, null, null, null, null, null, null, 'g']],
]
function ControlMatrix() {
  const [col, setCol] = useState<number | null>(null)
  return <>
    <div className="ergo-table-wrap"><table className="ev-matrix"><thead><tr><th>과업</th>{controls.map((c, i) => <th key={c}><button type="button" aria-pressed={col === i} onClick={() => setCol(col === i ? null : i)}>{c}</button></th>)}</tr></thead>
      <tbody>{controlTasks.map(([group, task, cells]) => <tr key={task}><th><small>{group}</small>{task}</th>{cells.map((c, i) => <td key={i} className={`${c ?? ''} ${col === i ? 'col' : ''}`}>{c === 'g' ? '●' : c === 'o' ? '◐' : c === 'r' ? '✕' : ''}</td>)}</tr>)}</tbody></table></div>
    <p className="ergo-small">4강 9쪽 표의 색을 옮겼습니다: ● 초록, ◐ 주황, ✕ 빨강 칸. 초록은 잘 맞는 조합, 빨강은 맞지 않는 조합으로 읽을 수 있습니다(슬라이드에 범례는 없음). 열 제목을 누르면 강조됩니다.</p>
    <Note>Toggle switch는 두 상태(on-off) 전환에 쓰이고 세 상태에도 쓸 수 있습니다. Lever는 두·세 상태뿐 아니라 연속 값 설정과 1D 값 추적에도 쓰입니다.</Note>
  </>
}

function Stove() {
  const [good, setGood] = useState(true)
  const [knob, setKnob] = useState<number | null>(null)
  const burners = good ? [[90, 70], [190, 130], [290, 130], [390, 70]] : [[150, 70], [150, 140], [330, 70], [330, 140]]
  const map = good ? [0, 1, 2, 3] : [2, 0, 3, 1]
  const knobX = [90, 190, 290, 390]
  return <>
    <Toggle value={good ? 'g' : 'b'} onChange={v => { setGood(v === 'g'); setKnob(null) }} options={[['g', '위치 부합 배치'], ['b', '부합하지 않는 배치']]} />
    <svg className="ev-svg narrow" viewBox="0 0 480 250" role="img" aria-label="가스레인지 화구와 노브 배치">
      <rect className="ev-scene" x="20" y="20" width="440" height="160" rx="12" />
      {burners.map(([x, y], i) => <circle key={i} className={`ev-burner ${knob !== null && map[knob] === i ? 'on' : ''}`} cx={x} cy={y} r="30" />)}
      {knobX.map((x, i) => <g key={i} className={`ev-knob ${knob === i ? 'on' : ''}`} onClick={() => setKnob(i)}><circle cx={x} cy="215" r="18" /><text x={x} y="220" textAnchor="middle">{i + 1}</text></g>)}
    </svg>
    <p className="ergo-small">노브(1–4)를 눌러 어느 화구가 켜지는지 보세요.</p>
    <Note>{good ? 'MM9 위치 부합: 노브가 각 화구 바로 아래에 있어 누르기 전에 결과를 예측할 수 있습니다(자극–반응 부합).' : '화구는 2×2인데 노브는 한 줄이라 어느 노브가 어느 화구인지 예측하기 어렵습니다 → 오조작이 생깁니다.'}</Note>
  </>
}

function Hick() {
  const [n, setN] = useState(4)
  const a = 200, b = 150, rt = (k: number) => a + b * Math.log2(k)
  const x = (k: number) => 40 + (k - 1) / 15 * 480, y = (v: number) => 180 - (v - 150) / 800 * 160
  return <>
    <label className="ergo-range">선택지 수 N = <strong>{n}</strong><input type="range" min="1" max="16" value={n} onChange={e => setN(+e.target.value)} /></label>
    <svg className="ev-svg" viewBox="0 0 560 210" role="img" aria-label="선택지 수에 따른 반응 시간 곡선">
      <line className="ev-axis" x1="40" y1="180" x2="530" y2="180" /><line className="ev-axis" x1="40" y1="20" x2="40" y2="180" />
      <polyline className="ev-line" points={Array.from({ length: 16 }, (_, i) => `${x(i + 1)},${y(rt(i + 1))}`).join(' ')} />
      <circle className="ev-dot" cx={x(n)} cy={y(rt(n))} r="7" />
      {[1, 2, 4, 8, 16].map(k => <text key={k} x={x(k)} y="198" textAnchor="middle" className="sub">{k}</text>)}
      <text x="530" y="170" textAnchor="end" className="sub">N</text><text x="48" y="28" className="sub">RT</text>
    </svg>
    <Note>RT = a + b·log₂N = {a} + {b}×log₂{n} = <strong>{rt(n).toFixed(0)}ms</strong>. 선택지가 두 배가 될 때마다 반응 시간이 b만큼 늘어납니다. (a, b는 예시 계수)</Note>
  </>
}

function Fitts() {
  const [d, setD] = useState(240), [w, setW] = useState(40)
  const id = Math.log2(2 * d / w), mt = 100 + 150 * id
  return <>
    <label className="ergo-range">거리 D = <strong>{d}</strong><input type="range" min="60" max="420" step="10" value={d} onChange={e => setD(+e.target.value)} /></label>
    <label className="ergo-range">폭 W = <strong>{w}</strong><input type="range" min="10" max="80" step="2" value={w} onChange={e => setW(+e.target.value)} /></label>
    <svg className="ev-svg" viewBox="0 0 520 120" role="img" aria-label="시작점과 목표의 거리와 폭">
      <circle className="ev-dot" cx="40" cy="60" r="8" />
      <rect className="ev-target" x={40 + d - w / 2} y="20" width={w} height="80" rx="4" />
      <Arrow x1={50} y1={60} x2={40 + d - w / 2} y2={60} tone="muted" /><text x={40 + d / 2} y="112" textAnchor="middle" className="sub">D</text>
    </svg>
    <Note>ID = log₂(2D/W) = <strong>{id.toFixed(2)}</strong> · MT = a + b·ID = <strong>{mt.toFixed(0)}ms</strong>. 멀수록, 좁을수록 오래 걸립니다. (a = 100, b = 150은 예시 계수)</Note>
  </>
}

/* ---------- 5강 ---------- */
function Variables() {
  return <>
    <svg className="ev-svg" viewBox="0 0 580 220" role="img" aria-label="독립변수, 종속변수, 외생변수, 통제변수의 관계">
      <Box x={20} y={80} w={160} h={60} label="독립변수 (IV)" sub="체계적으로 바꾸는 요인" tone="blue" />
      <Box x={400} y={80} w={160} h={60} label="종속변수 (DV)" sub="영향을 확인하는 결과" tone="blue" />
      <Arrow x1={180} y1={110} x2={400} y2={110} tone="blue" /><text x="290" y="100" textAnchor="middle" className="strong blue">인과관계?</text>
      <Box x={210} y={160} w={160} h={50} label="외생변수" sub="결과를 흐리는 다른 요인" tone="red" />
      <Arrow x1={370} y1={170} x2={420} y2={140} tone="red" dashed /><text x="410" y="185" className="sub red">제거 · 통제</text>
      <Box x={210} y={14} w={160} h={50} label="통제변수 🔒" sub="일정하게 유지" />
      <text x="380" y="36" className="sub">참가자 특성, 실험실 온도·조명·소음</text>
    </svg>
    <Note>예: 입력 방식(IV, 6수준)에 따라 과업 완료 시간·오류율(DV)이 달라지는가 — 1963년 마우스 평가 연구. 조건의 변화는 독립변수에 의해서만 일어나야 합니다.</Note>
  </>
}

function Design() {
  const [mode, setMode] = useState<'between' | 'within' | 'mixed'>('between')
  const people = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']
  const cell = (i: number) => mode === 'between' ? [i < 3 ? 'A' : 'B'] : mode === 'within' ? (i % 2 ? ['B', 'A'] : ['A', 'B']) : [`${i < 3 ? '남' : '여'}`, ...(i % 2 ? ['B', 'A'] : ['A', 'B'])]
  const text = { between: '집단간: 참가자는 한 조건에만 참가합니다. 순서·학습효과가 없고 혼재 변수 차단이 쉽지만, 참가자가 많이 필요하고 참가자 특성을 통제·랜덤화해야 합니다.', within: '집단내(반복측정): 모든 조건에 참가합니다. 적은 참가자로 가능하고 개인차 영향이 적지만, 학습·피로가 쌓이므로 조건 순서를 바꿔(A→B, B→A) 통제합니다.', mixed: '혼합: 바꿀 수 없는 요인(성별·연령)은 집단간, 나머지는 집단내로 함께 씁니다.' }
  return <>
    <Toggle value={mode} onChange={setMode} options={[['between', '집단간 (Between)'], ['within', '집단내 (Within)'], ['mixed', '혼합 (Mixed)']]} />
    <div className="ev-design">{people.map((p, i) => <div key={p}><strong>{p}</strong>{cell(i).map((c, j) => <span key={j} className={c === 'A' ? 'a' : c === 'B' ? 'b' : 'g'}>{c}</span>)}</div>)}</div>
    <Note>{text[mode]}</Note>
  </>
}

function Validity() {
  const [control, setControl] = useState(60)
  return <>
    <label className="ergo-range">실험 통제 수준<input type="range" min="0" max="100" value={control} onChange={e => setControl(+e.target.value)} /></label>
    <div className="ergo-mvc"><div><span>내적타당성 · 독립변수 효과만 보는가</span><div className="ergo-bar"><i style={{ width: `${control}%` }} /></div></div><div><span>외적타당성 · 일반화할 수 있는가</span><div className="ergo-bar"><i style={{ width: `${100 - control}%`, background: '#e07a2f' }} /></div></div></div>
    <Note>{control > 65 ? '엄격한 실험실 통제 → 내적타당성↑, 실제 상황과 멀어져 외적타당성↓' : control < 35 ? '실제와 비슷한 환경 → 외적타당성↑, 외생변수가 섞여 내적타당성↓' : '실험 설계는 두 타당성 사이의 타협 과정입니다.'} (막대 길이는 개념 예시)</Note>
  </>
}

function Sus() {
  const [r, setR] = useState<number[]>(Array(10).fill(3))
  const adj = r.map((v, i) => i % 2 === 0 ? v - 1 : 5 - v)
  const score = adj.reduce((s, v) => s + v, 0) * 2.5
  return <>
    <div className="ev-sus">{r.map((v, i) => <label key={i}><span>{i + 1}번 {i % 2 === 0 ? '긍정' : '부정'}</span><select value={v} onChange={e => setR(prev => prev.map((p, j) => j === i ? +e.target.value : p))}>{[1, 2, 3, 4, 5].map(k => <option key={k} value={k}>{k}</option>)}</select><em>→ {adj[i]}</em></label>)}</div>
    <Note>홀수(긍정) 문항: 응답 − 1, 짝수(부정) 문항: 5 − 응답. 조정 점수 합 {adj.reduce((s, v) => s + v, 0)} × 2.5 = <strong>{score}점</strong> (0–100)</Note>
  </>
}

/* ---------- 7강 ---------- */
function HciTimeline() {
  const events = [['1945', 'Vannevar Bush “As We May Think”', '인간의 경험, 수단으로서의 컴퓨터'], ['1962', 'Sketchpad (Ivan Sutherland)', '직접 조작(Direct Manipulation)'], ['1963', '마우스 발명', 'HCI 최초의 사용자 평가 연구 (13명, 입력 방식 6수준)'], ['1981', 'Xerox Star', 'GUI 상용 시스템'], ['1983', 'HCI 탄생', 'ACM SIGCHI 첫 학회, “The Psychology of HCI”(MHP)'], ['1984', 'Apple Macintosh', 'GUI의 대중화']]
  return <ol className="ev-timeline">{events.map(([y, what, note]) => <li key={y}><span>{y}</span><strong>{what}</strong><p>{note}</p></li>)}</ol>
}

function Mhp() {
  const parts = [['지각 τp', 100, 'blue'], ['인지 τc', 70, 'orange'], ['인지 τc', 70, 'orange'], ['운동 τm', 70, 'green']] as const
  let x = 20
  return <svg className="ev-svg" viewBox="0 0 560 110" role="img" aria-label="MHP 반응 시간 310ms 구성">
    {parts.map(([label, ms, tone], i) => { const w = ms / 310 * 520, g = <g key={i}><rect className={`ev-seg ${tone}`} x={x} y="20" width={w - 3} height="40" rx="6" /><text x={x + w / 2} y="38" textAnchor="middle">{label}</text><text x={x + w / 2} y="53" textAnchor="middle" className="sub">{ms}ms</text></g>; x += w; return g })}
    <text x="20" y="90">반응 시간 = τp + 2τc + τm = 100 + 2×70 + 70 = <tspan className="strong">310ms</tspan></text>
  </svg>
}

/* ---------- 8강 ---------- */
function AutoTypes() {
  const types = [['정보 획득·선택·필터링', '도난·화재 경보'], ['정보 통합', '충돌 경보, 오탈자 체크'], ['행동 선택 및 결정', '추천 시스템, 내비게이션'], ['조작 및 행동 실행', '자동 조향, 자동 창문, 식기세척기']]
  return <div className="ev-pipeline">{types.map(([t, e], i) => <div key={t}><span>{i + 1}</span><strong>{t}</strong><p>{e}</p></div>)}</div>
}

const autoLevelText = ['컴퓨터가 도움을 주지 않고 사람이 모든 결정과 행동을 한다', '컴퓨터가 모든 대안을 제시한다', '대안을 몇 개로 좁혀 준다', '하나의 대안을 제안한다', '사람이 승인하면 그 대안을 실행한다', '사람에게 거부할 시간을 준 뒤 자동으로 실행한다', '자동으로 실행한 뒤 반드시 사람에게 알린다', '사람이 물어볼 때만 알린다', '자동화가 원할 때만 알린다', '모든 것을 결정하고 행동하며 사람을 무시한다']
function AutoLevels() {
  const [lv, setLv] = useState(5)
  return <>
    <label className="ergo-range">자동화 수준 <strong>{lv}단계</strong><input type="range" min="1" max="10" value={lv} onChange={e => setLv(+e.target.value)} /></label>
    <div className="ev-share"><i style={{ width: `${(lv - 1) / 9 * 100}%` }} /><span>사람</span><span>자동화</span></div>
    <Note><strong>{lv}단계</strong> · {autoLevelText[lv - 1]}</Note>
  </>
}

function Trust() {
  const [p, setP] = useState<'under' | 'cal' | 'over'>('cal')
  const pt = { under: [360, 180], cal: [270, 110], over: [160, 60] }[p]
  return <>
    <Toggle value={p} onChange={setP} options={[['under', '불신'], ['cal', '보정된 신뢰'], ['over', '과신뢰 · 안주']]} />
    <svg className="ev-svg narrow" viewBox="0 0 440 240" role="img" aria-label="자동화 능력과 신뢰의 관계">
      <line className="ev-axis" x1="50" y1="210" x2="420" y2="210" /><line className="ev-axis" x1="50" y1="20" x2="50" y2="210" />
      <line className="ev-diag" x1="50" y1="210" x2="410" y2="25" />
      <text x="140" y="45" className="sub orange">과신뢰 → 안주(Complacency)</text><text x="300" y="200" className="sub blue">불신 → 사용 감소</text>
      <circle className="ev-dot" cx={pt[0]} cy={pt[1]} r="8" />
      <text x="235" y="232" textAnchor="middle" className="sub">자동화의 실제 능력 (기술 성숙도)</text><text x="18" y="120" className="sub" transform="rotate(-90 18 120)" textAnchor="middle">사람의 신뢰</text>
    </svg>
    <Note>{p === 'over' ? '실제 성능보다 신뢰가 높으면 안주(Complacency)·Out-of-the-loop가 생기고, 이 상태에서 자동화가 실패하면 큰 문제가 됩니다.' : p === 'under' ? '실제 성능보다 신뢰가 낮으면 불신으로 자동화를 덜 써서 이점을 잃습니다.' : '대각선 위 = 신뢰가 기술 성숙도에 맞게 보정(Calibration)된 최적 상태입니다.'}</Note>
  </>
}

const heuristicCases = [['파일을 올리는 동안 진행률 바가 보인다', '1 시스템 상태의 가시성'], ['지운 파일이 “휴지통”으로 간다', '2 시스템과 현실 세계의 일치 (메타포)'], ['실수로 지운 글을 Ctrl+Z로 되돌린다', '3 사용자 제어와 자유 (비상구)'], ['삭제 전에 “정말 삭제할까요?”를 묻는다', '5 오류 방지 (실행 전 확인)'], ['초보자는 메뉴, 숙련자는 단축키를 쓴다', '7 사용의 융통성과 효율성'], ['오류 메시지가 쉬운 말로 원인과 해결 방법을 알려 준다', '9 오류 인식·진단·복구 지원']]
function Heuristics() {
  const [open, setOpen] = useState<number[]>([])
  return <div className="ev-cards">{heuristicCases.map(([c, a], i) => <button key={c} type="button" aria-expanded={open.includes(i)} onClick={() => setOpen(o => o.includes(i) ? o.filter(x => x !== i) : [...o, i])}><span>{c}</span><strong>{open.includes(i) ? a : '어떤 휴리스틱? 눌러서 확인'}</strong></button>)}</div>
}

/* ---------- 9강 ---------- */
function Percentile() {
  const [mode, setMode] = useState<'clear' | 'reach'>('clear')
  const z = mode === 'clear' ? 1.645 : -1.645
  const px = (v: number) => 220 + v * 60, py = (v: number) => 180 - Math.exp(-v * v / 2) * 150
  const curve = Array.from({ length: 81 }, (_, i) => -3.5 + i * 7 / 80)
  const shaded = curve.filter(v => mode === 'clear' ? v <= z : v >= z)
  return <>
    <Toggle value={mode} onChange={setMode} options={[['clear', '여유 공간 → 95th'], ['reach', '도달 거리 → 5th']]} />
    <svg className="ev-svg narrow" viewBox="0 0 440 220" role="img" aria-label="정규분포에서 5th, 95th 퍼센타일">
      <polygon className="ev-area" points={`${px(shaded[0]!)},180 ${shaded.map(v => `${px(v)},${py(v)}`).join(' ')} ${px(shaded[shaded.length - 1]!)},180`} />
      <polyline className="ev-line" points={curve.map(v => `${px(v)},${py(v)}`).join(' ')} />
      <line className="ev-axis" x1="10" y1="180" x2="430" y2="180" />
      <line className="ev-cut" x1={px(z)} y1="20" x2={px(z)} y2="185" /><text x={px(z)} y="200" textAnchor="middle" className="strong">{mode === 'clear' ? '95th' : '5th'}</text>
      <text x="40" y="200" className="sub">작은 사람</text><text x="400" y="200" textAnchor="end" className="sub">큰 사람</text>
    </svg>
    <Note>{mode === 'clear' ? '통로 폭, 다리·머리 공간 같은 여유 공간은 가장 큰 사람도 들어가야 합니다 → 95th 퍼센타일로 설계하면 그보다 작은 95%가 모두 수용됩니다.' : '선반 높이, 버튼 위치 같은 도달 거리는 가장 작은 사람도 닿아야 합니다 → 5th 퍼센타일로 설계하면 그보다 큰 95%가 모두 닿습니다.'} 둘이 충돌하면 조절 가능 설계를 씁니다.</Note>
  </>
}

function Reach() {
  return <>
    <svg className="ev-svg narrow" viewBox="0 0 440 230" role="img" aria-label="책상 위에서 본 도달 영역">
      <rect className="ev-scene" x="20" y="20" width="400" height="190" rx="8" />
      <path className="ev-reach big" d="M 70 210 A 150 150 0 0 1 370 210 Z" />
      <path className="ev-reach small" d="M 120 210 A 100 100 0 0 1 320 210 Z" />
      <circle cx="220" cy="214" r="16" className="ev-person" /><text x="220" y="200" textAnchor="middle" className="sub">작업자</text>
      <rect className="ev-item hot" x="190" y="140" width="22" height="16" rx="3" /><rect className="ev-item hot" x="245" y="150" width="22" height="16" rx="3" />
      <rect className="ev-item" x="100" y="110" width="22" height="16" rx="3" /><rect className="ev-item" x="330" y="120" width="22" height="16" rx="3" />
      <text x="220" y="105" textAnchor="middle" className="sub blue">5th 도달 영역</text><text x="220" y="52" textAnchor="middle" className="sub">95th 도달 영역</text>
    </svg>
    <Note>Reach envelope: 몸을 기울이거나 구부리지 않고 손이 닿는 3차원 영역. 자주 쓰는 물건(파랑)일수록 가장 작은 사람의 도달 영역 안, 몸 가까이에 둡니다. 영역 밖 물건은 손을 뻗거나 몸을 구부리게 만들어 반복되면 근골격계 질환을 유발할 수 있습니다.</Note>
  </>
}

/* ---------- 10–11강 ---------- */
function Ecg() {
  const beats = [60, 205, 360]
  const wave = (t: number) => beats.reduce((s, b) => s + 10 * Math.exp(-(((t - b + 40) / 9) ** 2)) - 12 * Math.exp(-(((t - b + 6) / 3) ** 2)) + 75 * Math.exp(-(((t - b) / 3.2) ** 2)) - 18 * Math.exp(-(((t - b - 6) / 3) ** 2)) + 18 * Math.exp(-(((t - b - 45) / 14) ** 2)), 0)
  const pts = Array.from({ length: 501 }, (_, i) => `${20 + i},${130 - wave(i)}`).join(' ')
  return <>
    <svg className="ev-svg" viewBox="0 0 540 190" role="img" aria-label="심전도 파형과 RR 간격">
      <polyline className="ev-line" points={pts} />
      <text x={20 + beats[0]! - 40} y="108" textAnchor="middle" className="sub">P</text><text x={20 + beats[0]!} y="45" textAnchor="middle" className="strong">R</text><text x={20 + beats[0]! + 45} y="100" textAnchor="middle" className="sub">T</text><text x={20 + beats[0]! + 14} y="160" className="sub">QRS</text>
      {beats.slice(1).map((b, i) => { const a = beats[i]!; return <g key={b}><Arrow x1={20 + a + 4} y1={30} x2={20 + b} y2={30} tone="orange" /><Arrow x1={20 + b - 4} y1={30} x2={20 + a} y2={30} tone="orange" /><text x={20 + (a + b) / 2} y="22" textAnchor="middle" className="sub orange">RR {i === 0 ? '(1)' : '(2)'}</text></g> })}
    </svg>
    <Note>R-피크 사이 시간(RR 간격)이 박동마다 조금씩 달라지는 정도가 HRV입니다. RR(1)과 RR(2)의 길이가 다른 것을 보세요. Lead II는 R-피크를 가장 정확히 측정해 HRV에 주로 씁니다.</Note>
  </>
}

function EmgFatigue() {
  const [tired, setTired] = useState(false)
  const spec = (f: number, peak: number) => Math.exp(-(((Math.log(f) - Math.log(peak)) / 0.55) ** 2))
  const x = (f: number) => 30 + (f - 20) / 480 * 490
  const path = (peak: number) => Array.from({ length: 97 }, (_, i) => 20 + i * 5).map(f => `${x(f)},${170 - spec(f, peak) * 140}`).join(' ')
  const mdf = tired ? 70 : 105
  return <>
    <Toggle value={tired ? 't' : 'f'} onChange={v => setTired(v === 't')} options={[['f', '피로 전'], ['t', '피로 후']]} />
    <svg className="ev-svg" viewBox="0 0 540 200" role="img" aria-label="근전도 파워 스펙트럼의 이동">
      <line className="ev-axis" x1="30" y1="170" x2="525" y2="170" />
      <polyline className="ev-line ghost" points={path(tired ? 90 : 55)} />
      <polyline className="ev-line" points={path(tired ? 55 : 90)} />
      <line className="ev-cut" x1={x(mdf)} y1="20" x2={x(mdf)} y2="172" /><text x={x(mdf) + 6} y="32" className="strong">MDF</text>
      {[20, 100, 200, 300, 400, 500].map(f => <text key={f} x={x(f)} y="188" textAnchor="middle" className="sub">{f}Hz</text>)}
    </svg>
    <Note>{tired ? '피로하면 고주파 성분이 줄고 저주파 성분이 늘어 스펙트럼이 왼쪽으로 이동 → 중앙 주파수(MDF)·평균 주파수(MF)가 낮아집니다.' : 'EMG 신호는 대략 20–500Hz 대역에 분포합니다. 파워 스펙트럼 밀도(PSD)로 주파수 분포를 봅니다.'} (곡선 모양은 예시)</Note>
  </>
}

/* ---------- 12강 ---------- */
function Yerkes() {
  const [a, setA] = useState(50)
  const perf = (v: number) => Math.exp(-(((v - 50) / 28) ** 2))
  const x = (v: number) => 40 + v * 4.6, y = (v: number) => 175 - perf(v) * 140
  return <>
    <label className="ergo-range">각성 수준<input type="range" min="0" max="100" value={a} onChange={e => setA(+e.target.value)} /></label>
    <svg className="ev-svg narrow" viewBox="0 0 520 200" role="img" aria-label="각성과 수행의 역 U자 관계">
      <line className="ev-axis" x1="40" y1="175" x2="510" y2="175" />
      <polyline className="ev-line" points={Array.from({ length: 101 }, (_, v) => `${x(v)},${y(v)}`).join(' ')} />
      <circle className="ev-dot" cx={x(a)} cy={y(a)} r="8" />
      <text x="60" y="193" className="sub">낮은 각성</text><text x="500" y="193" textAnchor="end" className="sub">높은 각성</text><text x={x(50)} y="25" textAnchor="middle" className="sub">최적 수행</text>
    </svg>
    <Note>{a < 30 ? '각성이 낮으면 정보 처리가 느려지고 경계성이 떨어집니다.' : a > 70 ? '과각성: 지각적 협소화, 인지적 터널링, 작업기억 저하, 익숙한 반응 의존 → 수행 저하.' : '적정 각성에서 수행이 가장 높습니다 (Yerkes–Dodson 역 U자).'}</Note>
  </>
}

function Workload() {
  const [need, setNeed] = useState(40), [avail, setAvail] = useState(60)
  const ratio = need / avail
  return <>
    <label className="ergo-range">필요한 시간 <strong>{need}분</strong><input type="range" min="10" max="90" value={need} onChange={e => setNeed(+e.target.value)} /></label>
    <label className="ergo-range">사용 가능한 시간 <strong>{avail}분</strong><input type="range" min="20" max="90" value={avail} onChange={e => setAvail(+e.target.value)} /></label>
    <div className="ev-gauge"><i style={{ width: `${Math.min(ratio, 1.5) / 1.5 * 100}%` }} className={ratio > 1 ? 'over' : ratio > 0.8 ? 'warn' : ''} /><b style={{ left: `${0.8 / 1.5 * 100}%` }}>0.8</b><b style={{ left: `${1 / 1.5 * 100}%` }}>1.0</b></div>
    <Note>작업부하 = 필요한 시간 ÷ 사용 가능한 시간 = <strong>{ratio.toFixed(2)}</strong>. {ratio > 1 ? '요구가 처리 능력을 넘는 과부하입니다.' : ratio > 0.8 ? '예상치 못한 상황에 대비할 여유가 부족합니다 (0.8 초과).' : '0.8 이하로 여유가 있습니다.'}</Note>
  </>
}

function Vigilance() {
  const x = (t: number) => 40 + t * 7.5, y = (p: number) => 170 - p * 1.4
  const p = (t: number) => 90 - 35 * (1 - Math.exp(-t / 18))
  return <svg className="ev-svg narrow" viewBox="0 0 520 200" role="img" aria-label="시간에 따른 신호 탐지율 저하">
    <line className="ev-axis" x1="40" y1="170" x2="505" y2="170" /><line className="ev-axis" x1="40" y1="20" x2="40" y2="170" />
    <polyline className="ev-line" points={Array.from({ length: 61 }, (_, t) => `${x(t)},${y(p(t))}`).join(' ')} />
    {[0, 15, 30, 45, 60].map(t => <text key={t} x={x(t)} y="188" textAnchor="middle" className="sub">{t}분</text>)}
    <text x="48" y="30" className="sub">신호 탐지율</text><text x="300" y="70" className="sub orange">시간이 지날수록 신호를 놓침</text>
    <text x="40" y="198" className="sub">대책: 작업시간 조절, 신호 현저성·발생률 조절 (곡선은 예시)</text>
  </svg>
}

/* ---------- 13강 ---------- */
const reasonCases = [['차에서 급하게 내리느라 창문을 닫지 않았다', 'slip'], ['해야 할 일을 기억하지 못해 행동 하나를 빠뜨렸다', 'lapse'], ['한국의 우측 통행 규칙대로 영국에서 운전하다 사고가 났다', 'rule'], ['도로 표지판의 의미를 몰라 위반했다', 'knowledge'], ['과속이 금지인 걸 알면서 과속했다', 'violation']] as const
const reasonLabel = { slip: '실수 (Slip) · 기술기반', lapse: '망각 (Lapse) · 기술기반', rule: '착오 · 규칙기반 에러', knowledge: '착오 · 지식기반 에러', violation: '위반 (Violation)' }
function Reason() {
  const [pick, setPick] = useState<number>(0)
  const hit = reasonCases[pick]![1]
  const on = (k: string) => hit === k
  return <>
    <svg className="ev-svg" viewBox="0 0 580 230" role="img" aria-label="Reason의 인적오류 분류 나무">
      <Box x={10} y={95} w={100} h={40} label="인적오류" />
      <Box x={150} y={40} w={120} h={40} label="의도하지 않은 행동" />
      <Box x={150} y={150} w={120} h={40} label="의도된 행동" />
      <Arrow x1={110} y1={110} x2={150} y2={60} /><Arrow x1={110} y1={120} x2={150} y2={170} />
      <Box x={310} y={10} w={110} h={34} label="실수 (Slip)" tone="blue" active={on('slip')} />
      <Box x={310} y={54} w={110} h={34} label="망각 (Lapse)" tone="blue" active={on('lapse')} />
      <Box x={310} y={120} w={110} h={34} label="착오 (Mistake)" tone="orange" active={on('rule') || on('knowledge')} />
      <Box x={310} y={180} w={110} h={34} label="위반 (Violation)" tone="red" active={on('violation')} />
      <Arrow x1={270} y1={55} x2={310} y2={27} /><Arrow x1={270} y1={65} x2={310} y2={71} /><Arrow x1={270} y1={165} x2={310} y2={137} /><Arrow x1={270} y1={175} x2={310} y2={197} />
      <text x="440" y="50" className="strong blue">기술기반 에러</text>
      <Box x={450} y={100} w={120} h={28} label="규칙기반 에러" tone="orange" active={on('rule')} />
      <Box x={450} y={140} w={120} h={28} label="지식기반 에러" tone="orange" active={on('knowledge')} />
      <Arrow x1={420} y1={133} x2={450} y2={114} /><Arrow x1={420} y1={141} x2={450} y2={154} />
    </svg>
    <div className="ev-cases">{reasonCases.map(([c], i) => <button key={c} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>{c}</button>)}</div>
    <Note>→ <strong>{reasonLabel[hit]}</strong></Note>
  </>
}

const shellParts = { S: ['L–S · Software', '규정, 절차, 교육 내용과 사람 사이'], H: ['L–H · Hardware', '장비, 인터페이스와 사람 사이'], E: ['L–E · Environment', '온도, 조명, 소음 같은 환경과 사람 사이'], L: ['L–L · Liveware', '의사소통, 팀워크 등 사람과 사람 사이'] } as const
function Shell() {
  const [part, setPart] = useState<keyof typeof shellParts>('H')
  const pos = { S: [250, 30], H: [90, 115], E: [410, 115], L: [250, 200] } as const
  return <>
    <svg className="ev-svg narrow" viewBox="0 0 500 260" role="img" aria-label="SHELL 모델">
      {(Object.keys(pos) as (keyof typeof pos)[]).map(k => <g key={k}><line className={`ev-link ${part === k ? 'on' : ''}`} x1="250" y1="130" x2={pos[k][0]} y2={pos[k][1] + 20} /><g className="ev-click" onClick={() => setPart(k)}><Box x={pos[k][0] - 45} y={pos[k][1]} w={90} h={40} label={k} sub={shellParts[k][0].split(' · ')[1]} tone={part === k ? 'orange' : ''} active={part === k} /></g></g>)}
      <circle className="ev-core" cx="250" cy="130" r="34" /><text x="250" y="128" textAnchor="middle" className="strong">L</text><text x="250" y="143" textAnchor="middle" className="sub">사람</text>
    </svg>
    <Note><strong>{shellParts[part][0]}</strong> · {shellParts[part][1]}. 중심의 사람(L)과 주변 요소의 접촉면에 틈이 생길 때 오류가 발생합니다 (Hawkins). 상자를 눌러 보세요.</Note>
  </>
}

function Prevention() {
  const steps = [['오류제거 설계', '위험 요소를 근원적으로 제거하거나 격리한다'], ['오류예방 설계 (Foolproof)', '익숙하지 않은 사람도 실수하기 어렵게 한다 (예: 잘못된 부품은 조립되지 않는 구조)'], ['안전장치 장착', '오류가 나도 사고로 이어지지 않게 한다 (인터록)'], ['경고 시스템', '제거할 수 없는 위험은 경고로 인지·대응하게 한다']]
  return <div className="ev-ladder">{steps.map(([t, d], i) => <div key={t} style={{ marginLeft: `${i * 5}%` }}><span>{i + 1}</span><strong>{t}</strong><p>{d}</p></div>)}<p className="ergo-small">위에서부터 먼저 검토합니다. 아래로 갈수록 사람의 대응에 더 의존합니다.</p></div>
}

const visuals: Record<VisualId, () => ReactNode> = {
  goals: Goals, history: History, hfModel: HfModel, gaze: Gaze, wickens: Wickens, illusion: Illusion, memory: Memory, reaction: Reaction, srk: Srk, stroop: Stroop,
  mentalModel: MentalModel, gulf: Gulf, alert: Alert, controlMatrix: ControlMatrix, stove: Stove, hick: Hick, fitts: Fitts,
  variables: Variables, design: Design, validity: Validity, sus: Sus, hciTimeline: HciTimeline, mhp: Mhp,
  autoTypes: AutoTypes, autoLevels: AutoLevels, trust: Trust, heuristics: Heuristics, percentile: Percentile, reach: Reach,
  ecg: Ecg, emgFatigue: EmgFatigue, yerkes: Yerkes, workload: Workload, vigilance: Vigilance, reason: Reason, shell: Shell, prevention: Prevention,
  'lab-hrv': () => <BiosignalLab id="hrv" />, 'lab-eda': () => <BiosignalLab id="eda" />, 'lab-mvc': () => <BiosignalLab id="mvc" />, 'lab-position': () => <BiosignalLab id="position" />, 'lab-cop': () => <BiosignalLab id="cop" />,
}

export default function ErgoVisual({ id }: { id: VisualId }) {
  const View = visuals[id]
  return <figure className="ergo-visual ergo-lab" id={`ergo-visual-${id}`}>
    <header><span>VISUAL</span><strong>{visualMeta[id].title}</strong></header>
    <View />
  </figure>
}
