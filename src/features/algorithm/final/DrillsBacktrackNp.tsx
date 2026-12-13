import { useMemo, useRef, useState, type MouseEvent } from 'react'
import { Choice } from './kit'
import { Drill, shuffle, type DStep } from './drill'
import { subsetSumRows } from './traces'

// ------------------------------------------------------------------ N-Queen: 직접 놓고 되돌리기
const solutionsCount: Record<number, number> = { 4: 2, 5: 10, 6: 4 }
export function QueenPlay() {
  const [N, setN] = useState(4)
  const [queens, setQueens] = useState<number[]>([])
  const [bad, setBad] = useState<{ at: [number, number]; by: [number, number][] } | null>(null)
  const [found, setFound] = useState<string[]>([])
  const [log, setLog] = useState<string>('0행부터 한 행에 퀸 하나씩 놓습니다. 안전한 칸을 누르세요.')
  const [miss, setMiss] = useState(0)
  const row = queens.length
  const attackers = (r: number, c: number) => queens.map((qc, qr) => [qr, qc] as [number, number]).filter(([qr, qc]) => qc === c || Math.abs(qc - c) === r - qr)
  const stuck = row < N && Array.from({ length: N }, (_, c) => c).every(c => attackers(row, c).length > 0)
  const place = (r: number, c: number) => {
    if (r !== row || row >= N) { setLog(r < row ? '이미 놓은 행입니다. 바꾸려면 “되돌리기(백트래킹)”를 누르세요.' : `지금은 ${row}행 차례입니다. 위 행부터 차례로 놓아요.`); return }
    const by = attackers(r, c)
    if (by.length) { setBad({ at: [r, c], by }); setMiss(m => m + 1); setLog(`(${r}, ${c})는 ${by.map(([a, b]) => `(${a}, ${b})`).join(', ')}의 퀸과 ${by.some(([, b]) => b === c) ? '같은 열' : '대각선'}이라 유망하지 않음`); return }
    const next = [...queens, c]; setBad(null); setQueens(next)
    if (next.length === N) { const key = next.join(','); const isNew = !found.includes(key); if (isNew) setFound([...found, key]); setLog(isNew ? `해 [${key}] 발견! (${found.length + 1}/${solutionsCount[N]}) 되돌리기로 다른 해를 찾아보세요.` : `[${key}]는 이미 찾은 해입니다. 되돌려서 다른 칸을 시도하세요.`) }
    else setLog(`(${r}, ${c})에 놓음 → ${r + 1}행으로`)
  }
  const undo = () => { if (!queens.length) return; const last = queens[queens.length - 1]; setQueens(queens.slice(0, -1)); setBad(null); setLog(`백트래킹: ${queens.length - 1}행의 퀸(열 ${last})을 치우고 그 행의 다른 칸을 시도합니다.`) }
  const reset = (n = N) => { setN(n); setQueens([]); setBad(null); setFound([]); setMiss(0); setLog('0행부터 한 행에 퀸 하나씩 놓습니다. 안전한 칸을 누르세요.') }
  const all = found.length === solutionsCount[N]
  return <div className="algo-visual fr-drill">
    <div className="fr-drill-head"><h3>N-Queen · 직접 놓고 되돌리며 모든 해 찾기</h3><span className="fr-drill-score">해 {found.length} / {solutionsCount[N]} · 실수 {miss}</span></div>
    <Choice label="N" value={String(N)} onChange={v => reset(Number(v))} options={[4, 5, 6].map(n => ({ id: String(n), label: `${n}-Queen` }))} />
    <p className="fr-drill-goal">백트래킹을 손으로 해 봅니다. 공격받는 칸을 누르면 어느 퀸 때문인지 보여 줍니다. 놓을 칸이 없으면 되돌리세요.</p>
    <div className="fr-split">
      <div className="fr-board" style={{ ['--n' as string]: N }} role="grid" aria-label={`${N}×${N} 체스판`}>{Array.from({ length: N * N }, (_, k) => { const r = Math.floor(k / N), c = k % N, q = queens[r] === c, isBad = bad && bad.at[0] === r && bad.at[1] === c, att = bad?.by.some(([a, b]) => a === r && b === c); return <button type="button" key={k} className={[(r + c) % 2 ? 'dark' : '', q ? 'queen' : '', isBad ? 'try-bad' : '', att ? 'attacker' : '', r === row && !stuck ? 'turn' : '', queens.length === N && q ? 'win' : ''].join(' ')} onClick={() => place(r, c)} aria-label={`${r}행 ${c}열${q ? ' 퀸' : ''}`}>{q ? '♛' : isBad ? '✕' : ''}</button> })}</div>
      <div className="fr-side">
        <p className="fr-status" aria-live="polite">{stuck ? <b>{row}행에 안전한 칸이 없습니다 → 되돌리기! </b> : null}{log}</p>
        <p className="fr-mini">현재 queens = [{queens.join(', ')}]</p>
        <p className="fr-mini">찾은 해: {found.length ? found.map(f => `[${f}]`).join(' ') : '없음'}</p>
        {all ? <p className="fr-drill-ok">🎉 {N}-Queen의 해 {solutionsCount[N]}개를 모두 찾았어요!</p> : null}
        <div className="fr-drill-tools"><button type="button" onClick={undo} disabled={!queens.length}>되돌리기 (백트래킹)</button><button type="button" onClick={() => reset()}>처음부터</button></div>
      </div>
    </div>
  </div>
}

