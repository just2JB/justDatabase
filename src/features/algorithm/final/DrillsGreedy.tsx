import { useMemo, useState } from 'react'
import { Cells, Choice, GraphSvg, HuffmanSvg } from './kit'
import { Drill, rand, shuffle, type DStep } from './drill'
import { INF, huffmanFrames, type Edge } from './traces'
import { dAdj, dEdges, dNames, dPos, fracObj, huffFreq, kEdges, kPos, primEdges, primNames, primPos } from './GreedyVisuals'

const fmt = (x: number) => x >= INF ? '∞' : String(x)
function withRandomWeights(edges: Edge[], lo: number, hi: number) { const pool = shuffle(Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)); return edges.map((e, k) => ({ ...e, w: pool[k] })) }

// ------------------------------------------------------------------ Prim: 다음 정점 누르기
export function PrimDrill() {
  const [g, setG] = useState({ edges: primEdges, seed: 0 })
  const renew = () => setG(s => ({ edges: withRandomWeights(primEdges, 5, 40), seed: s.seed + 1 }))
  const n = primNames.length
  const { steps, snaps } = useMemo(() => {
    const w = (a: number, b: number) => g.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a))?.w ?? INF
    const dist = Array(n).fill(INF), sel = Array(n).fill(false), parent = Array(n).fill(-1); dist[0] = 0
    const st: DStep[] = [], snaps: { dist: number[]; sel: boolean[]; parent: number[] }[] = [{ dist: [...dist], sel: [...sel], parent: [...parent] }]
    let total = 0
    for (let it = 0; it < n; it++) {
      let u = -1, best = INF; for (let v = 0; v < n; v++) if (!sel[v] && dist[v] < best) { best = dist[v]; u = v }
      sel[u] = true; total += dist[u]
      const upd: string[] = []
      for (let v = 0; v < n; v++) if (!sel[v] && w(u, v) < dist[v]) { dist[v] = w(u, v); parent[v] = u; upd.push(`${primNames[v]}=${dist[v]}`) }
      st.push({ prompt: it === 0 ? <>처음 트리에 넣을 정점은? (시작 정점의 dist = 0)</> : <>트리 밖 정점 중 다음에 넣을 정점을 그래프에서 누르세요.</>, answers: [`v${u}`], hint: '트리 밖 정점 중 dist(위에 적힌 숫자)가 가장 작은 정점입니다. dist는 “트리에서 그 정점으로 가는 간선 하나”의 비용이에요.', explain: <>{primNames[u]} 선택 (dist {best}){upd.length ? <> · 갱신: {upd.join(', ')}</> : ' · 갱신 없음'}</> })
      snaps.push({ dist: [...dist], sel: [...sel], parent: [...parent] })
    }
    st.push({ prompt: 'MST 전체 비용은?', answers: [String(total)], options: [...new Set([total, total + 3, total - 4])].sort((a, b) => a - b).map(x => ({ id: String(x), label: String(x) })), hint: '선택할 때의 dist(= 붙인 간선 비용)를 모두 더합니다.', explain: <>총 비용 {total}</> })
    return { steps: st, snaps }
  }, [g, n])
  return <Drill key={g.seed} title="Prim · 다음에 붙일 정점 고르기" goal="시작 A. 매번 트리 밖에서 dist가 가장 작은 정점을 누르세요. 누르면 그 정점에서 나가는 간선으로 dist가 갱신됩니다." steps={steps} onNew={renew} newLabel="가중치 랜덤">{d => {
    const s = snaps[Math.min(d.i, snaps.length - 1)]
    return <><GraphSvg width={440} height={330} nodes={primPos} edges={g.edges} onNode={d.done ? undefined : id => d.pick(`v${id}`)} nodeCls={id => `v${id}` === d.wrong ? 'wrong' : s.sel[id] ? 'done' : undefined} nodeNote={id => s.sel[id] ? undefined : fmt(s.dist[id])} edgeCls={i => { const e = g.edges[i]; return (s.sel[e.b] && s.parent[e.b] === e.a) || (s.sel[e.a] && s.parent[e.a] === e.b) ? 'on' : undefined }} />
      <Cells label="dist" values={s.dist.map(fmt)} index={false} ok={s.sel.map((x, i) => x ? i : -1).filter(i => i >= 0)} /><div className="fr-cells-names">{primNames.map(x => <span key={x}>{x}</span>)}</div></>
  }}</Drill>
}

