/* 기말 정리 시각화용 단계(trace) 생성기.
 * 손으로 적은 값 대신 과제·특강 코드와 같은 규칙으로 계산한다. (week11~14 과제, 2차 퀴즈 특강) */

export const INF = 9999

// ------------------------------------------------------------------ 5장 · 이진 트리
export type BT = { id: string; label: string; left?: BT; right?: BT }
const t = (label: string, left?: BT, right?: BT): BT => ({ id: label, label, left, right })
/** 2차 퀴즈 특강 트리: TNode(7, TNode(3, TNode(9), TNode(1, TNode(6))), TNode(5, TNode(2, None, TNode(4)), TNode(8))) */
export const quizTree = t('7', t('3', t('9'), t('1', t('6'))), t('5', t('2', undefined, t('4')), t('8')))

/** 모의고사에 나온 다른 트리들 */
export const tree2 = t('A', t('B', t('D'), t('E', t('G'), t('H'))), t('C', undefined, t('F', t('I'))))
export const tree3 = t('1', t('2', t('4', undefined, t('7')), t('5')), t('3', t('6', t('8'), t('9'))))

// ------------------------------------------------------------------ 5장 · 코드로 트리 만들기
export type BuildFrame = { text: string; created: string[]; span?: [number, number]; current?: string; line?: number }
/** root = TNode(...) 한 줄짜리 중첩 생성 코드와, 안쪽 TNode부터 실행되는 순서(= 후위 순서)를 만든다. */
export function nestedBuild(root: BT, quote: boolean) {
  const spans: Record<string, [number, number]> = {}
  const lit = (n: BT) => quote ? `'${n.label}'` : n.label
  const emit = (n: BT, at: number): string => {
    let out = `TNode(${lit(n)}`
    if (n.left || n.right) out += ', ' + (n.left ? emit(n.left, at + out.length + 2) : 'None')
    if (n.right) out += ', ' + emit(n.right, at + out.length + 2)
    out += ')'
    spans[n.id] = [at, at + out.length]
    return out
  }
  const prefix = 'root = '
  let code = prefix + emit(root, prefix.length)
  // 특강 코드처럼 루트의 왼쪽 인자 뒤에서 줄을 바꾼다
  if (root.left && root.right) {
    const cut = spans[root.left.id][1] + 1, pad = '\n' + ' '.repeat(prefix.length + 'TNode('.length + lit(root).length + 2)
    code = code.slice(0, cut) + pad.slice(0, 1) + pad.slice(1) + code.slice(cut + 1)
    const shift = pad.length - 1
    for (const id in spans) { const [a, b] = spans[id]; spans[id] = [a >= cut ? a + shift : a, b > cut ? b + shift : b] }
  }
  const frames: BuildFrame[] = [{ text: '파이썬은 함수를 부르기 전에 인자부터 계산합니다. 그래서 가장 바깥 TNode(루트)는 맨 마지막에 만들어지고, 가장 안쪽 TNode부터 만들어집니다.', created: [] }]
  const created: string[] = []
  const go = (n: BT) => {
    if (n.left) go(n.left)
    if (n.right) go(n.right)
    created.push(n.id)
    const kids = [n.left && `left = ${n.left.label}`, n.right && `right = ${n.right.label}`].filter(Boolean)
    frames.push({ text: `TNode(${lit(n)}${kids.length ? ', …' : ''}) 실행 → 노드 ${n.label} 생성${kids.length ? `, 이미 만들어진 자식을 연결: ${kids.join(', ')}` : ' (자식 없음: left = right = None)'}${!n.left && n.right ? '. 왼쪽 자리에 None을 써야 오른쪽 자식이 됩니다' : ''}`, created: [...created], span: spans[n.id], current: n.id })
  }
  go(root)
  frames.push({ text: `완성. 노드가 만들어진 순서 ${created.join(' → ')} 는 후위 순회 순서와 같습니다. 마지막에 만든 루트(${root.label})가 root 변수에 들어갑니다.`, created: [...created] })
  return { code, frames }
}

/** 노드를 먼저 모두 만들고 .left/.right 대입으로 연결하는 방식 */
export function linkBuild(root: BT, quote: boolean) {
  const lit = (n: BT) => quote ? `'${n.label}'` : n.label
  const name = (n: BT) => `n${n.label}`
  const all: BT[] = []; const q = [root]
  while (q.length) { const n = q.shift()!; all.push(n); if (n.left) q.push(n.left); if (n.right) q.push(n.right) }
  const lines: string[] = [], frames: BuildFrame[] = [{ text: '노드를 먼저 하나씩 만들고, 그다음 .left / .right에 대입해 연결하는 방식입니다.', created: [] }]
  const created: string[] = [], linked: string[] = []
  for (const n of all) { lines.push(`${name(n)} = TNode(${lit(n)})`); created.push(n.id); frames.push({ text: `${name(n)} = TNode(${lit(n)}) → 노드 ${n.label}만 생성. 아직 아무것과도 연결되지 않았습니다.`, created: [...created], current: n.id, line: lines.length - 1 }) }
  for (const n of all) for (const side of ['left', 'right'] as const) { const c = n[side]; if (!c) continue; lines.push(`${name(n)}.${side} = ${name(c)}`); linked.push(c.id); frames.push({ text: `${name(n)}.${side} = ${name(c)} → ${n.label}의 ${side === 'left' ? '왼쪽' : '오른쪽'} 자식이 ${c.label}`, created: [...created, ...linked.map(id => `link:${id}`)], current: c.id, line: lines.length - 1 }) }
  lines.push(`root = ${name(root)}`)
  frames.push({ text: `root = ${name(root)} → 위 중첩 방식과 똑같은 트리입니다.`, created: [...created, ...linked.map(id => `link:${id}`)], line: lines.length - 1 })
  return { code: lines.join('\n'), frames }
}

