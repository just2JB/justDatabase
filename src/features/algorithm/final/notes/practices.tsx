import { useMemo, useState, type ReactNode } from 'react'
import { GraphSvg, type GNode } from '../kit'
import { FillCell as FillCellInline, FillGrid, FillStatus, INFV, PracticeBar, numAns, ri, useFill, type Answers, type GridCell } from './fill'

/** 문제(data)가 바뀌면 칸 상태를 새로 시작하도록 key로 감싸는 껍데기 */
function useProblem<T>(lecture: T, gen: () => T) {
  const [p, setP] = useState<{ data: T; seed: number }>(() => ({ data: lecture, seed: 0 }))
  return { data: p.data, seed: p.seed, renew: () => setP(s => ({ data: gen(), seed: s.seed + 1 })), lecture: () => setP(s => ({ data: lecture, seed: s.seed + 1 })) }
}
const fmt = (x: number) => x >= INFV ? 'INF' : String(x)
const seq = (n: number) => Array.from({ length: n }, (_, i) => i)

// ================================================================== 카운팅 정렬 (과제 코드: count 누적합 출력, 앞에서부터 배치)
type CountP = { A: number[]; MAX: number }
export function CountingPractice() {
  const p = useProblem<CountP>({ A: [6, 2, 1, 4, 0, 6, 3, 2, 5, 1], MAX: 7 }, () => { const k = ri(4, 7), A = Array.from({ length: ri(8, 11) }, () => ri(0, k)); return { A, MAX: Math.max(...A) + 1 } })
  return <CountingInner key={p.seed} p={p.data} bar={{ onNew: p.renew, onLecture: p.lecture }} />
}
function CountingInner({ p, bar }: { p: CountP; bar: { onNew: () => void; onLecture: () => void } }) {
  const { A, MAX } = p
  const s = useMemo(() => { const freq = Array(MAX).fill(0) as number[]; A.forEach(x => freq[x]++); const cum = freq.map((_, i) => freq.slice(0, i + 1).reduce((a, b) => a + b, 0)); return { freq, cum, sorted: [...A].sort((a, b) => a - b) } }, [A, MAX])
  const answers = useMemo<Answers>(() => ({ ...Object.fromEntries(s.freq.map((x, v) => [`f${v}`, String(x)])), ...Object.fromEntries(s.cum.map((x, v) => [`c${v}`, String(x)])), ...Object.fromEntries(s.sorted.map((x, i) => [`o${i}`, String(x)])) }), [s])
  const f = useFill(answers)
  const hintText = f.hint ? (f.hint.startsWith('f') ? `값 ${f.hint.slice(1)}이(가) A에 몇 번 나오는지 세세요. 없으면 0.` : f.hint.startsWith('c') ? `누적[${f.hint.slice(1)}] = 누적[${Number(f.hint.slice(1)) - 1}] + 빈도[${f.hint.slice(1)}]. 첫 칸은 빈도 그대로.` : '작은 값부터 빈도만큼 차례로 적습니다.') : null
  return <div className="fr-practice">
    <PracticeBar onNew={bar.onNew} onLecture={bar.onLecture} lectureLabel="특강 문제" onHint={() => f.setHint(f.firstTodo ?? null)} onShow={f.reveal} onClear={f.clear} />
    <p className="fr-mini">A = <code>[{A.join(', ')}]</code> (원소 {A.length}개) · <code>counting_sort(A, {MAX})</code></p>
    <FillGrid f={f} corner="값" head={seq(MAX)} rows={[{ th: '빈도', cells: seq(MAX).map(v => ({ k: `f${v}`, label: `값 ${v}의 빈도` })) }, { th: <>누적 <small>(print 출력)</small></>, cells: seq(MAX).map(v => ({ k: `c${v}`, label: `값 ${v}의 누적` })) }]} />
    <FillGrid f={f} corner="자리" head={seq(A.length)} rows={[{ th: '정렬 결과', cells: seq(A.length).map(i => ({ k: `o${i}`, label: `정렬 결과 ${i}번 자리` })) }]} />
    <FillStatus f={f} doneText={<>전부 맞았어요. 누적 마지막 값 {s.cum[MAX - 1]} = 원소 개수로 검산까지 끝.</>} hintText={hintText} idle="빈도 → 누적 → 정렬 결과 순서로. Enter를 누르면 다음 칸." />
  </div>
}

