import { useMemo, useState, type ReactNode } from 'react'
import { Choice, Cells, TreeSvg } from './kit'
import { Drill, PickCells, rand, shuffle, type DStep } from './drill'
import { blurayCode, countingCode, horspoolCode, travCode } from './drillCode'
import { traversalWhy, traversalWhyNot, type Mode } from './drillWhy'
import { nestedBuild, quizTree, shiftTable, tree2, tree3, type BT } from './traces'

// ------------------------------------------------------------------ 트리 도우미
function randomTree(): BT {
  for (;;) {
    const n = rand(7, 9), labels = shuffle(['1', '2', '3', '4', '5', '6', '7', '8', '9']).slice(0, n)
    const root: BT = { id: 'r0', label: labels[0] }
    let deep = 0
    labels.slice(1).forEach((label, k) => {
      let cur = root, depth = 1
      for (;;) {
        const side = Math.random() < 0.5 ? 'left' : 'right'
        if (!cur[side]) { cur[side] = { id: `r${k + 1}`, label }; break }
        cur = cur[side]!; depth++
      }
      deep = Math.max(deep, depth)
    })
    if (deep <= 3) return root
  }
}
function orderOf(root: BT, mode: Mode): BT[] {
  const out: BT[] = []
  if (mode === 'level') { const q = [root]; while (q.length) { const n = q.shift()!; out.push(n); if (n.left) q.push(n.left); if (n.right) q.push(n.right) } return out }
  const go = (n?: BT) => { if (!n) return; if (mode === 'pre') out.push(n); go(n.left); if (mode === 'in') out.push(n); go(n.right); if (mode === 'post') out.push(n) }
  go(root); return out
}
function nodesOf(root: BT) { return orderOf(root, 'pre') }
const modeName: Record<Mode, string> = { pre: '전위', in: '중위', post: '후위', level: '레벨' }
const modeHint: Record<Mode, string> = { pre: '전위는 자기 자신 → 왼쪽 서브트리 → 오른쪽 서브트리. 노드에 “처음 도착했을 때” 출력합니다.', in: '중위는 왼쪽 서브트리를 “다” 끝낸 뒤 자기 자신, 그다음 오른쪽. 왼쪽 자식이 없으면 자기 자신이 바로 나옵니다.', post: '후위는 왼쪽·오른쪽 서브트리를 모두 끝낸 뒤 자기 자신. 리프부터 나오고 루트가 마지막입니다.', level: '레벨 순회는 큐: 위층부터, 같은 층은 왼쪽 → 오른쪽.' }
const travGuide: Record<Mode, ReactNode[]> = (() => {
  const rec = (first: string, rule: string): ReactNode[] => [<>함수 하나가 노드 하나를 맡습니다. <code>n.left</code>를 부르면 왼쪽 자식의 함수가 <b>완전히 끝날 때까지</b> 기다렸다가 다음 줄로 갑니다.</>, first, rule]
  return {
    pre: rec('노드에 도착하면 첫 줄이 print라서 바로 출력합니다.', '그래서 순서는 나 → 왼쪽 전부 → 오른쪽 전부. 맨 처음은 항상 루트.'),
    in: rec('노드에 도착해도 바로 출력하지 않고, 왼쪽이 None이 될 때까지 먼저 내려갑니다.', '왼쪽이 다 끝나면 나를 출력하고 오른쪽으로 갑니다. 맨 처음은 가장 왼쪽 노드.'),
    post: rec('노드에 도착해도 왼쪽과 오른쪽을 모두 끝내야 출력합니다.', '그래서 자식이 항상 부모보다 먼저. 맨 마지막은 항상 루트.'),
    level: [<>재귀가 아니라 <b>줄 서기(큐)</b>입니다. 맨 앞을 꺼내 출력하고, 그 자식들을 줄 맨 뒤에 세웁니다.</>, '먼저 선 사람이 먼저 나오니 위층부터, 같은 층은 왼쪽부터 나옵니다.'],
  }
})()
type TreeKey = 'quiz' | 't2' | 't3' | 'rand'
const fixedTrees: Record<Exclude<TreeKey, 'rand'>, { root: BT; quote: boolean }> = { quiz: { root: quizTree, quote: false }, t2: { root: tree2, quote: true }, t3: { root: tree3, quote: false } }
const treeOptions: { id: TreeKey; label: string }[] = [{ id: 'quiz', label: '특강 트리' }, { id: 't2', label: "모의 2회 ('A')" }, { id: 't3', label: '모의 3회' }, { id: 'rand', label: '랜덤 트리' }]