export type TraversalMode = 'pre' | 'in' | 'post' | 'level'
export type TraversalFrame = { text: string; current?: string; printed: string[]; stack: string[]; queue?: string[] }

export function traversalFrames(root: BT, mode: TraversalMode): TraversalFrame[] {
  const frames: TraversalFrame[] = [{ text: mode === 'level' ? '루트를 큐에 넣고 시작합니다.' : '루트에서 함수를 호출하며 시작합니다. 출력은 아직 없습니다.', printed: [], stack: [], queue: mode === 'level' ? [root.label] : undefined }]
  const printed: string[] = []
  if (mode === 'level') {
    const queue = [root]
    while (queue.length) {
      const node = queue.shift()!
      printed.push(node.label)
      const added = [node.left, node.right].filter((child): child is BT => !!child)
      queue.push(...added)
      frames.push({ text: `큐 앞의 ${node.label}을 꺼내 출력하고, 자식 ${added.map(c => c.label).join(', ') || '없음'}을 큐 뒤에 넣습니다.`, current: node.id, printed: [...printed], stack: [], queue: queue.map(q => q.label) })
    }
    return frames
  }
  const why = { pre: '들어오자마자(왼쪽 가기 전) 출력', in: '왼쪽 서브트리를 다 끝내고 출력', post: '왼쪽·오른쪽을 모두 끝내고 출력' }[mode]
  const go = (node: BT | undefined, stack: string[]) => {
    if (!node) return
    const path = [...stack, node.label]
    const emit = () => { printed.push(node.label); frames.push({ text: `${node.label} 출력 · ${why}`, current: node.id, printed: [...printed], stack: path }) }
    if (mode === 'pre') emit()
    go(node.left, path)
    if (mode === 'in') emit()
    go(node.right, path)
    if (mode === 'post') emit()
  }
  go(root, [])
  return frames
}

export type HeightFrame = { text: string; current?: string; heights: Record<string, number> }
export function heightFrames(root: BT): HeightFrame[] {
  const heights: Record<string, number> = {}
  const frames: HeightFrame[] = [{ text: 'calc_height는 후위 순회처럼 자식의 높이를 먼저 구한 뒤 자기 높이를 계산합니다. None(빈 자식)은 0을 반환합니다.', heights: {} }]
  const go = (node?: BT): number => {
    if (!node) return 0
    const l = go(node.left), r = go(node.right)
    heights[node.id] = Math.max(l, r) + 1
    frames.push({ text: `노드 ${node.label}: 왼쪽 ${l}, 오른쪽 ${r} → max(${l}, ${r}) + 1 = ${heights[node.id]}`, current: node.id, heights: { ...heights } })
    return heights[node.id]
  }
  const h = go(root)
  frames.push({ text: `루트가 반환한 값이 트리의 높이입니다. 출력: 트리의 높이 = ${h}`, current: root.id, heights: { ...heights } })
  return frames
}

// ------------------------------------------------------------------ 5장 · 블루레이 (결정 문제 + 이진 탐색)
export type BlurayFrame = { text: string; lo: number; hi: number; mid?: number; groups?: number[][]; count?: number; ok?: boolean }
export function blurayFrames(lessons: number[], m: number): BlurayFrame[] {
  const split = (size: number) => {
    const groups: number[][] = [[]]; let cur = 0
    for (const x of lessons) { if (cur + x > size) { groups.push([]); cur = 0 } groups[groups.length - 1].push(x); cur += x }
    return groups
  }
  let lo = Math.max(...lessons), hi = lessons.reduce((a, b) => a + b, 0)
  const frames: BlurayFrame[] = [{ text: `답의 범위: 최소 lo = 가장 긴 강의 ${lo} (그보다 작으면 그 강의가 안 들어감), 최대 hi = 전체 합 ${hi} (한 장에 다 담기).`, lo, hi }]
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2), groups = split(mid), ok = groups.length <= m
    frames.push({ text: `mid = (${lo}+${hi})//2 = ${mid}. 크기 ${mid}로 앞에서부터 채우면 ${groups.length}장 → ${ok ? `${m}장 이하라 가능 · 더 작게 해 보기: hi = ${mid - 1}` : `${m}장 초과라 불가능 · 더 크게: lo = ${mid + 1}`}`, lo, hi, mid, groups, count: groups.length, ok })
    if (ok) hi = mid - 1; else lo = mid + 1
  }
  frames.push({ text: `lo(${lo}) > hi(${hi})가 되어 종료. 정답은 lo = ${lo} (가능했던 가장 작은 크기).`, lo, hi, groups: split(lo), count: split(lo).length, ok: true, mid: lo })
  return frames
}

