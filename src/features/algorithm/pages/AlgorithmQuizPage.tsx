import { lazy, Suspense, useEffect, useState } from 'react'
import PracticeTabs from '../../../shared/components/PracticeTabs'
import PythonRunner from '../components/PythonRunner'
import ConceptQuiz from '../components/ConceptQuiz'
import { finalConceptQuestions } from '../final/finalConceptQuestions'
import { finalTopics } from '../final/finalTopics'
import QuickSortPractice from '../components/QuickSortPractice'
import ExamPractice from '../components/ExamPractice'
import TraversalPractice from '../components/TraversalPractice'
import AlgorithmExamPapers from '../components/AlgorithmExamPapers'
import { examPractice, traversalPractice } from '../data/examPractice'
import { algorithmMockKinds, algorithmMockSets } from '../data/algorithmMockSets'
import { questions } from '../data/algorithmQuestions'
import { algorithmLessons } from '../data/algorithmLessons'
import { pushLocation, scrollToTarget } from '../../../shared/navigation'
const FinalDrills = lazy(() => import('../final/FinalDrills'))
const FinalNotes = lazy(() => import('../final/notes/FinalNotes'))
const FinalCodePractice = lazy(() => import('../components/FinalCodePractice'))

const AlgorithmMistakes = lazy(() => import('../components/AlgorithmMistakes'))
const PreExamPapers = lazy(() => import('../components/PreExamPapers'))
const FinalExamPapers = lazy(() => import('../components/FinalExamPapers'))

