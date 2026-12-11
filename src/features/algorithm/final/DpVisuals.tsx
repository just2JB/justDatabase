import { useMemo, useState, type ReactNode } from 'react'
import { Choice, Grid, Out, Player, TreeSvg } from './kit'
import { binomialFrames, fibCallTree, floydFrames, INF, knapsackFrames, lcsFrames, type BT, type CallNode, type TableFrame } from './traces'

function toBT(node: CallNode): BT { return { id: node.id, label: String(node.n), left: node.children[0] && toBT(node.children[0]), right: node.children[1] && toBT(node.children[1]) } }
function flatten(node: CallNode): CallNode[] { return [node, ...node.children.flatMap(flatten)] }

export function FibTreeVisual() {
  const [memo, setMemo] = useState<'dc' | 'memo'>('dc')
  const root = useMemo(() => fibCallTree(5, memo === 'memo'), [memo])
  const all = useMemo(() => flatten(root).sort((a, b) => a.order - b.order), [root])
  const frames = useMemo(() => all.map((c, i) => ({ text: c.memoHit ? `fib(${c.n}) 호출 → mem[${c.n}]에 이미 값이 있어 재귀 없이 바로 반환` : c.n < 2 ? `fib(${c.n}) 호출 → 기저값 ${c.n} 반환` : `fib(${c.n}) 호출 → fib(${c.n - 1}) + fib(${c.n - 2}) 를 구하러 내려감`, upto: i, calls: i + 1 })), [all])
  const byId = new Map(all.map(c => [c.id, c]))
  const repeated = memo === 'dc' ? new Set(all.filter((c, i) => all.findIndex(d => d.n === c.n) !== i).map(c => c.id)) : new Set<string>()
  return <>
    <Choice label="방식" value={memo} onChange={setMemo} options={[{ id: 'dc', label: '분할 정복 fib(5)' }, { id: 'memo', label: '메모이제이션 fib_dp_mem(5)' }]} />
    <Player key={memo} title={memo === 'dc' ? `분할 정복 · 호출 ${all.length}번 (같은 값을 여러 번 계산)` : `메모이제이션 · 호출 ${all.length}번 (한 번 구한 값은 저장)`} frames={frames}>{f => <div>
      <TreeSvg root={toBT(root)} gapX={46} gapY={58} nodeCls={id => { const c = byId.get(id)!; return c.order > f.upto ? 'hidden' : c.memoHit ? 'memo' : c.order === f.upto ? 'cur' : repeated.has(id) ? 'repeat' : 'done' }} />
      <p className="fr-mini">호출 수: <b>{f.calls}</b> / {all.length} · {memo === 'dc' ? <><span className="fr-swatch repeat" /> 이미 계산했던 값을 또 계산하는 호출</> : <><span className="fr-swatch memo" /> 저장된 값을 꺼내 쓰는 호출</>}</p>
    </div>}</Player>
  </>
}

/** DP 표 하나를 그린다. head·rowHead는 머리글. */
function DpTable({ f, head, rowHead, corner, compact }: { f: TableFrame; head: ReactNode[]; rowHead: ReactNode[]; corner?: ReactNode; compact?: boolean }) {
  const has = (list: [number, number][] | undefined, r: number, c: number) => !!list?.some(([a, b]) => a === r && b === c)
  return <Grid compact={compact} corner={corner} head={head} rowHead={rowHead} rows={f.table.map(row => row.map(v => v ?? ''))} cell={(r, c) => [has(f.pick, r, c) ? 'pick' : '', f.cur?.[0] === r && f.cur?.[1] === c ? 'cur' : '', has(f.deps, r, c) ? 'dep' : '', has(f.path, r, c) ? 'path' : '', f.table[r][c] === null ? 'empty' : ''].join(' ')} />
}

export function BinomialVisual() {
  const frames = useMemo(() => binomialFrames(6, 3), [])
  return <Player title="bino_coef_dp(6, 3) · 파스칼 삼각형을 표로" frames={frames}>{f => <><DpTable f={f} corner="i \ j" head={[0, 1, 2, 3]} rowHead={[0, 1, 2, 3, 4, 5, 6]} /><p className="fr-mini"><span className="fr-swatch cur" /> 지금 칸 <span className="fr-swatch dep" /> 더하는 두 칸 (윗줄 j−1, 윗줄 j). 분할 정복은 같은 칸을 여러 번 다시 구해 호출이 2·C(n,k) − 1 = 39번.</p></>}</Player>
}