// ------------------------------------------------------------------ 6장 · 카운팅 정렬 (과제 코드: 앞에서부터 배치)
export type CountingFrame = { text: string; phase: 0 | 1 | 2 | 3; a?: number; count: number[]; countHi?: number; output: (number | null)[]; outHi?: number }
export function countingFrames(A: number[], maxVal: number): CountingFrame[] {
  const count = Array(maxVal).fill(0), output: (number | null)[] = Array(A.length).fill(null)
  const frames: CountingFrame[] = [{ text: `count = [0] * ${maxVal}, output = [0] * ${A.length} 로 시작합니다.`, phase: 0, count: [...count], output: [...output] }]
  A.forEach((v, i) => { count[v]++; frames.push({ text: `① 빈도 세기: A[${i}] = ${v} → count[${v}] += 1 → ${count[v]}`, phase: 1, a: i, count: [...count], countHi: v, output: [...output] }) })
  for (let i = 1; i < maxVal; i++) { count[i] += count[i - 1]; frames.push({ text: `② 누적합: count[${i}] += count[${i - 1}] → ${count[i]}  (값 ${i} 이하가 ${count[i]}개 = ${i}가 들어갈 마지막 자리 번호)`, phase: 2, count: [...count], countHi: i, output: [...output] }) }
  frames.push({ text: `print("count :", count) → count : [${count.join(', ')}]  ← 시험에 나오는 출력은 누적합 배열입니다.`, phase: 2, count: [...count], output: [...output] })
  A.forEach((v, i) => { const at = count[v] - 1; output[at] = v; count[v]--; frames.push({ text: `③ 배치: A[${i}] = ${v} → output[count[${v}] − 1] = output[${at}] = ${v}, 그다음 count[${v}]를 1 줄여 ${count[v]}`, phase: 3, a: i, count: [...count], countHi: v, output: [...output], outHi: at }) })
  frames.push({ text: `완료: [${output.join(', ')}]`, phase: 3, count: [...count], output: [...output] })
  return frames
}

// ------------------------------------------------------------------ 6장 · 호스풀
export function shiftTable(P: string) { const m = P.length, tbl: Record<string, number> = {}; for (let i = 0; i < m - 1; i++) tbl[P[i]] = m - 1 - i; return tbl }
export type HorspoolFrame = { text: string; phase: 'table' | 'search'; tbl: Record<string, number>; tableI?: number; s?: number; k?: number; found?: boolean; shift?: number; compares: number }
export function horspoolFrames(T: string, P: string): HorspoolFrame[] {
  const m = P.length, n = T.length, tbl: Record<string, number> = {}
  const frames: HorspoolFrame[] = [{ text: `시프트표: 모든 문자 기본값 m = ${m}. 패턴의 마지막 글자를 뺀 P[0..${m - 2}]만 왼쪽부터 덮어씁니다.`, phase: 'table', tbl: {}, compares: 0 }]
  for (let i = 0; i < m - 1; i++) { tbl[P[i]] = m - 1 - i; frames.push({ text: `i = ${i}: '${P[i]}' → m − 1 − i = ${m - 1 - i}${Object.keys(tbl).length && P.slice(0, i).includes(P[i]) ? ' (같은 글자가 다시 나오면 더 작은 값으로 덮어씀)' : ''}`, phase: 'table', tbl: { ...tbl }, tableI: i, compares: 0 }) }
  let i = m - 1, compares = 0
  while (i <= n - 1) {
    let k = 0
    while (k <= m - 1 && P[m - 1 - k] === T[i - k]) { k++; compares++ }
    if (k < m) compares++
    const s = i - m + 1
    if (k === m) { frames.push({ text: `시작 ${s}: 오른쪽 끝부터 ${m}글자 모두 일치 → 반환값 ${s}`, phase: 'search', tbl: { ...tbl }, s, k, found: true, compares }); return frames }
    const c = T[i], shift = tbl[c] ?? m
    frames.push({ text: `시작 ${s}: 오른쪽부터 ${k}글자 일치 후 불일치. 이동 칸 수는 불일치 글자가 아니라 패턴 끝 칸 아래 텍스트 글자 T[${i}] = '${c}'로 정합니다 → 표[${c}] = ${shift}${c in tbl ? '' : ' (표에 없음 = m)'}.`, phase: 'search', tbl: { ...tbl }, s, k, shift, compares })
    i += shift
  }
  frames.push({ text: `i가 텍스트 끝을 넘어 종료 → 반환값 -1`, phase: 'search', tbl: { ...tbl }, compares })
  return frames
}

// ------------------------------------------------------------------ 7장 · 피보나치 호출 트리
export type CallNode = { id: string; n: number; children: CallNode[]; memoHit?: boolean; order: number }
export function fibCallTree(n: number, memo: boolean) {
  let order = 0; const seen = new Set<number>()
  const go = (k: number, path: string): CallNode => {
    const node: CallNode = { id: path, n: k, children: [], order: order++ }
    if (memo && seen.has(k)) { node.memoHit = true; return node }
    if (k >= 2) node.children = [go(k - 1, path + 'L'), go(k - 2, path + 'R')]
    seen.add(k)
    return node
  }
  return go(n, 'r')
}