// ------------------------------------------------------------------ Kruskal: 간선마다 선택/버림
export function KruskalDrill() {
  const [g, setG] = useState({ edges: kEdges, seed: 0 })
  const renew = () => setG(s => ({ edges: withRandomWeights(kEdges, 5, 60), seed: s.seed + 1 }))
  const { steps, sorted, snaps } = useMemo(() => {
    const sorted = [...g.edges].sort((a, b) => a.w - b.w), parent = Array.from({ length: 8 }, (_, i) => i)
    const find = (x: number): number => parent[x] === x ? x : (parent[x] = find(parent[x]))
    const st: DStep[] = [], snaps: { parent: number[]; acc: number[] }[] = [{ parent: [...parent], acc: [] }]
    const acc: number[] = []
    sorted.forEach((e, k) => {
      const ra = find(e.a), rb = find(e.b), ok = ra !== rb
      if (ok) { parent[Math.max(ra, rb)] = Math.min(ra, rb); acc.push(k) }
      st.push({ prompt: <>비용 순서 {k + 1}번째 간선 ({e.a}, {e.b}) 비용 {e.w}. 넣을까?</>, answers: [ok ? 'take' : 'drop'], options: [{ id: 'take', label: '선택 (대표가 다름)' }, { id: 'drop', label: '버림 (이미 연결 → 사이클)' }], hint: <>parent 배열로 find({e.a})와 find({e.b})를 따라가 루트가 같은지 보세요.</>, explain: <>find({e.a}) = {ra}, find({e.b}) = {rb} → {ok ? `다름 → 선택, parent[${Math.max(ra, rb)}] = ${Math.min(ra, rb)}` : '같음 → 사이클, 버림'}</> })
      snaps.push({ parent: [...parent], acc: [...acc] })
    })
    return { steps: st, sorted, snaps }
  }, [g])
  return <Drill key={g.seed} title="Kruskal · 간선마다 선택/버림 판정" goal="간선을 비용 오름차순으로 보면서, 사이클이 생기지 않으면 선택합니다. union은 대표 번호가 작은 쪽이 부모가 됩니다(13주차 과제 코드)." steps={steps} onNew={renew} newLabel="가중치 랜덤" finish={<>MST 비용 = {snaps[snaps.length - 1].acc.reduce((s, k) => s + sorted[k].w, 0)}</>}>{d => {
    const s = snaps[Math.min(d.i, snaps.length - 1)], cur = sorted[d.i], key = (e: Edge) => `${e.a}-${e.b}`
    const acc = new Set(s.acc.map(k => key(sorted[k]))), rej = new Set(sorted.slice(0, d.i).filter(e => !acc.has(key(e))).map(key))
    return <div className="fr-split">
      <GraphSvg width={440} height={330} nodes={kPos} edges={g.edges} nodeCls={id => cur && (cur.a === id || cur.b === id) ? 'cur' : undefined} edgeCls={i => { const k = key(g.edges[i]); return cur && key(cur) === k ? 'try now' : acc.has(k) ? 'on' : rej.has(k) ? 'bad' : undefined }} />
      <div className="fr-side"><div className="fr-edge-list">{sorted.map((e, i) => <span key={i} className={[acc.has(key(e)) ? 'ok' : '', rej.has(key(e)) ? 'bad' : '', i === d.i ? 'hi' : ''].join(' ')}>({e.a},{e.b}) {e.w}</span>)}</div><Cells label="parent (0번 칸은 안 씀)" values={s.parent} /></div>
    </div>
  }}</Drill>
}