// ================================================================== 블루레이 (크기 넣어 끊어 보기 · 사이 눌러 자르기)
type BrP = { L: number[]; M: number }
const needDisks = (L: number[], size: number) => { let c = 1, cur = 0; for (const x of L) { if (cur + x > size) { c++; cur = 0 } cur += x } return c }
function bestSize(L: number[], M: number) { let lo = Math.max(...L), hi = L.reduce((a, b) => a + b, 0); while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); if (needDisks(L, mid) <= M) hi = mid - 1; else lo = mid + 1 } return lo }
export function BlurayPractice() {
  const p = useProblem<BrP>({ L: [6, 4, 8, 3, 7, 5, 6, 4], M: 3 }, () => ({ L: Array.from({ length: ri(7, 9) }, () => ri(2, 10)), M: ri(2, 4) }))
  return <BlurayInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function BlurayInner({ p, onNew, onLecture }: { p: BrP; onNew: () => void; onLecture: () => void }) {
  const { L, M } = p, opt = useMemo(() => bestSize(L, M), [L, M]), mx = Math.max(...L), sum = L.reduce((a, b) => a + b, 0)
  const [cuts, setCuts] = useState<Set<number>>(new Set())
  const [size, setSize] = useState(''), [ans, setAns] = useState('')
  const [log, setLog] = useState<{ X: number; need: number }[]>([])
  const [stat, setStat] = useState<{ cls: string; text: ReactNode }>({ cls: '', text: '크기를 넣고 끊어 보거나, 강의 사이의 점(·)을 눌러 직접 자르면서 최소 크기를 찾으세요.' })
  const groups = useMemo(() => { const g: number[][] = [[]]; L.forEach((_, i) => { g[g.length - 1].push(i); if (cuts.has(i) && i < L.length - 1) g.push([]) }); return g }, [L, cuts])
  const sums = groups.map(g => g.reduce((s, i) => s + L[i], 0))
  const tryX = (X: number) => {
    if (!(X > 0)) return
    if (X < mx) { setStat({ cls: 'bad', text: `크기 ${X}로는 길이 ${mx}인 강의가 한 장에 안 들어가요. 최소 ${mx} 이상이어야 합니다.` }); return }
    const c = new Set<number>(); let cur = 0; L.forEach((x, i) => { if (i > 0 && cur + x > X) { c.add(i - 1); cur = 0 } cur += x }); setCuts(c)
    const need = needDisks(L, X); setLog(l => [...l, { X, need }])
    setStat(need <= M ? { cls: 'good', text: `크기 ${X}: ${need}장이면 돼요. 이게 최소인지 더 작은 크기로도 확인해 보세요.` } : { cls: 'bad', text: `크기 ${X}: ${need}장이 필요해서 ${M}장을 넘어요. 크기를 키워 보세요.` })
  }
  const check = (v: number) => {
    if (!(v > 0)) return
    if (v === opt) setStat({ cls: 'good', text: `정답! 최소 크기 ${opt}.${opt - 1 >= mx ? ` (${opt - 1}이면 ${needDisks(L, opt - 1)}장이 필요해서 안 됩니다)` : ' (가장 긴 강의 길이와 같아요)'}` })
    else if (v < mx) setStat({ cls: 'bad', text: `${v}로는 길이 ${mx}인 강의가 안 들어가요.` })
    else if (v < opt) setStat({ cls: 'bad', text: `${v}로 앞에서부터 끊으면 ${needDisks(L, v)}장이 필요해서 ${M}장을 넘어요.` })
    else setStat({ cls: 'bad', text: `${v}로도 담을 수는 있지만 더 작은 크기도 가능해요. 최소를 찾으세요.` })
  }
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="특강 문제" onShow={() => { setSize(String(opt)); tryX(opt); setAns(String(opt)); check(opt) }} onClear={() => { setCuts(new Set()); setLog([]); setSize(''); setAns('') }} />
    <p className="fr-mini">강의 길이 (순서 고정) · 블루레이 <b>{M}장 이하</b> · 합 {sum} · 가장 긴 강의 {mx}</p>
    <div className="fr-br-row">{L.map((x, i) => { const g = groups.findIndex(gr => gr.includes(i)); return <span key={i} className="fr-br-wrap"><span className={`fr-br-box g${g % 2}`}>{x}</span>{i < L.length - 1 ? <button type="button" className={`fr-br-gap ${cuts.has(i) ? 'cut' : ''}`} onClick={() => setCuts(c => { const n = new Set(c); if (n.has(i)) n.delete(i); else n.add(i); return n })} aria-label={`${i + 1}번째와 ${i + 2}번째 강의 사이 ${cuts.has(i) ? '자르기 취소' : '자르기'}`}>{cuts.has(i) ? '✂' : '·'}</button> : null}</span> })}</div>
    <p className="fr-mini">지금 분할: {groups.map((g, k) => <span key={k}>{k + 1}장 = {g.map(i => L[i]).join('+')} = <b>{sums[k]}</b>{k < groups.length - 1 ? ' · ' : ''}</span>)}<br />{groups.length > M ? <span className="fr-verdict no">{groups.length}장 → {M}장 초과</span> : <><span className="fr-verdict ok">{groups.length}장 사용</span> 이 분할에 필요한 크기 = 가장 큰 장 <b>{Math.max(...sums)}</b></>}</p>
    <div className="fr-prow"><label>크기 <input className="fr-fill" type="number" value={size} onChange={e => setSize(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') tryX(parseInt(size, 10)) }} placeholder="예: 18" /></label><button type="button" onClick={() => tryX(parseInt(size, 10))}>앞에서부터 끊어 보기</button></div>
    {log.length ? <div className="fr-grid-wrap"><table className="fr-grid compact"><tbody><tr><th>시도한 크기</th>{log.map((t, i) => <td key={i}>{t.X}</td>)}</tr><tr><th>필요 장 수</th>{log.map((t, i) => <td key={i} className={t.need <= M ? 'ok' : 'pick'}>{t.need}</td>)}</tr></tbody></table></div> : null}
    <div className="fr-prow"><label>최소 크기 답 <input className="fr-fill" type="number" value={ans} onChange={e => setAns(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') check(parseInt(ans, 10)) }} /></label><button type="button" className="primary" onClick={() => check(parseInt(ans, 10))}>채점</button></div>
    <p className={`fr-pstat ${stat.cls}`} aria-live="polite">{stat.text}</p>
  </div>
}

// ================================================================== 호스풀 (시프트표 → 다음 시작 인덱스)
type HsP = { T: string; P: string }
function hsRun(T: string, P: string) {
  const m = P.length, n = T.length, tbl: Record<string, number> = {}
  for (let i = 0; i < m - 1; i++) tbl[P[i]] = m - 1 - i
  const steps: { s: number; j: number; key: string; shift: number }[] = []; let s = 0, found = -1
  while (s <= n - m) { let j = m - 1; while (j >= 0 && P[j] === T[s + j]) j--; const key = T[s + m - 1], shift = tbl[key] ?? m; steps.push({ s, j, key, shift }); if (j < 0) { found = s; break } s += shift }
  return { tbl, steps, found, alpha: [...new Set(T + P)].sort() }
}
function genHs(): HsP { for (let t = 0; t < 400; t++) { const A = 'ABCD', m = ri(4, 6), n = ri(12, 15); let P = ''; for (let i = 0; i < m; i++) P += A[ri(0, 3)]; if (new Set(P).size < 3) continue; let T = ''; for (let i = 0; i < n; i++) T += A[ri(0, 3)]; if (Math.random() < 0.65) { const at = ri(Math.floor(n / 3), n - m); T = T.slice(0, at) + P + T.slice(at + m) } if (hsRun(T, P).steps.length >= 3) return { T, P } } return { T: 'DBACABCABACAD', P: 'CABACA' } }
export function HorspoolPractice() {
  const p = useProblem<HsP>({ T: 'DBACABCABACAD', P: 'CABACA' }, genHs)
  return <HorspoolInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function HorspoolInner({ p, onNew, onLecture }: { p: HsP; onNew: () => void; onLecture: () => void }) {
  const { T, P } = p, m = P.length, n = T.length, r = useMemo(() => hsRun(T, P), [T, P])
  const answers = useMemo<Answers>(() => Object.fromEntries(r.alpha.map(c => [`sh${c}`, String(r.tbl[c] ?? m)])), [r, m])
  const f = useFill(answers)
  const [k, setK] = useState(0), [path, setPath] = useState([0]), [done, setDone] = useState(false), [keyHint, setKeyHint] = useState(false), [next, setNext] = useState('')
  const [stat, setStat] = useState<{ cls: string; text: ReactNode }>({ cls: '', text: '오른쪽 끝부터 비교해서, 다음 시작 인덱스를 입력하거나 버튼을 누르세요.' })
  const st = r.steps[k], s = st.s
  const exp = st.j < 0 ? { kind: 'found' as const } : st.s + st.shift > n - m ? { kind: 'end' as const, next: st.s + st.shift } : { kind: 'move' as const, next: st.s + st.shift }
  const keyTxt = `창 맨 오른쪽 칸 T[${s + m - 1}] = '${st.key}'의 시프트 ${st.shift}`
  const act = (kind: 'move' | 'found' | 'end') => {
    if (done) return
    if (kind === 'move') {
      const v = parseInt(next, 10); if (!(v >= 0)) return
      if (exp.kind === 'move' && v === exp.next) { setPath([...path, v]); setK(k + 1); setKeyHint(false); setNext(''); setStat({ cls: 'good', text: `맞아요. ${s} + ${st.shift} = ${v}. (${keyTxt})` }); return }
      if (exp.kind === 'found') { setStat({ cls: 'bad', text: '오른쪽 끝부터 하나씩 비교해 보세요. 여기서는 전부 일치해요.' }); return }
      if (exp.kind === 'end' && v === exp.next) { setKeyHint(true); setStat({ cls: 'bad', text: `계산은 맞아요 (${s} + ${st.shift} = ${v}). 그런데 ${v} > n − m = ${n - m}이라 패턴이 텍스트 밖으로 나가요. 종료를 누르세요.` }); return }
      setKeyHint(true); setStat({ cls: 'bad', text: <>다시 계산해 보세요. 불일치한 글자가 아니라 <b>창 맨 오른쪽 칸 T[{s + m - 1}] = '{st.key}'</b> 기준이에요 (주황 테두리 칸). 시프트표에서 '{st.key}'의 값을 현재 시작 인덱스 {s}에 더합니다.</> }); return
    }
    if (kind === 'found') { if (exp.kind === 'found') { setDone(true); setStat({ cls: 'good', text: `정답! 인덱스 ${s}에서 패턴을 찾았어요. 이동 과정: ${path.join(' > ')}` }) } else setStat({ cls: 'bad', text: `오른쪽 끝부터 비교하면 인덱스 ${s + st.j}에서 T = '${T[s + st.j]}', P = '${P[st.j]}'로 불일치해요.` }); return }
    if (exp.kind === 'end') { setDone(true); setStat({ cls: 'good', text: `정답! 다음 시작 인덱스 ${exp.next} > ${n - m}이라 종료, 패턴 없음(-1). 이동 과정: ${path.join(' > ')}` }) }
    else setStat({ cls: 'bad', text: exp.kind === 'found' ? '여기서 패턴이 완전히 일치해요. 여기서 찾음을 누르세요.' : `아직 더 밀 수 있어요. 다음 시작 인덱스가 n − m = ${n - m} 이하인지 계산해 보세요.` })
  }
  const showAll = () => { f.reveal(); setPath(r.steps.map(x => x.s)); setK(r.steps.length - 1); setDone(true); setStat({ cls: 'good', text: `정답: ${r.steps.map(x => x.s).join(' > ')} ${r.found >= 0 ? `(인덱스 ${r.found}에서 발견)` : '(패턴 없음, -1)'}` }) }
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="특강 문제" onShow={showAll} />
    <p className="fr-mini">T = <code>{T}</code> (n = {n}) · P = <code>{P}</code> (m = {m})</p>
    <p className="fr-step-lbl">① 시프트표 채우기</p>
    <div className="fr-grid-wrap"><table className="fr-grid compact"><tbody><tr><th>P 인덱스</th>{[...P].map((_, i) => <th key={i}>{i}</th>)}</tr><tr><th>P</th>{[...P].map((c, i) => <td key={i} className={i === m - 1 ? 'fixed dim' : 'fixed'}>{c}</td>)}</tr></tbody></table></div>
    <FillGrid f={f} corner="문자" head={r.alpha} rows={[{ th: '시프트', cells: r.alpha.map(c => ({ k: `sh${c}`, label: `${c}의 시프트 값` })) }]} />
    <FillStatus f={f} doneText="시프트표 완성!" idle="마지막 글자는 빼고, 가장 오른쪽 위치 i로 m − 1 − i. 패턴에 없거나 마지막에만 있으면 m." />
    <p className="fr-step-lbl">② 패턴 이동 (인덱스 0부터)</p>
    <div className="fr-grid-wrap"><table className="fr-grid compact fr-hs-grid"><tbody>
      <tr><th>인덱스</th>{[...T].map((_, i) => <th key={i} className={i === s ? 'fr-hl' : ''}>{i}</th>)}</tr>
      <tr><th>T</th>{[...T].map((c, i) => { const q = i - s; let cl = 'fixed'; if (done && q >= 0 && q < m) cl += q > st.j ? ' ok' : q === st.j ? ' pick' : ''; if (keyHint && i === s + m - 1) cl += ' key'; return <td key={i} className={cl}>{c === ' ' ? '␣' : c}</td> })}</tr>
      <tr><th>P</th>{[...T].map((_, i) => { const q = i - s; return <td key={i} className={q >= 0 && q < m ? 'pat' : 'fixed blank'}>{q >= 0 && q < m ? P[q] : ''}</td> })}</tr>
    </tbody></table></div>
    <p className="fr-mini">지금까지 이동: <code>{path.join(' > ')}</code></p>
    <div className="fr-prow"><label>다음 시작 인덱스 <input className="fr-fill" type="number" value={next} disabled={done} onChange={e => setNext(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') act('move') }} /></label><button type="button" className="primary" disabled={done} onClick={() => act('move')}>이동</button><button type="button" disabled={done} onClick={() => act('found')}>여기서 찾음</button><button type="button" disabled={done} onClick={() => act('end')}>더 없음 (종료)</button></div>
    <p className={`fr-pstat ${stat.cls}`} aria-live="polite">{stat.text}</p>
  </div>
}

// ================================================================== 0-1 배낭 DP표 + 역추적
type KnP = { items: [number, number][]; W: number }
function knSolve(items: [number, number][], W: number) {
  const n = items.length, A = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0) as number[])
  for (let i = 1; i <= n; i++) for (let w = 1; w <= W; w++) { const [wt, v] = items[i - 1]; A[i][w] = wt > w ? A[i - 1][w] : Math.max(v + A[i - 1][w - wt], A[i - 1][w]) }
  const chosen: number[] = []; let c = W; for (let i = n; i >= 1; i--) if (A[i][c] !== A[i - 1][c]) { chosen.push(i); c -= items[i - 1][0] }
  return { A, best: A[n][W], chosen: chosen.sort((a, b) => a - b) }
}
export function KnapsackPractice() {
  const p = useProblem<KnP>({ items: [[2, 3], [3, 9], [5, 5]], W: 7 }, () => ({ items: Array.from({ length: ri(3, 4) }, () => [ri(1, 5), ri(1, 12)] as [number, number]), W: ri(5, 8) }))
  return <KnapsackInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function KnapsackInner({ p, onNew, onLecture }: { p: KnP; onNew: () => void; onLecture: () => void }) {
  const { items, W } = p, sol = useMemo(() => knSolve(items, W), [items, W])
  const answers = useMemo<Answers>(() => { const a: Answers = {}; for (let i = 1; i <= items.length; i++) for (let c = 1; c <= W; c++) a[`k${i}-${c}`] = String(sol.A[i][c]); return a }, [sol, items.length, W])
  const f = useFill(answers)
  const [best, setBest] = useState(''), [picks, setPicks] = useState<number[]>([]), [stat, setStat] = useState<{ cls: string; text: string }>({ cls: '', text: '표를 다 채운 뒤 오른쪽 아래 칸에서 출발해 위 칸과 비교하며 넣은 물건을 고르세요.' })
  const hintText = (() => { if (!f.hint) return null; const [i, c] = f.hint.slice(1).split('-').map(Number), [w, v] = items[i - 1], A = sol.A; return w > c ? <><b>{i}번 고려, 용량 {c}</b>: 무게 {w} &gt; {c}라 못 넣어요 → 바로 위 칸 그대로 <b>{A[i - 1][c]}</b></> : <><b>{i}번 고려, 용량 {c}</b>: max(안 넣기 = 위 칸 {A[i - 1][c]}, 넣기 = 윗행 용량 {c}−{w}={c - w} 칸 {A[i - 1][c - w]} + 가치 {v} = {A[i - 1][c - w] + v}) = <b>{A[i][c]}</b></> })()
  const check = (b = parseInt(best, 10), ps = picks) => {
    const tw = ps.reduce((s, i) => s + items[i - 1][0], 0), tv = ps.reduce((s, i) => s + items[i - 1][1], 0)
    if (b !== sol.best) setStat({ cls: 'bad', text: '최대 가치가 달라요. DP표 오른쪽 아래 칸 값이 최대 가치예요.' })
    else if (tw > W) setStat({ cls: 'bad', text: `최대 가치는 맞아요. 그런데 고른 물건 무게 합 ${tw} > 용량 ${W}예요.` })
    else if (tv !== sol.best) setStat({ cls: 'bad', text: `최대 가치는 맞아요. 고른 물건 가치 합이 ${tv}라 ${sol.best}와 달라요. 오른쪽 아래에서 위 칸과 비교: 다르면 넣은 것, 넣었으면 용량에서 무게를 빼고 윗행으로.` })
    else setStat({ cls: 'good', text: `정답! 최대 가치 ${sol.best}, 선택 ${ps.map(i => `${i}번`).join(', ')} (무게 합 ${tw} ≤ ${W}).` })
  }
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="특강 문제" onHint={() => f.setHint(f.firstTodo ?? null)} onShow={() => { f.reveal(); setBest(String(sol.best)); setPicks(sol.chosen); check(sol.best, sol.chosen) }} onClear={() => { f.clear(); setBest(''); setPicks([]) }} />
    <div className="fr-grid-wrap"><table className="fr-grid compact"><tbody><tr><th>번호</th>{items.map((_, i) => <th key={i}>{i + 1}</th>)}</tr><tr><th>무게</th>{items.map((it, i) => <td key={i} className="fixed">{it[0]}</td>)}</tr><tr><th>가치</th>{items.map((it, i) => <td key={i} className="fixed">{it[1]}</td>)}</tr></tbody></table></div>
    <p className="fr-mini">용량 {W} · DP표 A[i][w] (첫 행과 용량 0 열은 채워 둠)</p>
    <FillGrid f={f} corner="i \ w" head={seq(W + 1)} dimCol={0} rows={[{ th: '물건 없음', cells: seq(W + 1).map(() => 0) }, ...items.map((_, k) => ({ th: `${k + 1}번 고려`, cells: [0, ...seq(W).map(c => ({ k: `k${k + 1}-${c + 1}`, label: `${k + 1}번 고려, 용량 ${c + 1}` }))] as GridCell[] }))]} />
    <FillStatus f={f} doneText={<>DP표 완성! 오른쪽 아래 칸 = {sol.best}</>} hintText={hintText} idle="행 단위로 왼쪽부터. 막히면 힌트." />
    <p className="fr-step-lbl">역추적해서 답 쓰기</p>
    <div className="fr-prow"><label>최대 가치 <input className="fr-fill" type="number" value={best} onChange={e => setBest(e.target.value)} /></label>{items.map((_, i) => <label key={i} className="fr-pick-chk"><input type="checkbox" checked={picks.includes(i + 1)} onChange={e => setPicks(ps => e.target.checked ? [...ps, i + 1].sort((a, b) => a - b) : ps.filter(x => x !== i + 1))} />{i + 1}번</label>)}<button type="button" className="primary" onClick={() => check()}>채점</button></div>
    <p className={`fr-pstat ${stat.cls}`} aria-live="polite">{stat.text}</p>
  </div>
}

// ================================================================== LCS 표 + 길이 + 역추적 문자열 (과제 코드 그대로)
type LcsP = { X: string; Y: string }
function lcsSolve(X: string, Y: string) {
  const m = X.length, n = Y.length, L = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0) as number[])
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) L[i][j] = X[i - 1] === Y[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1])
  let s = '', i = m, j = n
  while (i > 0 && j > 0) { const v = L[i][j]; if (v > L[i][j - 1] && v > L[i - 1][j] && v > L[i - 1][j - 1]) { s = X[i - 1] + s; i--; j-- } else if (v === L[i][j - 1] && v > L[i - 1][j]) j--; else i-- }
  return { L, len: L[m][n], s }
}
export function LcsPractice() {
  const p = useProblem<LcsP>({ X: 'ABCB', Y: 'BDCAB' }, () => { const g = (k: number) => Array.from({ length: k }, () => 'ABCD'[ri(0, 3)]).join(''); return { X: g(ri(4, 5)), Y: g(ri(5, 6)) } })
  return <LcsInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function LcsInner({ p, onNew, onLecture }: { p: LcsP; onNew: () => void; onLecture: () => void }) {
  const { X, Y } = p, sol = useMemo(() => lcsSolve(X, Y), [X, Y]), m = X.length, n = Y.length
  const answers = useMemo<Answers>(() => { const a: Answers = {}; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) a[`l${i}-${j}`] = String(sol.L[i][j]); a.len = String(sol.len); a.str = sol.s || '""'; return a }, [sol, m, n])
  const f = useFill(answers)
  const hintText = (() => { if (!f.hint) return null; if (f.hint === 'len') return '표의 오른쪽 아래 칸.'; if (f.hint === 'str') return '오른쪽 아래에서 시작: 왼쪽·위·대각선보다 모두 크면 그 글자를 앞에 붙이고 ↖, 왼쪽과 같고 위보다 크면 ←, 아니면 ↑.'; const [i, j] = f.hint.slice(1).split('-').map(Number); return X[i - 1] === Y[j - 1] ? <>X[{i - 1}] = Y[{j - 1}] = “{X[i - 1]}” → 대각선 {sol.L[i - 1][j - 1]} + 1 = <b>{sol.L[i][j]}</b></> : <>“{X[i - 1]}” ≠ “{Y[j - 1]}” → max(위 {sol.L[i - 1][j]}, 왼쪽 {sol.L[i][j - 1]}) = <b>{sol.L[i][j]}</b></> })()
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="예제 (ABCB / BDCAB)" onHint={() => f.setHint(f.firstTodo ?? null)} onShow={f.reveal} onClear={f.clear} />
    <p className="fr-mini">X = <code>{X}</code>, Y = <code>{Y}</code> · <code>for i in range(m+1): print(L[i])</code>가 출력하는 표</p>
    <FillGrid f={f} corner="X \ Y" head={['∅', ...Y]} dimCol={0} rows={[{ th: '∅', cells: seq(n + 1).map(() => 0) }, ...[...X].map((c, k) => ({ th: c, cells: [0, ...seq(n).map(j => ({ k: `l${k + 1}-${j + 1}`, label: `L[${k + 1}][${j + 1}]` }))] as GridCell[] }))]} />
    <div className="fr-grid-wrap"><table className="fr-grid fr-fill-grid"><tbody><tr><th>LCS 길이</th><FillCellInline f={f} k="len" label="LCS 길이" /><th>traceback 문자열</th><FillCellInline f={f} k="str" label="traceback 결과 문자열" wide /></tr></tbody></table></div>
    <FillStatus f={f} doneText={<>완성! LCS = “{sol.s}” (길이 {sol.len})</>} hintText={hintText} idle="같은 글자면 ↖+1, 다르면 위·왼쪽 중 큰 값." />
  </div>
}

// ================================================================== Floyd: k 단계마다 D 채우기
type FlP = { names: string[]; W: number[][] }
function floydStages(W: number[][]) { let D = W.map(r => [...r]); const out = [D.map(r => [...r])]; const n = W.length; for (let k = 0; k < n; k++) { const N = D.map(r => [...r]); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (N[i][k] + N[k][j] < N[i][j]) N[i][j] = N[i][k] + N[k][j]; D = N; out.push(D.map(r => [...r])) } return out }
function genFloyd(): FlP { const n = 4, W = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : Math.random() < 0.55 ? ri(1, 9) : INFV)); return { names: ['A', 'B', 'C', 'D'], W } }
export function FloydPractice() {
  const p = useProblem<FlP>({ names: ['A', 'B', 'C', 'D'], W: [[0, 4, INFV, 5], [INFV, 0, 1, INFV], [2, INFV, 0, 3], [INFV, INFV, 1, 0]] }, genFloyd)
  return <FloydInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function FloydInner({ p, onNew, onLecture }: { p: FlP; onNew: () => void; onLecture: () => void }) {
  const { names, W } = p, n = names.length, stages = useMemo(() => floydStages(W), [W])
  const [k, setK] = useState(0)
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="예제 그래프" />
    <p className="fr-mini">방향 그래프의 가중치 행렬 W (행 = 출발, 열 = 도착). k = {names[k]}를 경유 정점으로 허용한 뒤의 D를 채우세요. {names[k]}행·{names[k]}열은 바뀌지 않으므로 채워 두었습니다.</p>
    <div className="fr-two">
      <div><p className="fr-step-lbl">{k === 0 ? '처음 D = W' : `k = ${names[k - 1]} 단계 후 D`}</p><table className="fr-grid compact"><thead><tr><th></th>{names.map(x => <th key={x}>{x}</th>)}</tr></thead><tbody>{stages[k].map((row, i) => <tr key={i}><th>{names[i]}</th>{row.map((x, j) => <td key={j} className={`fixed ${i === k || j === k ? 'dep' : ''}`}>{fmt(x)}</td>)}</tr>)}</tbody></table></div>
      <FloydStage key={k} names={names} prev={stages[k]} next={stages[k + 1]} k={k} n={n} onNext={k < n - 1 ? () => setK(k + 1) : undefined} />
    </div>
    <div className="fr-pbar">{names.map((x, i) => <button key={x} type="button" aria-pressed={i === k} onClick={() => setK(i)}>k = {x}</button>)}</div>
  </div>
}
function FloydStage({ names, prev, next, k, n, onNext }: { names: string[]; prev: number[][]; next: number[][]; k: number; n: number; onNext?: () => void }) {
  const answers = useMemo<Answers>(() => { const a: Answers = {}; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== k && j !== k) a[`d${i}-${j}`] = numAns(next[i][j]); return a }, [next, n, k])
  const f = useFill(answers)
  const hintText = (() => { if (!f.hint) return null; const [i, j] = f.hint.slice(1).split('-').map(Number), via = prev[i][k] + prev[k][j]; return <>D[{names[i]}][{names[j]}]: 지금 {fmt(prev[i][j])} vs {names[k]} 경유 {fmt(prev[i][k])} + {fmt(prev[k][j])} = {via >= INFV ? 'INF 이상' : via} → <b>{fmt(next[i][j])}</b></> })()
  return <div><p className="fr-step-lbl">k = {names[k]} 단계 후 D (입력)</p>
    <FillGrid f={f} head={names} rows={names.map((x, i) => ({ th: x, cells: names.map((_, j) => i === k || j === k ? fmt(prev[i][j]) : { k: `d${i}-${j}`, label: `${x}에서 ${names[j]}` }) }))} />
    <FillStatus f={f} doneText={<>k = {names[k]} 단계 완성!</>} hintText={hintText} idle="D[i][k] + D[k][j] < D[i][j]이면 바꿉니다. 못 가면 INF." />
    <PracticeBar onHint={() => f.setHint(f.firstTodo ?? null)} onShow={f.reveal} onClear={f.clear} extra={onNext && f.done ? <button type="button" className="primary" onClick={onNext}>다음 k →</button> : null} />
  </div>
}

// ================================================================== 그래프 공통 (랜덤 5정점)
const pentagon: [number, number][] = [[200, 40], [360, 140], [300, 300], [100, 300], [40, 140]]
type Graph = { names: string[]; pos: GNode[]; edges: { a: number; b: number; w: number }[] }
function randomGraph(n = 5): Graph {
  const names = 'ABCDEFG'.slice(0, n).split(''), weights = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5)
  const set = new Map<string, { a: number; b: number; w: number }>(), add = (a: number, b: number) => { const [x, y] = a < b ? [a, b] : [b, a]; const key = `${x}-${y}`; if (!set.has(key)) set.set(key, { a: x, b: y, w: weights[set.size] }) }
  for (let v = 1; v < n; v++) add(v, ri(0, v - 1))
  for (let t = 0; t < 3; t++) { const a = ri(0, n - 1), b = ri(0, n - 1); if (a !== b) add(a, b) }
  return { names, pos: pentagon.slice(0, n).map(([x, y], id) => ({ id, x, y, label: names[id] })), edges: [...set.values()] }
}