// ------------------------------------------------------------------ 7장 · 표 채우기 (이항계수 / 배낭 / LCS)
export type TableFrame = { text: string; table: (number | null)[][]; cur?: [number, number]; deps?: [number, number][]; path?: [number, number][]; pick?: [number, number][] }

export function binomialFrames(n: number, k: number): TableFrame[] {
  const C: (number | null)[][] = Array.from({ length: n + 1 }, () => Array(k + 1).fill(null))
  const frames: TableFrame[] = [{ text: `C = (n+1) × (k+1) 표. i행에서는 0 ~ min(i, k) 열까지만 채웁니다.`, table: C.map(r => [...r]) }]
  for (let i = 0; i <= n; i++) for (let j = 0; j <= Math.min(i, k); j++) {
    if (j === 0 || j === i) { C[i][j] = 1; frames.push({ text: `C[${i}][${j}] = 1 (j == 0 또는 j == i, 기반 상황)`, table: C.map(r => [...r]), cur: [i, j] }) }
    else { C[i][j] = C[i - 1][j - 1]! + C[i - 1][j]!; frames.push({ text: `C[${i}][${j}] = 윗줄 왼쪽 C[${i - 1}][${j - 1}] + 윗줄 C[${i - 1}][${j}] = ${C[i - 1][j - 1]} + ${C[i - 1][j]} = ${C[i][j]}`, table: C.map(r => [...r]), cur: [i, j], deps: [[i - 1, j - 1], [i - 1, j]] }) }
  }
  return frames
}

export function knapsackFrames(items: [number, number][], W: number): TableFrame[] {
  const n = items.length, A: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) => Array(W + 1).fill(i === 0 ? 0 : null))
  const frames: TableFrame[] = [{ text: `A[i][c] = 물건 1~i만 고려하고 용량이 c일 때 최대 가치. 0행(물건 없음)은 모두 0입니다.`, table: A.map(r => [...r]) }]
  for (let i = 1; i <= n; i++) {
    const [w, v] = items[i - 1]
    for (let c = 0; c <= W; c++) {
      const up = A[i - 1][c]!
      if (w > c) { A[i][c] = up; frames.push({ text: `[${i}번: 무게 ${w}, 가치 ${v}] 용량 ${c} < 무게 ${w} → 못 넣음. 바로 위 칸 그대로: ${up}`, table: A.map(r => [...r]), cur: [i, c], deps: [[i - 1, c]] }) }
      else { const take = v + A[i - 1][c - w]!; A[i][c] = Math.max(up, take); frames.push({ text: `[${i}번: 무게 ${w}, 가치 ${v}] 용량 ${c}: 안 넣기 = 위 ${up}, 넣기 = ${v} + A[${i - 1}][${c - w}](${A[i - 1][c - w]}) = ${take} → max = ${A[i][c]}`, table: A.map(r => [...r]), cur: [i, c], deps: [[i - 1, c], [i - 1, c - w]] }) }
    }
  }
  const path: [number, number][] = [], pick: [number, number][] = []; let c = W
  for (let i = n; i >= 1; i--) {
    path.push([i, c])
    if (A[i][c] !== A[i - 1][c]) { pick.push([i, c]); frames.push({ text: `역추적: A[${i}][${c}] = ${A[i][c]} ≠ 위 칸 ${A[i - 1][c]} → ${i}번 물건을 넣었다. 용량 ${c} − ${items[i - 1][0]} = ${c - items[i - 1][0]}로 이동`, table: A.map(r => [...r]), cur: [i, c], path: [...path], pick: [...pick] }); c -= items[i - 1][0] }
    else frames.push({ text: `역추적: A[${i}][${c}] = 위 칸과 같음 → ${i}번은 넣지 않았다. 바로 위로`, table: A.map(r => [...r]), cur: [i, c], path: [...path], pick: [...pick] })
  }
  frames.push({ text: `최대 가치 ${A[n][W]}, 선택한 물건: ${pick.map(([i]) => `${i}번`).reverse().join(', ')}`, table: A.map(r => [...r]), path: [...path], pick: [...pick] })
  return frames
}