const knapItems: [number, number][] = [[2, 3], [3, 9], [5, 5]]
export function KnapsackVisual() {
  const frames = useMemo(() => knapsackFrames(knapItems, 7), [])
  const back = frames.findIndex(f => f.path)
  return <Player title="0-1 배낭 DP · 용량 7, 물건 (무게, 가치) = (2,3) (3,9) (5,5)" frames={frames} jumps={[{ label: '1번 행', step: 1 }, { label: '2번 행', step: 9 }, { label: '3번 행', step: 17 }, { label: '역추적', step: back }]}>{f => <><DpTable f={f} corner="물건 \ 용량" head={[0, 1, 2, 3, 4, 5, 6, 7]} rowHead={['없음', '1 (2,3)', '2 (3,9)', '3 (5,5)']} /><p className="fr-mini"><span className="fr-swatch cur" /> 지금 칸 <span className="fr-swatch dep" /> 비교하는 칸: 바로 위(안 넣기) · 위 행에서 무게만큼 왼쪽(넣기) <span className="fr-swatch pick" /> 넣은 물건</p></>}</Player>
}

const lcsExamples = { small: ['ABCBDAB', 'BDCABA'], hw: ['GAME OVER', 'HELLO WORLD'] } as const
export function LcsVisual() {
  const [key, setKey] = useState<keyof typeof lcsExamples>('small')
  const [X, Y] = lcsExamples[key]
  const frames = useMemo(() => lcsFrames(X, Y), [X, Y])
  const back = frames.findIndex(f => f.path)
  const show = (c: string) => c === ' ' ? '␣' : c
  return <>
    <Choice label="예제" value={key} onChange={setKey} options={[{ id: 'small', label: '작은 예제 ABCBDAB / BDCABA' }, { id: 'hw', label: '12주차 과제 GAME OVER / HELLO WORLD' }]} />
    <Player key={key} title={`LCS · X = "${X}", Y = "${Y}"`} frames={frames} jumps={[{ label: '표 채우기', step: 0 }, { label: '역추적', step: back }]}>{f => <><DpTable compact={key === 'hw'} f={f} corner="X \ Y" head={['∅', ...[...Y].map(show)]} rowHead={['∅', ...[...X].map(show)]} /><p className="fr-mini"><span className="fr-swatch dep" /> 참고하는 칸 (같으면 ↖ 대각선, 다르면 ↑ 위 · ← 왼쪽 중 큰 값) <span className="fr-swatch path" /> 역추적 경로 <span className="fr-swatch pick" /> LCS에 들어간 글자</p></>}</Player>
  </>
}

export const floydNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const I = INF
export const floydWeight = [[0, 7, I, I, 3, 10, I], [7, 0, 4, 10, 2, 6, I], [I, 4, 0, 2, I, I, I], [I, 10, 2, 0, 11, 9, 4], [3, 2, I, 11, 0, 13, 5], [10, 6, I, 9, 13, 0, I], [I, I, I, 4, 5, I, 0]]
export function FloydVisual() {
  const frames = useMemo(() => floydFrames(floydWeight, floydNames), [])
  return <Player title="Floyd · 12주차 과제 그래프 (7개 정점)" frames={frames} jumps={frames.map((f, i) => ({ label: f.k < 0 ? '처음' : `k=${floydNames[f.k]}`, step: i }))}>{f => <><Grid compact corner="" head={floydNames} rowHead={floydNames} rows={f.D.map(r => r.map(v => v >= INF ? '∞' : v))} cell={(r, c) => [f.changed.includes(`${r},${c}`) ? 'cur' : '', f.k >= 0 && (r === f.k || c === f.k) ? 'dep' : ''].join(' ')} /><p className="fr-mini"><span className="fr-swatch dep" /> k행·k열 (이 값들을 더해 비교) <span className="fr-swatch cur" /> 이번 k에서 줄어든 칸. k행·k열과 대각선은 그 단계에서 절대 바뀌지 않습니다.</p></>}</Player>
}

export function FloydOutput() { const D = floydFrames(floydWeight, floydNames).at(-1)!.D; return <Out title="최종 거리 행렬" lines={D.map((r, i) => `${floydNames[i]}: ${r.map(v => String(v).padStart(3)).join(' ')}`)} /> }