// ================================================================== Prim: print(vertex[u], ':', dist) 출력 쓰기
const primLecture: Graph = { names: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], pos: [[60, 70], [230, 40], [390, 100], [370, 260], [200, 300], [50, 230], [230, 170]].map(([x, y], id) => ({ id, x, y, label: 'ABCDEFG'[id] })), edges: [{ a: 0, b: 1, w: 29 }, { a: 0, b: 5, w: 10 }, { a: 1, b: 2, w: 16 }, { a: 1, b: 6, w: 15 }, { a: 2, b: 3, w: 12 }, { a: 3, b: 4, w: 22 }, { a: 3, b: 6, w: 18 }, { a: 4, b: 5, w: 27 }, { a: 4, b: 6, w: 25 }] }
function primRun(g: Graph) {
  const n = g.names.length, w = (a: number, b: number) => g.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a))?.w
  const dist = Array(n).fill(INFV) as number[], sel = Array(n).fill(false); dist[0] = 0; let total = 0; const rows: { u: number; dist: number[] }[] = []
  for (let it = 0; it < n; it++) { let u = -1, md = INFV; for (let v = 0; v < n; v++) if (!sel[v] && dist[v] < md) { md = dist[v]; u = v } sel[u] = true; total += dist[u]; rows.push({ u, dist: [...dist] }); for (let v = 0; v < n; v++) { const x = w(u, v); if (!sel[v] && x !== undefined && x < dist[v]) dist[v] = x } }
  return { rows, total }
}
export function PrimPractice() {
  const p = useProblem<Graph>(primLecture, () => randomGraph())
  return <PrimInner key={p.seed} g={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function PrimInner({ g, onNew, onLecture }: { g: Graph; onNew: () => void; onLecture: () => void }) {
  const sol = useMemo(() => primRun(g), [g]), n = g.names.length
  const answers = useMemo<Answers>(() => { const a: Answers = {}; sol.rows.forEach((r, i) => { a[`u${i}`] = g.names[r.u]; r.dist.forEach((x, v) => { a[`p${i}-${v}`] = numAns(x) }) }); a.total = String(sol.total); return a }, [sol, g.names])
  const f = useFill(answers)
  const hintText = (() => { if (!f.hint) return null; if (f.hint === 'total') return '각 줄에서 고른 정점의 dist(= 붙인 간선 비용)를 모두 더합니다.'; const i = Number(f.hint.slice(1).split('-')[0]); return i === 0 ? '첫 줄은 시작 정점 A를 고른 직후, 갱신하기 전의 dist입니다.' : `${i + 1}번째 줄: 앞 줄에서 고른 ${g.names[sol.rows[i - 1].u]}의 간선으로 dist를 줄인 뒤(누적 아님, 간선 하나 비용), 트리 밖에서 dist 최소 정점을 고른 상태를 출력합니다.` })()
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="13주차 과제 그래프" onHint={() => f.setHint(f.firstTodo ?? null)} onShow={f.reveal} onClear={f.clear} />
    <div className="fr-two"><GraphSvg width={440} height={330} nodes={g.pos} edges={g.edges} /><p className="fr-mini">과제 코드는 정점 u를 고른 <b>직후, 갱신 전에</b> <code>print(vertex[u], ':', dist)</code>를 합니다. 못 가는 곳은 9999(INF). 출력 줄을 그대로 채우세요.</p></div>
    <FillGrid f={f} corner="줄" head={['u', ...g.names.map(x => `dist[${x}]`)]} rows={sol.rows.map((_, i) => ({ th: i + 1, cells: [{ k: `u${i}`, label: `${i + 1}번째 줄 정점`, wide: true }, ...seq(n).map(v => ({ k: `p${i}-${v}`, label: `${i + 1}번째 줄 dist ${g.names[v]}` }))] as GridCell[] }))} />
    <div className="fr-grid-wrap"><table className="fr-grid fr-fill-grid"><tbody><tr><th>MST 총 비용</th><FillCellInline f={f} k="total" label="MST 총 비용" /></tr></tbody></table></div>
    <FillStatus f={f} doneText={<>출력 완성! 총 비용 {sol.total}</>} hintText={hintText} idle="Enter로 다음 칸. INF는 9999로 써도 됩니다." />
  </div>
}

// ================================================================== Dijkstra: Step 출력 쓰기
type DjP = { names: string[]; adj: number[][]; pos: GNode[] }
const I = INFV
const djLecture: DjP = { names: 'ABCDEFG'.split(''), adj: [[0, 7, I, I, 3, 10, I], [7, 0, 4, 10, 2, 6, I], [I, 4, 0, 2, I, I, I], [I, 10, 2, 0, 11, 9, 4], [3, 2, I, 11, 0, I, 5], [10, 6, I, 9, I, 0, I], [I, I, I, 4, 5, I, 0]], pos: [[40, 170], [180, 100], [340, 45], [420, 175], [180, 270], [250, 32], [330, 290]].map(([x, y], id) => ({ id, x, y, label: 'ABCDEFG'[id] })) }
function genDj(): DjP { const g = randomGraph(); const n = 5, adj: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : INFV)); g.edges.forEach(e => { adj[e.a][e.b] = adj[e.b][e.a] = (e.w % 12) + 1 }); return { names: g.names, adj, pos: g.pos } }
function djRun(adj: number[][]) {
  const n = adj.length, dist = [...adj[0]], found = Array(n).fill(false); dist[0] = 0; found[0] = true; const rows: number[][] = []
  for (let i = 0; i < n - 1; i++) { rows.push([...dist]); let u = -1, md = INFV; for (let v = 0; v < n; v++) if (!found[v] && dist[v] < md) { md = dist[v]; u = v } if (u < 0) break; found[u] = true; for (let w = 0; w < n; w++) if (!found[w] && dist[u] + adj[u][w] < dist[w]) dist[w] = dist[u] + adj[u][w] }
  rows.push([...dist]); return rows
}
export function DijkstraPractice() {
  const p = useProblem<DjP>(djLecture, genDj)
  return <DijkstraInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function DijkstraInner({ p, onNew, onLecture }: { p: DjP; onNew: () => void; onLecture: () => void }) {
  const rows = useMemo(() => djRun(p.adj), [p.adj]), n = p.names.length
  const edges = useMemo(() => p.adj.flatMap((r, a) => r.map((w, b) => ({ a, b, w })).filter(e => e.b > e.a && e.w > 0 && e.w < INFV)), [p.adj])
  const answers = useMemo<Answers>(() => { const a: Answers = {}; rows.forEach((r, i) => r.forEach((x, v) => { a[`s${i}-${v}`] = numAns(x) })); return a }, [rows])
  const f = useFill(answers)
  const hintText = f.hint ? (Number(f.hint.slice(1).split('-')[0]) === 0 ? 'Step 1은 시작점에서 바로 가는 거리(adj[A])를 그대로 출력합니다. 아직 아무것도 갱신하지 않았어요.' : '앞 줄에서 미확정 중 dist 최소 정점 u를 확정하고, dist[u] + adj[u][w] < dist[w]인 칸을 줄인 결과입니다 (누적 거리!).') : null
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="13주차 과제 그래프" onHint={() => f.setHint(f.firstTodo ?? null)} onShow={f.reveal} onClear={f.clear} />
    <div className="fr-two"><GraphSvg width={460} height={330} nodes={p.pos} edges={edges} /><p className="fr-mini">시작 A. 과제 코드는 반복마다 <b>정점을 고르기 전에</b> <code>print('Step%2d:' % (i+1), dist)</code>, 끝나면 <code>print('최종  :', dist)</code>를 합니다. 동점이면 번호(알파벳)가 앞선 정점을 고릅니다.</p></div>
    <FillGrid f={f} corner="출력" head={p.names} rows={rows.map((_, i) => ({ th: i < rows.length - 1 ? `Step ${i + 1}` : '최종', cells: seq(n).map(v => ({ k: `s${i}-${v}`, label: `${i < rows.length - 1 ? `Step ${i + 1}` : '최종'} dist ${p.names[v]}` })) }))} />
    <FillStatus f={f} doneText={<>출력 완성! 최종 dist = [{rows[rows.length - 1].map(fmt).join(', ')}]</>} hintText={hintText} idle="INF는 9999로 써도 됩니다." />
  </div>
}

// ================================================================== Kruskal: print(a, b, parent) 출력 쓰기
type KrP = { n: number; edges: [number, number, number][] }
const krLecture: KrP = { n: 7, edges: [[29, 1, 2], [75, 1, 5], [35, 2, 3], [34, 2, 6], [7, 3, 4], [23, 4, 6], [13, 4, 7], [53, 5, 6], [25, 6, 7]] }
function genKr(): KrP { const g = randomGraph(); return { n: 5, edges: g.edges.map(e => [e.w, e.a + 1, e.b + 1] as [number, number, number]) } }
function krRun({ n, edges }: KrP) {
  const parent = seq(n + 1), find = (x: number): number => parent[x] === x ? x : (parent[x] = find(parent[x]))
  const sorted = [...edges].sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]); let total = 0
  const rows = sorted.map(([c, a, b]) => { let take = false; if (find(a) !== find(b)) { const ra = find(a), rb = find(b); if (ra < rb) parent[rb] = ra; else parent[ra] = rb; total += c; take = true } return { c, a, b, take, parent: [...parent] } })
  return { rows, total }
}
export function KruskalPractice() {
  const p = useProblem<KrP>(krLecture, genKr)
  return <KruskalInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function KruskalInner({ p, onNew, onLecture }: { p: KrP; onNew: () => void; onLecture: () => void }) {
  const sol = useMemo(() => krRun(p), [p]), n = p.n
  const answers = useMemo<Answers>(() => { const a: Answers = {}; sol.rows.forEach((r, i) => { a[`t${i}`] = r.take ? ['O', '선택'] : ['X', '버림']; for (let v = 1; v <= n; v++) a[`k${i}-${v}`] = String(r.parent[v]) }); a.total = String(sol.total); return a }, [sol, n])
  const f = useFill(answers)
  const hintText = (() => { if (!f.hint) return null; if (f.hint === 'total') return '선택(O)한 간선 비용의 합입니다.'; const i = Number(f.hint.slice(1).split('-')[0]), r = sol.rows[i]; return <>({r.a}, {r.b}) 비용 {r.c}: find로 두 정점의 루트를 비교 → {r.take ? '다르면 선택, 루트 번호가 작은 쪽이 부모(parent[큰 루트] = 작은 루트).' : '같으면 사이클 → 버림.'} find는 경로 압축으로 parent를 루트로 바꿀 수 있어요.</> })()
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="13주차 과제 그래프" onHint={() => f.setHint(f.firstTodo ?? null)} onShow={f.reveal} onClear={f.clear} />
    <p className="fr-mini">간선 (비용, a, b): {p.edges.map(([c, a, b]) => `(${c},${a},${b})`).join(' ')} · <code>edges.sort()</code> 후 간선마다 <code>print(a, b, parent)</code>. 선택 칸에는 O/X, parent는 0번 칸을 빼고 1번부터.</p>
    <FillGrid f={f} corner="정렬 순서" head={['선택', ...seq(n).map(v => `p[${v + 1}]`)]} rows={sol.rows.map((r, i) => ({ th: `(${r.a},${r.b}) ${r.c}`, cells: [{ k: `t${i}`, label: `${i + 1}번째 간선 선택 여부`, wide: true }, ...seq(n).map(v => ({ k: `k${i}-${v + 1}`, label: `${i + 1}번째 줄 parent ${v + 1}` }))] as GridCell[] }))} />
    <div className="fr-grid-wrap"><table className="fr-grid fr-fill-grid"><tbody><tr><th>MST 총 비용</th><FillCellInline f={f} k="total" label="MST 총 비용" /></tr></tbody></table></div>
    <FillStatus f={f} doneText={<>출력 완성! MST 총 비용 = {sol.total}</>} hintText={hintText} idle="비용 오름차순으로 한 줄씩." />
  </div>
}

// ================================================================== 허프만: 코드 길이 + 전체 비트 수
type HfP = { freq: [string, number][] }
function hfRun(freq: [string, number][]) {
  type N = { w: number; t: number; depth: Record<string, number> }
  let t = 0; let heap: N[] = freq.map(([c, w]) => ({ w, t: t++, depth: { [c]: 0 } }))
  const sort = () => heap.sort((a, b) => a.w - b.w || a.t - b.t); sort()
  const merges: [number, number][] = []
  while (heap.length > 1) { const [a, b] = heap; heap = heap.slice(2); merges.push([a.w, b.w]); const d: Record<string, number> = {}; for (const [k, v] of Object.entries({ ...a.depth, ...b.depth })) d[k] = v + 1; heap.push({ w: a.w + b.w, t: t++, depth: d }); sort() }
  const len = heap[0].depth; return { len, merges, bits: freq.reduce((s, [c, w]) => s + w * len[c], 0) }
}
function tieFree(freq: [string, number][]) { const { merges } = hfRun(freq); const ws = new Set<number>(); let ok = true; const all = [...freq.map(f => f[1])]; merges.forEach(([a, b]) => all.push(a + b)); all.forEach(w => { if (ws.has(w)) ok = false; ws.add(w) }); return ok }
export function HuffmanPractice() {
  const p = useProblem<HfP>({ freq: [['A', 5], ['B', 9], ['C', 12], ['D', 13], ['E', 16], ['F', 45]] }, () => { for (;;) { const f = 'ABCDEF'.split('').map(c => [c, ri(1, 30)] as [string, number]); if (tieFree(f)) return { freq: f } } })
  return <HuffmanInner key={p.seed} p={p.data} onNew={p.renew} onLecture={p.lecture} />
}
function HuffmanInner({ p, onNew, onLecture }: { p: HfP; onNew: () => void; onLecture: () => void }) {
  const sol = useMemo(() => hfRun(p.freq), [p.freq])
  const answers = useMemo<Answers>(() => { const a: Answers = {}; sol.merges.forEach(([x, y], i) => { a[`m${i}`] = String(x + y) }); p.freq.forEach(([c]) => { a[`len${c}`] = String(sol.len[c]) }); a.bits = String(sol.bits); return a }, [sol, p.freq])
  const f = useFill(answers)
  return <div className="fr-practice">
    <PracticeBar onNew={onNew} onLecture={onLecture} lectureLabel="교재 예제" onShow={f.reveal} onClear={f.clear} onHint={() => f.setHint(f.firstTodo ?? null)} />
    <p className="fr-mini">빈도 {p.freq.map(([c, w]) => `${c}:${w}`).join(' ')} · 매번 가장 작은 두 개를 합칩니다.</p>
    <FillGrid f={f} corner="합치기" head={sol.merges.map((_, i) => `${i + 1}번째`)} rows={[{ th: '새 노드 빈도', cells: sol.merges.map((_, i) => ({ k: `m${i}`, label: `${i + 1}번째로 합친 노드의 빈도` })) }]} />
    <FillGrid f={f} corner="문자" head={p.freq.map(([c]) => c)} rows={[{ th: '빈도', cells: p.freq.map(([, w]) => w) }, { th: '코드 길이', cells: p.freq.map(([c]) => ({ k: `len${c}`, label: `${c}의 코드 길이` })) }]} />
    <div className="fr-grid-wrap"><table className="fr-grid fr-fill-grid"><tbody><tr><th>전체 비트 수 Σ 빈도×길이</th><FillCellInline f={f} k="bits" label="전체 비트 수" /></tr></tbody></table></div>
    <FillStatus f={f} doneText={<>완성! 전체 {sol.bits}비트</>} hintText={f.hint ? (f.hint.startsWith('m') ? '남은 노드(합친 노드 포함) 중 가장 작은 두 빈도의 합.' : f.hint.startsWith('len') ? '코드 길이 = 루트에서 그 글자 리프까지의 깊이. 합쳐질 때마다 그 안의 글자들은 깊이가 1씩 늘어요.' : '각 글자 빈도 × 코드 길이의 합.') : null} idle="합친 노드 빈도 → 코드 길이 → 전체 비트 수." />
  </div>
}
