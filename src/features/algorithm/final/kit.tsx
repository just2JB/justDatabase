import { useState, type ReactNode } from 'react'
import StepControls from '../../../shared/components/StepControls'
import type { BT, HNode } from './traces'

/** 단계별 재생기: frames 중 현재 단계를 그려 주고 아래에 설명과 조작 버튼을 둔다. */
export function Player<F extends { text: string }>({ title, frames, jumps, children }: { title: string; frames: F[]; jumps?: { label: string; step: number }[]; children: (frame: F, step: number) => ReactNode }) {
  const [step, setStep] = useState(0)
  const s = Math.min(step, frames.length - 1), frame = frames[s]
  const activeJump = jumps ? [...jumps].reverse().find(j => s >= j.step)?.label : undefined
  return <div className="algo-visual fr-player">
    <h3>{title}</h3>
    {jumps ? <div className="algo-controls fr-jumps" role="group" aria-label="단계 바로가기">{jumps.map(j => <button key={j.label} type="button" aria-pressed={activeJump === j.label} onClick={() => setStep(j.step)}>{j.label}</button>)}</div> : null}
    <div className="fr-stage">{children(frame, s)}</div>
    <p className="fr-status" aria-live="polite"><b>{s + 1}단계</b> {frame.text}</p>
    <StepControls step={s} count={frames.length} onChange={setStep} />
  </div>
}

/** 예제 고르기 버튼 묶음 */
export function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (id: T) => void; label: string }) {
  return <div className="algo-controls fr-choice" role="group" aria-label={label}>{options.map(o => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>)}</div>
}

export function Trap({ children, title = '헷갈림 주의' }: { children: ReactNode; title?: string }) {
  return <aside className="fr-trap"><strong>⚠ {title}</strong><div>{children}</div></aside>
}
export function Key({ children, title = '핵심' }: { children: ReactNode; title?: string }) {
  return <aside className="fr-key"><strong>{title}</strong><div>{children}</div></aside>
}
export function Code({ children, title }: { children: string; title?: string }) {
  return <figure className="fr-code">{title ? <figcaption>{title}</figcaption> : null}<pre className="sql-code"><code>{children}</code></pre></figure>
}
export function Out({ lines, title = '실행 결과' }: { lines: string[]; title?: string }) {
  return <figure className="fr-out"><figcaption>{title}</figcaption><pre>{lines.length ? lines.join('\n') : ' '}</pre></figure>
}

/** 숫자 칸 배열: 인덱스와 강조 */
export function Cells({ values, hi = [], ok = [], bad = [], dim = [], label, index = true, start = 0 }: { values: (number | string | null)[]; hi?: number[]; ok?: number[]; bad?: number[]; dim?: number[]; label?: string; index?: boolean; start?: number }) {
  return <div className="fr-cells-wrap">{label ? <span className="fr-cells-label">{label}</span> : null}<div className="fr-cells">{values.map((v, i) => <span key={i} className={[hi.includes(i) ? 'hi' : '', ok.includes(i) ? 'ok' : '', bad.includes(i) ? 'bad' : '', dim.includes(i) ? 'dim' : '', v === null ? 'empty' : ''].join(' ')}><b>{v === null ? '' : v}</b>{index ? <small>{i + start}</small> : null}</span>)}</div></div>
}

/** 표: cell(r, c)로 칸 클래스를 정한다 */
export function Grid({ head, rows, rowHead, corner = '', cell, compact }: { head: ReactNode[]; rows: (ReactNode)[][]; rowHead: ReactNode[]; corner?: ReactNode; cell?: (r: number, c: number) => string | undefined; compact?: boolean }) {
  return <div className="fr-grid-wrap"><table className={`fr-grid ${compact ? 'compact' : ''}`}><thead><tr><th>{corner}</th>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((row, r) => <tr key={r}><th scope="row">{rowHead[r]}</th>{row.map((v, c) => <td key={c} className={cell?.(r, c)}>{v}</td>)}</tr>)}</tbody></table></div>
}

