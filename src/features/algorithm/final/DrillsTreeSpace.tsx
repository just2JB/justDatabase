import { useMemo, useState } from 'react'
import { Choice, Cells, TreeSvg } from './kit'
import { Drill, PickCells, rand, shuffle, type DStep } from './drill'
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
type Mode = 'pre' | 'in' | 'post' | 'level'
const modeName: Record<Mode, string> = { pre: '전위', in: '중위', post: '후위', level: '레벨' }
const modeHint: Record<Mode, string> = { pre: '전위는 자기 자신 → 왼쪽 서브트리 → 오른쪽 서브트리. 노드에 “처음 도착했을 때” 출력합니다.', in: '중위는 왼쪽 서브트리를 “다” 끝낸 뒤 자기 자신, 그다음 오른쪽. 왼쪽 자식이 없으면 자기 자신이 바로 나옵니다.', post: '후위는 왼쪽·오른쪽 서브트리를 모두 끝낸 뒤 자기 자신. 리프부터 나오고 루트가 마지막입니다.', level: '레벨 순회는 큐: 위층부터, 같은 층은 왼쪽 → 오른쪽.' }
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
  const steps: DStep[] = order.map((n, k) => ({ prompt: <>{modeName[mode]} 순회에서 <b>{k + 1}번째</b>로 출력되는 노드를 트리에서 누르세요.</>, answers: [n.id], hint: modeHint[mode], explain: <>{n.label} 출력 → 지금까지 <code>{order.slice(0, k + 1).map(x => x.label).join(' ')}</code></> }))
  return <>
    <Choice label="트리" value={t.key} onChange={t.choose} options={treeOptions} />
    <Choice label="순회" value={mode} onChange={m => { setMode(m); t.renew() }} options={(Object.keys(modeName) as Mode[]).map(id => ({ id, label: `${modeName[id]} 순회` }))} />
    <Drill key={`${t.seed}-${mode}`} title={`${modeName[mode]} 순회 · 출력 순서대로 노드 누르기`} goal="print 문이 실행되는 순서대로 노드를 하나씩 누르세요. 틀리면 규칙을 다시 알려 줍니다." steps={steps} onNew={t.key === 'rand' ? t.renew : undefined} newLabel="새 랜덤 트리" finish={<>정답: <code>{order.map(x => x.label).join(' ')}</code></>}>{d => {
      const printed = order.slice(0, d.i).map(n => n.id)
      return <>
        <TreeSvg root={t.root} onNode={d.done ? undefined : d.pick} nodeCls={id => id === d.wrong ? 'wrong' : printed.includes(id) ? 'done' : undefined} note={id => { const k = printed.indexOf(id); return k >= 0 ? `${k + 1}` : undefined }} />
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
  const steps: DStep[] = slots.map(n => ({ prompt: <>노란 테두리 자리에 들어갈 값은? (코드에서 그 자리의 <code>TNode(값, …)</code>을 찾아보세요)</>, answers: [n.label], options: labels.map(l => ({ id: l, label: l })), hint: <><code>TNode(값, 왼쪽, 오른쪽)</code> 순서입니다. 부모 괄호 안의 <b>첫 번째</b> TNode가 왼쪽, <b>두 번째</b>가 오른쪽이고, 왼쪽 자리에 None이 있으면 오른쪽 자식만 있습니다.</>, explain: <>{n.label} 자리 확정</> }))
  return <>
    <Choice label="트리" value={t.key} onChange={t.choose} options={treeOptions} />
    <Drill key={t.seed} title="코드 보고 트리 그리기 · 빈 자리 채우기" goal="코드만 보고 트리 모양 속 각 자리에 어떤 값이 들어가는지 고르세요. 위에서부터(전위 순서로) 물어봅니다." steps={steps} onNew={t.key === 'rand' ? t.renew : undefined} newLabel="새 랜덤 트리">{d => {
      const filled = new Set(slots.slice(0, d.i).map(n => n.id)), cur = slots[d.i]?.id
      return <div className="fr-build">
        <pre className="fr-build-code" aria-label="트리를 만드는 코드">{code}</pre>
        <TreeSvg root={t.root} labelOf={id => filled.has(id) ? slots.find(n => n.id === id)!.label : id === cur ? '?' : ''} nodeCls={id => id === cur ? 'target' : filled.has(id) ? 'done' : 'blank'} />
      </div>
    }}</Drill>
  </>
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
      { prompt: <>탐색 범위의 시작 <code>lo</code>는?</>, answers: ['max'], options: [{ id: 'one', label: '1' }, { id: 'max', label: `가장 긴 강의 = ${mx}` }, { id: 'avg', label: `평균 ≈ ${Math.round(sum / lessons.length)}` }], hint: '디스크가 가장 긴 강의보다 작으면 그 강의를 담을 수 없습니다.', explain: <>lo = {mx}</> },
      { prompt: <>탐색 범위의 끝 <code>hi</code>는?</>, answers: ['sum'], options: [{ id: 'sum', label: `전체 합 = ${sum}` }, { id: 'mxm', label: `가장 긴 강의 × m = ${mx * m}` }, { id: 'div', label: `합 ÷ m ≈ ${Math.ceil(sum / m)}` }], hint: '디스크 한 장에 전부 담는 크기면 무조건 가능합니다.', explain: <>hi = {sum}</> },
    ]
    const mids: { lo: number; hi: number; mid: number }[] = []
    let lo = mx, hi = sum
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2), g = disks(lessons, mid), ok = g.length <= m
      mids.push({ lo, hi, mid })
      st.push({ prompt: <>lo = {lo}, hi = {hi} → mid = <b>{mid}</b>. 크기 {mid}로 순서대로 담으면 {m}장 안에 들어갈까?</>, answers: [ok ? 'ok' : 'no'], options: [{ id: 'ok', label: `들어간다 → hi = ${mid - 1}` }, { id: 'no', label: `안 들어간다 → lo = ${mid + 1}` }], hint: '앞에서부터 합이 mid를 넘기 직전까지 한 장에 담고, 넘으면 다음 장으로 넘깁니다.', explain: <>크기 {mid}: {g.map(x => `[${x.join(',')}]`).join(' ')} → {g.length}장 {ok ? `≤ ${m} 가능, hi = ${mid - 1}` : `> ${m} 불가능, lo = ${mid + 1}`}</> })
      if (ok) hi = mid - 1; else lo = mid + 1
    }
    st.push({ prompt: <>lo = {lo} &gt; hi = {hi} 로 반복이 끝났습니다. 함수가 반환하는 답은?</>, answers: ['lo'], options: [{ id: 'hi', label: `hi = ${hi}` }, { id: 'lo', label: `lo = ${lo}` }, { id: 'last', label: `마지막 mid = ${mids[mids.length - 1].mid}` }], hint: 'hi는 마지막으로 “불가능”했던 크기 쪽, lo는 가능한 최소 크기입니다.', explain: <>최소 디스크 크기 = {lo}</> })
    return { steps: st, mids }
  }, [lessons, m])
  return <Drill key={data.seed} title="블루레이 · 이진 탐색 판정하기" goal={<>강의 순서를 바꾸지 않고 {m}장 이하에 담을 때 디스크 크기의 최솟값을 이진 탐색으로 찾습니다.</>} steps={steps} onNew={renew} newLabel="랜덤 강의">{d => {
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
    const st: DStep[] = cum.map((c, v) => { const opts = [...new Set([c, freq[v], c + 1, Math.max(0, c - 1)])].slice(0, 3).sort((a, b) => a - b); return { prompt: <>누적합 후 <code>count[{v}]</code>는? (빈도 {freq[v]})</>, answers: [String(c)], options: opts.map(x => ({ id: String(x), label: String(x) })), hint: <>count[{v}] = count[{v - 1 < 0 ? 0 : v - 1}] + 빈도. 즉 {v} 이하인 값의 개수입니다.</>, explain: <>count[{v}] = {c}</> } })
    const count = [...cum], outs: number[] = []
    A.forEach((a, i) => { const pos = count[a] - 1; outs.push(pos); st.push({ prompt: <>i = {i}: A[{i}] = <b>{a}</b>를 넣을 output 칸을 누르세요. (지금 count[{a}] = {count[a]})</>, answers: [`o${pos}`], hint: <>output[count[A[i]] − 1] 자리입니다. 넣은 뒤 count[{a}]를 1 줄입니다.</>, explain: <>output[{count[a]} − 1 = {pos}] = {a}, count[{a}] → {count[a] - 1}</> }); count[a]-- })
    return { steps: st, freq, cum, outs }
  }, [A, max])
  return <Drill key={data.seed} title="카운팅 정렬 · 누적합 고르고 output 칸 누르기" goal="과제 코드 그대로 진행합니다: 빈도 세기 → 누적합 → A를 앞에서부터 꺼내 output에 배치." steps={steps} onNew={renew} newLabel="랜덤 배열" finish={<>결과: <code>[{[...A].sort((a, b) => a - b).join(', ')}]</code></>}>{d => {
    const placing = d.i - max, count = [...cum]
    A.slice(0, Math.max(0, placing)).forEach(a => count[a]--)
    const output: (number | null)[] = Array(A.length).fill(null)
    outs.slice(0, Math.max(0, placing)).forEach((p, k) => { output[p] = A[k] })
    return <div className="fr-stack">
      <Cells label="A" values={A} hi={placing >= 0 && placing < A.length ? [placing] : []} dim={placing > 0 ? A.map((_, k) => k).filter(k => k < placing) : []} />
      <Cells label="빈도" values={freq} />
      <Cells label="count (누적합 → 배치하면서 1씩 감소)" values={count.map((c, v) => placing < 0 && v >= d.i ? null : c)} hi={placing < 0 ? [d.i] : placing < A.length ? [A[placing]] : []} />
      <PickCells label="output — 넣을 칸을 누르세요" values={output} idPrefix="o" onPick={placing >= 0 && !d.done ? d.pick : undefined} cls={i => `o${i}` === d.wrong ? 'bad' : output[i] !== null ? 'ok' : undefined} />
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
    const st: DStep[] = chars.map(c => ({ prompt: <>시프트표에서 <code>{c === ' ' ? '␣' : c}</code>의 값은? (m = {m})</>, answers: [String(tbl[c])], options: Array.from({ length: m }, (_, k) => ({ id: String(k + 1), label: String(k + 1) })), hint: <>마지막 글자를 뺀 i = 0..{m - 2}에서 m − 1 − i. 같은 글자가 여러 번 나오면 <b>더 오른쪽</b>(작은 값)이 남습니다.</>, explain: <>표[{c === ' ' ? '␣' : c}] = {tbl[c]}</> }))
    st.push({ prompt: <>패턴(마지막 글자 제외)에 없는 글자의 이동 값은?</>, answers: [String(m)], options: Array.from({ length: m }, (_, k) => ({ id: String(k + 1), label: String(k + 1) })), hint: '표에 없는 글자는 패턴 전체 길이만큼 이동합니다.', explain: <>그 외 = m = {m}</> })
    const aligns: number[] = []
    let i = m - 1
    while (i <= n - 1) {
      const s = i - m + 1; let k = 0
      while (k < m && P[m - 1 - k] === T[i - k]) k++
      aligns.push(s)
      if (k === m) { st.push({ prompt: <>시작 위치 {s}에 맞춘 상태입니다. 다음 동작은? (다음 시작 위치를 텍스트에서 누르거나 버튼을 고르세요)</>, answers: ['found'], options: [{ id: 'found', label: `전부 일치 → ${s} 반환` }, { id: 'end', label: '끝까지 못 찾음 → -1' }], hint: '패턴 끝에서부터 왼쪽으로 한 글자씩 비교해 보세요.', explain: <>{m}글자 모두 일치 → {s} 반환</> }); break }
      const ch = T[i], shift = tbl[ch] ?? m, nextStart = s + shift
      st.push({ prompt: <>시작 위치 {s}에 맞춘 상태입니다. 다음 동작은? (다음 시작 위치를 텍스트에서 누르거나 버튼을 고르세요)</>, answers: [nextStart <= n - m ? `t${nextStart}` : 'end'], options: [{ id: 'found', label: '전부 일치 → 반환' }, { id: 'end', label: '더 이동하면 텍스트를 벗어남 → -1' }], hint: <>불일치가 어디서 났든, <b>패턴 끝 칸 아래의 텍스트 글자</b> T[{i}] = “{ch === ' ' ? '␣' : ch}”로 표를 찾습니다.</>, explain: <>{k ? `뒤에서 ${k}글자 일치 후 불일치. ` : '마지막 글자부터 불일치. '}T[{i}] = “{ch === ' ' ? '␣' : ch}” → {tbl[ch] !== undefined ? `표 값 ${shift}` : `표에 없음 → ${m}`}칸 이동{nextStart <= n - m ? ` → 시작 위치 ${nextStart}` : ' → 텍스트를 벗어나 -1'}</> })
      i += shift
    }
    return { steps: st, aligns, tbl }
  }, [T, P, m, n])
  const tableSteps = [...new Set(P.slice(0, m - 1))].length + 1
  return <>
    <Choice label="예제" value={key} onChange={setKey} options={(Object.keys(hsExamples) as HsKey[]).map(id => ({ id, label: hsExamples[id].name }))} />
    <Drill key={key} title="호스풀 · 시프트표 만들고 직접 밀어 보기" goal={<>먼저 시프트표를 채우고, 그다음 패턴을 어디로 옮길지 텍스트 칸을 눌러 정하세요. 텍스트 “{T}”, 패턴 “{P}”.</>} steps={steps}>{d => {
      const k = d.i - tableSteps, s = k >= 0 ? aligns[Math.min(k, aligns.length - 1)] : undefined
      return <div className="fr-hs">
        <div className="fr-hs-row">{[...T].map((c, j) => <button type="button" key={j} className={`fr-hs-cell ${`t${j}` === d.wrong ? 'bad' : ''} ${d.hinting && s !== undefined && j === s + m - 1 ? 'key' : ''} ${s !== undefined && j >= s && j < s + m ? 'under' : ''}`} disabled={k < 0 || d.done} onClick={() => d.pick(`t${j}`)} aria-label={`텍스트 ${j}번 ${c === ' ' ? '공백' : c}`}><b>{c === ' ' ? '␣' : c}</b><small>{j}</small></button>)}</div>
        {(() => { const chars = [...new Set(P.slice(0, m - 1))]; return <p className="fr-mini">시프트표: {chars.map((c, j) => <span key={c}><code>{c === ' ' ? '␣' : c}</code> {j < d.i ? tbl[c] : '?'} · </span>)}그 외 {d.i > chars.length ? m : '?'}</p> })()}
        {s !== undefined ? <div className="fr-hs-row">{[...T].map((_, j) => <span key={j} className="fr-hs-cell pat">{j >= s && j < s + m ? P[j - s] : ''}</span>)}</div> : <p className="fr-mini">패턴 {P} (m = {m}) · 시프트표부터 채웁니다.</p>}
      </div>
    }}</Drill>
  </>
}