// ------------------------------------------------------------------ Dijkstra: 다음 확정 정점 누르기
export function DijkstraDrill() {
  const n = dNames.length
  const { steps, snaps } = useMemo(() => {
    const dist = [...dAdj[0]], found = Array(n).fill(false); found[0] = true
    const st: DStep[] = [], snaps: { dist: number[]; found: boolean[] }[] = [{ dist: [...dist], found: [...found] }]
    for (let i = 0; i < n - 1; i++) {
      let u = -1, best = INF; for (let v = 0; v < n; v++) if (!found[v] && dist[v] < best) { best = dist[v]; u = v }
      const ties = dist.map((x, v) => !found[v] && x === best && v !== u ? dNames[v] : '').filter(Boolean)
      found[u] = true
      const upd: string[] = []
      for (let w = 0; w < n; w++) if (!found[w] && dist[u] + dAdj[u][w] < dist[w]) { upd.push(`${dNames[w]}: ${fmt(dist[w])} → ${dist[u] + dAdj[u][w]}`); dist[w] = dist[u] + dAdj[u][w] }
      st.push({ prompt: <>Step {i + 1}: 아직 확정 안 된 정점 중 다음에 확정할 정점을 누르세요.</>, answers: [`v${u}`], hint: <>미확정 정점 중 dist가 가장 작은 정점. 같으면 코드는 번호(알파벳)가 앞선 정점을 고릅니다.</>, explain: <>{dNames[u]} 확정 (거리 {best}){ties.length ? ` · ${ties.join(', ')}도 ${best}지만 앞 번호 우선` : ''}{upd.length ? <> · {dNames[u]}를 거치면 더 짧음: {upd.join(', ')}</> : ' · 갱신 없음'}</> })
      snaps.push({ dist: [...dist], found: [...found] })
    }
    return { steps: st, snaps }
  }, [n])
  return <Drill title="Dijkstra · 다음에 확정할 정점 고르기" goal="13주차 과제 그래프, 시작 A. dist는 시작점부터의 누적 거리입니다. 매번 미확정 중 dist 최소 정점을 누르세요." steps={steps} finish={<>최종 dist = [{snaps[snaps.length - 1].dist.join(', ')}]</>}>{d => {
    const s = snaps[Math.min(d.i, snaps.length - 1)]
    return <><GraphSvg width={460} height={330} nodes={dPos} edges={dEdges} onNode={d.done ? undefined : id => d.pick(`v${id}`)} nodeCls={id => `v${id}` === d.wrong ? 'wrong' : s.found[id] ? 'done' : undefined} nodeNote={id => fmt(s.dist[id])} />
      <Cells label="dist" values={s.dist.map(fmt)} index={false} ok={s.found.map((x, i) => x ? i : -1).filter(i => i >= 0)} /><div className="fr-cells-names">{dNames.map(x => <span key={x}>{x}</span>)}</div></>
  }}</Drill>
}