/** SVG 노드를 클릭·키보드로 고를 수 있게 하는 속성 */
export function clickProps(onPick: (() => void) | undefined, label: string) {
  if (!onPick) return {}
  return { role: 'button', tabIndex: 0, 'aria-label': label, onClick: onPick, onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick() } } }
}

// ------------------------------------------------------------------ 그래프
export type GNode = { id: number; x: number; y: number; label: string }
export function GraphSvg({ nodes, edges, width, height, nodeCls, edgeCls, nodeNote, directed, onNode }: { nodes: GNode[]; edges: { a: number; b: number; w?: number }[]; width: number; height: number; nodeCls?: (id: number) => string | undefined; edgeCls?: (index: number) => string | undefined; nodeNote?: (id: number) => string | undefined; directed?: boolean; onNode?: (id: number) => void }) {
  const pos = new Map(nodes.map(n => [n.id, n]))
  return <svg className="fr-graph" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`정점 ${nodes.map(n => n.label).join(', ')}과 간선 ${edges.map(e => `${pos.get(e.a)!.label}-${pos.get(e.b)!.label}${e.w !== undefined ? ` ${e.w}` : ''}`).join(', ')}`}>
    {directed ? <defs><marker id="fr-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#7b8ca3" /></marker></defs> : null}
    {edges.map((e, i) => { const a = pos.get(e.a)!, b = pos.get(e.b)!, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; return <g key={i} className={`fr-edge ${edgeCls?.(i) ?? ''}`}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} markerEnd={directed ? 'url(#fr-arrow)' : undefined} />{e.w !== undefined ? <><rect x={mx - 13} y={my - 10} width="26" height="19" rx="5" /><text x={mx} y={my + 4} textAnchor="middle">{e.w}</text></> : null}</g> })}
    {nodes.map(n => <g key={n.id} className={`fr-node ${onNode ? 'click' : ''} ${nodeCls?.(n.id) ?? ''}`} {...clickProps(onNode && (() => onNode(n.id)), `정점 ${n.label}`)}><circle cx={n.x} cy={n.y} r="19" /><text x={n.x} y={n.y + 5} textAnchor="middle">{n.label}</text>{nodeNote?.(n.id) ? <text className="fr-node-note" x={n.x} y={n.y - 26} textAnchor="middle">{nodeNote(n.id)}</text> : null}</g>)}
  </svg>
}

// ------------------------------------------------------------------ 이진 트리 (중위 순서로 x, 깊이로 y)
type Laid = { id: string; label: string; x: number; y: number; parent?: Laid; side?: 'L' | 'R' }
function layoutBinary<T extends { id: string; left?: T; right?: T }>(root: T, labelOf: (n: T) => string, gapX: number, gapY: number) {
  const out: Laid[] = []; let col = 0
  const go = (n: T | undefined, depth: number, parent?: Laid, side?: 'L' | 'R') => {
    if (!n) return
    const me: Laid = { id: n.id, label: labelOf(n), x: 0, y: 30 + depth * gapY, parent, side }
    go(n.left, depth + 1, me, 'L'); me.x = 30 + col++ * gapX; out.push(me); go(n.right, depth + 1, me, 'R')
  }
  go(root, 0)
  return out
}
export function TreeSvg({ root, nodeCls, note, dots, gapX = 56, gapY = 66, edgeVisible, onNode, labelOf }: { root: BT; nodeCls?: (id: string) => string | undefined; note?: (id: string) => string | undefined; dots?: 'pre' | 'in' | 'post'; gapX?: number; gapY?: number; edgeVisible?: (childId: string) => boolean; onNode?: (id: string) => void; labelOf?: (id: string) => string }) {
  const nodes = layoutBinary(root, n => n.label, gapX, gapY)
  const width = Math.max(...nodes.map(n => n.x)) + 34, height = Math.max(...nodes.map(n => n.y)) + 40
  return <svg className="fr-tree" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`이진 트리, 노드 ${nodes.map(n => n.label).join(', ')}`}>
    {nodes.filter(n => n.parent && (edgeVisible?.(n.id) ?? true)).map(n => <line key={`e${n.id}`} className="fr-tree-edge" x1={n.parent!.x} y1={n.parent!.y} x2={n.x} y2={n.y} />)}
    {nodes.map(n => <g key={n.id} className={`fr-node ${onNode ? 'click' : ''} ${nodeCls?.(n.id) ?? ''}`} {...clickProps(onNode && (() => onNode(n.id)), `노드 ${labelOf ? labelOf(n.id) || '빈 자리' : n.label}`)}><circle cx={n.x} cy={n.y} r="17" /><text x={n.x} y={n.y + 5} textAnchor="middle">{labelOf ? labelOf(n.id) : n.label}</text>{note?.(n.id) ? <text className="fr-node-note" x={n.x + 24} y={n.y - 14} textAnchor="start">{note(n.id)}</text> : null}{dots ? <circle className="fr-dot" cx={dots === 'pre' ? n.x - 24 : dots === 'post' ? n.x + 24 : n.x} cy={dots === 'in' ? n.y + 24 : n.y} r="5" /> : null}</g>)}
  </svg>
}