// ------------------------------------------------------------------ 부분집합의 합: 노드마다 판정
const ssSets = { hw: { S: [3, 34, 4, 12, 5, 2], M: 9, name: '14주차 과제 (M = 9)' }, small: { S: [2, 3, 5, 7], M: 10, name: '[2, 3, 5, 7], M = 10' }, tight: { S: [1, 4, 6, 8], M: 12, name: '[1, 4, 6, 8], M = 12' } }
export function SubsetDrill() {
  const [key, setKey] = useState<keyof typeof ssSets>('small')
  const { S, M } = ssSets[key]
  const rows = useMemo(() => subsetSumRows(S, M), [S, M])
  const steps: DStep[] = rows.map(r => {
    const ans = r.status === 'cut' ? (r.detail.includes('>') ? 'over' : 'short') : r.status
    return { prompt: <>노드 <b>{r.label}</b> (합 {r.label === '[]' ? 0 : r.label.slice(1, -1).split(', ').map(Number).reduce((a, b) => a + b, 0)}). 어떻게 될까?</>, answers: [ans], options: [{ id: 'expand', label: '유망 → 자식으로 계속' }, { id: 'solution', label: '합 = M → 해 출력' }, { id: 'over', label: '합 > M → 가지치기' }, { id: 'short', label: '합 + 남은 합 < M → 가지치기' }, { id: 'leaf', label: '더 고를 원소 없음 → 끝' }], hint: <>순서대로 확인: ① 합 = M이면 해 ② 합 &gt; M이면 가지치기 ③ 합 + 남은 수 합 &lt; M이면 가지치기 ④ 아니면 계속. (M = {M})</>, explain: <>{r.label}: {r.detail}</> }
  })
  return <>
    <Choice label="집합" value={key} onChange={setKey} options={(Object.keys(ssSets) as (keyof typeof ssSets)[]).map(id => ({ id, label: ssSets[id].name }))} />
    <Drill key={key} title="부분집합의 합 · 상태 공간 트리 노드 판정" goal={<>S = [{S.join(', ')}], M = {M}. 과제 코드가 방문하는 순서대로 노드가 나옵니다. 각 노드에서 무슨 일이 일어나는지 고르세요.</>} steps={steps}>{d => <ol className="fr-outline" aria-label="방문한 노드">{rows.slice(0, Math.min(d.i + 1, rows.length)).map((r, k) => <li key={k} className={k === d.i ? 'now' : r.status} style={{ paddingLeft: 10 + r.depth * 18 }}><span className="tag">{k === d.i ? '?' : r.status === 'solution' ? '해!' : r.status === 'cut' ? '가지치기' : r.status === 'leaf' ? '끝' : '계속'}</span><b>{r.label}</b>{k < d.i ? <small>{r.detail}</small> : null}</li>)}</ol>}</Drill>
  </>
}

