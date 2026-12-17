import { useMemo, useState } from 'react'
import { Cells, Choice, Grid, clickProps } from './kit'
import { Drill, type DStep, type Opt } from './drill'
import { alphaCode, binoCode, bnbCode, closestCode, coinDpCode, fibMemoCode, mazeCode, paintCode, permCode, radixCode, stickCode } from './hwCode'

/* 9~14주차 과제 중 다른 시각화 문제에 없던 것들: 거스름돈 DP·이항계수·피보나치 메모·칠하기/막대·순열·미로·배낭 분기 한정·기수 정렬·알파벳 카운팅·최근접 쌍.
 * 입력값은 과제 코드의 테스트 값 그대로다. */

/** 숫자 보기: 중복 제거, 음수 제거, 오름차순 */
const numOpts = (xs: number[], fmt: (x: number) => string = String): Opt[] => [...new Set(xs)].filter(x => x >= 0 && Number.isFinite(x)).sort((a, b) => a - b).map(x => ({ id: String(x), label: fmt(x) }))
const inf = (x: number) => x === Infinity ? '∞' : String(x)

// ------------------------------------------------------------------ 거스름돈 DP (12주차 과제 3)
const coinDpSets = { a: { coins: [1, 4, 6], M: 8 }, b: { coins: [1, 3, 4], M: 6 } }
export function CoinDpDrill() {
  const [key, setKey] = useState<keyof typeof coinDpSets>('a')
  const { coins, M } = coinDpSets[key], n = coins.length
  const { steps, C, cells } = useMemo(() => {
    const C = Array.from({ length: n + 1 }, () => Array(M + 1).fill(Infinity) as number[]); C[0][0] = 0
    const st: DStep[] = [], cells: [number, number][] = []
    const opts = [{ id: 'cant', label: 'j < d → 이 동전 못 씀, 위 칸 그대로' }, { id: 'up', label: '안 쓰는 쪽(위 칸)이 더 작음' }, { id: 'use', label: '쓰는 쪽(같은 행 d칸 왼쪽 + 1)이 더 작음' }]
    for (let i = 1; i <= n; i++) {
      const d = coins[i - 1]
      for (let j = 0; j <= M; j++) {
        const up = C[i - 1][j]
        if (j < d) {
          C[i][j] = up
          if (j === 0) continue
          cells.push([i, j])
          st.push({ prompt: <>C[{i}][{j}] — 동전 {d}원 행, {j}원. 어떻게 채울까?</>, answers: ['cant'], options: opts, at: 'up test', ran: 'up',
            hint: <>① 금액 j = {j}이(가) 동전 d = {d}보다 작으면 이 동전은 못 씀 → 위 칸. ② 아니면 위 칸과 “같은 행 {d}칸 왼쪽 + 1” 중 작은 값.</>,
            why: [<>금액 {j}원 &lt; 동전 {d}원 → <code>if j &gt;= d</code>가 거짓, 이 동전은 못 씀.</>, <>그래서 <code>C[i][j] = C[i-1][j]</code> 한 줄만 실행 → 위 칸 {inf(up)} 그대로.</>],
            no: () => <>{j}원은 {d}원보다 작아서 {d}원짜리를 쓸 수 없어요.</>, explain: <>{j} &lt; {d} → 위 칸 {inf(up)}</> })
        } else {
          const left = C[i][j - d], use = left + 1
          C[i][j] = Math.min(use, up)
          cells.push([i, j])
          st.push({ prompt: <>C[{i}][{j}] — 동전 {d}원 행, {j}원. 어떻게 채울까?</>, answers: use < up ? ['use'] : up < use ? ['up'] : ['use', 'up'], options: opts, at: 'up test use', ran: 'up test use',
            hint: <>안 쓰기 = 바로 위 칸. 쓰기 = <b>같은 행</b>에서 {d}칸 왼쪽 값 + 1 (동전을 여러 번 쓸 수 있어서 윗행이 아니라 같은 행).</>,
            why: [<>{j}원 ≥ {d}원 → 쓸 수 있음. 두 경우를 비교.</>, <>안 쓰기: 위 칸 C[{i - 1}][{j}] = {inf(up)}</>, <>쓰기: {d}원 하나 내고 남은 {j - d}원 → 같은 행 C[{i}][{j - d}] = {inf(left)}, + 1 = {inf(use)}</>, <>min({inf(use)}, {inf(up)}) = {inf(C[i][j])}{use === up ? ' (같아서 어느 쪽이든 정답)' : ''}</>],
            no: id => id === 'cant' ? <>{j}원 ≥ {d}원이라 쓸 수 있어요. 이제 두 값을 비교하세요.</> : <>안 쓰기 {inf(up)}, 쓰기 {inf(use)}. 작은 쪽이에요.</>, explain: <>min(쓰기 {inf(use)}, 안 쓰기 {inf(up)}) = {inf(C[i][j])}</> })
        }
      }
    }
    const ans = C[n][M]
    let left = M, g = 0; const gl: string[] = []
    for (const c of [...coins].sort((a, b) => b - a)) { const k = Math.floor(left / c); if (k) gl.push(`${c}원 × ${k}`); g += k; left -= k * c }
    st.push({ prompt: <>{M}원을 거슬러 줄 때 최소 동전 수 = C[{n}][{M}]는?</>, answers: [String(ans)], options: numOpts([ans, ans + 1, ans - 1, g, ans + 2]), at: 'ret', hint: '표의 오른쪽 아래 칸입니다.', why: [<>C[i][j] = 동전 1~i번만 써서 j원을 만드는 최소 개수.</>, <>모든 동전을 쓴 마지막 행, {M}원 칸 = {ans}</>], explain: <>최소 {ans}개</> })
    st.push({ prompt: <>같은 {M}원을 큰 동전부터 고르는 <b>탐욕</b>으로 주면 몇 개?</>, answers: [String(g)], options: numOpts([g, ans, g + 1, g - 1]), at: 'ret', hint: '가장 큰 동전을 최대한 쓰고, 남은 금액에 다음 동전.', why: [<>탐욕: {gl.join(' + ')} → {g}개</>, g === ans ? <>DP 답 {ans}과(와) 같음 → 이 동전 조합에서는 탐욕도 최적.</> : <>DP 답은 {ans}개 → <b>탐욕이 실패</b>하는 반례. 그래서 거스름돈은 DP로 풀어야 항상 최적.</>], explain: <>탐욕 {g}개 vs DP {ans}개</> })
    return { steps: st, C, cells }
  }, [coins, M, n])
  return <>
    <Choice label="동전" value={key} onChange={setKey} options={[{ id: 'a', label: '1·4·6원, 8원 (과제)' }, { id: 'b', label: '1·3·4원, 6원' }]} />
    <Drill key={key} title="거스름돈 DP · 표 직접 채우기" goal={<>동전 {coins.join('·')}원으로 {M}원을 만드는 최소 동전 수. 칸마다 점화식의 어느 쪽을 쓰는지 고르세요.</>} steps={steps} code={coinDpCode} guide={[<>한 칸 <code>C[i][j]</code> = 동전 1~i번만 써서 <b>j원</b>을 만드는 최소 동전 수. 0번 행(동전 없음)은 0원만 0개, 나머지는 ∞(못 만듦).</>, <>안 쓰기 = <b>바로 위 칸</b>. 쓰기 = <b>같은 행</b>에서 동전 값만큼 왼쪽 칸 + 1.</>, <>0-1 배낭은 <b>윗행</b>에서 왼쪽을 보지만(물건 1개), 거스름돈은 같은 동전을 여러 번 쓸 수 있어서 <b>같은 행</b>을 봅니다. 시험 단골 차이!</>]}
      finish={<>최소 동전 수 = <b>{C[n][M]}</b></>}>{d => {
      const filled = Math.min(d.i + (d.answered ? 1 : 0), cells.length), cur = d.i < cells.length ? cells[d.i] : undefined
      const shown = (r: number, c: number) => r === 0 || c === 0 || cells.slice(0, filled).some(([a, b]) => a === r && b === c)
      return <Grid corner={'동전 \\ j원'} head={Array.from({ length: M + 1 }, (_, c) => c)} rowHead={C.map((_, r) => r === 0 ? '0 (없음)' : `${r} (${coins[r - 1]}원)`)} rows={C.map((row, r) => row.map((x, c) => shown(r, c) ? inf(x) : ''))} cell={(r, c) => {
        if (!cur) return undefined
        const [i, j] = cur, dd = coins[i - 1]
        if (r === i && c === j) return 'cur'
        if ((r === i - 1 && c === j) || (r === i && j >= dd && c === j - dd)) return 'dep'
        return undefined
      }} />
    }}</Drill>
  </>
}