function useTreePick() {
  const [key, setKey] = useState<TreeKey>('quiz')
  const [seed, setSeed] = useState(0)
  const [randRoot, setRandRoot] = useState<BT>(() => randomTree())
  const root = key === 'rand' ? randRoot : fixedTrees[key].root
  const quote = key === 't2'
  const choose = (k: TreeKey) => { if (k === 'rand') setRandRoot(randomTree()); setKey(k); setSeed(s => s + 1) }
  const renew = () => { if (key === 'rand') setRandRoot(randomTree()); setSeed(s => s + 1) }
  return { key, root, quote, choose, renew, seed }
}

// ------------------------------------------------------------------ 1. 순회 순서대로 클릭
export function TraversalDrill() {
  const t = useTreePick()
  const [mode, setMode] = useState<Mode>('in')
  const order = useMemo(() => orderOf(t.root, mode), [t.root, mode])
  const steps: DStep[] = order.map((n, k) => ({ prompt: <>{modeName[mode]} 순회에서 <b>{k + 1}번째</b>로 출력되는 노드를 트리에서 누르세요.</>, answers: [n.id], hint: <>{k ? <>직전에 출력한 노드는 <b>{order[k - 1].label}</b>. </> : null}{modeHint[mode]}</>, at: mode === 'level' ? 'pop print' : 'left print right', ran: mode === 'level' ? 'pop print push' : 'print', why: traversalWhy(t.root, mode, order, k), no: id => traversalWhyNot(t.root, mode, order, k, id), explain: <>{n.label} 출력 → 지금까지 <code>{order.slice(0, k + 1).map(x => x.label).join(' ')}</code></> }))
  return <>
    <Choice label="트리" value={t.key} onChange={t.choose} options={treeOptions} />
    <Choice label="순회" value={mode} onChange={m => { setMode(m); t.renew() }} options={(Object.keys(modeName) as Mode[]).map(id => ({ id, label: `${modeName[id]} 순회` }))} />
    <Drill key={`${t.seed}-${mode}`} title={`${modeName[mode]} 순회 · 출력 순서대로 노드 누르기`} goal="print 문이 실행되는 순서대로 노드를 하나씩 누르세요. 틀리면 규칙을 다시 알려 줍니다." steps={steps} code={travCode[mode]} guide={travGuide[mode]} onNew={t.key === 'rand' ? t.renew : undefined} newLabel="새 랜덤 트리" finish={<>정답: <code>{order.map(x => x.label).join(' ')}</code></>}>{d => {
      const printed = order.slice(0, d.i).map(n => n.id)
      return <>
        <TreeSvg root={t.root} onNode={d.done ? undefined : d.pick} nodeCls={id => id === d.wrong ? 'wrong' : d.found.includes(id) ? 'cur' : printed.includes(id) ? 'done' : undefined} note={id => { const k = printed.indexOf(id); return k >= 0 ? `${k + 1}` : undefined }} />
        <Cells label="출력" values={order.map((n, k) => k < d.i ? n.label : null)} index={false} />
      </>
    }}</Drill>
  </>
}