const conceptStorageKey = 'justStudy.algorithm.conceptQuiz.v1'
const finalConceptStorageKey = 'justStudy.algorithm.finalConceptQuiz.v1'
type QuizView = 'quiz' | 'python' | 'rounds' | 'exam' | 'wrong' | 'mock' | 'preexam' | 'preexam1' | 'preexam2' | 'mock1' | 'mock2' | 'mock3' | 'mock4' | 'mock5' | 'traversal' | 'final' | 'final1' | 'final2' | 'final3' | 'final4' | 'finalwrong' | 'finalconcept' | 'finaldrill' | 'finalnote' | 'finalcode'
const viewHashes: Record<QuizView, string> = { quiz: 'concept-practice', python: 'python-practice', rounds: 'quick-round-practice', exam: 'exam-practice', wrong: 'wrong-review', traversal: 'traversal-practice', mock: 'mock-exams', preexam: 'pre-exam', preexam1: 'pre-exam-1', preexam2: 'pre-exam-2', mock1: 'mock-exam-1', mock2: 'mock-exam-2', mock3: 'mock-exam-3', mock4: 'mock-exam-4', mock5: 'mock-exam-5', final: 'final-exams', final1: 'final-exam-1', final2: 'final-exam-2', final3: 'final-exam-3', final4: 'final-exam-4', finalwrong: 'final-wrong-review', finalconcept: 'final-concept-practice', finaldrill: 'final-visual-practice', finalnote: 'final-note', finalcode: 'final-code-practice' }
function viewFromHash(): QuizView {
  const found = (Object.keys(viewHashes) as QuizView[]).find(view => location.hash === `#${viewHashes[view]}`)
  return found ?? 'final'
}
const midTabs: { id: QuizView; title: string; description: string }[] = [{id:'exam',title:'시험 대비',description:`힌트 없이 · 코드 해석·서술 · ${examPractice.length}문제`},{id:'mock',title:'모의고사',description:'1~5회 모아 보기 · 이전 진도 이어 풀기'},{id:'preexam',title:'시험 직전',description:'35문제씩 · 시험지 2개 · 행별 확인·시각화'},{id:'quiz',title:'개념 문제 풀이',description:'개념과 점근적 표기 확인'},{id:'python',title:'Python 실습',description:'코드 작성·실행·모범 답안'},{id:'traversal',title:'DFS·BFS 순서',description:`그래프를 보고 방문 순서 맞추기 · ${traversalPractice.length}문제`},{id:'rounds',title:'정렬 과정 쓰기',description:'퀵 정렬 회전별 표 · 7문제'},{id:'wrong',title:'중간 오답 모음',description:'중간고사 범위에서 틀린 문제 · 다시 풀기'}]
const finalTabs: { id: QuizView; title: string; description: string }[] = [{id:'finalnote',title:'시험지 노트',description:'유형별 개념·함정 · 칸에 써서 바로 채점 · 예시문제'},{id:'final',title:'기말 모의고사',description:'5장 후반~10장 · 16문제씩 4회 · 코드 출력 중심'},{id:'finalcode',title:'코드 문제',description:'알고리즘마다 2문제 · 25종 · 코드 보고 출력 쓰기'},{id:'finaldrill',title:'시각화 문제',description:'그림을 직접 눌러 푸는 27종 · 랜덤 출제'},{id:'finalconcept',title:'기말 개념 문제',description:`단원·개념별 객관식·OX · ${finalConceptQuestions.length}문제`},{id:'finalwrong',title:'기말 오답 모음',description:'기말 모의고사·개념 문제에서 틀린 문제만 · 다시 풀기'}]
export default function AlgorithmQuizPage() {
  const [view, setView] = useState<QuizView>(viewFromHash)
  const isMock = view.startsWith('mock')
  const isPreExam = view.startsWith('preexam')
  const isFinal = view.startsWith('final')
  const mainView: QuizView = isMock ? 'mock' : isPreExam ? 'preexam' : isFinal && view !== 'finalwrong' && view !== 'finalconcept' && view !== 'finaldrill' && view !== 'finalnote' && view !== 'finalcode' ? 'final' : view
  const term = isFinal ? 'final' : 'mid'
  useEffect(()=>{
    const restore=()=>setView(viewFromHash())
    window.addEventListener('popstate',restore)
    return()=>window.removeEventListener('popstate',restore)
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
    {view === 'finalcode' ? <section id={viewHashes[view]} className="content-enter" role="tabpanel"><Suspense fallback={<p role="status">코드 문제를 불러오는 중…</p>}><FinalCodePractice onOpenMistakes={()=>changeView('finalwrong')} /></Suspense></section> : view === 'finalnote' ? <Suspense fallback={<p role="status">시험지 노트를 불러오는 중…</p>}><FinalNotes /></Suspense> : view === 'finaldrill' ? <Suspense fallback={<p role="status">시각화 문제를 불러오는 중…</p>}><FinalDrills /></Suspense> : view === 'quiz' || view === 'finalconcept' ? (view === 'quiz' ? <ConceptQuiz key="mid" id="concept-practice" storageKey={conceptStorageKey} questions={questions} topics={algorithmLessons} /> : <ConceptQuiz key="final" id="final-concept-practice" storageKey={finalConceptStorageKey} questions={finalConceptQuestions} topics={finalTopics.filter(t => t.id !== 'final-summary' && t.id !== 'final-cheat')} intro="기말 정리 페이지의 개념마다 만든 문제입니다. 코드가 있는 문제는 실제로 실행해 정답을 확인했습니다. 틀린 문제는 기말 오답 모음에 쌓입니다." />)
 : <div className="content-enter" role="tabpanel">{view === 'wrong' || view === 'finalwrong' ? <Suspense fallback={<p role="status">오답 기록을 불러오는 중…</p>}><AlgorithmMistakes term={term} onStart={()=>changeView(term === 'final' ? 'final' : 'quiz')}/></Suspense> : view === 'exam' ? <ExamPractice onOpenMistakes={()=>changeView('wrong')} /> : isMock ? <section id={viewHashes[view]}><AlgorithmExamPapers sets={algorithmMockSets} kinds={algorithmMockKinds} activeView={view} onSelect={next=>changeView(next as QuizView)} onOpenMistakes={()=>changeView('wrong')}/></section> : isFinal ? <section id={viewHashes[view]}><Suspense fallback={<p role="status">기말 모의고사를 불러오는 중…</p>}><FinalExamPapers activeView={view} onSelect={next=>changeView(next as QuizView)} onOpenMistakes={()=>changeView('finalwrong')}/></Suspense></section> : isPreExam ? <section id={viewHashes[view]}><Suspense fallback={<p role="status">시험 직전 시험지를 불러오는 중…</p>}><PreExamPapers activeView={view} onSelect={next=>changeView(next as QuizView)} onOpenMistakes={()=>changeView('wrong')}/></Suspense></section> : view === 'traversal' ? <TraversalPractice onOpenMistakes={()=>changeView('wrong')} /> : view === 'rounds' ? <QuickSortPractice /> : <PythonRunner />}</div>}
  </>
}