export function lcsFrames(X: string, Y: string): TableFrame[] {
  const m = X.length, n = Y.length, L: (number | null)[][] = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i === 0 || j === 0 ? 0 : null))
  const show = (c: string) => c === ' ' ? '␣' : c
  const frames: TableFrame[] = [{ text: `L[i][j] = X의 앞 i글자와 Y의 앞 j글자의 LCS 길이. 0행·0열은 0.`, table: L.map(r => [...r]) }]
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    if (X[i - 1] === Y[j - 1]) { L[i][j] = L[i - 1][j - 1]! + 1; frames.push({ text: `X[${i - 1}] = '${show(X[i - 1])}' == Y[${j - 1}] = '${show(Y[j - 1])}' → 대각선 왼쪽 위 + 1 = ${L[i][j]}`, table: L.map(r => [...r]), cur: [i, j], deps: [[i - 1, j - 1]] }) }
    else { L[i][j] = Math.max(L[i - 1][j]!, L[i][j - 1]!); frames.push({ text: `'${show(X[i - 1])}' ≠ '${show(Y[j - 1])}' → max(위 ${L[i - 1][j]}, 왼쪽 ${L[i][j - 1]}) = ${L[i][j]}`, table: L.map(r => [...r]), cur: [i, j], deps: [[i - 1, j], [i, j - 1]] }) }
  }
  let i = m, j = n, s = ''; const path: [number, number][] = [], pick: [number, number][] = []
  while (i > 0 && j > 0) {
    const v = L[i][j]!; path.push([i, j])
    if (v > L[i][j - 1]! && v > L[i - 1][j]! && v > L[i - 1][j - 1]!) { s = X[i - 1] + s; pick.push([i, j]); frames.push({ text: `역추적 (${i},${j}): 왼쪽·위·대각선보다 모두 큼 → '${show(X[i - 1])}'를 LCS 앞에 붙이고 대각선으로. 현재 "${s}"`, table: L.map(r => [...r]), cur: [i, j], path: [...path], pick: [...pick] }); i--; j-- }
    else if (v === L[i][j - 1] && v > L[i - 1][j]!) { frames.push({ text: `역추적 (${i},${j}): 왼쪽과 같고 위보다 큼 → 왼쪽으로`, table: L.map(r => [...r]), cur: [i, j], path: [...path], pick: [...pick] }); j-- }
    else { frames.push({ text: `역추적 (${i},${j}): 그 밖의 경우 → 위로`, table: L.map(r => [...r]), cur: [i, j], path: [...path], pick: [...pick] }); i-- }
  }
  frames.push({ text: `print(L[m][n]) → ${L[m][n]}, print(s) → "${s}"`, table: L.map(r => [...r]), path: [...path], pick: [...pick] })
  return frames
}

// ------------------------------------------------------------------ 7장 · Floyd
export type FloydFrame = { text: string; D: number[][]; k: number; changed: string[] }
export function floydFrames(W: number[][], names: string[]): FloydFrame[] {
  const D = W.map(r => [...r]), n = D.length
  const frames: FloydFrame[] = [{ text: 'D⁻¹ = 가중치 행렬 그대로 (경유 정점 없음).', D: D.map(r => [...r]), k: -1, changed: [] }]
  for (let k = 0; k < n; k++) {
    const changed: string[] = [], notes: string[] = []
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) { notes.push(`${names[i]}→${names[j]}: ${D[i][j] >= INF ? '∞' : D[i][j]} → ${D[i][k]}+${D[k][j]} = ${D[i][k] + D[k][j]}`); D[i][j] = D[i][k] + D[k][j]; changed.push(`${i},${j}`) }
    frames.push({ text: `k = ${names[k]} 경유 허용: D[i][${names[k]}] + D[${names[k]}][j] < D[i][j] 이면 갱신. ${changed.length ? `${changed.length}칸 갱신 — ${notes.slice(0, 4).join(' · ')}${notes.length > 4 ? ' …' : ''}` : '갱신 없음'}`, D: D.map(r => [...r]), k, changed })
  }
  return frames
}

// ------------------------------------------------------------------ 8장 · 탐욕
export function greedyCoins(coins: number[], V: number) { const used: [number, number][] = []; for (const c of coins) { const k = Math.floor(V / c); if (k) used.push([c, k]); V -= k * c } return used }
export function dpCoins(coins: number[], V: number) {
  const C = [0, ...Array(V).fill(Infinity)], last = Array(V + 1).fill(0)
  for (let v = 1; v <= V; v++) for (const c of coins) if (c <= v && C[v - c] + 1 < C[v]) { C[v] = C[v - c] + 1; last[v] = c }
  const used = new Map<number, number>(); for (let v = V; v > 0; v -= last[v]) used.set(last[v], (used.get(last[v]) ?? 0) + 1)
  return [...used.entries()].sort((a, b) => b[0] - a[0])
}

export type FracFrame = { text: string; order: string[]; taken: Record<string, number>; left: number; total: number; cur?: string }
export function fractionalFrames(obj: [string, number, number][], W: number): FracFrame[] {
  const sorted = [...obj].sort((a, b) => b[2] / b[1] - a[2] / a[1]), taken: Record<string, number> = {}
  let left = W, total = 0
  const frames: FracFrame[] = [{ text: `단위 무게당 가치(가치/무게) 내림차순으로 정렬: ${sorted.map(o => `${o[0]} ${+(o[2] / o[1]).toFixed(2)}`).join(' > ')}`, order: sorted.map(o => o[0]), taken: {}, left, total }]
  for (const [name, w, v] of sorted) {
    if (left <= 0) { frames.push({ text: `배낭이 가득 차서 ${name}부터는 넣지 않습니다.`, order: sorted.map(o => o[0]), taken: { ...taken }, left, total, cur: name }); break }
    if (w <= left) { taken[name] = 1; left -= w; total += v; frames.push({ text: `${name}(무게 ${w}, 가치 ${v}) 통째로 넣음 → 남은 용량 ${left}, 가치 합 ${total}`, order: sorted.map(o => o[0]), taken: { ...taken }, left, total, cur: name }) }
    else { const f = left / w; taken[name] = f; total += v * f; frames.push({ text: `${name}는 ${w}만큼 안 들어감 → 남은 ${left} / ${w} = ${+f.toFixed(3)}만큼 잘라 넣음 → 가치 ${v} × ${+f.toFixed(3)} = ${+(v * f).toFixed(2)}, 합 ${+total.toFixed(2)}`, order: sorted.map(o => o[0]), taken: { ...taken }, left: 0, total, cur: name }); left = 0 }
  }
  return frames
}