export function HuffmanSvg({ roots, highlight, onRoot, rootCls }: { roots: HNode[]; highlight?: string; onRoot?: (id: string) => void; rootCls?: (id: string) => string | undefined }) {
  const rootIds = new Set(roots.map(r => r.id))
  const all: (Laid & { w: number; leaf: boolean })[] = []; let offset = 0
  for (const r of roots) {
    const laid = layoutBinary(r, n => n.label ? `${n.label}` : '', 50, 62)
    const find = (id: string): HNode | undefined => { const st = [r]; while (st.length) { const n = st.pop()!; if (n.id === id) return n; if (n.left) st.push(n.left); if (n.right) st.push(n.right) } }
    laid.forEach(n => { const h = find(n.id)!; all.push({ ...n, x: n.x + offset, w: h.w, leaf: !!h.label }) })
    offset = Math.max(...all.map(n => n.x)) + 30
  }
  const byId = new Map(all.map(n => [n.id, n]))
  const width = Math.max(...all.map(n => n.x)) + 34, height = Math.max(...all.map(n => n.y)) + 44
  return <svg className="fr-tree" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`허프만 숲: ${roots.map(r => r.w).join(', ')}`}>
    {all.filter(n => n.parent).map(n => { const p = byId.get(n.parent!.id) ?? n.parent!; return <g key={`e${n.id}`}><line className="fr-tree-edge" x1={p.x} y1={p.y} x2={n.x} y2={n.y} /><text className="fr-bit" x={(p.x + n.x) / 2 + (n.side === 'L' ? -9 : 9)} y={(p.y + n.y) / 2} textAnchor="middle">{n.side === 'L' ? 0 : 1}</text></g> })}
    {all.map(n => { const isRoot = rootIds.has(n.id) && !!onRoot; return <g key={n.id} className={`fr-node ${n.leaf ? 'leaf' : 'inner'} ${highlight === n.id ? 'cur' : ''} ${isRoot ? 'click' : ''} ${rootIds.has(n.id) ? rootCls?.(n.id) ?? '' : ''}`} {...clickProps(isRoot ? () => onRoot!(n.id) : undefined, `빈도 ${n.w}${n.leaf ? ` (${n.label})` : ''}인 트리`)}><circle cx={n.x} cy={n.y} r="18" /><text x={n.x} y={n.y + 5} textAnchor="middle">{n.w}</text>{n.leaf ? <text className="fr-leaf-label" x={n.x} y={n.y + 36} textAnchor="middle">{n.label}</text> : null}</g> })}
  </svg>
}
