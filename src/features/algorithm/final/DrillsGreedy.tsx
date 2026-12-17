import { useMemo, useState } from 'react'
import { Cells, Choice, GraphSvg, HuffmanSvg } from './kit'
import { Drill, rand, shuffle, type DStep } from './drill'
import { coinCode, dijkstraCode, fracCode, huffmanCode, kruskalCode, primCode } from './drillCode'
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
    const costs: number[] = []
    for (let it = 0; it < n; it++) {
      let u = -1, best = INF; for (let v = 0; v < n; v++) if (!sel[v] && dist[v] < best) { best = dist[v]; u = v }
      const cand = primNames.map((x, v) => ({ x, v, d: dist[v] })).filter(c => !sel[c.v]), before = [...dist], inTree = [...sel]
      sel[u] = true; total += dist[u]; costs.push(dist[u])
      const upd: string[] = [], checks = primNames.flatMap((x, v) => sel[v] || w(u, v) >= INF ? [] : [`${primNames[u]}-${x} ${w(u, v)} ${w(u, v) < before[v] ? `< ${fmt(before[v])} → dist[${x}] = ${w(u, v)}` : `≥ ${before[v]} → 그대로`}`])
      for (let v = 0; v < n; v++) if (!sel[v] && w(u, v) < dist[v]) { dist[v] = w(u, v); parent[v] = u; upd.push(`${primNames[v]}=${dist[v]}`) }
      st.push({ prompt: it === 0 ? <>처음 트리에 넣을 정점은? (시작 정점의 dist = 0)</> : <>트리 밖 정점 중 다음에 넣을 정점을 그래프에서 누르세요.</>, answers: [`v${u}`], at: 'min pick', ran: 'pick total upd', hint: '초록이 아닌(트리 밖) 정점 중 옆에 적힌 숫자 dist가 가장 작은 정점입니다. dist는 “트리에서 그 정점으로 가는 간선 하나”의 비용이에요.',
        why: [<>트리 밖 정점의 dist: {cand.map(c => `${c.x} ${fmt(c.d)}`).join(' · ')} → 가장 작은 것은 {primNames[u]}({best}).</>, checks.length ? <>{primNames[u]}에 붙은 간선으로 dist 고치기: {checks.join(' / ')}</> : <>{primNames[u]}에서 트리 밖으로 나가는 간선이 없어 고칠 dist가 없음.</>],
        no: id => { const v = Number(id.slice(1)); return inTree[v] ? <>{primNames[v]}은(는) 이미 트리에 들어갔어요.</> : before[v] >= INF ? <>{primNames[v]}은(는) dist가 ∞, 아직 트리와 바로 연결된 간선이 없어요.</> : <>{primNames[v]}의 dist는 {before[v]}. 더 작은 정점이 있어요.</> }, explain: <>{primNames[u]} 선택 (dist {best}){upd.length ? <> · 갱신: {upd.join(', ')}</> : ' · 갱신 없음'}</> })
      snaps.push({ dist: [...dist], sel: [...sel], parent: [...parent] })
    }
    st.push({ prompt: 'MST 전체 비용은?', answers: [String(total)], options: [...new Set([total, total + 3, total - 4])].sort((a, b) => a - b).map(x => ({ id: String(x), label: String(x) })), at: 'total end', hint: '선택할 때의 dist(= 붙인 간선 비용)를 모두 더합니다.', why: [<>고를 때마다 total += dist[u]: {costs.join(' + ')} = {total}</>, <>간선 수 확인: 정점 {n}개 → 간선 {n - 1}개 (맨 앞 0은 시작점).</>], explain: <>총 비용 {total}</> })
    return { steps: st, snaps }
  }, [g, n])
  return <Drill key={g.seed} title="Prim · 다음에 붙일 정점 고르기" goal="시작 A. 매번 트리 밖에서 dist가 가장 작은 정점을 누르세요. 누르면 그 정점에서 나가는 간선으로 dist가 갱신됩니다." steps={steps} code={primCode} guide={[<>모든 정점을 <b>가장 싼 비용으로 전부 연결</b>하는 문제(MST). 트리 하나를 A부터 한 정점씩 키웁니다.</>, <>정점 옆 숫자 dist = 지금 트리에 그 정점을 <b>바로</b> 붙이는 가장 싼 간선. ∞는 바로 붙일 간선이 없음.</>, <>매번 dist가 가장 작은 정점을 붙이고, 새 정점의 간선으로 이웃의 dist를 더 싸게 고칩니다. 누적해서 더하지 않는 것이 Dijkstra와의 차이.</>]} onNew={renew} newLabel="가중치 랜덤">{d => {
    const s = snaps[Math.min(d.i, snaps.length - 1)]
    return <><GraphSvg width={440} height={330} nodes={primPos} edges={g.edges} onNode={d.done ? undefined : id => d.pick(`v${id}`)} nodeCls={id => `v${id}` === d.wrong ? 'wrong' : d.found.includes(`v${id}`) ? 'cur' : s.sel[id] ? 'done' : undefined} nodeNote={id => s.sel[id] ? undefined : fmt(s.dist[id])} edgeCls={i => { const e = g.edges[i]; return (s.sel[e.b] && s.parent[e.b] === e.a) || (s.sel[e.a] && s.parent[e.a] === e.b) ? 'on' : undefined }} />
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
      const chain = (x: number) => { const c = [x]; while (parent[x] !== x) { x = parent[x]; c.push(x) } return c }, ca = chain(e.a), cb = chain(e.b)
      const ra = find(e.a), rb = find(e.b), ok = ra !== rb
      if (ok) { parent[Math.max(ra, rb)] = Math.min(ra, rb); acc.push(k) }
      st.push({ prompt: <>비용 순서 {k + 1}번째 간선 ({e.a}, {e.b}) 비용 {e.w}. 넣을까?</>, answers: [ok ? 'take' : 'drop'], options: [{ id: 'take', label: '선택 (대표가 다름)' }, { id: 'drop', label: '버림 (이미 연결 → 사이클)' }], at: 'find test', ran: ok ? 'test take union' : 'test', hint: <>parent 배열에서 {e.a}번 칸과 {e.b}번 칸을 보고, <b>자기 번호가 나올 때까지</b> 따라가세요. 그 끝 번호(대표)가 같으면 이미 연결된 것입니다.</>,
        why: [<>find({e.a}): {ca.join(' → ')} (parent[{ra}] = {ra}(이)라 멈춤) → 대표 {ra}</>, <>find({e.b}): {cb.join(' → ')} → 대표 {rb}</>, ok ? <>대표가 다름 = 서로 다른 묶음 → 이어도 고리가 안 생김 → 선택, 비용 {e.w} 더함.</> : <>대표가 같음 = 이미 다른 간선으로 이어져 있음 → 또 이으면 고리(사이클) → 버림.</>, ...(ok ? [<>합치기: 작은 번호 {Math.min(ra, rb)}이(가) 대표 → parent[{Math.max(ra, rb)}] = {Math.min(ra, rb)}</>] : [])],
        no: () => ok ? <>대표가 {ra}와(과) {rb}(으)로 달라요. 아직 안 이어진 묶음이니 선택해야 해요.</> : <>둘 다 대표가 {ra}(이)에요. 이미 이어져 있어서 고리가 생겨요.</>, explain: <>find({e.a}) = {ra}, find({e.b}) = {rb} → {ok ? `다름 → 선택, parent[${Math.max(ra, rb)}] = ${Math.min(ra, rb)}` : '같음 → 사이클, 버림'}</> })
      snaps.push({ parent: [...parent], acc: [...acc] })
    })
    return { steps: st, sorted, snaps }
  }, [g])
  return <Drill key={g.seed} title="Kruskal · 간선마다 선택/버림 판정" goal="간선을 비용 오름차순으로 보면서, 사이클이 생기지 않으면 선택합니다. union은 대표 번호가 작은 쪽이 부모가 됩니다(13주차 과제 코드)." steps={steps} code={kruskalCode} guide={[<>Prim과 같은 문제(전부 가장 싸게 연결)를 <b>싼 간선부터</b> 보며 풉니다.</>, <>이미 이어진 두 정점을 또 이으면 고리가 생기니 그 간선은 버립니다. 그래서 “이미 이어졌나?”만 알면 됩니다.</>, <>그걸 알려 주는 것이 <code>parent</code> 배열. 번호를 따라 올라간 끝이 묶음의 대표이고, <b>대표가 같으면 이미 이어진 것</b>.</>]} onNew={renew} newLabel="가중치 랜덤" finish={<>MST 비용 = {snaps[snaps.length - 1].acc.reduce((s, k) => s + sorted[k].w, 0)}</>}>{d => {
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
      const cand = dNames.map((x, v) => ({ x, v, d: dist[v] })).filter(c => !found[c.v]), before = [...dist], fixed = [...found]
      found[u] = true
      const upd: string[] = [], checks = dNames.flatMap((x, w) => found[w] || dAdj[u][w] >= INF ? [] : [`${x}: ${dist[u]} + ${dAdj[u][w]} = ${dist[u] + dAdj[u][w]} ${dist[u] + dAdj[u][w] < dist[w] ? `< ${fmt(dist[w])} → 바꿈` : `≥ ${dist[w]} → 그대로`}`])
      for (let w = 0; w < n; w++) if (!found[w] && dist[u] + dAdj[u][w] < dist[w]) { upd.push(`${dNames[w]}: ${fmt(dist[w])} → ${dist[u] + dAdj[u][w]}`); dist[w] = dist[u] + dAdj[u][w] }
      st.push({ prompt: <>Step {i + 1}: 아직 확정 안 된 정점 중 다음에 확정할 정점을 누르세요.</>, answers: [`v${u}`], at: 'min pick', ran: 'pick upd', hint: <>초록이 아닌(미확정) 정점 중 옆에 적힌 dist가 가장 작은 정점. 같으면 코드는 번호(알파벳)가 앞선 정점을 고릅니다.</>,
        why: [<>미확정 정점의 dist: {cand.map(c => `${c.x} ${fmt(c.d)}`).join(' · ')} → 가장 작은 것은 {dNames[u]}({best}).</>, <>왜 확정해도 되나: 다른 정점을 거쳐 {dNames[u]}에 오면 이미 {best} 이상을 쓴 뒤라 더 짧아질 수 없음.</>, checks.length ? <>{dNames[u]}를 거쳐 가면: {checks.join(' / ')}</> : <>{dNames[u]}에서 갈 수 있는 미확정 정점이 없음.</>],
        no: id => { const v = Number(id.slice(1)); return fixed[v] ? <>{dNames[v]}은(는) 이미 확정됐어요.</> : before[v] >= INF ? <>{dNames[v]}은(는) 아직 ∞, 갈 길을 몰라요.</> : before[v] === best ? <>{dNames[v]}도 {best}지만, 코드는 <code>&lt;</code>로 비교해서 앞 번호 {dNames[u]}을(를) 먼저 골라요.</> : <>{dNames[v]}의 dist는 {before[v]}. 더 작은 정점이 있어요.</> }, explain: <>{dNames[u]} 확정 (거리 {best}){ties.length ? ` · ${ties.join(', ')}도 ${best}지만 앞 번호 우선` : ''}{upd.length ? <> · {dNames[u]}를 거치면 더 짧음: {upd.join(', ')}</> : ' · 갱신 없음'}</> })
      snaps.push({ dist: [...dist], found: [...found] })
    }
    return { steps: st, snaps }
  }, [n])
  return <Drill title="Dijkstra · 다음에 확정할 정점 고르기" goal="13주차 과제 그래프, 시작 A. dist는 시작점부터의 누적 거리입니다. 매번 미확정 중 dist 최소 정점을 누르세요." steps={steps} code={dijkstraCode} guide={[<>시작점 A에서 각 정점까지의 <b>가장 짧은 거리</b>를 구합니다.</>, <>정점 옆 숫자 dist = A에서 그 정점까지, 지금까지 찾은 가장 짧은 <b>총 거리</b>. 처음에는 A에서 바로 가는 거리만 압니다.</>, <>가장 가까운 정점 u를 확정하고, “u를 거쳐 가면 더 짧나?”(<code>dist[u] + 간선</code>)를 확인합니다. Prim과 달리 누적 거리를 씁니다.</>]} finish={<>최종 dist = [{snaps[snaps.length - 1].dist.join(', ')}]</>}>{d => {
    const s = snaps[Math.min(d.i, snaps.length - 1)]
    return <><GraphSvg width={460} height={330} nodes={dPos} edges={dEdges} onNode={d.done ? undefined : id => d.pick(`v${id}`)} nodeCls={id => `v${id}` === d.wrong ? 'wrong' : d.found.includes(`v${id}`) ? 'cur' : s.found[id] ? 'done' : undefined} nodeNote={id => fmt(s.dist[id])} />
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
    ...merges.map(f => { const [a, b] = f.forest; return { prompt: <>가장 작은 <b>두 개</b>의 트리(루트)를 누르세요.</>, answers: [a.id, b.id], all: true, at: 'loop pop', ran: 'pop push', hint: '맨 위(루트)에 적힌 숫자만 비교해서 가장 작은 두 개를 고르세요. 합쳐서 만든 트리도 똑같이 후보입니다.', why: [<>지금 후보를 작은 순서로: {f.forest.map(t => t.label ? `${t.label}(${t.w})` : t.w).join(' · ')}</>, <>앞의 두 개 {a.w}, {b.w}을(를) 꺼내 합침 → {a.w} + {b.w} = {a.w + b.w}</>, <>{a.w + b.w}을(를) 다시 후보에 넣음. 자주 안 나오는 글자일수록 먼저 합쳐져 아래로 내려감 = 코드가 길어짐.</>], no: (id: string) => { const t = f.forest.find(x => x.id === id); return t ? <>{t.w}보다 작은 트리가 두 개 이상 있어요. 지금 가장 작은 둘은 {a.w}와(과) {b.w}.</> : null }, explain: <>{a.w} + {b.w} = {a.w + b.w}</> } as DStep }),
    { prompt: <>{data.freq[0][0]}의 코드는? (왼쪽 0, 오른쪽 1)</>, answers: [codes[data.freq[0][0]]], options: shuffle([...new Set([codes[data.freq[0][0]], codes[data.freq[1][0]], codes[data.freq[data.freq.length - 1][0]], codes[data.freq[0][0]].replace(/.$/, c => c === '0' ? '1' : '0')])]).map(x => ({ id: x, label: x })), at: 'code', hint: '루트에서 그 글자까지 내려가며 왼쪽이면 0, 오른쪽이면 1을 적습니다.', why: [<>루트에서 {data.freq[0][0]}까지: {[...codes[data.freq[0][0]]].map(c => c === '0' ? '왼쪽(0)' : '오른쪽(1)').join(' → ')}</>, <>순서대로 이어 쓰면 {codes[data.freq[0][0]]}. 내려간 칸 수 {codes[data.freq[0][0]].length} = 코드 길이.</>], explain: <>{data.freq[0][0]} = {codes[data.freq[0][0]]}</> },
    { prompt: <>전체 비트 수 Σ(빈도 × 코드 길이)는?</>, answers: [String(bits)], options: [...new Set([bits - 7, bits, bits + 9])].sort((a, b) => a - b).map(x => ({ id: String(x), label: String(x) })), at: 'bits', hint: '각 글자의 깊이(코드 길이) × 빈도를 더합니다.', why: [<>글자별 빈도 × 코드 길이: {data.freq.map(([c, f]) => `${c} ${f}×${codes[c].length}=${f * codes[c].length}`).join(' · ')}</>, <>모두 더하면 {bits}.</>, <>검산: 합칠 때 생긴 숫자의 합 {merges.map(f => f.forest[0].w + f.forest[1].w).join(' + ')} = {bits}. 시험에서는 이쪽이 빠름.</>], explain: <>{data.freq.map(([c, f]) => `${f}×${codes[c].length}`).join(' + ')} = {bits}</> },
  ]
  return <Drill key={data.seed} title="허프만 · 가장 작은 두 개 합치기" goal={<>빈도 {data.freq.map(([c, f]) => `${c}${f}`).join(' ')}. 매번 루트 빈도가 가장 작은 두 트리를 누르면 합쳐집니다.</>} steps={steps} code={huffmanCode} guide={[<>자주 나오는 글자는 짧은 코드, 드문 글자는 긴 코드를 줘서 전체 비트 수를 줄입니다.</>, <>글자 하나가 트리 하나로 시작합니다. 맨 위 숫자가 가장 작은 <b>두 개를 합치는 것</b>만 반복하면 끝.</>, <>다 합친 뒤 왼쪽 0, 오른쪽 1을 붙여 내려가면 그 글자의 코드입니다.</>]} onNew={renew} newLabel="랜덤 빈도">{d => {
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
      const room = left, planned = plan.map(p => p.name), whole = w <= left, amount = whole ? w : left, gain = whole ? v : v * left / w
      st.push({ prompt: <>남은 용량 {left}. 다음에 넣을 물건을 고르세요.</>, answers: [name], options: obj.map(([n, ww, vv]) => ({ id: n, label: `${n} (무게 ${ww}, 가치 ${vv})` })), at: 'sort next', hint: '아직 안 넣은 물건 중 가치 ÷ 무게(1kg당 가치)가 가장 큰 것부터입니다.', why: [<>1kg당 가치: {order.map(([n, ww, vv]) => `${n} ${vv}÷${ww}=${+(vv / ww).toFixed(2)}`).join(' · ')}</>, <>안 넣은 것 중 가장 큰 것이 {name}.</>], no: id => { const o = obj.find(x => x[0] === id)!; return planned.includes(id) ? <>{id}은(는) 이미 넣었어요.</> : <>{id}은(는) 1kg당 {+(o[2] / o[1]).toFixed(2)}. {name}은(는) {+(v / w).toFixed(2)}(으)로 더 커요. 가치만 보면 안 돼요.</> }, explain: <>{name}: 가치/무게 = {+(v / w).toFixed(2)}</> })
      st.push({ prompt: <>{name}(무게 {w})를 얼마나 넣을까?</>, answers: [whole ? 'all' : 'part'], options: [{ id: 'all', label: '통째로' }, { id: 'part', label: `남은 용량 ${left}만큼 잘라서` }], at: 'fit', ran: whole ? 'fit whole' : 'part', hint: '물건 무게가 남은 용량 이하면 통째로, 아니면 남은 만큼만.', why: whole ? [<>남은 용량 {left} − 무게 {w} = {left - w} ≥ 0 → 통째로 들어감.</>, <>가치 {v}을(를) 전부 더함. 지금까지 {+(total + gain).toFixed(2)}, 남은 용량 {left - w}.</>] : [<>남은 용량 {left} − 무게 {w} = {left - w} &lt; 0 → 통째로는 안 들어감.</>, <>비율 fraction = {left} / {w}, 가치도 그 비율만큼 {v} × {left}/{w} = {+gain.toFixed(2)}</>, <>가방이 꽉 참 → 끝.</>], no: () => whole ? <>무게 {w} ≤ 남은 용량 {room}(이)라서 통째로 들어가요.</> : <>무게 {w} &gt; 남은 용량 {room}(이)라서 잘라야 해요.</>, explain: <>{whole ? `통째로 → +${v}` : `${left}/${w}만큼 → +${+gain.toFixed(2)}`}</> })
      plan.push({ name, amount }); left -= amount; total += gain
    }
    const parts = plan.map(p => { const o = obj.find(x => x[0] === p.name)!; return +(o[2] * p.amount / o[1]).toFixed(2) })
    st.push({ at: 'ret', why: [<>{plan.map((p, k) => `${p.name} ${parts[k]}`).join(' + ')} = {+total.toFixed(2)}</>], prompt: '최대 가치는?', answers: ['t'], options: shuffle([{ id: 't', label: String(+total.toFixed(2)) }, { id: 'x', label: String(+(total + 6).toFixed(2)) }, { id: 'y', label: String(+(total - 8).toFixed(2)) }]), hint: '넣은 가치를 모두 더하세요.', explain: <>합 {+total.toFixed(2)}</> })
    return { steps: st, plan }
  }, [obj, W])
  return <Drill key={data.seed} title="분수 배낭 · 탐욕으로 담기" goal={<>용량 {W}. 물건 {obj.map(([n, w, v]) => `${n}(${w}, ${v})`).join(' ')}.</>} steps={steps} code={fracCode} guide={[<>괄호는 (무게, 가치). 물건을 <b>잘라서 일부만</b> 넣을 수 있는 배낭입니다.</>, <>자를 수 있으니 “1kg당 가치”가 비싼 것부터 채우면 항상 최적. 0-1 배낭은 못 자르니 이 방법이 안 통해요.</>, <>마지막 물건이 다 안 들어가면 들어가는 비율만큼만 가치를 더합니다.</>]} onNew={renew} newLabel="랜덤 물건">{d => {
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
    while (left > 0) { const c = coins.find(x => x <= left)!, lf = left; st.push({ prompt: <>남은 금액 {left}원. 탐욕은 어떤 동전을 쓸까?</>, answers: [String(c)], options: coins.map(x => ({ id: String(x), label: `${x}원` })), at: 'cnt', ran: 'cnt sub', hint: '남은 금액을 넘지 않는 동전 중 가장 큰 것.', why: [...(coins[0] > lf ? [<>{coins.filter(x => x > lf).join(', ')}원은 남은 {lf}원보다 커서 못 씀 (<code>{lf} // {coins.filter(x => x > lf).at(-1)} = 0</code>).</>] : []), <>쓸 수 있는 동전 중 가장 큰 것은 {c}원. 코드로는 <code>{lf} // {c} = {Math.floor(left / c)}</code>개까지.</>, <>한 개 쓰면 {lf} − {c} = {lf - c}원 남음.</>], no: id => Number(id) > lf ? <>{id}원은 남은 {lf}원보다 커요.</> : <>{id}원도 쓸 수는 있지만, 탐욕은 무조건 쓸 수 있는 가장 큰 동전부터 씁니다.</>, explain: <>{c}원 → 남은 {left - c}원</> }); left -= c; count++ }
    const combo = (() => { const dp = Array(V + 1).fill(Infinity), by = Array(V + 1).fill(0); dp[0] = 0; for (let v = 1; v <= V; v++) for (const c of coins) if (c <= v && dp[v - c] + 1 < dp[v]) { dp[v] = dp[v - c] + 1; by[v] = c } const out: number[] = []; for (let v = V; v > 0; v -= by[v]) out.push(by[v]); return out })(), best = combo.length, greedy = st.map(x => x.answers[0])
    st.push({ prompt: <>탐욕은 동전 {count}개. 이게 최소 개수일까?</>, answers: [count === best ? 'yes' : 'no'], options: [{ id: 'yes', label: '최소다' }, { id: 'no', label: '더 적게 가능' }], at: 'ret', hint: '가장 큰 동전을 일부러 안 쓰는 조합도 만들어 보세요. 작은 동전이 큰 동전의 약수(배수 관계)면 탐욕이 항상 최적입니다.', why: [<>탐욕: {greedy.join(' + ')} = {V} → {count}개</>, <>모든 조합 중 최소: {combo.join(' + ')} = {V} → {best}개</>, count === best ? <>개수가 같음. 여기서는 큰 동전이 작은 동전의 배수라서 큰 것부터 써도 손해가 없음.</> : <>{coins[0]}원을 먼저 쓴 탓에 나머지를 작은 동전 여러 개로 채움. 큰 동전이 작은 동전의 배수가 아니면 이런 일이 생김.</>], explain: count === best ? <>최소 {best}개 · 탐욕 = 최적</> : <>최소는 {best}개 → 탐욕 실패 (DP로 풀어야 함)</> })
    return st
  }, [coins, V])
  return <>
    <Choice label="동전" value={key} onChange={setKey} options={[{ id: 'won', label: '500·100·50·10원, 760원' }, { id: 'bad', label: '6·4·1원, 8원' }, { id: 'mid', label: '500·400·100·50·10원, 800원' }]} />
    <Drill key={key} title="거스름돈 · 탐욕이 맞을까?" goal="큰 동전부터 고르는 탐욕을 따라가고, 마지막에 그 답이 최적인지 판정하세요." steps={steps} code={coinCode} guide={[<>동전 <b>개수를 가장 적게</b> 써서 금액을 맞추는 문제입니다.</>, <>탐욕 = 지금 쓸 수 있는 가장 큰 동전부터 쓰고, 한 번 고르면 되돌리지 않기.</>, <>빠르지만 항상 최소 개수는 아닙니다. 마지막 질문이 그 확인이에요.</>]}>{d => <Cells label="사용한 동전" values={steps.slice(0, Math.min(d.i, steps.length - 1)).map(s => `${s.answers[0]}`)} index={false} />}</Drill>
  </>
}