export type Edge = { a: number; b: number; w: number }
export type PrimFrame = { text: string; dist: number[]; selected: boolean[]; parent: number[]; u?: number; printed: string[]; phase: 'pick' | 'update' | 'init' | 'done'; updated?: number[] }
export function primFrames(names: string[], edges: Edge[]): PrimFrame[] {
  const n = names.length, adj: (number | null)[][] = Array.from({ length: n }, () => Array(n).fill(null))
  edges.forEach(({ a, b, w }) => { adj[a][b] = w; adj[b][a] = w })
  const dist = Array(n).fill(INF), selected = Array(n).fill(false), parent = Array(n).fill(-1), printed: string[] = []
  dist[0] = 0; let total = 0
  const frames: PrimFrame[] = [{ text: `dist = [INF] * ${n}, dist[0] = 0 (시작 정점 ${names[0]}). dist[v] = 지금까지 만든 트리에서 v로 가는 가장 싼 간선 하나의 비용.`, dist: [...dist], selected: [...selected], parent: [...parent], printed: [], phase: 'init' }]
  for (let i = 0; i < n; i++) {
    let u = -1, best = INF; for (let v = 0; v < n; v++) if (!selected[v] && dist[v] < best) { best = dist[v]; u = v }
    selected[u] = true; total += dist[u]
    printed.push(`${names[u]} : [${dist.join(', ')}]`)
    frames.push({ text: `미선택 중 dist 최소인 ${names[u]}(${dist[u]}) 선택 → 총비용 ${total}. 출력은 갱신하기 전의 dist입니다.`, dist: [...dist], selected: [...selected], parent: [...parent], u, printed: [...printed], phase: 'pick' })
    const updated: number[] = []
    for (let v = 0; v < n; v++) if (!selected[v] && adj[u][v] !== null && adj[u][v]! < dist[v]) { dist[v] = adj[u][v]!; parent[v] = u; updated.push(v) }
    if (i < n - 1) frames.push({ text: updated.length ? `${names[u]}에서 나가는 간선으로 ${updated.map(v => `${names[v]}: ${dist[v]}`).join(', ')} 로 줄어듦 (간선 하나의 비용이지 시작점까지의 거리가 아님!)` : `${names[u]}에서 더 싼 간선이 없음`, dist: [...dist], selected: [...selected], parent: [...parent], u, printed: [...printed], phase: 'update', updated })
  }
  frames.push({ text: `MST 완성 · 총 비용 ${total}. 간선: ${parent.map((p, v) => p >= 0 ? `${names[p]}-${names[v]}(${adj[p][v]})` : '').filter(Boolean).join(', ')}`, dist: [...dist], selected: [...selected], parent: [...parent], printed: [...printed], phase: 'done' })
  return frames
}

export type KruskalFrame = { text: string; idx: number; accepted: number[]; rejected: number[]; parent: number[]; printed: string[]; total: number; sorted: Edge[] }
export function kruskalFrames(n: number, edges: Edge[]): KruskalFrame[] {
  const sorted = [...edges].sort((x, y) => x.w - y.w || x.a - y.a || x.b - y.b), parent = Array.from({ length: n + 1 }, (_, i) => i)
  const find = (x: number): number => { if (parent[x] !== x) parent[x] = find(parent[x]); return parent[x] }
  const accepted: number[] = [], rejected: number[] = [], printed: string[] = []; let total = 0
  const frames: KruskalFrame[] = [{ text: `간선을 비용 오름차순으로 정렬하고, parent = [0, 1, …, ${n}] (각자 자기 자신이 대표)로 시작합니다.`, idx: -1, accepted: [], rejected: [], parent: [...parent], printed: [], total, sorted }]
  sorted.forEach((e, idx) => {
    const ra = find(e.a), rb = find(e.b)
    let text
    if (ra !== rb) { const [p, c] = ra < rb ? [ra, rb] : [rb, ra]; parent[c] = p; accepted.push(idx); total += e.w; text = `(${e.a},${e.b}) 비용 ${e.w}: 대표 ${ra} ≠ ${rb} → 선택. 번호가 작은 ${p}를 부모로: parent[${c}] = ${p}` }
    else { rejected.push(idx); text = `(${e.a},${e.b}) 비용 ${e.w}: 대표가 둘 다 ${ra} → 이미 연결됨, 넣으면 사이클 → 버림` }
    printed.push(`${e.a} ${e.b} [${parent.join(', ')}]`)
    frames.push({ text: `${text}. (find는 경로 압축으로 parent를 바로 루트로 바꿀 수 있음)`, idx, accepted: [...accepted], rejected: [...rejected], parent: [...parent], printed: [...printed], total, sorted })
  })
  frames.push({ text: `MST 총 비용 = ${total} (선택한 간선 ${accepted.length}개 = 정점 수 − 1)`, idx: sorted.length, accepted: [...accepted], rejected: [...rejected], parent: [...parent], printed: [...printed], total, sorted })
  return frames
}

