import { lazy, Suspense, useEffect, useState } from 'react'
import PracticeTabs from '../../../shared/components/PracticeTabs'
import ChoiceOptions from '../../../shared/components/ChoiceOptions'
import QuizFilterBar from '../../../shared/components/QuizFilterBar'
import PythonRunner from '../components/PythonRunner'
import QuickSortPractice from '../components/QuickSortPractice'
import ExamPractice from '../components/ExamPractice'
import TraversalPractice from '../components/TraversalPractice'
import AlgorithmExamPapers from '../components/AlgorithmExamPapers'
import { examPractice, traversalPractice } from '../data/examPractice'
import { algorithmMockKinds, algorithmMockSets } from '../data/algorithmMockSets'
import { questions } from '../data/algorithmQuestions'
import { algorithmLessons } from '../data/algorithmLessons'
import { recordMistake, progressChangeEvent } from '../../../shared/quiz/mistakeStorage'
import { pushLocation, scrollToTarget } from '../../../shared/navigation'

const AlgorithmMistakes = lazy(() => import('../components/AlgorithmMistakes'))
const PreExamPapers = lazy(() => import('../components/PreExamPapers'))
const FinalExamPapers = lazy(() => import('../components/FinalExamPapers'))

const conceptStorageKey = 'justStudy.algorithm.conceptQuiz.v1'
type QuizView = 'quiz' | 'python' | 'rounds' | 'exam' | 'wrong' | 'mock' | 'preexam' | 'preexam1' | 'preexam2' | 'mock1' | 'mock2' | 'mock3' | 'mock4' | 'mock5' | 'traversal' | 'final' | 'final1' | 'final2' | 'final3' | 'finalwrong'
const viewHashes: Record<QuizView, string> = { quiz: 'concept-practice', python: 'python-practice', rounds: 'quick-round-practice', exam: 'exam-practice', wrong: 'wrong-review', traversal: 'traversal-practice', mock: 'mock-exams', preexam: 'pre-exam', preexam1: 'pre-exam-1', preexam2: 'pre-exam-2', mock1: 'mock-exam-1', mock2: 'mock-exam-2', mock3: 'mock-exam-3', mock4: 'mock-exam-4', mock5: 'mock-exam-5', final: 'final-exams', final1: 'final-exam-1', final2: 'final-exam-2', final3: 'final-exam-3', finalwrong: 'final-wrong-review' }
function viewFromHash(): QuizView {
  const found = (Object.keys(viewHashes) as QuizView[]).find(view => location.hash === `#${viewHashes[view]}`)
  return found ?? 'final'
}
const midTabs: { id: QuizView; title: string; description: string }[] = [{id:'exam',title:'시험 대비',description:`힌트 없이 · 코드 해석·서술 · ${examPractice.length}문제`},{id:'mock',title:'모의고사',description:'1~5회 모아 보기 · 이전 진도 이어 풀기'},{id:'preexam',title:'시험 직전',description:'35문제씩 · 시험지 2개 · 행별 확인·시각화'},{id:'quiz',title:'개념 문제 풀이',description:'개념과 점근적 표기 확인'},{id:'python',title:'Python 실습',description:'코드 작성·실행·모범 답안'},{id:'traversal',title:'DFS·BFS 순서',description:`그래프를 보고 방문 순서 맞추기 · ${traversalPractice.length}문제`},{id:'rounds',title:'정렬 과정 쓰기',description:'퀵 정렬 회전별 표 · 7문제'},{id:'wrong',title:'중간 오답 모음',description:'중간고사 범위에서 틀린 문제 · 다시 풀기'}]
const finalTabs: { id: QuizView; title: string; description: string }[] = [{id:'final',title:'기말 모의고사',description:'5장 후반~10장 · 16문제씩 3회 · 코드 출력 중심'},{id:'finalwrong',title:'기말 오답 모음',description:'기말 모의고사에서 틀린 문제만 · 다시 풀기'}]
type SavedConceptProgress = { topic: string; kind: string; answers: Record<number, number> }
function readConceptProgress(): SavedConceptProgress {
  const fallback = { topic: 'all', kind: 'all', answers: {} }
  try {
    const value: unknown = JSON.parse(localStorage.getItem(conceptStorageKey) ?? '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback
    const saved = value as Partial<SavedConceptProgress>
    const topic = typeof saved.topic === 'string' && (saved.topic === 'all' || algorithmLessons.some(lesson => lesson.id === saved.topic)) ? saved.topic : 'all'
    const kind = typeof saved.kind === 'string' && (saved.kind === 'choice' || saved.kind === 'ox') ? saved.kind : 'all'
    const answers = saved.answers && typeof saved.answers === 'object' && !Array.isArray(saved.answers)
      ? Object.fromEntries(Object.entries(saved.answers).filter(([id, answer]) => { const question = questions[Number(id)]; return question && typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 && answer < question.options.length }).map(([id, answer]) => [Number(id), Number(answer)]))
      : {}
    return { topic, kind, answers }
  } catch { return fallback }
}

export default function AlgorithmQuizPage() {
  const [initialProgress] = useState(readConceptProgress)
  const [view, setView] = useState<QuizView>(viewFromHash)
  const isMock = view.startsWith('mock')
  const isPreExam = view.startsWith('preexam')
  const isFinal = view.startsWith('final')
  const mainView: QuizView = isMock ? 'mock' : isPreExam ? 'preexam' : isFinal && view !== 'finalwrong' ? 'final' : view
  const term = isFinal ? 'final' : 'mid'
  const [topic, setTopic] = useState(initialProgress.topic)
  const [kind, setKind] = useState(initialProgress.kind)
  const [answers, setAnswers] = useState<Record<number, number>>(initialProgress.answers)
  const [saveError, setSaveError] = useState(false)
  const items = questions.map((q, id) => ({ ...q, id })).filter(q => (topic === 'all' || q.topic === topic) && (kind === 'all' || (q.text.includes('OX') ? 'ox' : 'choice') === kind))
  const answered = items.filter(q => answers[q.id] !== undefined)
  const correct = answered.filter(q => answers[q.id] === q.answer).length
  useEffect(() => { try { localStorage.setItem(conceptStorageKey, JSON.stringify({ topic, kind, answers })); setSaveError(false) } catch { setSaveError(true) } }, [topic, kind, answers])
  useEffect(()=>{
    const restore=()=>setView(viewFromHash())
    window.addEventListener('popstate',restore)
    return()=>window.removeEventListener('popstate',restore)
  },[])
  useEffect(()=>{
    const restore=(event:Event)=>{if((event as CustomEvent<{key:string}>).detail?.key!==conceptStorageKey)return;const saved=readConceptProgress();setTopic(saved.topic);setKind(saved.kind);setAnswers(saved.answers)}
    window.addEventListener(progressChangeEvent,restore)
    return()=>window.removeEventListener(progressChangeEvent,restore)
  },[])
  function changeView(next: QuizView) {
    setView(next)
    const url = new URL(location.href)
    url.hash = viewHashes[next]
    pushLocation(url)
    scrollToTarget('practice-tabs')
  }
  return <>
    <div className="page-heading"><h1>알고리즘 문제 풀기 · {term === 'final' ? '기말고사' : '중간고사'}</h1><p>{term === 'final' ? '기말 범위(5장 분할 정복 후반 ~ 10장 NP-완전) 문제만 모았습니다. 시험은 16문항·50분, 코드 실행 결과를 쓰는 문제가 약 절반입니다.' : '중간고사 범위(1장 ~ 5장 분할 정복 전반) 문제입니다. 개념 문제와 Python 코딩 실습을 함께 연습하세요.'}</p></div>
    <div className="exam-term-switch" role="group" aria-label="시험 선택"><button type="button" aria-pressed={term === 'final'} onClick={() => changeView('final')}><strong>기말고사</strong><span>5장 후반 ~ 10장 · 12월 18일</span></button><button type="button" aria-pressed={term === 'mid'} onClick={() => changeView('mock')}><strong>중간고사</strong><span>1장 ~ 5장 전반 · 지난 범위 복습</span></button></div>
    {term === 'final' ? <p className="exam-term-note">개념이 헷갈리면 <a href="?course=algorithm&amp;topic=final-tree">기말 핵심 정리(단계별 시각화) →</a></p> : null}
    <PracticeTabs value={mainView} onChange={changeView} tabs={term === 'final' ? finalTabs : midTabs}/>
    {view === 'quiz' ? <section id="concept-practice" className="content-enter" role="tabpanel">
      <QuizFilterBar topic={topic} type={kind} topics={[{ value: 'all', label: '전체' }, ...algorithmLessons.map(lesson => ({ value: lesson.id, label: lesson.title }))]} types={[{ value: 'all', label: '전체' }, { value: 'choice', label: '객관식' }, { value: 'ox', label: 'OX' }]} onTopicChange={setTopic} onTypeChange={setKind} count={items.length} />
      <p role="status">진행 {answered.length} / {items.length} · 정답 {correct}개</p><progress max={items.length || 1} value={answered.length} aria-label="풀이 진행도" />
      <p className="algo-source-note" role="status">{saveError ? '저장 공간을 사용할 수 없어 현재 화면에서만 답안이 유지됩니다.' : '선택한 조건과 답안은 이 브라우저에 자동 저장됩니다.'}</p>
      <div className="exam-questions">{items.map((q, i) => <article className="exam-question" key={q.id} data-result={answers[q.id]===undefined?undefined:answers[q.id]===q.answer?'correct':'incorrect'}><span className="course-tag">{q.text.includes('OX') ? 'OX' : '객관식'} · {algorithmLessons.find(l => l.id === q.topic)?.title}</span><h3>{i + 1}. {q.text}</h3>{q.code ? <pre className="sql-code"><code>{q.code}</code></pre> : null}<ChoiceOptions options={q.options} value={answers[q.id]} correctIndex={q.answer} revealed={answers[q.id]!==undefined} onChange={index=>{recordMistake(conceptStorageKey,'algorithm',String(q.id),{text:'',choice:index,submitted:true},index===q.answer);setAnswers(previous=>({...previous,[q.id]:index}))}}/>{answers[q.id] !== undefined ? <p className="exam-feedback" data-result={answers[q.id]===q.answer?'correct':'incorrect'} role="status"><strong>{answers[q.id] === q.answer ? '✓ 정답' : '✕ 오답'}</strong> · {q.explanation}</p> : null}</article>)}</div>
      {!items.length ? <p>이 조건에 해당하는 문제가 없습니다.</p> : null}
      <button className="algo-practice-link" onClick={() => setAnswers(previous => Object.fromEntries(Object.entries(previous).filter(([id]) => !items.some(q => q.id === Number(id)))))}>현재 목록 답안 초기화</button>
    </section> : <div className="content-enter" role="tabpanel">{view === 'wrong' || view === 'finalwrong' ? <Suspense fallback={<p role="status">오답 기록을 불러오는 중…</p>}><AlgorithmMistakes term={term} onStart={()=>changeView(term === 'final' ? 'final' : 'quiz')}/></Suspense> : view === 'exam' ? <ExamPractice onOpenMistakes={()=>changeView('wrong')} /> : isMock ? <section id={viewHashes[view]}><AlgorithmExamPapers sets={algorithmMockSets} kinds={algorithmMockKinds} activeView={view} onSelect={next=>changeView(next as QuizView)} onOpenMistakes={()=>changeView('wrong')}/></section> : isFinal ? <section id={viewHashes[view]}><Suspense fallback={<p role="status">기말 모의고사를 불러오는 중…</p>}><FinalExamPapers activeView={view} onSelect={next=>changeView(next as QuizView)} onOpenMistakes={()=>changeView('finalwrong')}/></Suspense></section> : isPreExam ? <section id={viewHashes[view]}><Suspense fallback={<p role="status">시험 직전 시험지를 불러오는 중…</p>}><PreExamPapers activeView={view} onSelect={next=>changeView(next as QuizView)} onOpenMistakes={()=>changeView('wrong')}/></Suspense></section> : view === 'traversal' ? <TraversalPractice onOpenMistakes={()=>changeView('wrong')} /> : view === 'rounds' ? <QuickSortPractice /> : <PythonRunner />}</div>}
  </>
}
