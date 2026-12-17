import { useState, type ReactNode } from 'react'
import type { CodeDoc } from './drillCode'
import { josa } from './josa'

/* 시각화 위를 직접 눌러서 푸는 문제의 공통 엔진.
 * 문제는 단계(step) 목록이다. 각 단계에는 정답 id가 있고, 그림의 노드·칸이나 아래 버튼을 누르면 id로 채점한다.
 * all: true 인 단계는 정답 id를 모두 눌러야 끝난다 (예: Floyd에서 바뀌는 칸 전부).
 * 해설 켜기(기본): 맞히면 멈춰서 실행된 코드 줄(ran)과 판단 근거(why)를 보여 주고 ‘다음’을 눌러 넘어간다. 시험처럼: 도움 없이 바로 넘어간다. */
export type Opt = { id: string; label: ReactNode }
export type DStep = {
  prompt: ReactNode; answers: string[]; all?: boolean; options?: Opt[]
  /** 답하기 전에 보여 주는 판단 방법 */ hint?: ReactNode
  /** 한 줄 결론 */ explain?: ReactNode
  /** 실제 값을 넣은 판단 근거 (순서대로) */ why?: ReactNode[]
  /** 고른 오답이 왜 아닌지 */ no?: (id: string) => ReactNode
  /** 지금 보는 코드 태그 */ at?: string
  /** 정답 뒤 실행된 코드 태그 */ ran?: string
}
export type DrillState = { i: number; step?: DStep; found: string[]; wrong: string | null; misses: number; done: boolean; answered: boolean; pick: (id: string) => void; hinting: boolean }

const HELP_KEY = 'justStudy.algorithm.drillHelp.v1'
function useHelp() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(HELP_KEY) !== 'off' } catch { return true } })
  return [on, (v: boolean) => { setOn(v); try { localStorage.setItem(HELP_KEY, v ? 'on' : 'off') } catch { /* 저장 불가 무시 */ } }] as const
}
const linesOf = (code: CodeDoc, tags?: string) => (tags ?? '').split(' ').filter(Boolean).flatMap(t => code.tags[t] ?? [])

/** 코드 + 지금 보는 줄(노랑) / 방금 실행된 줄(초록) */
export function CodePanel({ code, at, ran }: { code: CodeDoc; at?: string; ran?: string }) {
  const now = new Set(linesOf(code, at)), did = new Set(linesOf(code, ran))
  return <figure className="fr-cp"><figcaption>{code.title}{did.size ? <span className="ran">실행된 줄</span> : now.size ? <span className="now">지금 보는 줄</span> : null}</figcaption>
    <pre>{code.lines.map((l, i) => <span key={i} className={did.has(i) ? 'ran' : now.has(i) && !did.size ? 'now' : undefined}><i>{i + 1}</i>{l || ' '}</span>)}</pre></figure>
}
/** 문제 읽는 법 */
export function Guide({ items }: { items: ReactNode[] }) {
  return <details className="fr-guide" open><summary>이 문제 읽는 법</summary><ol>{items.map((x, i) => <li key={i}>{x}</li>)}</ol></details>
}