// ------------------------------------------------------------------ 이항계수 DP 표 + 호출 횟수 (11주차)
const binoSets = { a: { n: 5, k: 3 }, b: { n: 6, k: 3 } }
export function BinoDrill() {
  const [key, setKey] = useState<keyof typeof binoSets>('a')
  const { n, k } = binoSets[key]
  const { steps, C, cells } = useMemo(() => {
    const C = Array.from({ length: n + 1 }, () => Array(k + 1).fill(null) as (number | null)[])
    const st: DStep[] = [], cells: [number, number][] = []
    for (let i = 0; i <= n; i++) for (let j = 0; j <= Math.min(i, k); j++) {
      cells.push([i, j])
      if (j === 0 || j === i) {
        C[i][j] = 1
        st.push({ prompt: <>C[{i}][{j}] = ?</>, answers: ['1'], options: numOpts([1, 0, i, j + 1]), at: 'loop base', ran: 'loop base', hint: 'j == 0 또는 j == i 이면 기반 상황.',
          why: [<>{j === 0 ? `j = 0` : `j = i = ${i}`} → 기반 상황 (<code>if j == 0 or j == i</code>).</>, <>{i}개에서 {j === 0 ? '0개를 고르는 방법(아무것도 안 고름)' : '전부 고르는 방법'}은 1가지 → 1</>], explain: <>기반 상황 → 1</> })
      } else {
        const a = C[i - 1][j - 1]!, b = C[i - 1][j]!
        C[i][j] = a + b
        st.push({ prompt: <>C[{i}][{j}] = ?</>, answers: [String(a + b)], options: numOpts([a + b, a, b, a + b + 1]), at: 'loop gen', ran: 'loop gen', hint: '일반 상황: 윗줄의 j−1칸 + j칸 (주황 두 칸).',
          why: [<>0 &lt; j = {j} &lt; i = {i} → 일반 상황.</>, <>윗줄 C[{i - 1}][{j - 1}] = {a} (i번째를 고른 경우) + C[{i - 1}][{j}] = {b} (안 고른 경우)</>, <>{a} + {b} = {a + b}</>], explain: <>{a} + {b} = {a + b}</> })
      }
    }
    const c = C[n][k]!, T = 2 * c - 1
    st.push({ prompt: <>같은 값을 <code>bino_coef_dc({n}, {k})</code>(분할 정복)로 구하면 cnt는?</>, answers: [String(T)], options: numOpts([T, c, 2 * c, T + 2]), at: 'dc', ran: 'dc', hint: 'cnt += 1이 함수 맨 앞 → cnt = 호출 횟수. 기반 상황은 1을 돌려줌.',
      why: [<>기반 상황 호출은 1을 돌려주고, 결과 C({n}, {k}) = {c}는 그 1들의 합 → 기반 상황 호출 = {c}번.</>, <>나머지 호출은 전부 두 갈래로 나뉨. 두 갈래 트리에서 갈라지는 노드 수 = 잎 − 1 = {c - 1}번.</>, <>합계 {c} + {c - 1} = {T} = 2 × C − 1</>, <>(호출 수 표로 보면 T(n, k) = 1 + T(n−1, k−1) + T(n−1, k), 기반 상황은 1)</>], explain: <>cnt = 2 × {c} − 1 = {T}</> })
    return { steps: st, C, cells }
  }, [n, k])
  return <>
    <Choice label="문제" value={key} onChange={setKey} options={[{ id: 'a', label: 'C(5, 3) · 11주차 슬라이드' }, { id: 'b', label: 'C(6, 3) · 과제 테스트' }]} />
    <Drill key={key} title="이항계수 · DP 표 채우기와 cnt" goal={<><code>bino_coef_dp({n}, {k})</code>가 채우는 표를 위에서부터 채우고, 마지막에 분할 정복 버전의 호출 횟수를 구합니다.</>} steps={steps} code={binoCode} guide={[<>순환 관계식: C(n, k) = C(n−1, k−1) + C(n−1, k). 기반 상황: k = 0 또는 k = n이면 1.</>, <>표는 0번 행부터, 각 행은 0번 열부터 <code>min(i, k)</code>열까지만 채웁니다 (오른쪽 위 빈칸은 안 씀).</>, <>분할 정복 버전은 같은 칸을 여러 번 다시 계산 → 호출 수가 2C − 1로 커집니다.</>]}
      finish={<>C({n}, {k}) = <b>{C[n][k]}</b></>}>{d => {
      const filled = Math.min(d.i + (d.answered ? 1 : 0), cells.length), cur = d.i < cells.length ? cells[d.i] : undefined
      const shown = new Set(cells.slice(0, filled).map(([a, b]) => `${a}-${b}`))
      return <Grid corner={'i \\ j'} head={Array.from({ length: k + 1 }, (_, c) => c)} rowHead={C.map((_, r) => r)} rows={C.map((row, r) => row.map((x, c) => c > r ? '·' : shown.has(`${r}-${c}`) ? x : ''))} cell={(r, c) => {
        if (!cur) return undefined
        const [i, j] = cur
        if (r === i && c === j) return 'cur'
        if (j > 0 && j < i && r === i - 1 && (c === j - 1 || c === j)) return 'dep'
        return undefined
      }} />
    }}</Drill>
  </>
}

