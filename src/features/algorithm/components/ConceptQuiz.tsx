import { useEffect, useState } from 'react'
import ChoiceOptions from '../../../shared/components/ChoiceOptions'
import QuizFilterBar from '../../../shared/components/QuizFilterBar'
import { recordMistake, progressChangeEvent } from '../../../shared/quiz/mistakeStorage'

export type ConceptQuestion = { topic: string; concept?: string; text: string; code?: string; options: string[]; answer: number; explanation: string }
type Saved = { topic: string; kind: string; answers: Record<number, number> }

function readProgress(storageKey: string, questions: ConceptQuestion[], topicIds: string[], urlTopic?: string | null): Saved {
  const fallback = { topic: 'all', kind: 'all', answers: {} }
  let saved: Saved = fallback
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const v = value as Partial<Saved>
      const topic = typeof v.topic === 'string' && (v.topic === 'all' || topicIds.includes(v.topic)) ? v.topic : 'all'
      const kind = v.kind === 'choice' || v.kind === 'ox' ? v.kind : 'all'
      const answers = v.answers && typeof v.answers === 'object' && !Array.isArray(v.answers)
        ? Object.fromEntries(Object.entries(v.answers).filter(([id, answer]) => { const q = questions[Number(id)]; return q && typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 && answer < q.options.length }).map(([id, answer]) => [Number(id), Number(answer)]))
        : {}
      saved = { topic, kind, answers }
    }
  } catch { saved = fallback }
  // 정리 페이지의 ‘이 단원 문제 풀기’ 링크(?qtopic=…)로 들어오면 그 단원부터 보여 준다
  return urlTopic && topicIds.includes(urlTopic) ? { ...saved, topic: urlTopic } : saved
}

const isOx = (q: ConceptQuestion) => q.text.includes('OX')

/** 개념 문제(객관식·OX) 목록. 중간고사와 기말고사가 같은 화면을 쓰고 저장 키만 다르다. */
export default function ConceptQuiz({ id, storageKey, questions, topics, intro }: { id: string; storageKey: string; questions: ConceptQuestion[]; topics: readonly { id: string; title: string }[]; intro?: string }) {
  const topicIds = topics.map(t => t.id)
  const [initial] = useState(() => readProgress(storageKey, questions, topicIds, new URLSearchParams(location.search).get('qtopic')))
  const [topic, setTopic] = useState(initial.topic)
  const [kind, setKind] = useState(initial.kind)
  const [answers, setAnswers] = useState<Record<number, number>>(initial.answers)
  const [saveError, setSaveError] = useState(false)
  const items = questions.map((q, qid) => ({ ...q, id: qid })).filter(q => (topic === 'all' || q.topic === topic) && (kind === 'all' || (isOx(q) ? 'ox' : 'choice') === kind))
  const answered = items.filter(q => answers[q.id] !== undefined)
  const correct = answered.filter(q => answers[q.id] === q.answer).length
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify({ topic, kind, answers })); setSaveError(false) } catch { setSaveError(true) } }, [storageKey, topic, kind, answers])
  useEffect(() => {
    const restore = (event: Event) => { if ((event as CustomEvent<{ key: string }>).detail?.key !== storageKey) return; const saved = readProgress(storageKey, questions, topicIds); setTopic(saved.topic); setKind(saved.kind); setAnswers(saved.answers) }
    window.addEventListener(progressChangeEvent, restore)
    return () => window.removeEventListener(progressChangeEvent, restore)
  })
  useEffect(() => { const url = new URL(location.href); if (url.searchParams.has('qtopic')) { url.searchParams.delete('qtopic'); history.replaceState(history.state, '', url) } }, [])
  const titleOf = (t: string) => topics.find(x => x.id === t)?.title
  return <section id={id} className="content-enter" role="tabpanel">
    {intro ? <p className="algo-source-note">{intro}</p> : null}
    <QuizFilterBar topic={topic} type={kind} topics={[{ value: 'all', label: '전체' }, ...topics.map(t => ({ value: t.id, label: t.title }))]} types={[{ value: 'all', label: '전체' }, { value: 'choice', label: '객관식' }, { value: 'ox', label: 'OX' }]} onTopicChange={setTopic} onTypeChange={setKind} count={items.length} />
    <p role="status">진행 {answered.length} / {items.length} · 정답 {correct}개</p><progress max={items.length || 1} value={answered.length} aria-label="풀이 진행도" />
    <p className="algo-source-note" role="status">{saveError ? '저장 공간을 사용할 수 없어 현재 화면에서만 답안이 유지됩니다.' : '선택한 조건과 답안은 이 브라우저에 자동 저장됩니다.'}</p>
    <div className="exam-questions">{items.map((q, i) => <article className="exam-question" key={q.id} data-result={answers[q.id] === undefined ? undefined : answers[q.id] === q.answer ? 'correct' : 'incorrect'}><span className="course-tag">{isOx(q) ? 'OX' : '객관식'} · {titleOf(q.topic)}{q.concept ? ` · ${q.concept}` : ''}</span><h3>{i + 1}. {q.text}</h3>{q.code ? <pre className="sql-code"><code>{q.code}</code></pre> : null}<ChoiceOptions options={q.options} value={answers[q.id]} correctIndex={q.answer} revealed={answers[q.id] !== undefined} onChange={index => { recordMistake(storageKey, 'algorithm', String(q.id), { text: '', choice: index, submitted: true }, index === q.answer); setAnswers(previous => ({ ...previous, [q.id]: index })) }} />{answers[q.id] !== undefined ? <p className="exam-feedback" data-result={answers[q.id] === q.answer ? 'correct' : 'incorrect'} role="status"><strong>{answers[q.id] === q.answer ? '✓ 정답' : '✕ 오답'}</strong> · {q.explanation}</p> : null}</article>)}</div>
    {!items.length ? <p>이 조건에 해당하는 문제가 없습니다.</p> : null}
    <button className="algo-practice-link" onClick={() => setAnswers(previous => Object.fromEntries(Object.entries(previous).filter(([qid]) => !items.some(q => q.id === Number(qid)))))}>현재 목록 답안 초기화</button>
  </section>
}
