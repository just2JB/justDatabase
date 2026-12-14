import { useMemo, useState } from 'react'
import { biosignalEssays } from './biosignalEssays'
import { ergonomicsLessons } from './lessons'
import { pastQuestions } from './pastExam'
import { mockExamSets } from './mockExams'
import { lessonVisuals, visualMeta, type VisualId } from './visualMeta'
import { mustGroups } from './mustKnowData'

export type SearchTarget = { page: string; essay?: string; view?: string; anchor?: string }
type Entry = { title: string; crumb: string; text: string; target: SearchTarget }

const entries: Entry[] = [
  ...mustGroups.flatMap(group => group.items.map(item => ({ title: item.q, crumb: `무조건 외울 것 · ${group.title}`, text: item.a, target: { page: 'must', anchor: `ergo-must-${item.id}` } }))),
  ...ergonomicsLessons.flatMap(lesson => [
    { title: `${lesson.no} ${lesson.title}`, crumb: '강의 요약', text: `${lesson.english} ${lesson.summary} ${lesson.takeaways.join(' ')}`, target: { page: `lesson-${lesson.id}` } },
    ...lesson.sections.map((section, i) => ({ title: section.title, crumb: `${lesson.no} ${lesson.title}`, text: [...section.points, ...(section.table?.rows.flat() ?? [])].join(' '), target: { page: `lesson-${lesson.id}`, anchor: `ergo-section-${i}` } })),
  ]),
  ...Object.entries(lessonVisuals).flatMap(([lessonId, sections]) => Object.values(sections).flat().map((id: VisualId) => {
    const lesson = ergonomicsLessons.find(l => l.id === lessonId)!
    return { title: visualMeta[id].title, crumb: `시각화 · ${lesson.no} ${lesson.title}`, text: visualMeta[id].keywords, target: { page: `lesson-${lessonId}`, anchor: `ergo-visual-${id}` } }
  })),
  ...biosignalEssays.map(essay => ({ title: essay.short, crumb: '생체신호 서술형', text: `${essay.prompt} ${essay.keywords.join(' ')} ${essay.answer} ${essay.pitfalls.join(' ')}`, target: { page: 'essay', essay: essay.id } })),
  ...pastQuestions.map(q => ({ title: q.prompt, crumb: `기출 예시 · ${q.unit}`, text: `${q.answer} ${q.explanation}`, target: { page: 'quiz', view: 'past' } })),
  ...mockExamSets.flatMap(set => set.questions.map(q => ({ title: q.prompt, crumb: `${set.title} · ${q.unit}`, text: `${q.answer} ${q.explanation}`, target: { page: 'quiz', view: set.id } }))),
]

const norm = (s: string) => s.toLocaleLowerCase().replace(/\s+/g, '')
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function snippet(text: string, tokens: string[]) {
  const lower = text.toLocaleLowerCase()
  const at = Math.max(0, Math.min(...tokens.map(t => { const i = lower.indexOf(t); return i < 0 ? Infinity : i })))
  const start = Number.isFinite(at) ? Math.max(0, at - 30) : 0
  return (start ? '…' : '') + text.slice(start, start + 110) + (text.length > start + 110 ? '…' : '')
}

function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  if (!tokens.length) return <>{text}</>
  const parts = text.split(new RegExp(`(${tokens.map(escape).join('|')})`, 'gi'))
  return <>{parts.map((p, i) => tokens.includes(p.toLocaleLowerCase()) ? <mark key={i}>{p}</mark> : p)}</>
}

export default function ErgonomicsSearch({ onSelect }: { onSelect: (target: SearchTarget) => void }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const tokens = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const results = useMemo(() => {
    if (!tokens.length) return []
    const keys = tokens.map(norm)
    return entries.map(entry => {
      const title = norm(entry.title), body = norm(`${entry.crumb} ${entry.text}`)
      if (!keys.every(k => title.includes(k) || body.includes(k))) return null
      return { entry, score: keys.filter(k => title.includes(k)).length * 10 + (entry.target.anchor?.startsWith('ergo-visual') ? 3 : 0) + (entry.target.page.startsWith('lesson') ? 2 : 0) + (entry.target.page === 'must' ? 6 : 0) }
    }).filter((r): r is { entry: Entry; score: number } => r !== null).sort((a, b) => b.score - a.score).slice(0, 40).map(r => r.entry)
  }, [query])
  function go(entry: Entry) { onSelect(entry.target); setOpen(false) }
  return <div className="search-container" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <div className="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
      <input aria-label="인간공학 개념 검색" placeholder="개념 검색 (예: RMSSD, 멘탈 모델)" value={query} onFocus={() => setOpen(true)} onChange={e => { setQuery(e.target.value); setOpen(true) }} onKeyDown={e => { if (e.key === 'Escape') setOpen(false); if (e.key === 'Enter' && results[0]) go(results[0]) }} />
      {query ? <button type="button" aria-label="검색어 지우기" onClick={() => { setQuery(''); setOpen(true) }}>지우기</button> : <span>검색</span>}</div>
    {open && tokens.length ? <div className="search-results ergo-search-results"><p role="status">검색 결과 {results.length}개{results.length === 40 ? ' (상위 40개)' : ''}</p>
      {results.length ? <ul>{results.map((entry, i) => <li key={`${entry.crumb}-${entry.title}-${i}`}><button type="button" onClick={() => go(entry)}><em>{entry.crumb}</em><strong><Highlight text={entry.title} tokens={tokens} /></strong><span><Highlight text={snippet(entry.text, tokens)} tokens={tokens} /></span></button></li>)}</ul>
        : <div className="empty-search">일치하는 개념이 없습니다.<br />다른 키워드로 검색해 보세요.</div>}</div> : null}
  </div>
}
