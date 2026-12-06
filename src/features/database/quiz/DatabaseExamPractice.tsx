import { useEffect, useState } from 'react'
import ExamSession from '../../../shared/components/ExamSession'
import { SqlTable } from '../sql/components/SqlLessonParts'
import { mockExamKinds } from './relationMockExams'
import { fullMockExams } from './fullMockExams'
import { finalMockExams } from './finalMockExams'
import './database-exam.css'

const papers = [...finalMockExams, ...fullMockExams]
const selectionKey = 'justStudy.database.fullExamPaper.v1'
function readPaper() {
  try {
    const saved = localStorage.getItem(selectionKey)
    return papers.some(paper => paper.id === saved) ? saved! : papers[0].id
  } catch { return papers[0].id }
}

function MidtermGuide({ context }: { context: string }) {
  return <><p>1회차는 기존 문제와 풀이 기록을 유지합니다. 새 2·3회차는 이전 회차와 다른 문항으로 구성했으며, 개편 전 2·3회차의 답안은 새 문제에 반영하지 않습니다.</p><details><summary>SQL 문제의 공통 조건 · {context}</summary><p>각 SQL 문항은 제시된 기준 데이터에서 독립적으로 시작합니다. 한 문제의 INSERT·UPDATE·DELETE가 다음 문제의 데이터에 영향을 주지 않습니다. Item.price는 개당 정가, Purchase.qty는 수량, Purchase.paid는 해당 구매 건 전체의 실제 결제액입니다.</p><p>Item.item_id, Member.member_id, Purchase.purchase_id가 각 기본키입니다. Purchase.member_id와 item_id는 각각 Member와 Item을 참조합니다. MySQL 문법을 기준으로 풀고, 별도 조건이 없다면 나머지 제약은 모두 만족한다고 가정하세요.</p></details></>
}
function FinalGuide({ context, rules }: { context: string; rules?: string }) {
  return <><p>실제 시험(12월 8일 화 13:30, 60분, 검정펜)처럼 종이에 먼저 쓰고 답안을 펼쳐 비교하세요. 서술형은 SQL 전체를 손으로 써 보는 것이 목표입니다.</p><details><summary>SQL 문제의 공통 조건 · {context}</summary><p>MySQL 8 문법 기준이며, 각 문항은 아래 기준 데이터에서 독립적으로 시작합니다. {rules ?? 'Book.bookid, Customer.custid, Orders.orderid가 기본키이고 Orders.custid·bookid는 각각 Customer·Book을 참조합니다.'}</p><p>서술형은 모범 답안과 같은 결과를 내면 맞은 것으로 봅니다. 채점 포인트에 적힌 키워드(DELIMITER, FOR EACH ROW, END IF; 등)를 빠뜨리지 않았는지 확인하세요.</p></details></>
}

export default function DatabaseExamPractice({onOpenMistakes}:{onOpenMistakes:()=>void}) {
  const [paperId, setPaperId] = useState(readPaper)
  const [saveFailed, setSaveFailed] = useState(false)
  const paper = papers.find(item => item.id === paperId) ?? papers[0]
  const isFinal = 'final' in paper
  const questions = paper.questions
  const counts = Object.entries(mockExamKinds).map(([kind, label]) => `${label} ${questions.filter(question => question.kind === kind).length}`).join(' · ')
  useEffect(() => {
    try { localStorage.setItem(selectionKey, paperId); setSaveFailed(false) }
    catch { setSaveFailed(true) }
  }, [paperId])
  return <>
    <div className="database-exam-picker">
      <label htmlFor="database-exam-paper">시험 회차</label>
      <select id="database-exam-paper" value={paperId} onChange={event => setPaperId(event.target.value)} aria-describedby="database-exam-description">
        <optgroup label="기말고사 · 기출과 모의고사">{finalMockExams.map(item => <option key={item.id} value={item.id}>{item.title} · {item.questions.length}문제</option>)}</optgroup>
        <optgroup label="중간고사 · 전 범위">{fullMockExams.map(item => <option key={item.id} value={item.id}>{item.title} · {item.questions.length}문제</option>)}</optgroup>
      </select>
      <p id="database-exam-description">{paper.id === 'past-2023' ? '기출: 2023년 2학기 실제 기말고사 문제입니다. 실제 시험처럼 60분 안에 손으로 풀어 보세요.' : isFinal ? '기말 범위: 내장 함수 · NULL · 뷰 · 인덱스 · 트리거 · 프로시저 · 설계 (조인·부속질의 포함)' : '범위는 같지만 회차마다 묻는 내용과 풀이 방식이 다릅니다.'}</p>
    </div>
    {saveFailed ? <p role="status">브라우저 저장 공간을 사용할 수 없어 회차 선택이 저장되지 않습니다.</p> : null}
    <ExamSession guide={<div className="database-exam-guide"><strong>{paper.title} · {questions.length}문제</strong><span>{counts}</span><p>{paper.description}</p>{isFinal ? <FinalGuide context={paper.context} rules={finalMockExams.find(item => item.id === paper.id)?.rules}/> : <MidtermGuide context={paper.context}/>}</div>} onOpenMistakes={onOpenMistakes} reviewCourse="database" key={paperId} questions={questions} kinds={mockExamKinds} storageKey={paper.storageKey} renderQuestion={question => { const item = questions.find(item => item.id === question.id); return <><p className="course-tag">{item?.unit}</p>{item?.tables?.map(table => <div className="database-exam-table" key={table.caption}><SqlTable caption={table.caption} data={table.data}/></div>)}</> }}/>
  </>
}