export function Drill({ title, goal, steps, onNew, newLabel = '다른 문제', children, finish, code, guide }: { title: string; goal: ReactNode; steps: DStep[]; onNew?: () => void; newLabel?: string; children: (d: DrillState) => ReactNode; finish?: ReactNode; code?: CodeDoc; guide?: ReactNode[] }) {
  const [help, setHelp] = useHelp()
  const [i, setI] = useState(0)
  const [found, setFound] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const [misses, setMisses] = useState(0)
  const [stepMiss, setStepMiss] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [last, setLast] = useState<ReactNode>(null)
  const step = steps[i], done = i >= steps.length
  const next = () => { setLast(step?.explain ?? null); setI(i + 1); setFound([]); setWrong(null); setStepMiss(0); setAnswered(false) }
  /** 정답 처리: 해설 모드면 멈춰서 근거를 보여 준다 */
  const settle = (ids: string[]) => { if (help) { setFound(ids); setWrong(null); setAnswered(true) } else next() }
  const pick = (id: string) => {
    if (!step || answered) return
    if (step.answers.includes(id)) {
      if (!step.all) { settle([id]); return }
      if (found.includes(id)) return
      const all = [...found, id]
      if (all.length < step.answers.length) { setFound(all); setWrong(null) } else settle(all)
    } else if (!found.includes(id)) { setWrong(id); setMisses(m => m + 1); setStepMiss(m => m + 1) }
  }
  const reveal = () => { if (!step) return; setRevealed(r => r + 1); settle(step.all ? step.answers : [step.answers[0]]) }
  const restart = () => { setI(0); setFound([]); setWrong(null); setMisses(0); setStepMiss(0); setRevealed(0); setAnswered(false); setLast(null) }
  const state: DrillState = { i, step, found, wrong, misses, done, answered, pick, hinting: stepMiss > 0 }
  const whyNot = wrong !== null ? josa(step?.no?.(wrong)) : null
  const ask = <div className="fr-drill-ask" aria-live="polite">
    {!help && last ? <p className="fr-drill-ok">✓ {josa(last)}</p> : null}
    {done
      ? <div className="fr-drill-done"><strong>{misses === 0 && revealed === 0 ? '🎉 한 번도 안 틀리고 끝!' : `완료 · 실수 ${misses}번${revealed ? ` · 정답 보기 ${revealed}번` : ''}`}</strong>{finish ? <div>{finish}</div> : null}</div>
      : <>
        <p className="fr-drill-q"><b>Q{i + 1}.</b> {josa(step.prompt)}{step.all && step.answers.length > 1 ? <small> ({found.length}/{step.answers.length}개 찾음)</small> : null}</p>
        {help && !answered && step.hint ? <p className="fr-how"><b>판단 방법</b> {josa(step.hint)}</p> : null}
        {step.options ? <div className="fr-drill-opts">{step.options.map(o => <button key={o.id} type="button" disabled={answered} className={wrong === o.id ? 'wrong' : found.includes(o.id) ? 'right' : ''} onClick={() => pick(o.id)}>{o.label}</button>)}</div> : null}
        {wrong !== null ? <p className="fr-drill-bad">✕ 아니야. {whyNot ?? (help ? '위의 판단 방법을 다시 따라가 보세요.' : josa(step.hint))}</p> : null}
        {answered ? <div className="fr-why">
          <p className="fr-drill-ok">✓ {josa(step.explain)}</p>
          {step.why?.length ? <><b className="fr-why-t">판단 근거</b><ol>{step.why.map((w, k) => <li key={k}>{josa(w)}</li>)}</ol></> : null}
          <button key={i} type="button" className="fr-next" ref={focusNext} onClick={next}>{i + 1 < steps.length ? '다음 문제 →' : '결과 보기 →'} <small>Enter</small></button>
        </div> : null}
      </>}
    <div className="fr-drill-tools">
      {!done && !answered && (help || stepMiss >= 2) ? <button type="button" onClick={reveal}>{help ? '모르겠어 · 정답과 근거 보기' : '정답 보고 넘어가기'}</button> : null}
      <button type="button" onClick={restart}>처음부터</button>
      {onNew ? <button type="button" onClick={() => { onNew() }}>{newLabel}</button> : null}
    </div>
  </div>
  return <div className="algo-visual fr-drill">
    <div className="fr-drill-head"><h3>{title}</h3><span className="fr-drill-score">{Math.min(i, steps.length)} / {steps.length}단계 · 실수 {misses}</span></div>
    <p className="fr-drill-goal">{goal}</p>
    <div className="fr-mode" role="group" aria-label="풀이 방식"><button type="button" aria-pressed={help} onClick={() => setHelp(true)}>해설 켜기</button><button type="button" aria-pressed={!help} onClick={() => { setHelp(false); if (answered) next() }}>시험처럼 (도움 없이)</button></div>
    {help && guide ? <Guide items={guide} /> : null}
    <progress max={steps.length} value={Math.min(i, steps.length)} aria-label="진행도" />
    <div className="fr-stage">{children(state)}</div>
    {code ? <div className="fr-work">{ask}<CodePanel code={code} at={help ? step?.at : undefined} ran={answered ? step?.ran ?? step?.at : undefined} /></div> : ask}
  </div>
}
/** 정답 뒤 ‘다음’에 포커스 → Enter로 계속 */
const focusNext = (el: HTMLButtonElement | null) => { el?.focus({ preventScroll: true }) }

/** 누를 수 있는 숫자 칸 배열 */
export function PickCells({ values, idPrefix, onPick, cls, label, start = 0, names }: { values: (number | string | null)[]; idPrefix: string; onPick?: (id: string) => void; cls?: (i: number) => string | undefined; label?: ReactNode; start?: number; names?: string[] }) {
  return <div className="fr-cells-wrap">{label ? <span className="fr-cells-label">{label}</span> : null}<div className="fr-cells">{values.map((v, i) => onPick
    ? <button type="button" key={i} className={`fr-pick ${cls?.(i) ?? ''} ${v === null ? 'empty' : ''}`} onClick={() => onPick(`${idPrefix}${i}`)} aria-label={`${names?.[i] ?? i + start}번 칸${v === null ? ' (비어 있음)' : ` 값 ${v}`}`}><b>{v ?? ''}</b><small>{names?.[i] ?? i + start}</small></button>
    : <span key={i} className={`${cls?.(i) ?? ''} ${v === null ? 'empty' : ''}`}><b>{v ?? ''}</b><small>{names?.[i] ?? i + start}</small></span>)}</div></div>
}

/** 간단한 난수 도우미 */
export const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
export function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
