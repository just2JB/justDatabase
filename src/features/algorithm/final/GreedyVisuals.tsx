import { useMemo } from 'react'
import { Cells, GraphSvg, HuffmanSvg, Out, Player, type GNode } from './kit'
import { dijkstraFrames, dpCoins, fractionalFrames, greedyCoins, huffmanFrames, INF, kruskalFrames, primFrames, type Edge } from './traces'

const coinCases: [number[], number][] = [[[500, 100, 50, 10, 5, 1], 620], [[500, 100, 60, 50, 10, 5, 1], 120], [[500, 400, 100, 50, 10], 800]]
export function CoinCompare() {
  const fmt = (used: [number, number][]) => used.map(([c, k]) => `${c}×${k}`).join(' + ')
  return <div className="fr-coin-grid">{coinCases.map(([coins, V]) => { const g = greedyCoins(coins, V), d = dpCoins(coins, V), gc = g.reduce((s, x) => s + x[1], 0), dc = d.reduce((s, x) => s + x[1], 0); return <article key={V} className={gc === dc ? 'same' : 'fail'}>
    <h4>{V}원 · 동전 [{coins.join(', ')}]</h4>
    <p><span>탐욕</span><b>{gc}개</b><small>{fmt(g)}</small></p>
    <p><span>DP(최적)</span><b>{dc}개</b><small>{fmt(d)}</small></p>
    <strong>{gc === dc ? '같음 · 탐욕이 최적' : '탐욕 실패!'}</strong>
  </article> })}</div>
}

export const fracObj: [string, number, number][] = [['A', 10, 80], ['B', 12, 120], ['C', 8, 60]]
export function FractionalVisual() {
  const frames = useMemo(() => fractionalFrames(fracObj, 18), [])
  const colors: Record<string, string> = { A: '#9cc3f5', B: '#94d3ae', C: '#f6c88a' }
  return <Player title="분수 배낭 · 용량 18, 물건 (이름, 무게, 가치) = A(10,80) B(12,120) C(8,60)" frames={frames}>{f => <div className="fr-stack">
    <div className="fr-knap-bar" aria-label="배낭 채움">{f.order.filter(n => f.taken[n]).map(n => { const [, w] = fracObj.find(o => o[0] === n)!; return <span key={n} style={{ width: `${(w * f.taken[n]) / 18 * 100}%`, background: colors[n] }}>{n}{f.taken[n] < 1 ? ` × ${+f.taken[n].toFixed(3)}` : ''}<small>{+(w * f.taken[n]).toFixed(2)}</small></span> })}{f.left > 0 ? <span className="left" style={{ width: `${f.left / 18 * 100}%` }}>남음 {f.left}</span> : null}</div>
    <div className="fr-ratio">{f.order.map(n => { const [, w, v] = fracObj.find(o => o[0] === n)!; return <span key={n} className={n === f.cur ? 'hi' : ''} style={{ borderColor: colors[n] }}><b>{n}</b> {v}/{w} = {+(v / w).toFixed(2)}</span> })}</div>
    <p className="fr-mini">가치 합: <b>{+f.total.toFixed(2)}</b></p>
  </div>}</Player>
}

// 13주차 Prim 그래프 (A~G)
export const primNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
export const primEdges: Edge[] = [{ a: 0, b: 1, w: 29 }, { a: 0, b: 5, w: 10 }, { a: 1, b: 2, w: 16 }, { a: 1, b: 6, w: 15 }, { a: 2, b: 3, w: 12 }, { a: 3, b: 4, w: 22 }, { a: 3, b: 6, w: 18 }, { a: 4, b: 5, w: 27 }, { a: 4, b: 6, w: 25 }]
export const primPos: GNode[] = [[60, 70], [230, 40], [390, 100], [370, 260], [200, 300], [50, 230], [230, 170]].map(([x, y], id) => ({ id, x, y, label: primNames[id] }))
export function PrimVisual() {
  const frames = useMemo(() => primFrames(primNames, primEdges), [])
  return <Player title="Prim · 13주차 과제 그래프, 시작 A" frames={frames}>{f => <><div className="fr-split">
    <GraphSvg width={440} height={330} nodes={primPos} edges={primEdges} nodeCls={id => id === f.u ? 'cur' : f.selected[id] ? 'done' : f.updated?.includes(id) ? 'try' : undefined} nodeNote={id => f.selected[id] && id !== f.u ? undefined : f.dist[id] >= INF ? '∞' : String(f.dist[id])} edgeCls={i => { const e = primEdges[i]; const tree = (f.parent[e.b] === e.a && f.selected[e.b]) || (f.parent[e.a] === e.b && f.selected[e.a]); return tree ? 'on' : (f.parent[e.b] === e.a || f.parent[e.a] === e.b) ? 'try' : undefined }} />
    <div className="fr-side"><Cells label="dist" values={f.dist.map(v => v >= INF ? '∞' : v)} index={false} hi={f.updated ?? []} ok={f.selected.map((s, i) => s ? i : -1).filter(i => i >= 0)} /><div className="fr-cells-names">{primNames.map(n => <span key={n}>{n}</span>)}</div><p className="fr-mini"><span className="fr-swatch ok" /> 트리에 들어감 <span className="fr-swatch cur" /> 이번에 고른 정점 · 정점 위 숫자 = 지금 dist</p></div>
  </div><Out title="print(vertex[u], ':', dist)" lines={f.printed} /></>}</Player>
}

