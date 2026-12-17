import type { BT } from './traces'

/* 순회 문제의 판단 근거: “직전에 x를 출력했다 → 코드의 다음 줄은 무엇인가 → 그래서 n”을 트리 모양에서 만들어 낸다. */
export type Mode = 'pre' | 'in' | 'post' | 'level'
const all = (n?: BT): BT[] => n ? [n, ...all(n.left), ...all(n.right)] : []
const names = (ns: BT[]) => ns.map(n => n.label).join(', ')
const arrow = (ns: BT[]) => ns.map(n => n.label).join(' → ')

/** order[k]가 다음에 출력되는 이유 */
export function traversalWhy(root: BT, mode: Mode, order: BT[], k: number): string[] {
  const n = order[k], x = order[k - 1], nodes = all(root)
  const parent = (c: BT) => nodes.find(p => p.left === c || p.right === c)
  if (mode === 'level') {
    const q = [root]; for (let i = 0; i < k; i++) { const p = q.shift()!; if (p.left) q.push(p.left); if (p.right) q.push(p.right) }
    const before = names(q), kids = [n.left, n.right].filter((c): c is BT => !!c); q.shift(); q.push(...kids)
    return [`지금 큐(줄)는 [${before}]. 맨 앞은 ${n.label}.`, `queue.pop(0)으로 ${n.label}을(를) 꺼내 바로 출력.`, kids.length ? `${n.label}의 자식 ${names(kids)}을(를) 줄 맨 뒤에 세움 → 큐 [${names(q)}].` : `${n.label}은(는) 자식이 없어 큐에 넣을 것이 없음 → 큐 [${names(q)}].`]
  }
  if (mode === 'pre') {
    if (!x) return [`preorder(${n.label})을(를) 부름. 함수의 첫 일이 print.`, `그래서 루트 ${n.label}이(가) 가장 먼저 출력.`]
    if (x.left === n) return [`직전에 ${x.label} 출력 → 다음 줄은 preorder(n.left).`, `${x.label}의 왼쪽 자식 ${n.label}에 도착 → 도착하자마자 print.`]
    if (x.right === n) return [`직전에 ${x.label} 출력 → preorder(n.left)를 부르지만 ${x.label}의 왼쪽은 None이라 아무 일도 안 하고 돌아옴.`, `다음 줄 preorder(n.right) → 오른쪽 자식 ${n.label}에 도착 → 바로 print.`]
    const p = parent(n)!
    return [`${x.label}은(는) 자식이 없음 → 함수가 끝나고 위로 돌아감.`, `${p.label}의 왼쪽 전부(${names(all(p.left))})가 끝났으므로 다음 줄 preorder(n.right) 차례.`, `${p.label}의 오른쪽 자식 ${n.label}에 도착 → 바로 print.`]
  }
  const down = (from: BT) => { const path = [from]; for (;;) { const c = path[path.length - 1], to = mode === 'in' ? c.left : c.left ?? c.right; if (!to) return path; path.push(to) } }
  const walk = (path: BT[]) => path.length > 1 ? `print보다 재귀 호출이 먼저라서 출력하지 않고 계속 내려감: ${arrow(path)}.` : `${path[0].label}에 도착.`
  if (mode === 'in') {
    if (!x) { const path = down(root); return [`루트 ${root.label}에서 시작. ${walk(path)}`, `${n.label}의 왼쪽은 None → 더 내려갈 곳이 없으니 다음 줄 print → ${n.label} 출력.`] }
    if (x.right) { const path = down(x.right); return [`직전에 ${x.label} 출력 → 다음 줄은 inorder(n.right), ${x.label}의 오른쪽 ${x.right.label}(으)로 감.`, walk(path), `${n.label}의 왼쪽은 None → ${n.label} 출력.`] }
    return [`직전에 ${x.label} 출력. ${x.label}의 오른쪽은 None → 함수가 끝나고 위로 돌아감.`, `${n.label}의 왼쪽 전부(${names(all(n.left))})가 방금 끝남 → 다음 줄 print → ${n.label} 출력.`]
  }
  if (!x) { const path = down(root); return [`루트 ${root.label}에서 시작. ${walk(path)}`, `${n.label}은(는) 자식이 없음(왼쪽·오른쪽 모두 None) → 이제 print → ${n.label} 출력.`] }
  const p = parent(x)!
  if (p === n) return [`직전에 ${x.label}이(가) 끝나고 부모 ${n.label}(으)로 돌아옴.`, `${n.label}의 왼쪽(${n.left?.label ?? 'None'})과 오른쪽(${n.right?.label ?? 'None'})이 모두 끝남 → 마지막 줄 print → ${n.label} 출력.`]
  const path = down(p.right!)
  return [`직전 ${x.label}은(는) ${p.label}의 왼쪽. ${p.label}은(는) 아직 오른쪽이 남아서 출력할 수 없음.`, `다음 줄 postorder(n.right) → ${p.right!.label}(으)로 감. ${path.length > 1 ? walk(path) : ''}`.trim(), `${n.label}은(는) 자식이 없음 → ${n.label} 출력.`]
}

/** 잘못 누른 노드가 왜 아직 아닌지 */
export function traversalWhyNot(root: BT, mode: Mode, order: BT[], k: number, id: string): string {
  const nodes = all(root), m = nodes.find(n => n.id === id), printed = new Set(order.slice(0, k))
  if (!m) return ''
  if (printed.has(m)) return `${m.label}은(는) 이미 출력했어요.`
  if (mode === 'level') return `${m.label}보다 큐에 먼저 들어간 노드가 있어요. 위층부터, 같은 층은 왼쪽부터.`
  const left = (ns: BT[]) => ns.filter(n => !printed.has(n))
  const above: BT[] = []; const find = (n?: BT): boolean => { if (!n) return false; if (n === m) return true; if (find(n.left) || find(n.right)) { above.unshift(n); return true } return false }; find(root)
  if (mode === 'pre') {
    const a = above.find(n => !printed.has(n)); if (a) return `${a.label}을(를) 거쳐야 ${m.label}에 갈 수 있는데, 전위는 도착하자마자 출력하니 ${a.label}이(가) 먼저예요.`
  }
  if (mode === 'in') { const rest = left(all(m.left)); if (rest.length) return `${m.label}의 왼쪽에 아직 출력 안 한 ${names(rest)}이(가) 있어요. 중위는 왼쪽을 다 끝내야 자기 차례예요.` }
  if (mode === 'post') { const rest = left([...all(m.left), ...all(m.right)]); if (rest.length) return `${m.label} 아래에 아직 출력 안 한 ${names(rest)}이(가) 있어요. 후위는 자식을 다 끝내야 자기 차례예요.` }
  const a = above.find(n => all(n.right).includes(m) && left(mode === 'in' ? [...all(n.left), n] : all(n.left)).length)
  return a ? `${m.label}은(는) ${a.label}의 오른쪽에 있어요. ${a.label}의 왼쪽${mode === 'in' ? `과 ${a.label} 자신` : ''}이 먼저예요.` : `아직 ${m.label} 차례가 아니에요.`
}
