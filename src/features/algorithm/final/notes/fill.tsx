import { useCallback, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react'

/* 칸에 직접 써서 푸는 연습 (시험처럼 손으로 답 쓰기).
 * 답은 칸 id → 정답 문자열(또는 허용 답 목록). 입력하는 즉시 칸이 초록/빨강으로 채점된다. */
export type Answers = Record<string, string | string[]>
const norm = (v: string) => v.trim().toUpperCase().replace(/\s+/g, '').replace(/^∞$/, 'INF')
const accepts = (ans: string | string[]) => (Array.isArray(ans) ? ans : [ans]).map(a => norm(String(a)))

export function useFill(answers: Answers) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [hint, setHint] = useState<string | null>(null)
  const keys = useMemo(() => Object.keys(answers), [answers])
  const state = (k: string): 'ok' | 'bad' | undefined => { const v = values[k]; if (!v || !v.trim()) return undefined; return accepts(answers[k]).includes(norm(v)) ? 'ok' : 'bad' }
  const ok = keys.filter(k => state(k) === 'ok').length, bad = keys.filter(k => state(k) === 'bad').length
  const set = useCallback((k: string, v: string) => { setValues(p => ({ ...p, [k]: v })); setHint(null) }, [])
  const reveal = () => { setValues(Object.fromEntries(keys.map(k => [k, String(Array.isArray(answers[k]) ? answers[k][0] : answers[k])]))); setHint(null) }
  const clear = () => { setValues({}); setHint(null) }
  /** 처음으로 틀렸거나 빈 칸 */
  const firstTodo = keys.find(k => state(k) !== 'ok')
  return { values, set, state, ok, bad, total: keys.length, done: ok === keys.length, reveal, clear, hint, setHint, firstTodo }
}
export type Fill = ReturnType<typeof useFill>

/** Enter를 누르면 같은 연습 영역의 다음 칸으로 */
function nextOnEnter(e: KeyboardEvent<HTMLInputElement>) {
  if (e.key !== 'Enter') return
  e.preventDefault()
  const box = e.currentTarget.closest('.fr-practice'); if (!box) return
  const list = [...box.querySelectorAll<HTMLInputElement>('input.fr-fill')], k = list.indexOf(e.currentTarget)
  list[k + 1]?.focus()
}

export function FillCell({ f, k, label, wide }: { f: Fill; k: string; label: string; wide?: boolean }) {
  const s = f.state(k)
  return <td className={`fr-fill-td ${s ?? ''} ${f.hint === k ? 'hint' : ''}`}><input className={`fr-fill ${wide ? 'wide' : ''}`} value={f.values[k] ?? ''} onChange={e => f.set(k, e.target.value)} onKeyDown={nextOnEnter} aria-label={label} aria-invalid={s === 'bad'} autoComplete="off" inputMode={wide ? 'text' : 'numeric'} /></td>
}

/** 표 한 개 (머리글 + 행). cell이 문자열이면 고정 칸, {k}면 입력 칸 */
export type GridCell = string | number | { k: string; label: string; wide?: boolean } | null
export function FillGrid({ f, head, rows, corner = '', dimCol }: { f: Fill; head: ReactNode[]; rows: { th: ReactNode; cells: GridCell[] }[]; corner?: ReactNode; dimCol?: number }) {
  return <div className="fr-grid-wrap"><table className="fr-grid fr-fill-grid"><thead><tr><th>{corner}</th>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r, ri) => <tr key={ri}><th scope="row">{r.th}</th>{r.cells.map((c, ci) => c !== null && typeof c === 'object' ? <FillCell key={ci} f={f} k={c.k} label={c.label} wide={c.wide} /> : <td key={ci} className={ci === dimCol ? 'fixed dim' : 'fixed'}>{c ?? ''}</td>)}</tr>)}</tbody></table></div>
}

export function FillStatus({ f, doneText, hintText, idle }: { f: Fill; doneText: ReactNode; hintText?: ReactNode; idle: ReactNode }) {
  const cls = f.done ? 'good' : f.bad ? 'bad' : ''
  return <p className={`fr-pstat ${cls}`} aria-live="polite">{f.done ? <>✓ {doneText}</> : <>맞은 칸 {f.ok} / {f.total}{f.bad ? <> · 빨간 칸 {f.bad}개를 다시 확인하세요.</> : <> · {idle}</>}{hintText ? <><br />💡 {hintText}</> : null}</>}</p>
}

/** 연습 상단 버튼 줄 */
export function PracticeBar({ onNew, onLecture, lectureLabel = '과제·특강 문제', onHint, onShow, onClear, extra }: { onNew?: () => void; onLecture?: () => void; lectureLabel?: string; onHint?: () => void; onShow?: () => void; onClear?: () => void; extra?: ReactNode }) {
  return <div className="fr-pbar">
    {onNew ? <button type="button" className="primary" onClick={onNew}>새 문제</button> : null}
    {onLecture ? <button type="button" onClick={onLecture}>{lectureLabel}</button> : null}
    {onHint ? <button type="button" onClick={onHint}>힌트</button> : null}
    {onShow ? <button type="button" onClick={onShow}>정답 보기</button> : null}
    {onClear ? <button type="button" onClick={onClear}>지우기</button> : null}
    {extra}
  </div>
}

export const ri = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
export const INFV = 9999
/** 9999/INF/∞ 모두 정답으로 */
export const numAns = (x: number): string | string[] => x >= INFV ? ['9999', 'INF', '∞'] : String(x)
