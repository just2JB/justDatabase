import type { ReactNode } from 'react'
import { SqlCode } from '../sql/components/SqlLessonParts'
import './final.css'

// 수업 중 교수님이 강조한 내용 · 시험에서 자주 틀리는 부분
export function ExamPoint({ title = '시험 포인트', children }: { title?: string; children: ReactNode }) {
  return <div className="final-exam-point"><strong>{title}</strong><div>{children}</div></div>
}

export type Exercise = { title: string; answer: string; note: string }
// 종이 시험 대비: 먼저 손으로 써 본 뒤 펼쳐서 확인합니다.
export function Exercises({ items, start = 1 }: { items: Exercise[]; start?: number }) {
  return <>
    <p className="sql-explanation">종이에 먼저 써 본 뒤 펼쳐서 확인하세요. 시험은 검정펜으로 직접 작성합니다.</p>
    {items.map((item, index) => <details className="sql-exercise" key={item.title}><summary>{index + start}. {item.title}</summary><div><SqlCode>{item.answer}</SqlCode><p className="sql-explanation">{item.note}</p></div></details>)}
  </>
}

export function StepButtons({ steps, step, onStep, label }: { steps: string[]; step: number; onStep: (index: number) => void; label: string }) {
  return <div className="sql-learning-step" role="group" aria-label={label}>{steps.map((title, index) => <button type="button" key={title} aria-pressed={step === index} onClick={() => onStep(index)}><span>{index + 1}</span>{title}</button>)}</div>
}

export function SyntaxBox({ children }: { children: string }) {
  return <pre className="final-syntax"><code>{children}</code></pre>
}