// 13주차 Kruskal 그래프 (1~7)
export const kEdges: Edge[] = [{ a: 1, b: 2, w: 29 }, { a: 1, b: 5, w: 75 }, { a: 2, b: 3, w: 35 }, { a: 2, b: 6, w: 34 }, { a: 3, b: 4, w: 7 }, { a: 4, b: 6, w: 23 }, { a: 4, b: 7, w: 13 }, { a: 5, b: 6, w: 53 }, { a: 6, b: 7, w: 25 }]
export const kPos: GNode[] = [[1, 60, 70], [2, 210, 40], [3, 380, 70], [4, 390, 240], [5, 60, 270], [6, 210, 190], [7, 290, 300]].map(([id, x, y]) => ({ id, x, y, label: String(id) }))
export function KruskalVisual() {
  const frames = useMemo(() => kruskalFrames(7, kEdges), [])
  return <Player title="Kruskal · 13주차 과제 그래프 (정점 1~7)" frames={frames}>{f => { const key = (e: Edge) => `${e.a}-${e.b}`; const acc = new Set(f.accepted.map(i => key(f.sorted[i]))), rej = new Set(f.rejected.map(i => key(f.sorted[i]))), cur = f.sorted[f.idx]; return <><div className="fr-split">
    <GraphSvg width={440} height={330} nodes={kPos} edges={kEdges} nodeCls={id => cur && (cur.a === id || cur.b === id) ? 'cur' : undefined} edgeCls={i => { const k = key(kEdges[i]); return cur && key(cur) === k ? (acc.has(k) ? 'on now' : 'bad now') : acc.has(k) ? 'on' : rej.has(k) ? 'bad' : undefined }} />
    <div className="fr-side">
      <div className="fr-edge-list">{f.sorted.map((e, i) => <span key={i} className={[f.accepted.includes(i) ? 'ok' : '', f.rejected.includes(i) ? 'bad' : '', i === f.idx ? 'hi' : ''].join(' ')}>({e.a},{e.b}) {e.w}</span>)}</div>
      <Cells label="parent (0번 칸은 안 씀)" values={f.parent} />
    </div>
  </div><Out title="print(a, b, parent)" lines={f.printed} /></> }}</Player>
}

// 13주차 Dijkstra 그래프
export const dNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const I = INF
export const dAdj = [[0, 7, I, I, 3, 10, I], [7, 0, 4, 10, 2, 6, I], [I, 4, 0, 2, I, I, I], [I, 10, 2, 0, 11, 9, 4], [3, 2, I, 11, 0, I, 5], [10, 6, I, 9, I, 0, I], [I, I, I, 4, 5, I, 0]]
export const dEdges: Edge[] = dAdj.flatMap((row, a) => row.map((w, b) => ({ a, b, w })).filter(e => e.b > a && e.w > 0 && e.w < INF))
export const dPos: GNode[] = [[40, 170], [180, 100], [340, 45], [420, 175], [180, 270], [250, 32], [330, 290]].map(([x, y], id) => ({ id, x, y, label: dNames[id] }))
export function DijkstraVisual() {
  const frames = useMemo(() => dijkstraFrames(dNames, dAdj, 0), [])
  return <Player title="Dijkstra · 13주차 과제 그래프, 시작 A" frames={frames}>{f => <><div className="fr-split">
    <GraphSvg width={460} height={330} nodes={dPos} edges={dEdges} nodeCls={id => id === f.u ? 'cur' : f.found[id] ? 'done' : f.updated?.includes(id) ? 'try' : undefined} nodeNote={id => f.dist[id] >= INF ? '∞' : String(f.dist[id])} edgeCls={i => { const e = dEdges[i]; return (f.path[e.b] === e.a && f.found[e.b] && e.b !== 0) || (f.path[e.a] === e.b && f.found[e.a] && e.a !== 0) ? 'on' : undefined }} />
    <div className="fr-side"><Cells label="dist" values={f.dist.map(v => v >= INF ? '∞' : v)} index={false} hi={f.updated ?? []} ok={f.found.map((s, i) => s ? i : -1).filter(i => i >= 0)} /><div className="fr-cells-names">{dNames.map(n => <span key={n}>{n}</span>)}</div><p className="fr-mini">path(직전 정점): {f.path.map((p, i) => `${dNames[i]}←${dNames[p]}`).join(' ')}</p></div>
  </div><Out title="print('Step%2d:' % (i+1), dist)" lines={f.printed} /></>}</Player>
}

export const huffFreq: [string, number][] = [['A', 5], ['B', 9], ['C', 12], ['D', 13], ['E', 16], ['F', 45]]
export function HuffmanVisual() {
  const { frames, codes } = useMemo(() => huffmanFrames(huffFreq), [])
  return <Player title="허프만 코드 · 빈도 A5 B9 C12 D13 E16 F45" frames={frames}>{f => <div>
    <HuffmanSvg roots={f.forest} highlight={f.merged} />
    {f.forest.length === 1 ? <div className="fr-codes">{huffFreq.map(([c, w]) => <span key={c}><b>{c}</b> {codes[c]} <small>{w}×{codes[c].length}</small></span>)}</div> : null}
  </div>}</Player>
}