export type DijkstraFrame = { text: string; dist: number[]; found: boolean[]; path: number[]; u?: number; printed: string[]; updated?: number[] }
export function dijkstraFrames(names: string[], adj: number[][], start: number): DijkstraFrame[] {
  const n = names.length, dist = [...adj[start]], path = Array(n).fill(start), found = Array(n).fill(false), printed: string[] = []
  dist[start] = 0; found[start] = true
  const frames: DijkstraFrame[] = [{ text: `dist = adj[${names[start]}] (시작점에서 바로 가는 거리), found[${names[start]}] = True.`, dist: [...dist], found: [...found], path: [...path], printed: [] }]
  for (let i = 0; i < n - 1; i++) {
    printed.push(`Step${String(i + 1).padStart(2)}: [${dist.join(', ')}]`)
    let u = -1, best = INF; for (let v = 0; v < n; v++) if (!found[v] && dist[v] < best) { best = dist[v]; u = v }
    found[u] = true
    const updated: number[] = []
    for (let w = 0; w < n; w++) if (!found[w] && dist[u] + adj[u][w] < dist[w]) { dist[w] = dist[u] + adj[u][w]; path[w] = u; updated.push(w) }
    frames.push({ text: `Step ${i + 1}: 출력 후, 미확정 중 최소 ${names[u]}(${best}) 확정. ${updated.length ? `${names[u]}를 거치면 더 짧음 → ${updated.map(w => `${names[w]} = ${dist[u]}+${adj[u][w]} = ${dist[w]}`).join(', ')}` : '갱신 없음'}`, dist: [...dist], found: [...found], path: [...path], u, printed: [...printed], updated })
  }
  frames.push({ text: `최종 dist = [${dist.join(', ')}] · 시작점부터의 "누적" 최단 거리입니다 (Prim의 dist와 다름).`, dist: [...dist], found: [...found], path: [...path], printed: [...printed] })
  return frames
}

export type HNode = { id: string; w: number; label?: string; left?: HNode; right?: HNode }
export type HuffmanFrame = { text: string; forest: HNode[]; merged?: string }
export function huffmanFrames(freq: [string, number][]): { frames: HuffmanFrame[]; root: HNode; codes: Record<string, string> } {
  let tick = 0
  let heap: (HNode & { tick: number })[] = freq.map(([c, f]) => ({ id: c, w: f, label: c, tick: tick++ }))
  const sortHeap = () => heap.sort((a, b) => a.w - b.w || a.tick - b.tick)
  sortHeap()
  const frames: HuffmanFrame[] = [{ text: `빈도를 우선순위 큐(최소 힙)에 넣습니다: ${heap.map(h => `${h.label}:${h.w}`).join(', ')}`, forest: [...heap] }]
  while (heap.length > 1) {
    const [a, b] = heap; heap = heap.slice(2)
    const node = { id: `n${tick}`, w: a.w + b.w, left: a, right: b, tick: tick++ }
    heap.push(node); sortHeap()
    frames.push({ text: `가장 작은 두 개 ${a.label ?? a.w}(${a.w}) + ${b.label ?? b.w}(${b.w}) = ${node.w} 로 합쳐 다시 넣음 → 큐: ${heap.map(h => h.label ? `${h.label}:${h.w}` : h.w).join(', ')}`, forest: [...heap], merged: node.id })
  }
  const codes: Record<string, string> = {}
  const walk = (h: HNode, code: string) => { if (h.label) codes[h.label] = code || '0'; if (h.left) walk(h.left, code + '0'); if (h.right) walk(h.right, code + '1') }
  walk(heap[0], '')
  const bits = freq.reduce((s, [c, f]) => s + f * codes[c].length, 0)
  frames.push({ text: `완성. 왼쪽 0 · 오른쪽 1. 코드 길이 = 깊이: ${freq.map(([c]) => `${c}=${codes[c]}`).join(', ')} · 전체 비트 수 = Σ 빈도×길이 = ${bits}`, forest: [heap[0]] })
  return { frames, root: heap[0], codes }
}

// ------------------------------------------------------------------ 9장 · 부분집합 합 (week14 p2와 같은 코드)
export type TreeRow = { depth: number; label: string; detail: string; status: 'expand' | 'solution' | 'cut' | 'leaf' }
export function subsetSumRows(S: number[], M: number): TreeRow[] {
  const rows: TreeRow[] = []
  const go = (level: number, sol: number[], remaining: number, depth: number) => {
    const sum = sol.reduce((a, b) => a + b, 0), label = `[${sol.join(', ')}]`
    if (sum === M) { rows.push({ depth, label, detail: `합 ${sum} = M → 해 출력`, status: 'solution' }); return }
    if (sum > M) { rows.push({ depth, label, detail: `합 ${sum} > M ${M} → 가지치기`, status: 'cut' }); return }
    if (remaining + sum < M) { rows.push({ depth, label, detail: `합 ${sum} + 남은 합 ${remaining} = ${sum + remaining} < M → 가지치기`, status: 'cut' }); return }
    rows.push({ depth, label, detail: `합 ${sum}, 남은 합 ${remaining} → 계속`, status: level >= S.length ? 'leaf' : 'expand' })
    for (let i = level; i < S.length; i++) go(i + 1, [...sol, S[i]], remaining - S[i], depth + 1)
  }
  go(0, [], S.reduce((a, b) => a + b, 0), 0)
  return rows
}