// ------------------------------------------------------------------ 허프만: 가장 작은 두 개 누르기
function tieFree(freq: [string, number][]) { const { frames } = huffmanFrames(freq); return frames.every(f => new Set(f.forest.map(t => t.w)).size === f.forest.length) }
function randomFreq(): [string, number][] { for (;;) { const f = 'ABCDEF'.split('').map(c => [c, rand(1, 30)] as [string, number]); if (tieFree(f)) return f } }
export function HuffmanDrill() {
  const [data, setData] = useState({ freq: huffFreq, seed: 0 })
  const renew = () => setData(s => ({ freq: randomFreq(), seed: s.seed + 1 }))
  const { frames, codes } = useMemo(() => huffmanFrames(data.freq), [data.freq])
  const merges = frames.slice(0, -1).filter(f => f.forest.length > 1)
  const bits = data.freq.reduce((s, [c, f]) => s + f * codes[c].length, 0)
  const steps: DStep[] = [
    ...merges.map(f => { const [a, b] = f.forest; return { prompt: <>가장 작은 <b>두 개</b>의 트리(루트)를 누르세요.</>, answers: [a.id, b.id], all: true, hint: '루트에 적힌 빈도가 가장 작은 두 트리입니다. 합친 노드도 다시 후보가 돼요.', explain: <>{a.w} + {b.w} = {a.w + b.w}</> } as DStep }),
    { prompt: <>{data.freq[0][0]}의 코드는? (왼쪽 0, 오른쪽 1)</>, answers: [codes[data.freq[0][0]]], options: shuffle([...new Set([codes[data.freq[0][0]], codes[data.freq[1][0]], codes[data.freq[data.freq.length - 1][0]], codes[data.freq[0][0]].replace(/.$/, c => c === '0' ? '1' : '0')])]).map(x => ({ id: x, label: x })), hint: '루트에서 그 글자 리프까지 내려가며 왼쪽 0, 오른쪽 1을 적습니다.', explain: <>{data.freq[0][0]} = {codes[data.freq[0][0]]}</> },
    { prompt: <>전체 비트 수 Σ(빈도 × 코드 길이)는?</>, answers: [String(bits)], options: [...new Set([bits - 7, bits, bits + 9])].sort((a, b) => a - b).map(x => ({ id: String(x), label: String(x) })), hint: '각 글자의 깊이(코드 길이) × 빈도를 더합니다.', explain: <>{data.freq.map(([c, f]) => `${f}×${codes[c].length}`).join(' + ')} = {bits}</> },
  ]
  return <Drill key={data.seed} title="허프만 · 가장 작은 두 개 합치기" goal={<>빈도 {data.freq.map(([c, f]) => `${c}${f}`).join(' ')}. 매번 루트 빈도가 가장 작은 두 트리를 누르면 합쳐집니다.</>} steps={steps} onNew={renew} newLabel="랜덤 빈도">{d => {
    const f = frames[Math.min(d.i, merges.length)]
    return <HuffmanSvg roots={f.forest} onRoot={d.i < merges.length ? d.pick : undefined} rootCls={id => id === d.wrong ? 'wrong' : d.found.includes(id) ? 'cur' : undefined} />
  }}</Drill>
}

// ------------------------------------------------------------------ 분수 배낭: 넣는 순서와 양
export function FractionalDrill() {
  const [data, setData] = useState({ obj: fracObj, W: 18, seed: 0 })
  const renew = () => setData(s => ({ obj: ['A', 'B', 'C', 'D'].map(c => [c, rand(2, 12), rand(10, 90)] as [string, number, number]), W: rand(12, 20), seed: s.seed + 1 }))
  const { obj, W } = data
  const { steps, plan } = useMemo(() => {
    const order = [...obj].sort((a, b) => b[2] / b[1] - a[2] / a[1]); let left = W, total = 0
    const st: DStep[] = [], plan: { name: string; amount: number }[] = []
    for (const [name, w, v] of order) {
      if (left <= 0) break
      const whole = w <= left, amount = whole ? w : left, gain = whole ? v : v * left / w
      st.push({ prompt: <>남은 용량 {left}. 다음에 넣을 물건을 고르세요.</>, answers: [name], options: obj.map(([n, ww, vv]) => ({ id: n, label: `${n} (무게 ${ww}, 가치 ${vv})` })), hint: '가치 ÷ 무게가 가장 큰 물건부터입니다.', explain: <>{name}: 가치/무게 = {+(v / w).toFixed(2)}</> })
      st.push({ prompt: <>{name}(무게 {w})를 얼마나 넣을까?</>, answers: [whole ? 'all' : 'part'], options: [{ id: 'all', label: '통째로' }, { id: 'part', label: `남은 용량 ${left}만큼 잘라서` }], hint: '물건 무게가 남은 용량 이하면 통째로, 아니면 남은 만큼만.', explain: <>{whole ? `통째로 → +${v}` : `${left}/${w}만큼 → +${+gain.toFixed(2)}`}</> })
      plan.push({ name, amount }); left -= amount; total += gain
    }
    st.push({ prompt: '최대 가치는?', answers: ['t'], options: shuffle([{ id: 't', label: String(+total.toFixed(2)) }, { id: 'x', label: String(+(total + 6).toFixed(2)) }, { id: 'y', label: String(+(total - 8).toFixed(2)) }]), hint: '넣은 가치를 모두 더하세요.', explain: <>합 {+total.toFixed(2)}</> })
    return { steps: st, plan }
  }, [obj, W])
  return <Drill key={data.seed} title="분수 배낭 · 탐욕으로 담기" goal={<>용량 {W}. 물건 {obj.map(([n, w, v]) => `${n}(${w}, ${v})`).join(' ')}.</>} steps={steps} onNew={renew} newLabel="랜덤 물건">{d => {
    const done = plan.slice(0, Math.floor(d.i / 2)), used = done.reduce((s, p) => s + p.amount, 0)
    return <div className="fr-knap-bar" aria-label={`배낭 사용량 ${used} / ${W}`}>{done.map(p => <span key={p.name} style={{ flex: p.amount }}>{p.name} {p.amount}</span>)}<span className="free" style={{ flex: Math.max(W - used, 0.001) }}>{W - used > 0 ? `남음 ${W - used}` : ''}</span></div>
  }}</Drill>
}

