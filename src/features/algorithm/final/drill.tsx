import { useState, type ReactNode } from 'react'

/* 시각화 위를 직접 눌러서 푸는 문제의 공통 엔진.
 * 문제는 단계(step) 목록이다. 각 단계에는 정답 id가 있고, 그림의 노드·칸이나 아래 버튼을 누르면 id로 채점한다.
 * all: true 인 단계는 정답 id를 모두 눌러야 끝난다 (예: Floyd에서 바뀌는 칸 전부). */
export type Opt = { id: string; label: ReactNode }
export type DStep = { prompt: ReactNode; answers: string[]; all?: boolean; options?: Opt[]; hint?: ReactNode; explain?: ReactNode }
export type DrillState = { i: number; step?: DStep; found: string[]; wrong: string | null; misses: number; done: boolean; pick: (id: string) => void; hinting: boolean }

export function Drill({ title, goal, steps, onNew, newLabel = '다른 문제', children, finish }: { title: string; goal: ReactNode; steps: DStep[]; onNew?: () => void; newLabel?: string; children: (d: DrillState) => ReactNode; finish?: ReactNode }) {
  const [i, setI] = useState(0)
  const [found, setFound] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const [misses, setMisses] = useState(0)
  const [stepMiss, setStepMiss] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [last, setLast] = useState<ReactNode>(null)
  const step = steps[i], done = i >= steps.length
  const advance = () => { setLast(step?.explain ?? null); setI(i + 1); setFound([]); setWrong(null); setStepMiss(0) }
  const pick = (id: string) => {
    if (!step) return
    if (step.answers.includes(id)) {
      if (step.all) {
        if (found.includes(id)) return
        const next = [...found, id]
        if (next.length < step.answers.length) { setFound(next); setWrong(null); return }
      }
      advance()
    } else if (!found.includes(id)) { setWrong(id); setMisses(m => m + 1); setStepMiss(m => m + 1) }
  }
  const restart = () => { setI(0); setFound([]); setWrong(null); setMisses(0); setStepMiss(0); setRevealed(0); setLast(null) }
  const state: DrillState = { i, step, found, wrong, misses, done, pick, hinting: stepMiss > 0 }
  return <div className="algo-visual fr-drill">
    <div className="fr-drill-head"><h3>{title}</h3><span className="fr-drill-score">{Math.min(i, steps.length)} / {steps.length}단계 · 실수 {misses}</span></div>
    <p className="fr-drill-goal">{goal}</p>
    <progress max={steps.length} value={Math.min(i, steps.length)} aria-label="진행도" />
    <div className="fr-stage">{children(state)}</div>
    <div className="fr-drill-ask" aria-live="polite">
      {last ? <p className="fr-drill-ok">✓ {last}</p> : null}
      {done
        ? <div className="fr-drill-done"><strong>{misses === 0 && revealed === 0 ? '🎉 한 번도 안 틀리고 끝!' : `완료 · 실수 ${misses}번${revealed ? ` · 정답 보기 ${revealed}번` : ''}`}</strong>{finish ? <div>{finish}</div> : null}</div>
        : <>
          <p className="fr-drill-q"><b>Q{i + 1}.</b> {step.prompt}{step.all && step.answers.length > 1 ? <small> ({found.length}/{step.answers.length}개 찾음)</small> : null}</p>
          {step.options ? <div className="fr-drill-opts">{step.options.map(o => <button key={o.id} type="button" className={wrong === o.id ? 'wrong' : found.includes(o.id) ? 'right' : ''} onClick={() => pick(o.id)}>{o.label}</button>)}</div> : null}
          {wrong !== null ? <p className="fr-drill-bad">✕ 아니야.{step.hint ? <> {step.hint}</> : null}</p> : null}
        </>}
    </div>
    <div className="fr-drill-tools">
      {!done && stepMiss >= 2 ? <button type="button" onClick={() => { setRevealed(r => r + 1); advance() }}>정답 보고 넘어가기</button> : null}
      <button type="button" onClick={restart}>처음부터</button>
      {onNew ? <button type="button" onClick={() => { onNew() }}>{newLabel}</button> : null}
    </div>
  </div>
}

/** 누를 수 있는 숫자 칸 배열 */
export function PickCells({ values, idPrefix, onPick, cls, label, start = 0, names }: { values: (number | string | null)[]; idPrefix: string; onPick?: (id: string) => void; cls?: (i: number) => string | undefined; label?: ReactNode; start?: number; names?: string[] }) {
  return <div className="fr-cells-wrap">{label ? <span className="fr-cells-label">{label}</span> : null}<div className="fr-cells">{values.map((v, i) => onPick
    ? <button type="button" key={i} className={`fr-pick ${cls?.(i) ?? ''} ${v === null ? 'empty' : ''}`} onClick={() => onPick(`${idPrefix}${i}`)} aria-label={`${names?.[i] ?? i + start}번 칸${v === null ? ' (비어 있음)' : ` 값 ${v}`}`}><b>{v ?? ''}</b><small>{names?.[i] ?? i + start}</small></button>
    : <span key={i} className={`${cls?.(i) ?? ''} ${v === null ? 'empty' : ''}`}><b>{v ?? ''}</b><small>{names?.[i] ?? i + start}</small></span>)}</div></div>
}

/** 간단한 난수 도우미 */
export const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
export function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