// ------------------------------------------------------------------ 9장 · N-Queen (week14 p4: 위쪽 행만 검사)
export type QueenFrame = { text: string; queens: number[]; tryAt?: [number, number]; ok?: boolean; attacker?: [number, number]; solution?: boolean; solutions: number; calls: number }
export function nQueenFrames(N: number): QueenFrame[] {
  const queens: number[] = [], frames: QueenFrame[] = []; let solutions = 0, calls = 0
  const attackerOf = (x: number, y: number): [number, number] | undefined => { for (let r = 0; r < y; r++) { const c = queens[r]; if (c === x || Math.abs(c - x) === y - r) return [r, c] } }
  const go = (y: number) => {
    calls++
    if (y === N) { solutions++; frames.push({ text: `${N}개 모두 배치 → 해 #${solutions} 출력 후 되돌아가 다른 경우를 계속 찾습니다.`, queens: [...queens], solution: true, solutions, calls }); return }
    for (let x = 0; x < N; x++) {
      const att = attackerOf(x, y)
      if (att) { frames.push({ text: `${y}행 ${x}열 시도 → (${att[0]}행 ${att[1]}열) 퀸과 ${att[1] === x ? '같은 열' : '같은 대각선'} → 불가`, queens: [...queens], tryAt: [y, x], ok: false, attacker: att, solutions, calls }); continue }
      queens.push(x)
      frames.push({ text: `${y}행 ${x}열에 퀸 놓기 → 다음 행 ${y + 1} 호출`, queens: [...queens], tryAt: [y, x], ok: true, solutions, calls })
      go(y + 1)
      queens.pop()
      frames.push({ text: `${y}행 ${x}열 퀸 치우기 (백트래킹) → 같은 행의 다음 열 시도`, queens: [...queens], solutions, calls })
    }
  }
  frames.push({ text: `0행부터 한 행에 퀸 하나씩. isSafe는 위쪽 행만(같은 열, 왼쪽 위 대각선, 오른쪽 위 대각선) 검사합니다.`, queens: [], solutions: 0, calls: 0 })
  go(0)
  frames.push({ text: `탐색 종료: 해 ${solutions}개, solve 호출 ${calls}번 (완전 탐색 N^N = ${N ** N}).`, queens: [], solutions, calls })
  return frames
}

// ------------------------------------------------------------------ 9장 · 분기 한정 0-1 배낭 (week14 p5와 같은 규칙)
export type BnbRow = { depth: number; label: string; detail: string; status: 'visit' | 'cut' | 'skip' | 'best' | 'leaf' }
export function bnbRows(obj: [number, number, string][], W: number) {
  const rows: BnbRow[] = []; let nodes = 0, bestSet: string[] = []
  const bound = (level: number, weight: number, profit: number) => weight > W ? 0 : profit + obj.slice(level + 1).reduce((s, o) => s + o[1], 0)
  const go = (level: number, weight: number, profit: number, mx: number, taken: string[], depth: number, label: string): number => {
    nodes++
    if (level === obj.length) { rows.push({ depth, label, detail: `노드 #${nodes} · 마지막 물건까지 결정 (무게 ${+weight.toFixed(1)}, 가치 ${profit})`, status: 'leaf' }); return mx }
    rows.push({ depth, label, detail: `노드 #${nodes} · 무게 ${+weight.toFixed(1)}, 가치 ${profit}, maxProfit ${mx}`, status: 'visit' })
    const [w0, p0, name] = obj[level], w = +(weight + w0).toFixed(2), p = profit + p0
    if (w <= W) {
      if (p > mx) { mx = p; bestSet = [...taken, name] }
      const b = bound(level, w, p)
      if (b >= mx) mx = go(level + 1, w, p, mx, [...taken, name], depth + 1, `${name} 넣기`)
      else rows.push({ depth: depth + 1, label: `${name} 넣기`, detail: `한계 ${b} < maxProfit ${mx} → 가지치기`, status: 'cut' })
    } else rows.push({ depth: depth + 1, label: `${name} 넣기`, detail: `무게 ${w} > 용량 ${W} → 넣을 수 없음`, status: 'skip' })
    const b = bound(level, weight, profit)
    if (b >= mx) mx = go(level + 1, weight, profit, mx, taken, depth + 1, `${name} 빼기`)
    else rows.push({ depth: depth + 1, label: `${name} 빼기`, detail: `한계 ${profit} + 남은 가치 합 = ${b} < maxProfit ${mx} → 가지치기`, status: 'cut' })
    return mx
  }
  const best = go(0, 0, 0, 0, [], 0, '시작 (아무것도 결정 안 함)')
  return { rows, best, nodes, bestSet }
}