// ------------------------------------------------------------------ 2. 코드 보고 트리 채우기
export function BuildDrill() {
  const t = useTreePick()
  const code = useMemo(() => nestedBuild(t.root, t.quote).code, [t.root, t.quote])
  const slots = useMemo(() => nodesOf(t.root), [t.root])
  const labels = useMemo(() => [...slots.map(n => n.label)].sort(), [slots])
  const at = (n: BT) => `TNode(${t.quote ? `'${n.label}'` : n.label}`
  const steps: DStep[] = slots.map(n => { const p = slots.find(x => x.left === n || x.right === n), side = p?.left === n ? '왼쪽' : '오른쪽'; return { prompt: p ? <><b>{p.label}의 {side}</b> 자식(노란 자리)에 들어갈 값은?</> : <>맨 위(루트) 자리에 들어갈 값은?</>, answers: [n.label],
    why: p ? [<>코드에서 <code>{at(p)}, …</code>를 찾습니다. 괄호 안은 <code>TNode(값, 왼쪽, 오른쪽)</code> 순서.</>, side === '왼쪽' ? <>값 {p.label} 바로 다음 자리가 왼쪽 자식 → <code>{at(n)}</code></> : p.left ? <>왼쪽 자리에는 <code>{at(p.left)} …)</code>가 통째로 들어 있음. 그 괄호가 닫힌 뒤 쉼표 다음이 오른쪽 자식 → <code>{at(n)}</code></> : <>왼쪽 자리에 <code>None</code>이 적혀 있음 = 왼쪽 자식 없음. 그다음이 오른쪽 자식 → <code>{at(n)}</code></>] : [<>맨 바깥 괄호 <code>{at(n)}, …</code>의 첫 값이 루트입니다. 나머지는 전부 이 괄호 안에 들어 있어요.</>],
    no: id => { const m = slots.find(x => x.label === id)!, mp = slots.find(x => x.left === m || x.right === m); return mp ? <>{id}은(는) 코드에서 <code>{at(mp)}, …</code> 괄호 안에 있으니 {mp.label}의 {mp.left === m ? '왼쪽' : '오른쪽'} 자식이에요.</> : <>{id}은(는) 맨 바깥 TNode라서 루트예요.</> }, options: labels.map(l => ({ id: l, label: l })), hint: <><code>TNode(값, 왼쪽, 오른쪽)</code> 순서입니다. 부모 괄호 안의 <b>첫 번째</b> TNode가 왼쪽, <b>두 번째</b>가 오른쪽이고, 왼쪽 자리에 None이 있으면 오른쪽 자식만 있습니다.</>, explain: p ? <>{p.label}의 {side} 자식 = {n.label}</> : <>루트 = {n.label}</> } })
  return <>
    <Choice label="트리" value={t.key} onChange={t.choose} options={treeOptions} />
    <Drill key={t.seed} title="코드 보고 트리 그리기 · 빈 자리 채우기" goal="코드만 보고 트리 모양 속 각 자리에 어떤 값이 들어가는지 고르세요. 위에서부터(전위 순서로) 물어봅니다." steps={steps} guide={[<><code>TNode(값, 왼쪽, 오른쪽)</code>: 첫 칸은 값, 둘째 칸은 왼쪽 자식, 셋째 칸은 오른쪽 자식.</>, <>칸이 비었거나 <code>None</code>이면 그쪽 자식은 없습니다. <code>TNode(9)</code>처럼 값만 있으면 자식이 하나도 없는 노드.</>, <>코드의 <b>파란 부분</b>이 지금 묻는 자리의 부모입니다. 그 괄호 안에서 답을 찾으세요.</>]} onNew={t.key === 'rand' ? t.renew : undefined} newLabel="새 랜덤 트리">{d => {
      const filled = new Set(slots.slice(0, d.i).map(n => n.id)), cur = slots[d.i]?.id
      return <div className="fr-build">
        <pre className="fr-build-code" aria-label="트리를 만드는 코드">{markCode(code, d.done ? [] : [[slots.find(x => x.left === slots[d.i] || x.right === slots[d.i]), 'ask'], [d.answered ? slots[d.i] : undefined, 'hl']], at)}</pre>
        <TreeSvg root={t.root} labelOf={id => filled.has(id) || (d.answered && id === cur) ? slots.find(n => n.id === id)!.label : id === cur ? '?' : ''} nodeCls={id => id === cur ? 'target' : filled.has(id) ? 'done' : 'blank'} />
      </div>
    }}</Drill>
  </>
}