// ------------------------------------------------------------------ 피보나치 메모이제이션 호출 순서 (11주차)
type FCall = { n: number; hit: boolean; parent: number | null; first: boolean; mem: (number | null)[]; stack: number[] }
function fibCalls(N: number) {
  const calls: FCall[] = [], mem: (number | null)[] = Array(N + 1).fill(null), stack: number[] = []
  const go = (n: number, parent: number | null, first: boolean): number => {
    calls.push({ n, hit: mem[n] !== null, parent, first, mem: [...mem], stack: [...stack] })
    if (mem[n] === null) {
      stack.push(n)
      if (n < 2) mem[n] = n
      else { const a = go(n - 1, n, true); const b = go(n - 2, n, false); mem[n] = a + b }
      stack.pop()
    }
    return mem[n]!
  }
  const v = go(N, null, true)
  return { calls, v, mem }
}
const fibv = (n: number) => { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a }
export function FibMemoDrill() {
  const [N, setN] = useState<'5' | '6'>('5')
  const n = Number(N)
  const { steps, calls, mem } = useMemo(() => {
    const { calls, v, mem } = fibCalls(n), st: DStep[] = []
    const opts = Array.from({ length: n + 1 }, (_, x) => ({ id: String(x), label: `fib(${x})` }))
    calls.forEach((c, k) => {
      if (k === 0) return
      const p = c.parent!
      st.push({ prompt: <>{k + 1}번째로 불리는 함수는? (cnt가 {k + 1}이 되는 호출)</>, answers: [String(c.n)], options: opts, at: 'test rec', ran: c.hit ? 'call test ret' : c.n < 2 ? 'call test base ret' : 'call test rec',
        hint: <>mem이 빈 fib(m)은 <b>왼쪽 fib(m−1)부터 끝까지</b> 내려간 뒤에야 오른쪽 fib(m−2)를 부릅니다. 지금 쌓인 호출의 맨 위를 보세요.</>,
        why: [c.first ? <>fib({p})의 mem[{p}]이 None → 먼저 왼쪽 fib({p} − 1) = fib({c.n})을 부름.</> : <>fib({p - 1})이 끝나서 fib({p})로 돌아옴 → 이제 오른쪽 fib({p} − 2) = fib({c.n})을 부름.</>,
          c.hit ? <>mem[{c.n}] = {c.mem[c.n]}이 이미 있음 → 계산 없이 바로 return (cnt만 +1).</> : c.n < 2 ? <>mem[{c.n}]이 None, n &lt; 2 → 기반 상황: mem[{c.n}] = {c.n} 저장.</> : <>mem[{c.n}]이 None → 다시 fib({c.n - 1})부터 내려감.</>],
        no: id => Number(id) === c.n ? null : <>지금 맨 위 호출은 fib({p})이고, {c.first ? `아직 왼쪽 fib(${p - 1})을 안 불렀어요.` : `왼쪽 fib(${p - 1})은 끝났으니 오른쪽 차례예요.`}</>, explain: <>fib({c.n}) {c.hit ? '· mem에서 꺼냄' : '· 새로 계산'}</> })
    })
    const T = calls.length, plain = 2 * fibv(n + 1) - 1
    st.push({ prompt: <><code>print(fib_dp_mem({n}), cnt)</code>의 출력은?</>, answers: [`${v} ${T}`], options: [`${v} ${T}`, `${v} ${plain}`, `${v} ${n + 1}`, `${fibv(n + 1)} ${T}`].map(x => ({ id: x, label: x })), at: 'out', ran: 'out', hint: '불린 횟수를 다 셌나요? mem에서 꺼낸 호출도 cnt를 올립니다.',
      why: [<>fib({n}) = {v}</>, <>새로 계산한 호출: fib({n}) ~ fib(0) 각 1번 = {n + 1}번</>, <>mem에서 꺼낸 호출: fib(m)이 오른쪽으로 부르는 fib(m−2), m = 3 ~ {n} → {n - 2}번</>, <>합계 {n + 1} + {n - 2} = {T} = 2n − 1</>], explain: <>{v} {T}</> })
    st.push({ prompt: <>mem 없이 그냥 재귀(분할 정복 fib)로 fib({n})을 구하면 호출 수는?</>, answers: [String(plain)], options: numOpts([plain, T, plain + 2, 2 ** n]), at: 'rec', hint: '재귀 트리의 잎(fib(1)·fib(0))과 갈라지는 노드를 세 보세요.',
      why: [<>그냥 재귀 호출 수 R(n) = 1 + R(n−1) + R(n−2), R(0) = R(1) = 1</>, <>= 2 × fib(n+1) − 1 = 2 × {fibv(n + 1)} − 1 = {plain}</>, <>메모이제이션 {T}번(선형) vs 그냥 재귀 {plain}번(지수적) → 이게 DP를 쓰는 이유.</>], explain: <>{plain}번</> })
    return { steps: st, calls, mem }
  }, [n])
  return <>
    <Choice label="n" value={N} onChange={setN} options={[{ id: '5', label: 'n = 5' }, { id: '6', label: 'n = 6' }]} />
    <Drill key={N} title="피보나치 메모이제이션 · 호출 순서" goal={<><code>fib_dp_mem({n})</code>이 불리는 순서를 따라가고, 마지막에 출력(값, cnt)을 구합니다.</>} steps={steps} code={fibMemoCode} guide={[<><code>mem[n]</code>이 None이면 계산하러 내려가고, 값이 있으면 바로 꺼냅니다. 꺼내는 호출도 <code>cnt += 1</code>은 실행돼요.</>, <>왼쪽 재귀 <code>fib(n−1)</code>이 끝까지 내려간 뒤 돌아오면서 mem이 아래부터 채워집니다. 그래서 오른쪽 <code>fib(n−2)</code>는 항상 mem에서 꺼냄.</>, <>조건이 <code>is None</code>인 이유: mem[0] = 0이라 <code>if not mem[n]</code>으로 쓰면 fib(0)을 매번 다시 계산합니다.</>]}
      finish={<>fib({n}) = <b>{mem[n]}</b>, cnt = <b>{calls.length}</b></>}>{d => {
      const shownN = Math.min(d.i + 1 + (d.answered ? 1 : 0), calls.length), inCalls = d.i < calls.length - 1
      const at = calls[Math.min(d.i + 1, calls.length - 1)]
      const memNow = inCalls ? at.mem : mem
      const curN = inCalls && d.answered ? at.n : -1
      return <div className="fr-col">
        <Cells label={inCalls ? `mem (${d.i + 2}번째 호출 직전)` : 'mem (끝)'} values={memNow.map(x => x === null ? 'None' : x)} hi={curN >= 0 ? [curN] : []} dim={memNow.map((x, i) => x === null ? i : -1).filter(i => i >= 0)} />
        {inCalls ? <p className="fr-note">쌓인 호출: {at.stack.length ? at.stack.map(x => `fib(${x})`).join(' → ') : '(없음)'} → <b>?</b></p> : null}
        <Cells label="호출 순서 (흐린 칸 = mem에서 꺼냄)" values={calls.slice(0, shownN).map(c => `f${c.n}`)} start={1} dim={calls.slice(0, shownN).map((c, i) => c.hit ? i : -1).filter(i => i >= 0)} hi={d.answered && inCalls ? [shownN - 1] : []} />
      </div>
    }}</Drill>
  </>
}

