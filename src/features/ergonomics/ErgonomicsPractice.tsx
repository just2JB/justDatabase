import PracticeTabs from '../../shared/components/PracticeTabs'
import ExamSession from '../../shared/components/ExamSession'
import MistakeReview from '../../shared/components/MistakeReview'
import { pastKey, pastKinds, pastQuestions } from './pastExam'
import { choiceKey, choiceQuestions, ergonomicsReviewSources, oxKey, oxQuestions, writtenKey, writtenQuestions } from './questions'

export type ErgonomicsView = 'past' | 'ox' | 'choice' | 'written' | 'wrong'

const sets = {
  past: { title: '기출 예시', questions: pastQuestions, key: pastKey, kinds: pastKinds, guide: '강의평 앱 시험 정보에 올라온 이전 시험 문제 예시 17개입니다. 답안은 강의 자료 기준으로 작성했고, RULA·근골격계 질환 원인은 받은 자료에 없어 일반 정의로 표시해 두었습니다.' },
  ox: { title: 'OX 개념 점검', questions: oxQuestions, key: oxKey, kinds: { ox: 'OX' }, guide: '문장이 맞으면 O, 틀리면 X. 틀린 문제는 오답 모음에 자동 저장됩니다.' },
  choice: { title: '객관식', questions: choiceQuestions, key: choiceKey, kinds: { choice: '객관식' }, guide: '강의에서 헷갈리기 쉬운 정의·수치·분류를 고릅니다.' },
  written: { title: '서술형', questions: writtenQuestions, key: writtenKey, kinds: { written: '서술형' }, guide: '1–5번이 실제 출제되는 생체신호 5문항입니다. 직접 쓴 뒤 모범 답안·채점 포인트와 비교해 스스로 채점하세요.' },
} as const

export default function ErgonomicsPractice({ view, onNavigate }: { view: ErgonomicsView; onNavigate: (view: ErgonomicsView) => void }) {
  const set = view === 'wrong' ? undefined : sets[view]
  return <section className="eng-practice">
    <header><span className="course-eyebrow">PRACTICE · 인간공학과실습</span><h1>문제 풀기</h1><p>시험 형식(OX · 객관식 · 서술형)에 맞춰 강의 개념을 점검합니다.</p></header>
    <PracticeTabs value={view} onChange={onNavigate} tabs={[
      { id: 'past', title: '기출 예시', description: `${pastQuestions.length}문제 · 이전 시험 문제` },
      { id: 'written', title: '서술형', description: `${writtenQuestions.length}문제 · 생체신호 5문항 포함` },
      { id: 'ox', title: 'OX', description: `${oxQuestions.length}문제 · 1–13강` },
      { id: 'choice', title: '객관식', description: `${choiceQuestions.length}문제 · 1–13강` },
      { id: 'wrong', title: '틀린 문제 확인하기', description: '오답 다시 풀기' },
    ]}/>
    {!set ? <MistakeReview course="ergonomics" sources={ergonomicsReviewSources} onStart={() => onNavigate('ox')}/> :
      <ExamSession
        key={view}
        title={`${set.title} · ${set.questions.length}문제`}
        guide={<div className="eng-practice-guide"><strong>{set.title}</strong><p>{set.guide}</p>{view === 'past' ? <p>문제는 이전 수강생이 기억해 올린 예시라 실제 문구와 다를 수 있습니다.</p> : <p>강의 자료로 만든 학습용 예상 문제이며 실제 기출문제는 아닙니다. 생체신호 서술형 5문항은 공지된 실제 출제 문항입니다.</p>}</div>}
        questions={[...set.questions]}
        kinds={set.kinds}
        storageKey={set.key}
        reviewCourse="ergonomics"
        onOpenMistakes={() => onNavigate('wrong')}
        renderQuestion={question => <p className="course-tag">{set.questions.find(item => item.id === question.id)?.unit}</p>}
      />}
  </section>
}
