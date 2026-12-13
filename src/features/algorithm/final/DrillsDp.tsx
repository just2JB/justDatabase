import { useMemo, useState, type ReactNode } from 'react'
import { Choice } from './kit'
import { Drill, rand, type DStep } from './drill'
import { INF } from './traces'

/** 누를 수 있는 표 */
function PickGrid({ head, rowHead, values, cls, onPick, corner = '' }: { head: ReactNode[]; rowHead: ReactNode[]; values: (number | string | null)[][]; cls?: (r: number, c: number) => string | undefined; onPick?: (id: string) => void; corner?: ReactNode }) {
  return <div className="fr-grid-wrap"><table className="fr-grid"><thead><tr><th>{corner}</th>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{values.map((row, r) => <tr key={r}><th scope="row">{rowHead[r]}</th>{row.map((v, c) => <td key={c} className={`${cls?.(r, c) ?? ''} ${v === null ? 'empty' : ''} ${onPick ? 'click' : ''}`}>{onPick ? <button type="button" onClick={() => onPick(`c${r}-${c}`)} aria-label={`${r}행 ${c}열${v === null ? '' : ` 값 ${v}`}`}>{v ?? ''}</button> : v ?? ''}</td>)}</tr>)}</tbody></table></div>
}

// ------------------------------------------------------------------ 0-1 배낭 표 채우기 + 역추적
export function KnapsackDrill() {
  const [data, setData] = useState({ items: [[2, 3], [3, 9], [5, 5]] as [number, number][], W: 7, seed: 0 })
  const renew = () => setData(d => ({ items: Array.from({ length: 3 }, () => [rand(1, 4), rand(1, 9)] as [number, number]), W: rand(5, 6), seed: d.seed + 1 }))
  const { items, W } = data, n = items.length
  const { steps, A, cells } = useMemo(() => {
    const A = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0) as number[])
    const st: DStep[] = [], cells: [number, number][] = []
    const opts = [{ id: 'cant', label: '못 넣음 (w > c) → 위 칸 복사' }, { id: 'skip', label: '안 넣는 게 더 큼 → 위 칸' }, { id: 'take', label: '넣는 게 더 큼 → v + 위 행[c − w]' }]
    for (let i = 1; i <= n; i++) {
      const [w, v] = items[i - 1]
      for (let c = 1; c <= W; c++) {
        let ans: string[], ex: ReactNode
        if (w > c) { A[i][c] = A[i - 1][c]; ans = ['cant']; ex = <>w {w} &gt; c {c} → A[{i}][{c}] = 위 칸 {A[i][c]}</> }
        else {
          const skip = A[i - 1][c], take = v + A[i - 1][c - w]
          A[i][c] = Math.max(skip, take)
          ans = take > skip ? ['take'] : skip > take ? ['skip'] : ['take', 'skip']
          ex = <>안 넣기 {skip} vs 넣기 {v} + A[{i - 1}][{c - w}] = {take} → {A[i][c]}</>
        }
        cells.push([i, c])
        st.push({ prompt: <>A[{i}][{c}] — 물건 {i} (무게 {w}, 가치 {v}), 용량 {c}. 어떻게 채울까?</>, answers: ans, options: opts, hint: <>주황 칸 두 개를 비교하세요: 바로 위 A[{i - 1}][{c}] (안 넣기)와 위 행에서 무게 {w}만큼 왼쪽 A[{i - 1}][{c - w < 0 ? '—' : c - w}] + {v} (넣기).</>, explain: ex })
      }
    }
    let c = W
    for (let i = n; i >= 1; i--) {
      const took = A[i][c] !== A[i - 1][c]
      st.push({ prompt: <>역추적: A[{i}][{c}] = {A[i][c]}, 바로 위 A[{i - 1}][{c}] = {A[i - 1][c]}. 물건 {i}는?</>, answers: [took ? 'in' : 'out'], options: [{ id: 'in', label: '넣었다 (값이 다름)' }, { id: 'out', label: '안 넣었다 (값이 같음)' }], hint: '위 칸과 값이 다르면 그 물건을 넣어서 값이 커진 것입니다.', explain: took ? <>물건 {i} 넣음 → 용량 {c} − {items[i - 1][0]} = {c - items[i - 1][0]}, 위 행으로</> : <>물건 {i} 안 넣음 → 바로 위로</> })
      if (took) c -= items[i - 1][0]
    }
    return { steps: st, A, cells }
  }, [items, W, n])
  return <Drill key={data.seed} title="0-1 배낭 · DP 표 직접 채우기" goal={<>용량 {W}, 물건 {items.map(([w, v], k) => `${k + 1}(무게 ${w}, 가치 ${v})`).join(' · ')}. 칸마다 점화식의 어느 쪽을 쓰는지 고르고, 마지막에 역추적합니다.</>} steps={steps} onNew={renew} newLabel="랜덤 물건" finish={<>최대 가치 = <b>{A[n][W]}</b></>}>{d => {
    const filled = Math.min(d.i, cells.length), cur = d.i < cells.length ? cells[d.i] : undefined
    const vals = A.map((row, r) => row.map((x, c) => r === 0 || c === 0 || cells.slice(0, filled).some(([a, b]) => a === r && b === c) ? x : null))
    let bt = -1, bc = W
    if (d.i >= cells.length) { bt = n - (d.i - cells.length); for (let i = n; i > bt && i >= 1; i--) if (A[i][bc] !== A[i - 1][bc]) bc -= items[i - 1][0] }
    return <PickGrid corner="i \\ c" head={Array.from({ length: W + 1 }, (_, c) => c)} rowHead={A.map((_, r) => r === 0 ? '0 (없음)' : `${r} (${items[r - 1][0]}, ${items[r - 1][1]})`)} values={vals} cls={(r, c) => {
      if (cur) { const [i, cc] = cur, w = items[i - 1][0]; if (r === i && c === cc) return 'cur'; if (r === i - 1 && (c === cc || c === cc - w)) return 'dep' }
      if (bt >= 1 && r === bt && c === bc) return 'cur'
      if (bt >= 1 && r === bt - 1 && c === bc) return 'dep'
      return undefined
    }} />
  }}</Drill>
}