// ------------------------------------------------------------------ 아파트 칠하기 · 막대 만들기 (12주차 과제 1·2)
const recSets = {
  paint: { N: 8, f1: 2, f2: 3, rec: 'r1', code: paintCode, name: '아파트 칠하기', f2why: ['노·노', '노·파', '파·노 (파·파는 파랑 연속이라 불가)'], recWhy: ['맨 위층이 노랑 → 아래 n−1층은 아무렇게나: f(n−1)', '맨 위층이 파랑 → 바로 아래층은 반드시 노랑, 그 아래 n−2층은 아무렇게나: f(n−2)'] },
  stick: { N: 6, f1: 2, f2: 5, rec: 'r2', code: stickCode, name: '막대 만들기', f2why: ['파·파, 파·노, 노·파, 노·노 (1cm 두 개)', '빨 (2cm 하나)'], recWhy: ['마지막 막대가 파랑 또는 노랑(1cm, 2가지) → 2 × f(n−1)', '마지막 막대가 빨강(2cm) → f(n−2)'] },
} as const
const recF = (rec: string, a: number, b: number) => rec === 'r1' ? a + b : rec === 'r2' ? 2 * a + b : a + 2 * b
export function RecurDrill() {
  const [key, setKey] = useState<keyof typeof recSets>('paint')
  const s = recSets[key]
  const { steps, f } = useMemo(() => {
    const f = [0, s.f1, s.f2], st: DStep[] = []
    for (let i = 3; i <= s.N; i++) f[i] = recF(s.rec, f[i - 1], f[i - 2])
    const recLabel = { r1: 'f(n) = f(n−1) + f(n−2)', r2: 'f(n) = 2f(n−1) + f(n−2)', r3: 'f(n) = f(n−1) + 2f(n−2)' }
    st.push({ prompt: <>{s.name}의 점화식은?</>, answers: [s.rec], options: (['r1', 'r2', 'r3'] as const).map(r => ({ id: r, label: recLabel[r] })), at: 'loop', ran: 'loop', hint: '맨 끝(맨 위층, 마지막 막대)이 무엇인지로 경우를 나눠 보세요.', why: [...s.recWhy, <>더하면 {recLabel[s.rec]}</>], explain: recLabel[s.rec] })
    st.push({ prompt: <>f(2) = ?</>, answers: [String(s.f2)], options: numOpts([2, 3, 4, 5]), at: 'base', ran: 'base', hint: '길이(층) 2인 경우를 전부 적어 보세요.', why: [...s.f2why, <>모두 {s.f2}가지</>], explain: <>f(2) = {s.f2}</> })
    for (let i = 3; i <= s.N; i++) {
      const a = f[i - 1], b = f[i - 2]
      st.push({ prompt: <>f({i}) = ?</>, answers: [String(f[i])], options: numOpts([f[i], a + b, 2 * a + b, a + 2 * b, a + 1]), at: 'loop', ran: 'loop', hint: '초록 두 칸(f(i−1), f(i−2))을 점화식에 넣으세요.',
        why: [<>{s.rec === 'r1' ? `f(${i}) = f(${i - 1}) + f(${i - 2})` : `f(${i}) = 2f(${i - 1}) + f(${i - 2})`}</>, <>= {s.rec === 'r1' ? `${a} + ${b}` : `2 × ${a} + ${b}`} = {f[i]}</>], explain: <>f({i}) = {f[i]}</> })
    }
    return { steps: st, f }
  }, [s])
  return <>
    <Choice label="문제" value={key} onChange={setKey} options={[{ id: 'paint', label: '아파트 칠하기 (과제 1)' }, { id: 'stick', label: '막대 만들기 (과제 2)' }]} />
    <Drill key={key} title={`${s.name} · 점화식과 표`} goal={key === 'paint' ? '아파트 n층을 파랑·노랑으로 칠한다. 파랑은 연속으로 칠할 수 없고 노랑은 연속 가능. 칠하는 방법의 수 f(n)을 상향식으로 채웁니다.' : '파랑(1cm)·노랑(1cm)·빨강(2cm) 막대를 이어 n cm를 만드는 방법의 수 f(n)을 상향식으로 채웁니다.'} steps={steps} code={s.code} guide={[<>맨 끝 하나가 무엇이냐로 경우를 나누면 점화식이 나옵니다.</>, <>칠하기는 피보나치와 같은 꼴(f(1) = 2, f(2) = 3), 막대는 1cm가 2가지라 앞에 2가 붙습니다.</>, <>출력은 <code>f(1) = …</code>부터 한 줄씩. 마지막 값만 묻기도 합니다.</>]}
      finish={<>f({s.N}) = <b>{f[s.N]}</b></>}>{d => {
      const upto = d.i <= 1 ? (d.i === 1 && d.answered ? 2 : 1) : Math.min(d.i + (d.answered ? 1 : 0), s.N)
      const cur = d.done ? -1 : d.i <= 1 ? (d.i === 1 ? 2 : -1) : d.i + 1
      return <Cells label="f(1) ~ f(n)" start={1} values={Array.from({ length: s.N }, (_, k) => k + 1 <= upto ? f[k + 1] : null)} hi={cur > 0 ? [cur - 1] : []} ok={cur > 2 ? [cur - 2, cur - 3] : []} />
    }}</Drill>
  </>
}

// ------------------------------------------------------------------ 순열 (14주차 과제 1)
const PERMS = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
export function PermDrill() {
  const steps = useMemo(() => {
    const st: DStep[] = PERMS.map((q, k) => {
      if (k === 0) return { prompt: <>처음으로 print되는 sol은? (잎을 누르세요)</>, answers: [q], at: 'loop', ran: 'loop pick done', hint: 'level마다 i = 0부터, 아직 안 쓴(bUsed가 False인) 첫 글자를 고릅니다.', why: [<>level 0: i = 0의 A가 안 쓰임 → A</>, <>level 1: A는 사용 중, i = 1의 B → B</>, <>level 2: 남은 C → level 3 = len(data) → print</>], explain: <>['A', 'B', 'C']</> }
      const p = PERMS[k - 1]; let L = 0; while (p[L] === q[L]) L++
      const popped = p.slice(L).split('').reverse()
      return { prompt: <>{k + 1}번째로 print되는 sol은?</>, answers: [q], at: 'loop', ran: 'undo loop pick done', hint: '직전 해에서 되돌아가며(pop) 그 자리의 다음 i를 찾습니다. 오른쪽 자리부터 바뀌어요.',
        why: [<>[{p.split('').join(', ')}] 출력 후 return → 되돌아가며 pop: {popped.join(' → ')} (bUsed도 False로)</>, <>level {L}에서 {p[L]} 다음으로 안 쓴 글자 → {q[L]}</>, <>남은 자리는 앞에서부터 안 쓴 글자: {q.slice(L + 1).split('').join(', ')}</>], explain: <>[{q.split('').map(c => `'${c}'`).join(', ')}]</> }
    })
    st.push({ prompt: <>모두 몇 줄 출력될까?</>, answers: ['6'], options: numOpts([3, 6, 9, 27]), at: 'done', hint: '같은 글자를 두 번 못 쓰는 줄 세우기.', why: [<>첫 자리 3가지 × 둘째 2가지 × 셋째 1가지 = 3! = 6</>, <>bUsed가 없으면 AAA 같은 중복도 나와 3³ = 27이 됨.</>], explain: <>3! = 6줄</> })
    return st
  }, [])
  return <Drill title="순열 · 상태 공간 트리에서 출력 순서" goal="all_permutations(['A', 'B', 'C'])가 print하는 순서대로 잎을 누르세요." steps={steps} code={permCode} guide={[<>level = 지금 채우는 자리. 각 level에서 i = 0, 1, 2 순서로 <b>아직 안 쓴</b> 글자를 하나 고르고 다음 level로.</>, <>level이 3(= 글자 수)이 되면 print, return 뒤 <code>sol.pop()</code>과 <code>bUsed[i] = False</code>로 되돌립니다(백트래킹).</>, <>그래서 출력은 사전 순서: 맨 오른쪽 자리부터 바뀝니다.</>]}>{d => {
    const found = PERMS.slice(0, d.i + (d.answered ? 1 : 0)), last = d.answered ? PERMS[d.i] : found[found.length - 1]
    const lx = (k: number) => 40 + k * 72
    const nodes: { id: string; x: number; y: number }[] = [{ id: '', x: lx(2.5), y: 26 }]
    for (const a of 'ABC') { const ks = PERMS.map((q, k) => q[0] === a ? k : -1).filter(k => k >= 0); nodes.push({ id: a, x: (lx(ks[0]) + lx(ks[1])) / 2, y: 88 }) }
    PERMS.forEach((q, k) => { nodes.push({ id: q.slice(0, 2), x: lx(k), y: 150 }); nodes.push({ id: q, x: lx(k), y: 212 }) })
    const pos = new Map(nodes.map(nd => [nd.id, nd]))
    const onPath = (id: string, perm?: string) => !!perm && perm.startsWith(id)
    return <svg className="fr-graph" viewBox="0 0 440 250" role="img" aria-label="순열 상태 공간 트리">
      {nodes.filter(nd => nd.id).map(nd => { const pa = pos.get(nd.id.slice(0, -1))!; return <g key={`e${nd.id}`} className={`fr-edge ${found.some(q => onPath(nd.id, q)) ? 'on' : ''}`}><line x1={pa.x} y1={pa.y} x2={nd.x} y2={nd.y} /></g> })}
      {nodes.map(nd => { const leaf = nd.id.length === 3, cls = onPath(nd.id, last) ? 'cur' : found.some(q => onPath(nd.id, q)) ? 'done' : d.wrong === nd.id ? 'repeat' : ''
        return <g key={nd.id || 'root'} className={`fr-node ${leaf && d.i < 6 ? 'click' : ''} ${cls}`} {...clickProps(leaf && d.i < 6 && !d.answered ? () => d.pick(nd.id) : undefined, `순열 ${nd.id}`)}>
          <circle cx={nd.x} cy={nd.y} r="15" /><text x={nd.x} y={nd.y + 5} textAnchor="middle">{nd.id ? nd.id[nd.id.length - 1] : '[ ]'}</text>
          {leaf ? <text className="fr-leaf-label" x={nd.x} y={nd.y + 32} textAnchor="middle">{found.includes(nd.id) ? `${found.indexOf(nd.id) + 1}. ${nd.id}` : ''}</text> : null}
        </g> })}
    </svg>
  }}</Drill>
}

