import PracticeTabs from '../../shared/components/PracticeTabs'
import ExamSession from '../../shared/components/ExamSession'
import MistakeReview from '../../shared/components/MistakeReview'
import { choiceKey, choiceQuestions, ergonomicsReviewSources, oxKey, oxQuestions, writtenKey, writtenQuestions } from './questions'

export type ErgonomicsView = 'ox' | 'choice' | 'written' | 'wrong'

const sets = {
  ox: { title: 'OX 개념 점검', questions: oxQuestions, key: oxKey, kinds: { ox: 'OX' }, guide: '문장이 맞으면 O, 틀리면 X. 틀린 문제는 오답 모음에 자동 저장됩니다.' },
  choice: { title: '객관식', questions: choiceQuestions, key: choiceKey, kinds: { choice: '객관식' }, guide: '강의에서 헷갈리기 쉬운 정의·수치·분류를 고릅니다.' },
  written: { title: '서술형', questions: writtenQuestions, key: writtenKey, kinds: { written: '서술형' }, guide: '1–5번이 실제 출제되는 생체신호 5문항입니다. 직접 쓴 뒤 모범 답안·채점 포인트와 비교해 스스로 채점하세요.' },
} as const

export default function ErgonomicsPractice({ view, onNavigate }: { view: ErgonomicsView; onNavigate: (view: ErgonomicsView) => void }) {
  const set = view === 'wrong' ? undefined : sets[view]
  return <section className="eng-practice">
    <header><span className="course-eyebrow">PRACTICE · 인간공학과실습</span><h1>문제 풀기</h1><p>시험 형식(OX · 객관식 · 서술형)에 맞춰 강의 개념을 점검합니다.</p></header>
    <PracticeTabs value={view} onChange={onNavigate} tabs={[
      { id: 'written', title: '서술형', description: `${writtenQuestions.length}문제 · 생체신호 5문항 포함` },
      { id: 'ox', title: 'OX', description: `${oxQuestions.length}문제 · 1–13강` },
      { id: 'choice', title: '객관식', description: `${choiceQuestions.length}문제 · 1–13강` },
      { id: 'wrong', title: '틀린 문제 확인하기', description: '오답 다시 풀기' },
    ]}/>
    {!set ? <MistakeReview course="ergonomics" sources={ergonomicsReviewSources} onStart={() => onNavigate('ox')}/> :
      <ExamSession
        key={view}
        title={`${set.title} · ${set.questions.length}문제`}
        guide={<div className="eng-practice-guide"><strong>{set.title}</strong><p>{set.guide}</p><p>강의 자료로 만든 학습용 예상 문제이며 실제 기출문제는 아닙니다. 생체신호 서술형 5문항은 공지된 실제 출제 문항입니다.</p></div>}
        questions={[...set.questions]}
        kinds={set.kinds}
        storageKey={set.key}
        reviewCourse="ergonomics"
        onOpenMistakes={() => onNavigate('wrong')}
        renderQuestion={question => <p className="course-tag">{set.questions.find(item => item.id === question.id)?.unit}</p>}
      />}
  </section>
}
