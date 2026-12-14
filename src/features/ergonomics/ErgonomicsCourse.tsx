import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { ergonomicsLessons } from './lessons'
import type { ErgonomicsLesson } from './lessons'
import { biosignalEssays } from './biosignalEssays'
import ErgonomicsSidebar from './ErgonomicsSidebar'
import BiosignalLab from './BiosignalLab'
import type { ErgonomicsView } from './ErgonomicsPractice'
import { pastQuestions } from './pastExam'
import ErgoVisual from './ErgoVisuals'
import ErgonomicsSearch, { type SearchTarget } from './ErgonomicsSearch'
import { lessonVisuals } from './visualMeta'
import MustKnow from './MustKnow'
import { mustCount } from './mustKnowData'
import '../engineering/engineering.css'
import './ergonomics.css'

const ErgonomicsPractice = lazy(() => import('./ErgonomicsPractice'))

type Route = { page: string; essay: string; view: ErgonomicsView }

function readRoute(): Route {
  const params = new URLSearchParams(location.search)
  const lesson = params.get('lesson'), page = params.get('page'), view = params.get('view'), essay = params.get('essay')
  const known = ergonomicsLessons.some(item => item.id === lesson)
  return {
    page: known ? `lesson-${lesson}` : page === 'essay' || page === 'quiz' || page === 'must' ? page : 'guide',
    essay: biosignalEssays.some(item => item.id === essay) ? essay! : biosignalEssays[0]!.id,
    view: view === 'past' || view === 'mock1' || view === 'mock2' || view === 'ox' || view === 'choice' || view === 'bank' || view === 'wrong' ? view : 'written',
  }
}