// ------------------------------------------------------------------ 미로 (14주차 과제 3)
const MAZE = [[0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 1, 0, 0, 0, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0], [0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 2], [0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0], [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]
type Visit = { x: number; y: number; px: number; py: number; why: string[] }
function mazeRun() {
  const H = MAZE.length, W = MAZE[0].length, mark = MAZE.map(r => r.map(() => 0)), visits: Visit[] = [], backs: string[] = []
  const reason = (x: number, y: number) => x < 0 || x >= W || y < 0 || y >= H ? '범위 밖' : MAZE[y][x] === 0 ? '벽(0)' : mark[y][x] ? '이미 방문' : null
  const dirs: [number, number, string][] = [[1, 0, '오른쪽'], [0, 1, '아래'], [-1, 0, '왼쪽'], [0, -1, '위']]
  const go = (x: number, y: number, px: number, py: number, why: string[]): boolean => {
    mark[y][x] = 1; visits.push({ x, y, px, py, why })
    if (MAZE[y][x] === 2) return true
    const mine: string[] = []
    for (const [dx, dy, name] of dirs) {
      const nx = x + dx, ny = y + dy, r = reason(nx, ny)
      if (r) { mine.push(`${name} (${nx}, ${ny}): ${r} → False`); continue }
      if (go(nx, ny, x, y, [...mine, `${name} (${nx}, ${ny}): 길이고 처음 → 이동`])) return true
      mine.push(`${name} (${nx}, ${ny}): 막다른 길이라 돌아옴`)
    }
    backs.push(`${x}-${y}`)
    return false
  }
  go(3, 0, 3, 0, [])
  return { visits, backs }
}
const mazeData = mazeRun()
export function MazeDrill() {
  const { visits, backs } = mazeData
  const steps = useMemo(() => {
    const st: DStep[] = visits.slice(1).map((v, k) => ({ prompt: <>({v.px}, {v.py})에서 다음으로 mark·sol 되는 칸은? (x, y)</>, answers: [`m${v.x}-${v.y}`], at: 'dir safe', ran: MAZE[v.y][v.x] === 2 ? 'dir safe mark exit' : 'dir safe mark',
      hint: '오른쪽 → 아래 → 왼쪽 → 위 순서로 isSafe를 검사해 처음 통과하는 칸. 벽(0)·방문한 칸·범위 밖은 False.',
      why: [`지금 (${v.px}, ${v.py}). 코드 순서대로 검사:`, ...v.why, ...(MAZE[v.y][v.x] === 2 ? [`maze[${v.y}][${v.x}] = 2 → 출구! True를 돌려주며 끝`] : [])],
      no: id => { const [x, y] = id.slice(1).split('-').map(Number); return MAZE[y]?.[x] === 0 ? <>({x}, {y})는 벽(0)이에요.</> : visits.slice(0, k + 1).some(u => u.x === x && u.y === y) ? <>({x}, {y})는 이미 방문(mark = 1)했어요.</> : <>오른쪽 → 아래 → 왼쪽 → 위 순서를 지켜 보세요.</> }, explain: <>({v.x}, {v.y}){MAZE[v.y][v.x] === 2 ? ' · 출구' : ''}</> }))
    const ones = visits.length - backs.length
    st.push({ prompt: <>출력된 sol에서 1인 칸은 몇 개?</>, answers: [String(ones)], options: numOpts([ones, ones - 1, ones + 1, visits.length + 2]), at: 'back', hint: '출구까지 간 길(되돌아온 칸은 0으로 지워짐)', why: [<>방문한 칸 {visits.length}개{backs.length ? `, 막다른 길로 지운 칸 ${backs.length}개` : ', 이 미로는 막다른 길에 들어간 적이 없음'}</>, <>sol의 1 = {ones}개 (입구와 출구 포함)</>], explain: <>{ones}개</> })
    return st
  }, [visits, backs])
  return <Drill title="미로 · DFS 이동 순서" goal="solve_maze(maze, 3, 0): 입구 x = 3, y = 0에서 출발. 다음에 들어가는 칸을 누르세요. 칸 좌표는 (x = 열, y = 행)." steps={steps} code={mazeCode} guide={[<><code>maze[y][x]</code>: 0 = 벽, 1 = 길, 2 = 출구. <b>x가 열, y가 행</b>이라 maze[y][x] 순서에 주의.</>, <>매 칸에서 <b>오른쪽 → 아래 → 왼쪽 → 위</b> 순서로 시도. 처음 통과한 방향으로 바로 들어갑니다(DFS).</>, <>네 방향 다 실패하면 <code>sol[y][x] = 0</code>으로 지우고 돌아감(백트래킹). 출력 sol에는 출구까지의 길만 1로 남습니다.</>]}
    finish={<>출구 (10, 4) 도착 · sol의 1 = <b>{visits.length - backs.length}</b>칸</>}>{d => {
    const shown = Math.min(d.i + 1 + (d.answered ? 1 : 0), visits.length), order = new Map(visits.slice(0, shown).map((v, k) => [`${v.x}-${v.y}`, k + 1]))
    const last = visits[shown - 1]
    return <div className="fr-grid-wrap"><table className="fr-maze"><thead><tr><th>y \ x</th>{MAZE[0].map((_, x) => <th key={x}>{x}</th>)}</tr></thead><tbody>{MAZE.map((row, y) => <tr key={y}><th>{y}</th>{row.map((v, x) => {
      const id = `m${x}-${y}`, k = order.get(`${x}-${y}`)
      const cls = d.wrong === id ? 'bad' : v === 0 ? 'wall' : last && last.x === x && last.y === y ? 'cur' : k ? 'path' : v === 2 ? 'exit' : ''
      return <td key={x} className={cls}><button type="button" disabled={d.i >= visits.length - 1 || d.answered} onClick={() => d.pick(id)} aria-label={`x ${x}, y ${y}${v === 0 ? ' 벽' : v === 2 ? ' 출구' : ''}`}>{k ?? (v === 2 ? 'E' : '')}</button></td>
    })}</tr>)}</tbody></table></div>
  }}</Drill>
}

// ------------------------------------------------------------------ 0-1 배낭 분기 한정 (14주차 과제 5)
const OBJ: [number, number, string][] = [[2.5, 30, 'A'], [3.2, 50, 'B'], [1.7, 70, 'C'], [5, 60, 'D'], [4.1, 40, 'E']]
const r1 = (x: number) => Math.round(x * 10) / 10
type BEv = { level: number; kind: 'in' | 'out'; weight: number; profit: number; w: number; p: number; before: number; after: number; bound: number | null; go: boolean; over: boolean }
function bnbRun() {
  const evs: BEv[] = []; let nodes = 0
  const bound = (level: number, weight: number, profit: number) => weight > 10 ? 0 : profit + OBJ.slice(level + 1).reduce((s, o) => s + o[1], 0)
  const go = (level: number, weight: number, profit: number, mp: number): number => {
    nodes++
    if (level === OBJ.length) return mp
    const w = r1(weight + OBJ[level][0]), p = profit + OBJ[level][1]
    if (w <= 10) { const before = mp; mp = Math.max(mp, p); const b = bound(level, w, p); evs.push({ level, kind: 'in', weight, profit, w, p, before, after: mp, bound: b, go: b >= mp, over: false }); if (b >= mp) mp = go(level + 1, w, p, mp) }
    else evs.push({ level, kind: 'in', weight, profit, w, p, before: mp, after: mp, bound: null, go: false, over: true })
    const b = bound(level, weight, profit)
    evs.push({ level, kind: 'out', weight, profit, w: weight, p: profit, before: mp, after: mp, bound: b, go: b >= mp, over: false })
    if (b >= mp) mp = go(level + 1, weight, profit, mp)
    return mp
  }
  const best = go(0, 0, 0, 0)
  return { evs, nodes, best }
}
const bnbData = bnbRun()
export function BnbDrill() {
  const { evs, nodes, best } = bnbData
  const steps = useMemo(() => {
    const opts = [{ id: 'go', label: '들어간다 (bound ≥ maxProfit)' }, { id: 'over', label: '용량 초과 → 안 들어감' }, { id: 'cut', label: '가지치기 (bound < maxProfit)' }]
    const st: DStep[] = evs.map(e => {
      const [ow, ov, on] = OBJ[e.level], rest = OBJ.slice(e.level + 1)
      const bw = <>bound = profit {e.p}{rest.length ? <> + 남은 {rest.map(o => o[2]).join('·')}의 가치 {rest.map(o => o[1]).join(' + ')}</> : ' (남은 물건 없음)'} = {e.bound}</>
      return { prompt: e.kind === 'in' ? <>level {e.level}: 물건 {on}(무게 {ow}, 가치 {ov})을(를) <b>넣는</b> 가지. 지금 weight {e.weight}, profit {e.profit}, maxProfit {e.before}.</> : <>level {e.level}: 물건 {on}을(를) <b>넣지 않는</b> 가지. weight {e.weight}, profit {e.profit}, maxProfit {e.before}.</>,
        answers: [e.over ? 'over' : e.go ? 'go' : 'cut'], options: e.kind === 'in' ? opts : opts.filter(o => o.id !== 'over'), at: e.kind, ran: e.kind === 'in' ? 'in bound' : 'out bound',
        hint: e.kind === 'in' ? '① 무게를 더해 10 초과면 끝. ② 아니면 maxProfit을 먼저 갱신하고, bound(남은 물건 전부 넣은 가치)와 비교.' : 'bound = 지금 profit + 이 물건 다음부터 남은 물건 가치 전부. maxProfit보다 작으면 잘라 냄.',
        why: e.kind === 'in' ? (e.over ? [<>넣으면 무게 {e.weight} + {ow} = {e.w} &gt; 10 → <code>if w &lt;= W</code> 거짓, 이 가지는 시도 안 함.</>] : [<>넣으면 무게 {e.weight} + {ow} = {e.w} ≤ 10, profit {e.profit} + {ov} = {e.p}</>, <>maxProfit = max({e.before}, {e.p}) = {e.after}</>, bw, e.go ? <>{e.bound} ≥ {e.after} → level {e.level + 1}로 재귀</> : <>{e.bound} &lt; {e.after} → 가지치기</>])
          : [bw, e.go ? <>{e.bound} ≥ maxProfit {e.before} → level {e.level + 1}로 재귀</> : <>{e.bound} &lt; maxProfit {e.before} → 더 내려가도 이길 수 없으니 가지치기</>],
        explain: e.over ? <>무게 {e.w} &gt; 10</> : <>bound {e.bound} {e.go ? '≥' : '<'} maxProfit {e.after}{e.go ? ' → 들어감' : ' → 가지치기'}</> }
    })
    st.push({ prompt: <>출력되는 최대 가치(maxProfit)는?</>, answers: [String(best)], options: numOpts([best, best - 20, best + 10, 250]), at: 'ret', hint: '진행하면서 갱신된 maxProfit의 마지막 값', why: [<>B + C + D = 무게 3.2 + 1.7 + 5 = 9.9, 가치 50 + 70 + 60 = {best}</>], explain: <>{best}</> })
    st.push({ prompt: <>방문한 노드 수(nodes)는?</>, answers: [String(nodes)], options: numOpts([nodes, evs.length, 31, 63]), at: 'node', hint: 'knapSack_bnb가 불린 횟수 = 재귀로 “들어간” 가지 수 + 루트 1', why: [<>들어간 가지 {evs.filter(e => e.go && !e.over).length}개 + 처음 호출(루트) 1 = {nodes}</>, <>완전 탐색이면 2^(n+1) − 1 = 63 → bound로 많이 잘라 냄</>], explain: <>{nodes}개</> })
    return st
  }, [evs, nodes, best])
  return <Drill title="0-1 배낭 분기 한정 · 가지 판정" goal={<>배낭 용량 W = 10, 물건 {OBJ.map(o => `${o[2]}(${o[0]}, ${o[1]})`).join(' · ')} (무게, 가치). 넣는 가지 → 안 넣는 가지 순서로 판정합니다.</>} steps={steps} code={bnbCode} guide={[<>각 level에서 먼저 <b>넣는</b> 가지, 다음에 <b>안 넣는</b> 가지를 봅니다.</>, <>이 과제의 bound는 단순합니다: 지금 profit + <b>남은 물건 가치 전부</b>(무게는 무시). 분수 배낭 bound가 아니에요.</>, <>넣는 가지는 들어가기 전에 maxProfit을 먼저 갱신(<code>max(maxProfit, p)</code>)한 뒤 bound와 비교합니다.</>]}
    finish={<>최대 가치 <b>{best}</b> · 방문 노드 <b>{nodes}</b>개</>}>{d => {
    const shown = evs.slice(0, Math.min(d.i + (d.answered ? 1 : 0), evs.length)), cur = d.i < evs.length ? evs[d.i] : undefined
    return <div className="fr-col">
      <Grid compact corner="물건" head={OBJ.map(o => o[2])} rowHead={['무게', '가치']} rows={[OBJ.map(o => o[0]), OBJ.map(o => o[1])]} cell={(_, c) => cur && c === cur.level ? 'cur' : undefined} />
      <ol className="fr-bnb-log">{shown.map((e, k) => <li key={k} style={{ marginLeft: e.level * 14 }} className={e.over ? 'over' : e.go ? 'go' : 'cut'}>L{e.level} {OBJ[e.level][2]} {e.kind === 'in' ? '넣기' : '안 넣기'}: {e.over ? `무게 ${e.w} 초과` : `w ${e.w}, p ${e.p}, bound ${e.bound}, max ${e.after} → ${e.go ? '들어감' : '가지치기'}`}</li>)}</ol>
    </div>
  }}</Drill>
}

// ------------------------------------------------------------------ 기수 정렬 (10주차 과제 1)
const RADIX_DATA = [329, 457, 657, 839, 436, 720, 355]
function radixPasses() {
  const passes: number[][] = [[...RADIX_DATA]]
  for (let p = 0, f = 1; p < 3; p++, f *= 10) { const q: number[][] = Array.from({ length: 10 }, () => []); for (const x of passes[p]) q[Math.floor(x / f) % 10].push(x); passes.push(q.flat()) }
  return passes
}
const RADIX_PASSES = radixPasses()
export function RadixDrill() {
  const L = RADIX_DATA.length, place = ['일', '십', '백']
  const steps = useMemo(() => {
    const st: DStep[] = []
    for (let p = 0; p < 3; p++) {
      const f = 10 ** p, A = RADIX_PASSES[p]
      A.forEach((x, k) => {
        const dg = Math.floor(x / f) % 10, before = A.slice(0, k).filter(y => Math.floor(y / f) % 10 === dg)
        st.push({ prompt: <>step {p + 1} ({place[p]}의 자리): {x} → 몇 번 버킷?</>, answers: [`b${dg}`], at: 'put', ran: k === L - 1 ? 'put get print' : 'put',
          hint: <>(x // {f}) % 10 = {place[p]}의 자리 숫자. 그 번호 버킷 맨 뒤에 넣습니다.</>,
          why: [<>({x} // {f}) % 10 = {Math.floor(x / f)} % 10 = {dg}</>, before.length ? <>버킷 {dg}에 이미 {before.join(', ')}이(가) 있음 → 그 뒤에 append (먼저 온 것이 먼저 나감, FIFO)</> : <>버킷 {dg}의 맨 뒤(지금은 비어 있음)에 append</>, ...(k === L - 1 ? [<>버킷 0~9를 차례로 앞에서부터 꺼냄 → <b>step {p + 1} [{RADIX_PASSES[p + 1].join(', ')}]</b></>] : [])],
          no: () => <>{x}의 {place[p]}의 자리는 {dg}예요.</>, explain: <>{x} → 버킷 {dg}</> })
      })
    }
    return st
  }, [L])
  return <Drill title="기수 정렬 · 버킷에 넣기" goal={<>radix_sort([{RADIX_DATA.join(', ')}]): 낮은 자리부터 한 숫자씩 버킷에 넣고, 버킷 0~9 순서로 꺼냅니다.</>} steps={steps} code={radixCode} guide={[<>step 1 = 일의 자리, step 2 = 십의 자리, step 3 = 백의 자리 (<code>factor</code>가 1 → 10 → 100).</>, <>버킷은 <b>큐(FIFO)</b>: 먼저 넣은 것이 먼저 나옵니다. 그래서 앞 단계 순서가 유지되고(안정 정렬), 마지막 단계 뒤에 전체가 정렬됩니다.</>, <>출력은 단계마다 <code>step d [...]</code> 한 줄씩, 3줄입니다.</>]}
    finish={<>step 3 [{RADIX_PASSES[3].join(', ')}]</>}>{d => {
    const p = Math.min(Math.floor(d.i / L), 2), k = d.done ? L : d.i % L, f = 10 ** p, A = d.done ? RADIX_PASSES[2] : RADIX_PASSES[p]
    const inQ = A.slice(0, d.done ? L : k + (d.answered ? 1 : 0))
    const q: number[][] = Array.from({ length: 10 }, () => []); for (const x of inQ) q[Math.floor(x / f) % 10].push(x)
    return <div className="fr-col">
      <Cells label={`step ${p + 1} 입력 (${place[p]}의 자리)`} values={A.map(x => x)} hi={d.done ? [] : [k]} dim={Array.from({ length: L }, (_, i) => i).filter(i => i < inQ.length && !(d.answered && i === k))} />
      <div className="fr-buckets">{q.map((xs, b) => <button key={b} type="button" disabled={d.done} className={d.wrong === `b${b}` ? 'bad' : ''} onClick={() => d.pick(`b${b}`)} aria-label={`버킷 ${b}${xs.length ? `: ${xs.join(', ')}` : ''}`}><small>{b}</small>{xs.map(x => <span key={x}>{x}</span>)}</button>)}</div>
      <p className="fr-note">{RADIX_PASSES.slice(1, (d.done ? 3 : p + (d.answered && k === L - 1 ? 1 : 0)) + 1).map((r, i) => <span key={i} style={{ display: 'block' }}>step {i + 1} [{r.join(', ')}]</span>)}</p>
    </div>
  }}</Drill>
}

// ------------------------------------------------------------------ 알파벳 카운팅 정렬 (10주차 과제 4)
const ALPHA_DATA = ['a', 'F', 'c', 'Z', 'y', 'D', 'o']
const akey = (ch: string) => (ch.toLowerCase().charCodeAt(0) - 97) * 2 + (ch === ch.toUpperCase() ? 1 : 0)
export function AlphaDrill() {
  const sorted = [...ALPHA_DATA].sort((a, b) => akey(a) - akey(b))
  const steps = useMemo(() => {
    const st: DStep[] = ALPHA_DATA.map(ch => {
      const idx = ch.toLowerCase().charCodeAt(0) - 97, up = ch !== ch.toLowerCase(), kk = akey(ch)
      return { prompt: <>key('{ch}') = ?</>, answers: [String(kk)], options: numOpts([kk, idx * 2 + (up ? 0 : 1), idx, idx + (up ? 26 : 0)]), at: 'key', ran: 'key', hint: '(알파벳 번호) × 2 + (대문자면 1). a = 0, b = 1, …, z = 25.',
        why: [<>'{ch}'.lower() = '{ch.toLowerCase()}' → 알파벳 번호 {idx}</>, <>{idx} × 2 = {idx * 2}</>, up ? <>대문자 → + 1 = {kk}</> : <>소문자 → + 0 = {kk}</>], explain: <>key('{ch}') = {kk}</> }
    })
    const ascii = [...ALPHA_DATA].sort().join(' '), right = sorted.join(' '), lowerOnly = [...ALPHA_DATA].sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1).map(c => c).join(' ')
    st.push({ prompt: <>counting_sort_alpha의 결과 순서는?</>, answers: [right], options: [...new Set([right, ascii, lowerOnly, [...ALPHA_DATA].join(' ')])].map(x => ({ id: x, label: x })), at: 'place', ran: 'freq cum place ret', hint: '키가 작은 순서가 곧 출력 순서.',
      why: [<>키: {ALPHA_DATA.map(c => `${c}=${akey(c)}`).join(', ')}</>, <>키 오름차순 → {right}</>, <>ASCII 순서({ascii})는 대문자가 먼저 나오므로 다름 → 그래서 키를 직접 만든 것</>], explain: right })
    return st
  }, [sorted])
  return <Drill title="알파벳 카운팅 정렬 · 키 계산" goal={<>data = [{ALPHA_DATA.map(c => `'${c}'`).join(', ')}]. 각 글자의 키를 구하고 정렬 결과를 고르세요.</>} steps={steps} code={alphaCode} guide={[<>알파벳 순서가 먼저, 같은 글자면 소문자 → 대문자. 그래서 키 = 번호 × 2 (+1 대문자). 키 범위 k = 52.</>, <>그다음은 일반 카운팅 정렬과 같습니다: 빈도 → 누적합 → <b>뒤에서부터</b> 배치(안정).</>]}
    finish={<>[{sorted.map(c => `'${c}'`).join(', ')}]</>}>{d => <div className="fr-col">
    <Cells label="data" values={ALPHA_DATA} hi={d.i < ALPHA_DATA.length ? [d.i] : []} />
    <Cells label="key" values={ALPHA_DATA.map((c, i) => i < d.i + (d.answered ? 1 : 0) ? akey(c) : null)} />
  </div>}</Drill>
}

// ------------------------------------------------------------------ 최근접 쌍 (9주차 과제)
const CP: [number, number][] = [[2, 3], [3, 4], [5, 1], [12, 30], [12, 10], [40, 50]]
const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1])
const f3 = (x: number) => String(Math.round(x * 1000) / 1000)
export function ClosestDrill() {
  const dl = 1.414, steps = useMemo(() => {
    const pairs = (ps: number[]) => ps.flatMap((i, a) => ps.slice(a + 1).map(j => [i, j]))
    const show = (i: number) => `(${CP[i][0]}, ${CP[i][1]})`
    const L = pairs([0, 1, 2]), R = pairs([3, 4, 5])
    const st: DStep[] = [
      { prompt: <>n = 6 → mid = 3. mid_x = P[3][0]은?</>, answers: ['12'], options: numOpts([3, 5, 12, 40]), at: 'mid', ran: 'mid', hint: 'P는 x좌표 순으로 정렬돼 있습니다. 인덱스 3번 점의 x.', why: [<>x순 정렬: {CP.map((_, i) => show(i)).join(' ')}</>, <>P[3] = (12, 30) → mid_x = 12</>, <>왼쪽 P[:3] = 앞 3개, 오른쪽 P[3:] = 뒤 3개</>], explain: <>mid_x = 12</> },
      { prompt: <>왼쪽 P[:3] (점 3개 → 억지 기법)의 최소 거리 dl은?</>, answers: ['1.414'], options: [1.414, 3.606, 2.236].map(x => ({ id: String(x), label: String(x) })), at: 'dl brute', ran: 'dl brute', hint: 'n ≤ 3이면 모든 쌍의 거리를 구해 최솟값.', why: L.map(([i, j]) => <>{show(i)}–{show(j)}: {f3(dist(CP[i], CP[j]))}</>).concat([<>최소 = √2 ≈ 1.414</>]), explain: <>dl = 1.414</> },
      { prompt: <>오른쪽 P[3:]의 최소 거리 dr은?</>, answers: ['20'], options: [20, 34.409, 48.826].map(x => ({ id: String(x), label: x === 20 ? '20.0' : String(x) })), at: 'dr brute', ran: 'dr brute', hint: '역시 점 3개라 억지 기법.', why: R.map(([i, j]) => <>{show(i)}–{show(j)}: {f3(dist(CP[i], CP[j]))}</>).concat([<>최소 = 20.0</>]), explain: <>dr = 20.0</> },
      { prompt: <>d = min(dl, dr)은?</>, answers: ['1.414'], options: [{ id: '1.414', label: '1.414' }, { id: '20', label: '20.0' }], at: 'd', ran: 'd', hint: '둘 중 작은 값.', why: [<>min(1.414, 20.0) = 1.414</>], explain: <>d = 1.414</> },
      { prompt: <>strip(Pm)에 들어가는 점을 <b>모두</b> 누르세요. (|x − mid_x| &lt; d)</>, answers: ['p3', 'p4'], all: true, at: 'strip', ran: 'strip', hint: '가운데 선 x = 12에서 d = 1.414보다 가까운 점.', why: CP.map((p, i) => <>{show(i)}: |{p[0]} − 12| = {Math.abs(p[0] - 12)} {Math.abs(p[0] - 12) < dl ? '< 1.414 → 들어감' : '≥ 1.414 → 제외'}</>), no: id => { const p = CP[Number(id.slice(1))]; return <>|{p[0]} − 12| = {Math.abs(p[0] - 12)} ≥ 1.414 → strip 밖이에요.</> }, explain: <>Pm = [(12, 30), (12, 10)]</> },
      { prompt: <>strip_closest(Pm, d)의 결과(최종 답)는?</>, answers: ['1.414'], options: [{ id: '1.414', label: '1.414' }, { id: '20', label: '20.0' }, { id: '0', label: '0' }], at: 'sc', ran: 'sc', hint: 'y순 정렬 후, y 차이가 d_min보다 작은 쌍만 거리를 비교합니다.', why: [<>y순: (12, 10), (12, 30)</>, <>y 차이 30 − 10 = 20 ≥ d_min 1.414 → while 조건 거짓, 거리 계산 없음</>, <>d_min = d = 1.414 그대로 반환</>], explain: <>1.414</> },
    ]
    return st
  }, [])
  return <Drill title="최근접 쌍 · 분할 정복 단계" goal={<>P = [(2, 3), (12, 30), (40, 50), (5, 1), (12, 10), (3, 4)]를 x순으로 정렬한 뒤 closest_pair_dist(P, 6)을 따라갑니다.</>} steps={steps} code={closestCode} guide={[<>x순으로 정렬 → 반으로 나눠 왼쪽 dl, 오른쪽 dr을 재귀로(점 3개 이하면 억지 기법).</>, <>d = min(dl, dr). 가운데 선에서 d 안쪽 점만 strip에 모아, 선을 가로지르는 더 가까운 쌍이 있는지 확인.</>, <>strip은 y순으로 정렬하고 y 차이가 d_min보다 작은 동안만 비교합니다.</>]}
    finish={<>최근접 거리 = <b>1.414</b></>}>{d => {
    const X = (x: number) => 24 + x * 6, Y = (y: number) => 196 - y * 3.4
    const stage = d.i + (d.answered ? 1 : 0)
    return <svg className="fr-graph" viewBox="0 0 300 215" role="img" aria-label="점 6개와 가운데 선">
      <line x1={X(0)} y1={Y(0)} x2={X(45)} y2={Y(0)} stroke="#cbd5e1" /><line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(55)} stroke="#cbd5e1" />
      {stage >= 5 || (d.i === 4) ? <rect x={X(12 - dl)} y={Y(55)} width={X(12 + dl) - X(12 - dl)} height={Y(0) - Y(55)} fill="#fde68a" opacity=".6" /> : null}
      {stage >= 1 ? <line x1={X(12)} y1={Y(0)} x2={X(12)} y2={Y(55)} stroke="#2563eb" strokeDasharray="4 3" /> : null}
      {stage >= 1 ? <text x={X(12) + 4} y={Y(53)} fontSize="10" fill="#2563eb">mid_x = 12</text> : null}
      {CP.map((p, i) => { const id = `p${i}`, cls = d.found.includes(id) || (stage >= 5 && (i === 3 || i === 4)) ? 'cur' : d.wrong === id ? 'repeat' : stage >= 1 ? (i < 3 ? 'done' : 'try') : ''
        return <g key={i} className={`fr-node ${d.i === 4 && !d.answered ? 'click' : ''} ${cls}`} {...clickProps(d.i === 4 && !d.answered ? () => d.pick(id) : undefined, `점 (${p[0]}, ${p[1]})`)}>
          <circle cx={X(p[0])} cy={Y(p[1])} r="7" /><text x={X(p[0]) + (i === 0 ? -10 : 10)} y={Y(p[1]) - 9} textAnchor="middle" style={{ fontSize: 10, fontWeight: 600 }}>({p[0]},{p[1]})</text>
        </g> })}
    </svg>
  }}</Drill>
}