// ------------------------------------------------------------------ LCS 표 채우기
const lcsFixed = { a: ['BACDB', 'BDCB'], b: ['ABCBDAB', 'BDCABA'] } as const
export function LcsDrill() {
  const [key, setKey] = useState<'a' | 'b' | 'rand'>('a')
  const [rnd, setRnd] = useState({ X: 'ACBD', Y: 'BADC', seed: 0 })
  const renew = () => { const g = (k: number) => Array.from({ length: k }, () => 'ABCD'[rand(0, 3)]).join(''); setRnd(r => ({ X: g(4), Y: g(5), seed: r.seed + 1 })); setKey('rand') }
  const [X, Y] = key === 'rand' ? [rnd.X, rnd.Y] : lcsFixed[key]
  const m = X.length, n = Y.length
  const { steps, L, cells } = useMemo(() => {
    const L = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0) as number[])
    const st: DStep[] = [], cells: [number, number][] = []
    const opts = [{ id: 'diag', label: '같은 글자 → ↖ 대각선 + 1' }, { id: 'up', label: '↑ 위 칸' }, { id: 'left', label: '← 왼쪽 칸' }]
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      let ans: string[], ex: ReactNode
      if (X[i - 1] === Y[j - 1]) { L[i][j] = L[i - 1][j - 1] + 1; ans = ['diag']; ex = <>X[{i - 1}] = Y[{j - 1}] = {X[i - 1]} → 대각선 {L[i - 1][j - 1]} + 1 = {L[i][j]}</> }
      else { const u = L[i - 1][j], l = L[i][j - 1]; L[i][j] = Math.max(u, l); ans = u > l ? ['up'] : l > u ? ['left'] : ['up', 'left']; ex = <>{X[i - 1]} ≠ {Y[j - 1]} → max(위 {u}, 왼쪽 {l}) = {L[i][j]}</> }
      cells.push([i, j])
      st.push({ prompt: <>L[{i}][{j}] — X의 “{X[i - 1]}”와 Y의 “{Y[j - 1]}”. 어디서 가져올까?</>, answers: ans, options: opts, hint: '글자가 같으면 무조건 대각선 + 1. 다르면 위와 왼쪽 중 큰 값(같으면 아무거나).', explain: ex })
    }
    st.push({ prompt: <>LCS의 길이는?</>, answers: [String(L[m][n])], options: [...new Set([L[m][n] - 1, L[m][n], L[m][n] + 1].filter(x => x >= 0))].map(x => ({ id: String(x), label: String(x) })), hint: '표의 오른쪽 아래 칸입니다.', explain: <>L[{m}][{n}] = {L[m][n]}</> })
    return { steps: st, L, cells }
  }, [X, Y, m, n])
  return <>
    <Choice label="문자열" value={key} onChange={k => k === 'rand' ? renew() : setKey(k)} options={[{ id: 'a', label: 'BACDB / BDCB' }, { id: 'b', label: 'ABCBDAB / BDCABA (교재)' }, { id: 'rand', label: '랜덤' }]} />
    <Drill key={`${key}-${rnd.seed}`} title="LCS · 표 직접 채우기" goal={<>X = “{X}”, Y = “{Y}”. 칸마다 대각선/위/왼쪽 중 어디서 오는지 고르세요.</>} steps={steps} onNew={renew} newLabel="랜덤 문자열">{d => {
      const filled = Math.min(d.i, cells.length), cur = d.i < cells.length ? cells[d.i] : undefined
      const vals = L.map((row, r) => row.map((x, c) => r === 0 || c === 0 || (r - 1) * n + (c - 1) < filled ? x : null))
      return <PickGrid corner="X \\ Y" head={['', ...Y].map((c, k) => k === 0 ? '∅' : <span className={cur && cur[1] === k ? 'fr-hl' : ''}>{c}</span>)} rowHead={['∅', ...X].map((c, k) => k === 0 ? '∅' : <span className={cur && cur[0] === k ? 'fr-hl' : ''}>{c}</span>)} values={vals} cls={(r, c) => { if (!cur) return undefined; const [i, j] = cur; if (r === i && c === j) return 'cur'; if ((r === i - 1 && c === j) || (r === i && c === j - 1) || (r === i - 1 && c === j - 1)) return 'dep'; return undefined }} />
    }}</Drill>
  </>
}