function routeUrl(route: Route) {
  const url = new URL(location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('course', 'ergonomics')
  if (route.page.startsWith('lesson-')) url.searchParams.set('lesson', route.page.slice(7))
  else if (route.page === 'essay') { url.searchParams.set('page', 'essay'); url.searchParams.set('essay', route.essay) }
  else if (route.page === 'must') url.searchParams.set('page', 'must')
  else if (route.page === 'quiz') { url.searchParams.set('page', 'quiz'); url.searchParams.set('view', route.view) }
  return url
}

const examInfo = [
  ['일시', '12월 15일 오전 10:30–12:50 · 대면, 수업 강의실'],
  ['범위', '수업 및 학습자료 전체 (최신연구동향특강 제외)'],
  ['형식', 'OX 퀴즈 · 객관식 · 서술형'],
  ['서술형', '수업에서 설명한 흐름을 이해하고 그 흐름대로 서술'],
]

function Guide({ go, onPast }: { go: (page: string) => void; onPast: () => void }) {
  return <>
    <header className="eng-intro"><span className="course-eyebrow">HUMAN FACTORS & ERGONOMICS LAB</span><h1>인간공학과실습</h1><p>강의 자료 1–13강을 시험 형식에 맞춰 정리했습니다.</p></header>
    <section className="ergo-exam" aria-label="시험 안내">{examInfo.map(([k, v]) => <div key={k}><span>{k}</span><p>{v}</p></div>)}</section>
    <button type="button" className="ergo-must-banner" onClick={() => go('must')}>
      <span className="course-eyebrow">시험 직전 · 최우선</span>
      <strong>이건 무조건 외운다 · {mustCount}개</strong>
      <em>서술형 5문항 핵심, 기출 개념, 숫자·공식만 모았습니다. 답 가리고 암기 테스트 →</em>
    </button>
    <button type="button" className="ergo-essay-banner" onClick={() => go('essay')}>
      <span className="course-eyebrow">반드시 준비 · 생체신호 실험실습</span>
      <strong>생체신호 서술형은 아래 5문항 중에서만 출제됩니다</strong>
      <ol>{biosignalEssays.map(e => <li key={e.id}>{e.short}</li>)}</ol>
      <em>답안 흐름 · 체험 · 모범 답안 보기 →</em>
    </button>
    <button type="button" className="ergo-inline-cta" onClick={onPast}>이전 시험 기출 예시 {pastQuestions.length}문제 (OX {pastQuestions.filter(q => q.kind === 'ox').length} · 서술형 {pastQuestions.filter(q => q.kind === 'written').length}) · 강의 자료 기준 답안으로 풀어 보기 →</button>
    <h2 className="ergo-subhead">강의별 개념 정리</h2>
    <div className="ergo-lesson-grid">{ergonomicsLessons.map(lesson => <button type="button" key={lesson.id} onClick={() => go(`lesson-${lesson.id}`)}>
      <span>{lesson.no} · {lesson.english}</span><strong>{lesson.title}</strong><p>{lesson.summary}</p>
    </button>)}</div>
    <p className="eng-small">강의 자료 기준으로 정리했습니다. 표에 없는 6강은 자료가 없어 제외했습니다.</p>
  </>
}

function LessonView({ lesson, index, go }: { lesson: ErgonomicsLesson; index: number; go: (page: string) => void }) {
  const prev = ergonomicsLessons[index - 1], next = ergonomicsLessons[index + 1]
  const biosignal = lesson.id === '10' || lesson.id === '11'
  return <article key={lesson.id} className="eng-lesson ergo-lesson">
    <header className="eng-heading"><span className="course-eyebrow">{lesson.no} · {lesson.english}</span><h2>{lesson.title}</h2></header>
    <p className="eng-summary">{lesson.summary}</p>
    {biosignal ? <button type="button" className="ergo-inline-cta" onClick={() => go('essay')}>이 강의는 서술형 출제 범위입니다 · 생체신호 서술형 5문항 보기 →</button> : null}
    {lesson.sections.map((section, i) => <section key={section.title} id={`ergo-section-${i}`} className="ergo-section">
      <h3><span>{String(i + 1).padStart(2, '0')}</span>{section.title}</h3>
      {section.points.length ? <ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul> : null}
      {(lessonVisuals[lesson.id]?.[section.title] ?? []).map(id => <ErgoVisual key={id} id={id} />)}
      {section.table ? <div className="ergo-table-wrap"><table className="ergo-table"><thead><tr>{section.table.head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{section.table.rows.map(row => <tr key={row.join()}>{row.map((cell, c) => <td key={c}>{cell}</td>)}</tr>)}</tbody></table></div> : null}
    </section>)}
    <div className="eng-takeaway"><strong>시험 전에 기억할 것</strong><ul>{lesson.takeaways.map(t => <li key={t}>{t}</li>)}</ul></div>
    <nav className="eng-pagination" aria-label="이전 다음 강의">
      {prev ? <button type="button" onClick={() => go(`lesson-${prev.id}`)}>← {prev.no} {prev.title}</button> : <button type="button" onClick={() => go('guide')}>← 시험 안내</button>}
      {next ? <button type="button" onClick={() => go(`lesson-${next.id}`)}>{next.no} {next.title} →</button> : <button type="button" onClick={() => go('quiz')}>문제 풀기 →</button>}
    </nav>
  </article>
}

function EssayView({ essayId, onSelect, onPractice }: { essayId: string; onSelect: (id: string) => void; onPractice: () => void }) {
  const essay = biosignalEssays.find(e => e.id === essayId)!
  const [shown, setShown] = useState(false)
  useEffect(() => setShown(false), [essayId])
  return <article className="ergo-essay">
    <header className="eng-heading"><span className="course-eyebrow">BIOSIGNAL ESSAY · 출제 5문항</span><h2>생체신호 서술형</h2><p>공지된 5문항 중에서만 출제됩니다. 강의에서 설명한 순서대로 답안 흐름을 잡았습니다.</p></header>
    <div className="ergo-essay-tabs" role="group" aria-label="서술형 문항 선택">{biosignalEssays.map((e, i) => <button key={e.id} type="button" aria-pressed={e.id === essayId} onClick={() => onSelect(e.id)}><span>{i + 1}</span>{e.short}</button>)}</div>
    <section className="ergo-prompt" key={essay.id}><span className="course-tag">{essay.lecture}</span><h3>{essay.prompt}</h3></section>
    <section className="ergo-section"><h3><span>01</span>답안 흐름 · 이 순서로 쓰기</h3>
      <ol className="ergo-flow">{essay.flow.map(f => <li key={f.step}><strong>{f.step}</strong><p>{f.detail}</p></li>)}</ol>
    </section>
    <section className="ergo-section"><h3><span>02</span>꼭 들어가야 할 키워드</h3><div className="ergo-keywords">{essay.keywords.map(k => <span key={k}>{k}</span>)}</div></section>
    <section className="eng-experience ergo-lab" aria-label="개념 체험"><span className="course-eyebrow">TRY IT · 이해를 위한 예시 데이터</span><BiosignalLab key={essay.id} id={essay.id} /></section>
    <section className="ergo-section"><h3><span>03</span>모범 답안</h3>
      {shown ? <div className="ergo-answer">{essay.answer.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div> : <p className="ergo-small">먼저 흐름과 키워드만 보고 머릿속으로 써 본 뒤 열어 보세요.</p>}
      <div className="eng-actions"><button type="button" className="ergo-primary" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? '모범 답안 가리기' : '모범 답안 보기'}</button><button type="button" onClick={onPractice}>직접 써 보고 채점하기 →</button></div>
    </section>
    <section className="ergo-section"><h3><span>04</span>헷갈리기 쉬운 부분</h3><ul className="ergo-pitfalls">{essay.pitfalls.map(p => <li key={p}>{p}</li>)}</ul></section>
  </article>
}

export default function ErgonomicsCourse() {
  const [route, setRoute] = useState(readRoute)
  const [scrollKey, setScrollKey] = useState(0)
  const [anchor, setAnchor] = useState<{ id: string; n: number } | null>(null)
  useEffect(() => {
    const restore = () => setRoute(readRoute())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  const lessonIndex = ergonomicsLessons.findIndex(l => `lesson-${l.id}` === route.page)
  const lesson = ergonomicsLessons[lessonIndex]
  const label = lesson ? `${lesson.no} ${lesson.title}` : route.page === 'essay' ? '생체신호 서술형' : route.page === 'must' ? '무조건 외울 것' : route.page === 'quiz' ? '문제 풀기' : '시험 안내'
  useEffect(() => { document.title = `${label} · 인간공학 · justStudy` }, [label])
  useLayoutEffect(() => { if (scrollKey) window.scrollTo({ top: 0, behavior: 'instant' }) }, [scrollKey])
  function push(next: Route, scroll = true) {
    const url = routeUrl(next)
    if (url.href !== location.href) history.pushState(null, '', url)
    setRoute(next)
    setAnchor(null)
    if (scroll) setScrollKey(k => k + 1)
  }
  const go = (page: string) => push({ ...route, page })
  useEffect(() => {
    if (!anchor) return
    const timer = window.setTimeout(() => {
      const el = document.getElementById(anchor.id)
      if (!el) return
      el.scrollIntoView({ block: 'start', behavior: 'instant' })
      el.classList.remove('ergo-search-hit'); void el.offsetWidth; el.classList.add('ergo-search-hit')
    }, 0)
    return () => window.clearTimeout(timer)
  }, [anchor, route])
  function search(target: SearchTarget) {
    push({ ...route, page: target.page, essay: target.essay ?? route.essay, view: (target.view as ErgonomicsView | undefined) ?? route.view })
    setAnchor(target.anchor ? { id: target.anchor, n: Date.now() } : null)
  }
  return <div className="app-shell engineering-study-shell ergonomics-shell"><a className="skip-link" href="#main">본문으로 이동</a>
    <ErgonomicsSidebar page={route.page} onNavigate={go} />
    <main id="main"><header className="topbar"><span>인간공학 <span className="slash">/</span> {label}</span><ErgonomicsSearch onSelect={search} /></header>
      <div className="document eng-main page-enter">
        {route.page === 'quiz' ? <Suspense fallback={<p role="status">문제를 불러오고 있어요.</p>}><ErgonomicsPractice view={route.view} onNavigate={view => push({ ...route, page: 'quiz', view })} /></Suspense>
          : route.page === 'must' ? <MustKnow />
          : route.page === 'essay' ? <EssayView essayId={route.essay} onSelect={essay => push({ ...route, essay }, false)} onPractice={() => push({ ...route, page: 'quiz', view: 'written' })} />
          : lesson ? <LessonView lesson={lesson} index={lessonIndex} go={go} />
          : <Guide go={go} onPast={() => push({ ...route, page: 'quiz', view: 'past' })} />}
      </div>
    </main>
  </div>
}