/** 코드 문자열에서 특정 노드의 TNode(값 부분만 색칠 */
function markCode(code: string, marks: [BT | undefined, string][], at: (n: BT) => string): ReactNode[] {
  const spans = marks.filter((m): m is [BT, string] => !!m[0]).map(([n, cls]) => { const s = at(n), m = code.search(new RegExp(s.replace(/[()']/g, '\\$&') + '(?![0-9])')); return { a: m, b: m + s.length, cls } }).filter(x => x.a >= 0).sort((x, y) => x.a - y.a)
  const out: ReactNode[] = []; let p = 0
  spans.forEach(x => { out.push(code.slice(p, x.a), <span key={x.a} className={x.cls}>{code.slice(x.a, x.b)}</span>); p = x.b })
  out.push(code.slice(p)); return out
}

// ------------------------------------------------------------------ 3. 블루레이 이진 탐색 판정
function disks(lessons: number[], size: number) { const groups: number[][] = [[]]; let sum = 0; for (const x of lessons) { if (sum + x > size) { groups.push([]); sum = 0 } groups[groups.length - 1].push(x); sum += x } return groups }
export function BlurayDrill() {
  const [data, setData] = useState({ lessons: [6, 4, 8, 3, 7, 5, 6, 4], m: 3, seed: 0 })
  const renew = () => setData(d => ({ lessons: Array.from({ length: 8 }, () => rand(1, 9)), m: rand(2, 4), seed: d.seed + 1 }))
  const { lessons, m } = data
  const { steps, mids } = useMemo(() => {
    const mx = Math.max(...lessons), sum = lessons.reduce((a, b) => a + b, 0)
    const st: DStep[] = [
      { prompt: <>탐색 범위의 시작 <code>lo</code>는?</>, answers: ['max'], options: [{ id: 'one', label: '1' }, { id: 'max', label: `가장 긴 강의 = ${mx}` }, { id: 'avg', label: `평균 ≈ ${Math.round(sum / lessons.length)}` }], at: 'lo', hint: '디스크가 가장 긴 강의보다 작으면 그 강의를 담을 수 없습니다.', why: [<>강의는 쪼갤 수 없으니, 디스크는 최소한 가장 긴 강의 하나는 들어가야 함.</>, <>max([{lessons.join(', ')}]) = {mx}. 이보다 작은 크기는 볼 필요도 없음.</>], no: id => id === 'one' ? <>크기 1이면 길이 {mx}짜리 강의가 안 들어가요.</> : <>평균으로 잡으면 길이 {mx}짜리 강의가 안 들어갈 수 있어요.</>, explain: <>lo = {mx}</> },
      { prompt: <>탐색 범위의 끝 <code>hi</code>는?</>, answers: ['sum'], options: [{ id: 'sum', label: `전체 합 = ${sum}` }, { id: 'mxm', label: `가장 긴 강의 × m = ${mx * m}` }, { id: 'div', label: `합 ÷ m ≈ ${Math.ceil(sum / m)}` }], at: 'hi', hint: '디스크 한 장에 전부 담는 크기면 무조건 가능합니다.', why: [<>전체 합이면 한 장에 다 들어가니 무조건 성공. 그보다 큰 크기는 필요 없음.</>, <>{lessons.join(' + ')} = {sum}</>], no: () => <>“무조건 되는 크기”라고 보장되고, 코드에 적힌 값은 <code>sum(L)</code>이에요.</>, explain: <>hi = {sum}</> },
    ]
    const mids: { lo: number; hi: number; mid: number }[] = []
    let lo = mx, hi = sum
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2), g = disks(lessons, mid), ok = g.length <= m
      mids.push({ lo, hi, mid })
      st.push({ prompt: <>lo = {lo}, hi = {hi} → mid = <b>{mid}</b>. 크기 {mid}(으)로 순서대로 담으면 {m}장 안에 들어갈까?</>, answers: [ok ? 'ok' : 'no'], options: [{ id: 'ok', label: `들어간다 → hi = ${mid - 1}` }, { id: 'no', label: `안 들어간다 → lo = ${mid + 1}` }], at: 'mid need test', ran: ok ? 'test ok' : 'test no', hint: <>mid = ({lo} + {hi}) // 2 = {mid}. 앞에서부터 더하다가 합이 {mid}을(를) <b>넘게 되면</b> 그 강의부터 새 장. 다 나눈 뒤 장 수가 {m} 이하인지 보세요.</>, why: [...g.map((x, gi) => { const s = x.reduce((a, b) => a + b, 0), nx = g[gi + 1]?.[0]; return <>{gi + 1}장: {x.join(' + ')} = {s}{nx !== undefined ? <> (다음 {nx}까지 넣으면 {s + nx} &gt; {mid}(이)라 끊음)</> : ' (끝)'}</> }), ok ? <>{g.length}장 ≤ {m}장 → 된다. 더 작은 크기도 되는지 보려고 hi = {mid} − 1 = {mid - 1}</> : <>{g.length}장 &gt; {m}장 → 안 된다. 더 커야 하니 lo = {mid} + 1 = {mid + 1}</>], no: () => ok ? <>앞에서부터 담아 보면 {g.length}장이면 돼요. {m}장 이하면 “들어간다”.</> : <>앞에서부터 담아 보면 {g.length}장이 필요해요. {m}장을 넘으면 “안 들어간다”.</>, explain: <>크기 {mid}: {g.map(x => `[${x.join(',')}]`).join(' ')} → {g.length}장 {ok ? `≤ ${m} 가능, hi = ${mid - 1}` : `> ${m} 불가능, lo = ${mid + 1}`}</> })
      if (ok) hi = mid - 1; else lo = mid + 1
    }
    st.push({ prompt: <>lo = {lo} &gt; hi = {hi} 로 반복이 끝났습니다. 함수가 반환하는 답은?</>, answers: ['lo'], options: [{ id: 'hi', label: `hi = ${hi}` }, { id: 'lo', label: `lo = ${lo}` }, { id: 'last', label: `마지막 mid = ${mids[mids.length - 1].mid}` }], at: 'loop', ran: 'loop ret', hint: 'hi는 “불가능”한 쪽으로 넘어간 값, lo는 가능한 가장 작은 크기입니다.', why: [<>hi = {hi}까지는 전부 안 되는 크기, lo = {lo}부터는 전부 되는 크기로 갈라짐.</>, <>되는 크기 중 가장 작은 값이 답 → <code>return lo</code> = {lo}</>], no: id => id === 'hi' ? <>hi = {hi}은(는) 안 되는 크기(또는 가장 긴 강의보다 작은 값)예요.</> : <>마지막 mid는 “안 된다”로 끝났을 수도 있어요. 코드는 lo를 돌려줍니다.</>, explain: <>최소 디스크 크기 = {lo}</> })
    return { steps: st, mids }
  }, [lessons, m])
  return <Drill key={data.seed} title="블루레이 · 이진 탐색 판정하기" goal={<>강의 순서를 바꾸지 않고 {m}장 이하에 담을 때 디스크 크기의 최솟값을 이진 탐색으로 찾습니다.</>} steps={steps} code={blurayCode} guide={[<>“최소 크기가 얼마?”를 바로 못 구하니 “크기가 mid면 <b>되나, 안 되나?</b>”를 반복해서 묻습니다.</>, <>되면 더 작은 쪽(<code>hi = mid − 1</code>), 안 되면 더 큰 쪽(<code>lo = mid + 1</code>)을 봅니다.</>, <>담는 방법은 하나뿐: 앞에서부터 순서대로, 넘치면 새 장.</>]} onNew={renew} newLabel="랜덤 강의">{d => {
    const k = d.i - 2, cur = k >= 0 && k < mids.length ? mids[k] : undefined
    return <><Cells label={`강의 길이 (m = ${m}장)`} values={lessons} /><p className="fr-mini">{cur ? <>현재 범위 [{cur.lo}, {cur.hi}] · mid = <b>{cur.mid}</b></> : d.i < 2 ? '먼저 탐색 범위를 정하세요.' : '탐색 끝'}</p></>
  }}</Drill>
}

// ------------------------------------------------------------------ 4. 카운팅 정렬 직접 배치
export function CountingDrill() {
  const [data, setData] = useState({ A: [2, 5, 3, 0, 2, 3, 0, 3], max: 6, seed: 0 })
  const renew = () => setData(d => ({ A: Array.from({ length: 8 }, () => rand(0, 5)), max: 6, seed: d.seed + 1 }))
  const { A, max } = data
  const { steps, freq, cum, outs } = useMemo(() => {
    const freq = Array(max).fill(0); A.forEach(v => freq[v]++)
    const cum = freq.map((_, i) => freq.slice(0, i + 1).reduce((a, b) => a + b, 0))
    const st: DStep[] = cum.map((c, v) => { const opts = [...new Set([c, freq[v], c + 1, Math.max(0, c - 1)])].slice(0, 3).sort((a, b) => a - b); return { prompt: <>누적합 후 <code>count[{v}]</code>는? (빈도 {freq[v]})</>, answers: [String(c)], options: opts.map(x => ({ id: String(x), label: String(x) })), at: v === 0 ? 'freq' : 'cum', hint: v === 0 ? <>0번 칸은 앞 칸이 없으니(range(1, …)) 빈도 그대로입니다.</> : <>앞 칸의 누적값 {cum[v - 1]}에 {v}의 빈도 {freq[v]}을(를) 더합니다.</>, why: v === 0 ? [<>A에 0이 {freq[0]}번 나옴.</>, <>누적 반복은 i = 1부터라 count[0]은 안 바뀜 → {c}</>] : [<>count[{v}] += count[{v - 1}] → {freq[v]} + {cum[v - 1]} = {c}</>, <>뜻: “{v} 이하인 숫자가 {c}개”. 그래서 정렬하면 {v}은(는) {c}번째 자리 안쪽(인덱스 {c - 1}까지)에 놓임.</>], no: id => v > 0 && id === String(freq[v]) ? <>{id}은(는) 빈도예요. 앞 칸 누적 {cum[v - 1]}을(를) 더해야 해요.</> : undefined, explain: <>count[{v}] = {c}</> } })
    const count = [...cum], outs: number[] = []
    A.forEach((a, i) => { const pos = count[a] - 1; outs.push(pos); st.push({ prompt: <>i = {i}: A[{i}] = <b>{a}</b>를 넣을 output 칸을 누르세요. (지금 count[{a}] = {count[a]})</>, answers: [`o${pos}`], at: 'loop place', ran: 'place dec', hint: <><code>output[count[A[i]] − 1]</code>에 안쪽부터 넣어 보세요: A[{i}] = {a} → count[{a}] = {count[a]} → {count[a]} − 1번 칸.</>, why: [<>A[{i}] = {a}을(를) 꺼냄.</>, <>count[{a}] = {count[a]} → “{a} 이하가 {count[a]}개 남음” → {count[a]}번째 자리.</>, <>인덱스는 0부터라 1을 뺌 → output[{count[a]} − 1] = output[{pos}]</>, <>같은 {a}이(가) 또 나오면 그 앞 칸에 가도록 count[{a}]을(를) {count[a] - 1}(으)로 줄임.</>], no: (c => (id: string) => id === `o${c}` ? <>{c}은(는) count 값 그대로예요. 인덱스는 0부터라 1을 빼야 해요.</> : <>꺼낸 값은 {a}, count[{a}] = {c}. 그래서 {c} − 1번 칸이에요.</>)(count[a]), explain: <>output[{count[a]} − 1 = {pos}] = {a}, count[{a}] → {count[a] - 1}</> }); count[a]-- })
    return { steps: st, freq, cum, outs }
  }, [A, max])
  return <Drill key={data.seed} title="카운팅 정렬 · 누적합 고르고 output 칸 누르기" goal="과제 코드 그대로 진행합니다: 빈도 세기 → 누적합 → A를 앞에서부터 꺼내 output에 배치." steps={steps} code={countingCode} guide={[<><b>빈도</b>: 각 숫자가 몇 번 나왔나.</>, <><b>누적합</b>: “이 숫자 이하가 모두 몇 개인가” = 정렬했을 때 이 숫자가 놓일 <b>마지막 순번</b>.</>, <><b>배치</b>: 순번은 1부터, 인덱스는 0부터라서 <code>− 1</code>. 하나 놓을 때마다 count를 1 줄여 다음 같은 숫자가 바로 앞에 놓이게 합니다.</>]} onNew={renew} newLabel="랜덤 배열" finish={<>결과: <code>[{[...A].sort((a, b) => a - b).join(', ')}]</code></>}>{d => {
    const placing = d.i - max, count = [...cum]
    A.slice(0, Math.max(0, placing)).forEach(a => count[a]--)
    const output: (number | null)[] = Array(A.length).fill(null)
    outs.slice(0, Math.max(0, placing)).forEach((p, k) => { output[p] = A[k] })
    return <div className="fr-stack">
      <Cells label="A" values={A} hi={placing >= 0 && placing < A.length ? [placing] : []} dim={placing > 0 ? A.map((_, k) => k).filter(k => k < placing) : []} />
      <Cells label="빈도" values={freq} />
      <Cells label="count (누적합 → 배치하면서 1씩 감소)" values={count.map((c, v) => placing < 0 && v >= d.i ? null : c)} hi={placing < 0 ? [d.i] : placing < A.length ? [A[placing]] : []} />
      <PickCells label="output — 넣을 칸을 누르세요" values={output} idPrefix="o" onPick={placing >= 0 && !d.done ? d.pick : undefined} cls={i => `o${i}` === d.wrong ? 'bad' : d.found.includes(`o${i}`) ? 'hi' : output[i] !== null ? 'ok' : undefined} />
    </div>
  }}</Drill>
}

// ------------------------------------------------------------------ 5. 호스풀 시프트표와 이동
const hsExamples = { quiz: { T: 'DBACABCABACAD', P: 'CABACA', name: '2차 퀴즈 특강' }, banana: { T: 'APPLEMANGOBANANAGRAPE', P: 'BANANA', name: '모의고사 1회' }, barber: { T: 'JIM SAW ME IN A BARBERSHOP', P: 'BARBER', name: '교재 예제' }, miss: { T: 'HERE IS A SIMPLE EXAMPLE', P: 'EXAMPLE', name: '긴 텍스트' } } as const
type HsKey = keyof typeof hsExamples
export function HorspoolDrill() {
  const [key, setKey] = useState<HsKey>('quiz')
  const { T, P } = hsExamples[key], m = P.length, n = T.length
  const { steps, aligns, tbl } = useMemo(() => {
    const tbl = shiftTable(P), chars = [...new Set(P.slice(0, m - 1))]
    const last = (c: string) => P.slice(0, m - 1).lastIndexOf(c), show = (c: string) => c === ' ' ? '␣' : c
    const st: DStep[] = chars.map(c => ({ at: 'tbl', why: [<>마지막 글자를 뺀 부분: <code>{P.slice(0, m - 1)}</code></>, <>“{show(c)}”가 있는 위치: {[...P.slice(0, m - 1)].map((x, i) => x === c ? i : -1).filter(i => i >= 0).join(', ')}번 → 같은 글자는 나중에 덮어쓰므로 가장 오른쪽 {last(c)}번을 씀.</>, <>m − 1 − i = {m} − 1 − {last(c)} = {tbl[c]}</>], no: (id: string) => id === String(m) ? <>{m}은(는) 패턴에 없는 글자의 값이에요.</> : <>가장 오른쪽 “{show(c)}”의 위치는 {last(c)}번. {m} − 1 − {last(c)}을(를) 계산하세요.</>, prompt: <>시프트표에서 <code>{c === ' ' ? '␣' : c}</code>의 값은? (m = {m})</>, answers: [String(tbl[c])], options: Array.from({ length: m }, (_, k) => ({ id: String(k + 1), label: String(k + 1) })), hint: <>마지막 글자를 뺀 i = 0..{m - 2}에서 m − 1 − i. 같은 글자가 여러 번 나오면 <b>더 오른쪽</b>(작은 값)이 남습니다.</>, explain: <>표[{c === ' ' ? '␣' : c}] = {tbl[c]}</> }))
    st.push({ prompt: <>패턴(마지막 글자 제외)에 없는 글자의 이동 값은?</>, answers: [String(m)], options: Array.from({ length: m }, (_, k) => ({ id: String(k + 1), label: String(k + 1) })), at: 'def', hint: '표에 없는 글자는 패턴 전체 길이만큼 이동합니다.', why: [<>표는 처음에 <code>[m] * 128</code>, 즉 전부 {m}(으)로 시작함.</>, <>패턴에 없는 글자는 덮어쓰지 않으니 그대로 {m}. 겹칠 글자가 없으니 패턴을 통째로 건너뛰는 것.</>], explain: <>그 외 = m = {m}</> })
    const aligns: number[] = []
    let i = m - 1
    while (i <= n - 1) {
      const s = i - m + 1; let k = 0
      while (k < m && P[m - 1 - k] === T[i - k]) k++
      aligns.push(s)
      if (k === m) { st.push({ prompt: <>시작 위치 {s}에 맞춘 상태입니다. 다음 동작은? (다음 시작 위치를 텍스트에서 누르거나 버튼을 고르세요)</>, answers: ['found'], options: [{ id: 'found', label: `전부 일치 → ${s} 반환` }, { id: 'end', label: '끝까지 못 찾음 → -1' }], at: 'cmp full', ran: 'cmp full', hint: '패턴 끝에서부터 왼쪽으로 한 글자씩 위아래를 비교하세요.', why: [<>끝에서부터 비교: {[...P].reverse().map(x => show(x)).join(', ')} 모두 위아래가 같음 → k = {m}</>, <>k == m이므로 return i − m + 1 = {i} − {m} + 1 = {s}</>], no: () => <>{m}글자를 끝까지 비교해 보면 전부 같아요.</>, explain: <>{m}글자 모두 일치 → {s} 반환</> }); break }
      const ch = T[i], shift = tbl[ch] ?? m, nextStart = s + shift
      st.push({ prompt: <>시작 위치 {s}에 맞춘 상태입니다. 다음 동작은? (다음 시작 위치를 텍스트에서 누르거나 버튼을 고르세요)</>, answers: [nextStart <= n - m ? `t${nextStart}` : 'end'], options: [{ id: 'found', label: '전부 일치 → 반환' }, { id: 'end', label: '더 이동하면 텍스트를 벗어남 → -1' }], at: 'cmp move', ran: nextStart <= n - m ? 'cmp move' : 'cmp move fail', hint: <>① 끝에서부터 비교해 다른 글자가 있는지 봅니다. ② 다르면, 어디서 틀렸든 <b>패턴 끝 칸 위의 텍스트 글자</b> T[{i}] = “{show(ch)}”를 시프트표에서 찾아 그만큼 옮깁니다.</>, why: [k ? <>끝에서부터 비교: {k}글자는 맞고, T[{i - k}] = “{show(T[i - k])}” ≠ “{show(P[m - 1 - k])}”에서 틀림.</> : <>끝 글자부터 비교: T[{i}] = “{show(ch)}” ≠ “{show(P[m - 1])}” → 바로 틀림.</>, <>이동량은 틀린 글자가 아니라 끝 칸 글자 “{show(ch)}”(으)로 정함 → {tbl[ch] !== undefined ? <>표 값 {shift}</> : <>패턴에 없으니 m = {m}</>}</>, nextStart <= n - m ? <>다음 시작 위치 = {s} + {shift} = {nextStart}</> : <>다음 시작 위치 = {s} + {shift} = {nextStart} → 패턴이 텍스트 끝({n - 1}번)을 넘어감 → 반복 종료, −1</>], no: id => id === 'found' ? <>끝에서부터 보면 T[{i - k}] = “{show(T[i - k])}”와 패턴의 “{show(P[m - 1 - k])}”가 달라요.</> : id === 'end' ? <>아직 {shift}칸 옮겨도 텍스트 안이에요 (시작 {nextStart} ≤ {n - m}).</> : <>끝 칸 글자 “{show(ch)}”의 이동량은 {shift}. 지금 시작 위치 {s}에 더하세요.</>, explain: <>{k ? `뒤에서 ${k}글자 일치 후 불일치. ` : '마지막 글자부터 불일치. '}T[{i}] = “{ch === ' ' ? '␣' : ch}” → {tbl[ch] !== undefined ? `표 값 ${shift}` : `표에 없음 → ${m}`}칸 이동{nextStart <= n - m ? ` → 시작 위치 ${nextStart}` : ' → 텍스트를 벗어나 -1'}</> })
      i += shift
    }
    return { steps: st, aligns, tbl }
  }, [T, P, m, n])
  const tableSteps = [...new Set(P.slice(0, m - 1))].length + 1
  return <>
    <Choice label="예제" value={key} onChange={setKey} options={(Object.keys(hsExamples) as HsKey[]).map(id => ({ id, label: hsExamples[id].name }))} />
    <Drill key={key} title="호스풀 · 시프트표 만들고 직접 밀어 보기" goal={<>먼저 시프트표를 채우고, 그다음 패턴을 어디로 옮길지 텍스트 칸을 눌러 정하세요. 텍스트 “{T}”, 패턴 “{P}”.</>} steps={steps} code={horspoolCode} guide={[<>긴 텍스트 안에서 패턴을 찾는 문제. 패턴을 왼쪽부터 대 보고 안 맞으면 오른쪽으로 옮깁니다.</>, <>한 칸씩 말고 <b>여러 칸 건너뛰려고</b> 미리 “시프트표”(글자별 이동 칸 수)를 만듭니다.</>, <>비교는 패턴 <b>끝에서부터</b>, 이동은 <b>끝 칸 위의 텍스트 글자</b>로 정합니다. 이 두 가지만 기억하면 됩니다.</>]}>{d => {
      const k = d.i - tableSteps, s = k >= 0 ? aligns[Math.min(k, aligns.length - 1)] : undefined
      return <div className="fr-hs">
        <div className="fr-hs-row">{[...T].map((c, j) => <button type="button" key={j} className={`fr-hs-cell ${`t${j}` === d.wrong ? 'bad' : ''} ${(d.hinting || d.answered) && s !== undefined && j === s + m - 1 ? 'key' : ''} ${s !== undefined && j >= s && j < s + m ? 'under' : ''}`} disabled={k < 0 || d.done} onClick={() => d.pick(`t${j}`)} aria-label={`텍스트 ${j}번 ${c === ' ' ? '공백' : c}`}><b>{c === ' ' ? '␣' : c}</b><small>{j}</small></button>)}</div>
        {(() => { const chars = [...new Set(P.slice(0, m - 1))]; return <p className="fr-mini">시프트표: {chars.map((c, j) => <span key={c}><code>{c === ' ' ? '␣' : c}</code> {j < d.i || (d.answered && j === d.i) ? tbl[c] : '?'} · </span>)}그 외 {d.i > chars.length ? m : '?'}</p> })()}
        {s !== undefined ? <div className="fr-hs-row">{[...T].map((_, j) => <span key={j} className="fr-hs-cell pat">{j >= s && j < s + m ? P[j - s] : ''}</span>)}</div> : <p className="fr-mini">패턴 {P} (m = {m}) · 시프트표부터 채웁니다.</p>}
      </div>
    }}</Drill>
  </>
}
