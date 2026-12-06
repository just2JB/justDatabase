import { useState } from 'react'
import type { ReactNode } from 'react'
import { SqlCode, SqlTable } from '../sql/components/SqlLessonParts'
import type { SqlResult } from '../sql/data/sqlLessonData'
import { scrollToTarget } from '../../../shared/navigation'
import './final.css'

// 수업 중 교수님이 강조한 내용 · 시험에서 자주 틀리는 부분
export function ExamPoint({ title = '시험 포인트', children }: { title?: string; children: ReactNode }) {
  return <div className="final-exam-point"><strong>{title}</strong><div>{children}</div></div>
}

// 단원 맨 위: 이 단원에서 배우는 것을 한 줄씩 보여 주고 해당 절로 이동합니다.
export type MapItem = { title: string; text: string; target: string }
export function LessonMap({ items, exam }: { items: MapItem[]; exam: string }) {
  return <nav className="final-map" aria-label="이 단원 한눈에 보기">
    <h2>이 단원 한눈에 보기</h2>
    <ol>{items.map((item, index) => <li key={item.target}><button type="button" onClick={() => scrollToTarget(item.target)}><span>{index + 1}</span><strong>{item.title}</strong><small>{item.text}</small></button></li>)}</ol>
    <p><b>시험에서는</b> {exam}</p>
  </nav>
}

// 함수 하나 = 카드 하나. 이름, 하는 일, 입력 → 결과 예시.
export type FuncCard = { name: string; does: string; example: string; result: string }
export function FuncCards({ items }: { items: FuncCard[] }) {
  return <div className="final-func-grid">{items.map(item => <article key={item.name}>
    <code>{item.name}</code>
    <p>{item.does}</p>
    <div><span>{item.example}</span><b>→ {item.result}</b></div>
  </article>)}</div>
}

// 긴 SQL을 한꺼번에 보여 주지 않고, 버튼으로 하나씩 문제 → SQL → 결과 순서로 봅니다.
export type QueryItem = { label: string; question: string; sql: string; result?: SqlResult; resultCaption?: string; note: string }
export function QueryPicker({ title, items }: { title: string; items: QueryItem[] }) {
  const [index, setIndex] = useState(0)
  const item = items[index]
  return <div className="visual-block final-query">
    <h3>{title}</h3>
    {items.length > 1 ? <div className="sql-option-buttons" role="group" aria-label={`${title} 선택`}>{items.map((query, i) => <button type="button" key={query.label} aria-pressed={index === i} onClick={() => setIndex(i)}>{query.label}</button>)}</div> : null}
    <div key={index} className="content-enter">
      <p className="final-question"><span>문제</span>{item.question}</p>
      <SqlCode>{item.sql}</SqlCode>
      {item.result ? <SqlTable caption={item.resultCaption ?? '결과'} data={item.result} /> : null}
      <p className="sql-explanation">{item.note}</p>
    </div>
    {items.length > 1 ? <p className="visual-caption">{index + 1} / {items.length} · 위 버튼으로 다른 질의를 볼 수 있습니다.</p> : null}
  </div>
}

// 손으로 쓸 때의 순서: 코드 한 줄 옆에 그 줄이 하는 일을 적습니다.
export function WriteOrder({ title, lines }: { title: string; lines: [string, string][] }) {
  return <div className="final-write-order">
    <h3>{title}</h3>
    <ol>{lines.map(([code, meaning], index) => <li key={index}><code>{code}</code><span>{meaning}</span></li>)}</ol>
  </div>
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