// ------------------------------------------------------------------ Floyd: 바뀌는 칸 모두 누르기
const floydSets = {
  a: { names: ['A', 'B', 'C', 'D'], W: [[0, 4, INF, 5], [INF, 0, 1, INF], [2, INF, 0, 3], [INF, INF, 1, 0]] },
  b: { names: ['1', '2', '3', '4'], W: [[0, 3, INF, 7], [8, 0, 2, INF], [5, INF, 0, 1], [2, INF, INF, 0]] },
}
const fmt = (x: number) => x >= INF ? '∞' : x
export function FloydDrill() {
  const [key, setKey] = useState<'a' | 'b'>('a')
  const { names, W } = floydSets[key], n = names.length
  const { steps, Ds } = useMemo(() => {
    let D = W.map(r => [...r]); const Ds = [D.map(r => [...r])], st: DStep[] = []
    for (let k = 0; k < n; k++) {
      const N = D.map(r => [...r]), changed: string[] = [], why: string[] = []
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < N[i][j]) { N[i][j] = D[i][k] + D[k][j]; changed.push(`c${i}-${j}`); why.push(`${names[i]}→${names[j]}: ${fmt(D[i][j])} → ${D[i][k]} + ${D[k][j]} = ${N[i][j]}`) }
      st.push({ prompt: <>k = {names[k]} 단계: <b>{names[k]}를 거쳐 가면</b> 짧아지는 칸을 <b>모두</b> 누르세요.{changed.length === 0 ? '' : ''}</>, answers: changed.length ? changed : ['none'], all: changed.length > 1, options: [{ id: 'none', label: '바뀌는 칸 없음' }], hint: <>D[i][{names[k]}] + D[{names[k]}][j] &lt; D[i][j] 인 칸입니다. 주황 행·열({names[k]}행, {names[k]}열)의 두 값을 더해 비교하세요. {names[k]}행·열 자체는 바뀌지 않습니다.</>, explain: changed.length ? <>{why.join(' · ')}</> : <>k = {names[k]}로는 바뀌는 칸이 없음</> })
      D = N; Ds.push(D.map(r => [...r]))
    }
    return { steps: st, Ds }
  }, [W, n, names])
  return <>
    <Choice label="그래프" value={key} onChange={setKey} options={[{ id: 'a', label: '예제 1 (A~D)' }, { id: 'b', label: '예제 2 (1~4)' }]} />
    <Drill key={key} title="Floyd · k 단계마다 바뀌는 칸 찾기" goal="가장 바깥 반복 k(경유 정점)마다, 그 정점을 거치면 더 짧아지는 D[i][j]를 전부 누르세요. 그래프는 방향 그래프입니다(행 = 출발, 열 = 도착)." steps={steps}>{d => {
      const k = Math.min(d.i, n), D = Ds[k]
      return <PickGrid corner="출발 \\ 도착" head={names} rowHead={names} values={D.map(r => r.map(fmt))} onPick={d.done ? undefined : d.pick} cls={(r, c) => { const id = `c${r}-${c}`; if (id === d.wrong) return 'pick'; if (d.found.includes(id)) return 'ok'; if (!d.done && (r === k || c === k)) return 'dep'; return undefined }} />
    }}</Drill>
  </>
}