// ------------------------------------------------------------------ NP 분류: 벤 다이어그램에 넣기
type Region = 'P' | 'NPC' | 'NPH'
const problems: [string, Region, string][] = [
  ['정렬', 'P', 'O(n log n) 알고리즘이 있습니다.'], ['최소 신장 트리', 'P', 'Prim·Kruskal로 다항 시간.'], ['단일 출발 최단 경로', 'P', 'Dijkstra로 다항 시간.'], ['이진 탐색', 'P', 'O(log n).'],
  ['SAT', 'NPC', '쿡의 정리: 최초의 NP-완전 문제.'], ['3-SAT', 'NPC', 'SAT에서 환원되는 대표 NP-완전 문제.'], ['해밀턴 사이클', 'NPC', '증거(순서)를 주면 다항 시간 검증, NP-하드.'], ['TSP 결정형 (길이 K 이하?)', 'NPC', '결정형 TSP는 NP-완전.'], ['부분집합의 합 (결정형)', 'NPC', '대표 NP-완전 문제.'], ['0-1 배낭 (결정형)', 'NPC', 'O(nW)는 의사 다항 시간 → 여전히 NP-완전.'], ['그래프 3-색칠', 'NPC', '결정형 그래프 색칠은 NP-완전.'],
  ['정지 문제', 'NPH', 'NP-하드이지만 결정 불가능해서 NP가 아닙니다.'], ['TSP 최적화형 (최단 순회 길이 구하기)', 'NPH', '예/아니오 문제가 아니라 NP에 속하지 않는 NP-하드.'],
]
const regionName: Record<Region | 'NP', string> = { P: 'P', NPC: 'NP-완전', NPH: 'NP-하드 (NP 밖)', NP: 'NP (P도 NP-완전도 아님)' }
export function NpDrill() {
  const [seed, setSeed] = useState(0)
  const order = useMemo(() => shuffle(problems), [seed])
  const svg = useRef<SVGSVGElement>(null)
  const steps: DStep[] = order.map(([name, region, why]) => ({ prompt: <>“<b>{name}</b>” → 어느 영역에 속할까? (P ≠ NP라고 가정)</>, answers: [region], options: (['P', 'NPC', 'NPH'] as Region[]).map(r => ({ id: r, label: regionName[r] })), hint: 'P: 다항 시간에 풂 · NP-완전: NP이면서 NP-하드 · NP-하드만: NP 밖(결정 불가능하거나 결정 문제가 아님).', explain: <>{name} → {regionName[region]}: {why}</> }))
  const regionAt = (e: MouseEvent<SVGSVGElement>): Region | 'NP' | null => {
    const el = svg.current; if (!el) return null
    const pt = el.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY
    const m = el.getScreenCTM(); if (!m) return null
    const { x, y } = pt.matrixTransform(m.inverse())
    const inE = (cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
    const inNP = inE(200, 150, 170, 125), inNPH = inE(430, 150, 175, 135), inP = inE(150, 150, 80, 70)
    if (inP) return 'P'; if (inNP && inNPH) return 'NPC'; if (inNPH) return 'NPH'; if (inNP) return 'NP'; return null
  }
  return <Drill key={seed} title="P · NP · NP-완전 · NP-하드 분류하기" goal="문제 이름을 보고 벤 다이어그램의 영역을 눌러 넣으세요(아래 버튼도 가능)." steps={steps} onNew={() => setSeed(s => s + 1)} newLabel="순서 섞기">{d => {
    const placed = order.slice(0, d.i)
    const at: Record<Region, [number, number]> = { P: [150, 150], NPC: [330, 150], NPH: [520, 150] }
    return <svg ref={svg} className="fr-np-drill" viewBox="0 0 620 300" role="img" aria-label="P, NP, NP-완전, NP-하드 벤 다이어그램. 영역을 눌러 답합니다." onClick={e => { const r = regionAt(e); if (r && !d.done) d.pick(r) }}>
      <ellipse cx="430" cy="150" rx="175" ry="135" className="nph" /><ellipse cx="200" cy="150" rx="170" ry="125" className="np" /><ellipse cx="150" cy="150" rx="80" ry="70" className="p" />
      <text x="60" y="40" className="lbl">NP</text><text x="560" y="34" className="lbl">NP-하드</text><text x="150" y="98" textAnchor="middle" className="lbl">P</text><text x="330" y="52" textAnchor="middle" className="lbl">NP-완전</text>
      {(['P', 'NPC', 'NPH'] as Region[]).map(r => { const list = placed.filter(p => p[1] === r); return list.map((p, k) => <text key={p[0]} x={at[r][0]} y={at[r][1] - 30 + k * 16 + (r === 'P' ? 0 : 0)} textAnchor="middle" className="item">{p[0].length > 12 ? p[0].slice(0, 11) + '…' : p[0]}</text>) })}
      {d.wrong ? <text x="310" y="292" textAnchor="middle" className="bad">✕ {regionName[d.wrong as Region]} 아님</text> : null}
    </svg>
  }}</Drill>
}