// ------------------------------------------------------------------ 거스름돈 탐욕
const coinSets = { won: { coins: [500, 100, 50, 10], V: 760 }, bad: { coins: [6, 4, 1], V: 8 }, mid: { coins: [500, 400, 100, 50, 10], V: 800 } }
export function CoinDrill() {
  const [key, setKey] = useState<keyof typeof coinSets>('won')
  const { coins, V } = coinSets[key]
  const steps = useMemo(() => {
    const st: DStep[] = []; let left = V, count = 0
    while (left > 0) { const c = coins.find(x => x <= left)!; st.push({ prompt: <>남은 금액 {left}원. 탐욕은 어떤 동전을 쓸까?</>, answers: [String(c)], options: coins.map(x => ({ id: String(x), label: `${x}원` })), hint: '남은 금액 이하인 동전 중 가장 큰 것.', explain: <>{c}원 → 남은 {left - c}원</> }); left -= c; count++ }
    const best = (() => { const dp = Array(V + 1).fill(Infinity); dp[0] = 0; for (let v = 1; v <= V; v++) for (const c of coins) if (c <= v) dp[v] = Math.min(dp[v], dp[v - c] + 1); return dp[V] })()
    st.push({ prompt: <>탐욕은 동전 {count}개. 이게 최소 개수일까?</>, answers: [count === best ? 'yes' : 'no'], options: [{ id: 'yes', label: '최소다' }, { id: 'no', label: '더 적게 가능' }], hint: '다른 조합을 직접 찾아보세요.', explain: count === best ? <>최소 {best}개 · 탐욕 = 최적</> : <>최소는 {best}개 → 탐욕 실패 (DP로 풀어야 함)</> })
    return st
  }, [coins, V])
  return <>
    <Choice label="동전" value={key} onChange={setKey} options={[{ id: 'won', label: '500·100·50·10원, 760원' }, { id: 'bad', label: '6·4·1원, 8원' }, { id: 'mid', label: '500·400·100·50·10원, 800원' }]} />
    <Drill key={key} title="거스름돈 · 탐욕이 맞을까?" goal="큰 동전부터 고르는 탐욕을 따라가고, 마지막에 그 답이 최적인지 판정하세요." steps={steps}>{d => <Cells label="사용한 동전" values={steps.slice(0, Math.min(d.i, steps.length - 1)).map(s => `${s.answers[0]}`)} index={false} />}</Drill>
  </>
}
