import { useMemo, useState, type ReactNode } from 'react'
import { Choice } from './kit'
import { Drill, rand, type DStep } from './drill'
import { floydCode, knapCode, lcsCode } from './drillCode'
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
    const opts = [{ id: 'cant', label: '너무 무거움 → 위 칸 복사' }, { id: 'skip', label: '안 넣는 게 더 큼 → 위 칸' }, { id: 'take', label: '넣는 게 더 큼 → 가치 + 윗행의 남은 용량 칸' }]
    for (let i = 1; i <= n; i++) {
      const [w, v] = items[i - 1]
      for (let c = 1; c <= W; c++) {
        let ans: string[], ex: ReactNode
        const up = A[i - 1][c], put = w > c ? 0 : v + A[i - 1][c - w]
        if (w > c) { A[i][c] = A[i - 1][c]; ans = ['cant']; ex = <>무게 {w} &gt; 용량 {c} → A[{i}][{c}] = 위 칸 {A[i][c]}</> }
        else {
          const skip = A[i - 1][c], take = v + A[i - 1][c - w]
          A[i][c] = Math.max(skip, take)
          ans = take > skip ? ['take'] : skip > take ? ['skip'] : ['take', 'skip']
          ex = <>안 넣기 {skip} vs 넣기 {v} + A[{i - 1}][{c - w}] = {take} → {A[i][c]}</>
        }
        cells.push([i, c])
        st.push({ prompt: <>A[{i}][{c}] — 물건 {i} (무게 {w}, 가치 {v}), 용량 {c}. 어떻게 채울까?</>, answers: ans, options: opts, at: 'item heavy', ran: w > c ? 'heavy copy' : 'with without max',
          hint: <>① 무게 {w}이(가) 용량 {c}보다 큰가? 크면 끝(위 칸 복사). ② 아니면 주황 칸 둘로 계산해 비교: <b>안 넣기</b> = 바로 위 칸, <b>넣기</b> = 가치 {v} + 윗행에서 왼쪽으로 {w}칸 간 값.</>,
          why: w > c ? [<>물건 {i}의 무게 {w} &gt; 지금 용량 {c} → 아예 못 넣음.</>, <>못 넣으니 물건 {i}이(가) 없을 때와 같음 → 바로 위 A[{i - 1}][{c}] = {up} 그대로.</>] : [<>무게 {w} ≤ 용량 {c} → 넣을 수는 있음. 두 경우를 비교.</>, <>안 넣기: 바로 위 A[{i - 1}][{c}] = {up}</>, <>넣기: 남는 용량 {c} − {w} = {c - w} → 윗행 A[{i - 1}][{c - w}] = {A[i - 1][c - w]}, 여기에 가치 {v}을(를) 더해 {put}</>, put === up ? <>둘 다 {up}(으)로 같음 → 어느 쪽이든 {up}</> : <>max({put}, {up}) = {Math.max(put, up)} → {put > up ? '넣는 쪽' : '안 넣는 쪽'}</>],
          no: id => w > c ? <>무게 {w}이(가) 용량 {c}보다 커서 비교할 것도 없이 못 넣어요.</> : id === 'cant' ? <>무게 {w} ≤ 용량 {c}(이)라서 넣을 수는 있어요. 이제 어느 쪽이 큰지 비교하세요.</> : <>안 넣기 {up}, 넣기 {put}. 큰 쪽을 고르세요.</>, explain: ex })
      }
    }
    let c = W
    for (let i = n; i >= 1; i--) {
      const took = A[i][c] !== A[i - 1][c]
      st.push({ prompt: <>역추적: A[{i}][{c}] = {A[i][c]}, 바로 위 A[{i - 1}][{c}] = {A[i - 1][c]}. 물건 {i}는?</>, answers: [took ? 'in' : 'out'], options: [{ id: 'in', label: '넣었다 (값이 다름)' }, { id: 'out', label: '안 넣었다 (값이 같음)' }], at: 'bt', ran: took ? 'bt took' : 'bt', hint: '위 칸은 “이 물건이 없을 때”의 값입니다. 값이 다르면 이 물건을 넣어서 커진 것.', why: took ? [<>물건 {i}까지 썼을 때 {A[i][c]}, 물건 {i} 없이 {A[i - 1][c]} → 달라졌으니 넣은 것.</>, <>물건 {i}의 무게 {items[i - 1][0]}만큼 용량을 뺌: {c} − {items[i - 1][0]} = {c - items[i - 1][0]}</>, <>윗행 {i - 1}의 용량 {c - items[i - 1][0]} 칸으로 이동.</>] : [<>물건 {i}이(가) 있으나 없으나 {A[i][c]} → 넣지 않은 것.</>, <>용량은 그대로 {c}, 바로 위 칸으로 이동.</>], explain: took ? <>물건 {i} 넣음 → 용량 {c} − {items[i - 1][0]} = {c - items[i - 1][0]}, 위 행으로</> : <>물건 {i} 안 넣음 → 바로 위로</> })
      if (took) c -= items[i - 1][0]
    }
    return { steps: st, A, cells }
  }, [items, W, n])
  return <Drill key={data.seed} title="0-1 배낭 · DP 표 직접 채우기" goal={<>용량 {W}, 물건 {items.map(([w, v], k) => `${k + 1}(무게 ${w}, 가치 ${v})`).join(' · ')}. 칸마다 점화식의 어느 쪽을 쓰는지 고르고, 마지막에 역추적합니다.</>} steps={steps} code={knapCode} guide={[<>표의 한 칸 <code>A[i][w]</code> = “물건 1~i만 써서, 용량이 w인 가방에 담을 수 있는 <b>최대 가치</b>”.</>, <>바로 <b>위 칸</b>은 물건 i를 쓰지 않았을 때의 답. 그래서 “안 넣기 = 위 칸”입니다.</>, <>넣으면 가방이 무게만큼 줄어듭니다. 그래서 윗행에서 <b>무게만큼 왼쪽</b> 칸을 보고 가치를 더합니다. 둘 중 큰 값이 답.</>]} onNew={renew} newLabel="랜덤 물건" finish={<>최대 가치 = <b>{A[n][W]}</b></>}>{d => {
    const filled = Math.min(d.i, cells.length), cur = d.i < cells.length ? cells[d.i] : undefined
    const vals = A.map((row, r) => row.map((x, c) => r === 0 || c === 0 || cells.slice(0, filled).some(([a, b]) => a === r && b === c) ? x : null))
    let bt = -1, bc = W
    if (d.i >= cells.length) { bt = n - (d.i - cells.length); for (let i = n; i > bt && i >= 1; i--) if (A[i][bc] !== A[i - 1][bc]) bc -= items[i - 1][0] }
    return <PickGrid corner={'i \\ w'} head={Array.from({ length: W + 1 }, (_, c) => c)} rowHead={A.map((_, r) => r === 0 ? '0 (없음)' : `${r} (${items[r - 1][0]}, ${items[r - 1][1]})`)} values={vals} cls={(r, c) => {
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
      st.push({ prompt: <>L[{i}][{j}] — X의 “{X[i - 1]}”와 Y의 “{Y[j - 1]}”. 어디서 가져올까?</>, answers: ans, options: opts, at: 'cmp else', ran: X[i - 1] === Y[j - 1] ? 'cmp diag' : 'else max', hint: '① 행 글자와 열 글자가 같은가? 같으면 무조건 ↖ + 1. ② 다르면 위 칸과 왼쪽 칸 중 큰 값 (같으면 아무거나).',
        why: X[i - 1] === Y[j - 1] ? [<>행 글자 “{X[i - 1]}” = 열 글자 “{Y[j - 1]}” → 두 문자열의 끝 글자를 짝지을 수 있음.</>, <>짝지은 두 글자를 뺀 나머지의 답이 ↖ 칸 = {L[i - 1][j - 1]}</>, <>한 글자 늘었으니 {L[i - 1][j - 1]} + 1 = {L[i][j]}</>] : [<>행 글자 “{X[i - 1]}” ≠ 열 글자 “{Y[j - 1]}” → 둘을 짝지을 수 없으니 한쪽을 버림.</>, <>X의 “{X[i - 1]}”를 버림 = 위 칸 {L[i - 1][j]} · Y의 “{Y[j - 1]}”를 버림 = 왼쪽 칸 {L[i][j - 1]}</>, <>더 긴 쪽 max({L[i - 1][j]}, {L[i][j - 1]}) = {L[i][j]}{L[i - 1][j] === L[i][j - 1] ? ' (같아서 어느 쪽이든 정답)' : ''}</>],
        no: id => X[i - 1] === Y[j - 1] ? <>두 글자가 “{X[i - 1]}”로 같아요. 같으면 항상 ↖ + 1.</> : id === 'diag' ? <>“{X[i - 1]}”와 “{Y[j - 1]}”는 달라서 ↖ + 1을 쓸 수 없어요.</> : <>위 {L[i - 1][j]}, 왼쪽 {L[i][j - 1]}. 큰 쪽이에요.</>, explain: ex })
    }
    st.push({ prompt: <>LCS의 길이는?</>, answers: [String(L[m][n])], options: [...new Set([L[m][n] - 1, L[m][n], L[m][n] + 1].filter(x => x >= 0))].map(x => ({ id: String(x), label: String(x) })), at: 'ret', hint: '표의 오른쪽 아래 칸입니다.', why: [<>L[i][j]는 “X 앞 i글자, Y 앞 j글자의 공통 부분 수열 길이”.</>, <>전체 글자를 다 쓴 칸이 L[{m}][{n}] = {L[m][n]}</>], explain: <>L[{m}][{n}] = {L[m][n]}</> })
    return { steps: st, L, cells }
  }, [X, Y, m, n])
  return <>
    <Choice label="문자열" value={key} onChange={k => k === 'rand' ? renew() : setKey(k)} options={[{ id: 'a', label: 'BACDB / BDCB' }, { id: 'b', label: 'ABCBDAB / BDCABA (교재)' }, { id: 'rand', label: '랜덤' }]} />
    <Drill key={`${key}-${rnd.seed}`} title="LCS · 표 직접 채우기" goal={<>X = “{X}”, Y = “{Y}”. 칸마다 대각선/위/왼쪽 중 어디서 오는지 고르세요.</>} steps={steps} code={lcsCode} guide={[<>두 문자열에서 글자를 <b>순서는 유지한 채</b> 골라 만든 가장 긴 공통 문자열의 길이를 구합니다. 글자가 붙어 있을 필요는 없어요.</>, <>한 칸 <code>L[i][j]</code> = X의 앞 i글자와 Y의 앞 j글자만 봤을 때의 답.</>, <>파란 칸의 행 글자와 열 글자를 비교하는 것이 전부입니다. 같으면 ↖ + 1, 다르면 위·왼쪽 중 큰 값.</>]} onNew={renew} newLabel="랜덤 문자열">{d => {
      const filled = Math.min(d.i, cells.length), cur = d.i < cells.length ? cells[d.i] : undefined
      const vals = L.map((row, r) => row.map((x, c) => r === 0 || c === 0 || (r - 1) * n + (c - 1) < filled ? x : null))
      return <PickGrid corner={'X \\ Y'} head={['', ...Y].map((c, k) => k === 0 ? '∅' : <span className={cur && cur[1] === k ? 'fr-hl' : ''}>{c}</span>)} rowHead={['∅', ...X].map((c, k) => k === 0 ? '∅' : <span className={cur && cur[0] === k ? 'fr-hl' : ''}>{c}</span>)} values={vals} cls={(r, c) => { if (!cur) return undefined; const [i, j] = cur; if (r === i && c === j) return 'cur'; if ((r === i - 1 && c === j) || (r === i && c === j - 1) || (r === i - 1 && c === j - 1)) return 'dep'; return undefined }} />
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
      const N = D.map(r => [...r]), changed: string[] = [], why: string[] = [], Dk = D
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < N[i][j]) { N[i][j] = D[i][k] + D[k][j]; changed.push(`c${i}-${j}`); why.push(`${names[i]}→${names[j]}: ${fmt(D[i][j])} → ${D[i][k]} + ${D[k][j]} = ${N[i][j]}`) }
      st.push({ prompt: <>k = {names[k]} 단계: <b>{names[k]}를 거쳐 가면</b> 짧아지는 칸을 <b>모두</b> 누르세요.{changed.length === 0 ? '' : ''}</>, answers: changed.length ? changed : ['none'], all: changed.length > 1, options: [{ id: 'none', label: '바뀌는 칸 없음' }], at: 'k cmp', ran: changed.length ? 'cmp set' : 'cmp',
        why: [<>{names[k]}을(를) 거치려면 “출발 → {names[k]}”와 “{names[k]} → 도착”이 둘 다 있어야 함. {names[k]}(으)로 올 수 있는 곳: {names.filter((_, i) => i !== k && Dk[i][k] < INF).map(x => x).join(', ') || '없음'} · {names[k]}에서 갈 수 있는 곳: {names.filter((_, j) => j !== k && Dk[k][j] < INF).join(', ') || '없음'}</>,
          ...names.flatMap((_, i) => names.flatMap((_, j) => i === k || j === k || i === j || Dk[i][k] >= INF || Dk[k][j] >= INF ? [] : [<>{names[i]} → {names[j]}: {Dk[i][k]} + {Dk[k][j]} = {Dk[i][k] + Dk[k][j]} {Dk[i][k] + Dk[k][j] < Dk[i][j] ? <>&lt; {fmt(Dk[i][j])} → <b>{Dk[i][k] + Dk[k][j]}(으)로 바뀜</b></> : <>≥ {fmt(Dk[i][j])} → 그대로</>}</>])), <>나머지 칸은 {names[k]}을(를) 거치는 길이 없거나 자기 자신이라 그대로.</>],
        no: id => { if (id === 'none') return <>바뀌는 칸이 {changed.length}개 있어요.</>; const [i, j] = id.slice(1).split('-').map(Number); return i === j ? <>자기 자신으로 가는 거리는 항상 0이에요.</> : i === k || j === k ? <>{names[k]}행·{names[k]}열은 {names[k]}을(를) 거쳐도 같은 길이라 안 바뀌어요.</> : Dk[i][k] >= INF ? <>{names[i]} → {names[k]} 길이 없어서(∞) 거쳐 갈 수 없어요.</> : Dk[k][j] >= INF ? <>{names[k]} → {names[j]} 길이 없어서(∞) 거쳐 갈 수 없어요.</> : <>{names[i]} → {names[k]} → {names[j]} = {Dk[i][k]} + {Dk[k][j]} = {Dk[i][k] + Dk[k][j]}, 지금 값 {fmt(Dk[i][j])}보다 작지 않아요.</> },
        hint: <>D[i][{names[k]}] + D[{names[k]}][j] &lt; D[i][j] 인 칸입니다. 주황 행·열({names[k]}행, {names[k]}열)의 두 값을 더해 비교하세요. {names[k]}행·열 자체는 바뀌지 않습니다.</>, explain: changed.length ? <>{why.join(' · ')}</> : <>k = {names[k]}로는 바뀌는 칸이 없음</> })
      D = N; Ds.push(D.map(r => [...r]))
    }
    return { steps: st, Ds }
  }, [W, n, names])
  return <>
    <Choice label="그래프" value={key} onChange={setKey} options={[{ id: 'a', label: '예제 1 (A~D)' }, { id: 'b', label: '예제 2 (1~4)' }]} />
    <Drill key={key} title="Floyd · k 단계마다 바뀌는 칸 찾기" goal="가장 바깥 반복 k(경유 정점)마다, 그 정점을 거치면 더 짧아지는 D[i][j]를 전부 누르세요. 그래프는 방향 그래프입니다(행 = 출발, 열 = 도착)." steps={steps} code={floydCode} guide={[<>표의 한 칸 <code>D[i][j]</code> = i에서 j로 가는, 지금까지 아는 <b>가장 짧은 거리</b>. ∞는 아직 길을 모름.</>, <>k 단계에서는 “<b>k에 들렀다 가면 더 빠른가?</b>”만 봅니다. 들러 가는 거리 = <code>D[i][k] + D[k][j]</code>.</>, <>주황 칸이 그 두 재료입니다. 같은 행의 k열 값 + 같은 열의 k행 값이 지금 값보다 작으면 바뀝니다.</>]}>{d => {
      const k = Math.min(d.i, n), D = Ds[k]
      return <PickGrid corner={'출발 \\ 도착'} head={names} rowHead={names} values={D.map(r => r.map(fmt))} onPick={d.done ? undefined : d.pick} cls={(r, c) => { const id = `c${r}-${c}`; if (id === d.wrong) return 'pick'; if (d.found.includes(id)) return 'ok'; if (!d.done && (r === k || c === k)) return 'dep'; return undefined }} />
    }}</Drill>
  </>
}
