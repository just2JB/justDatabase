import { useState } from 'react'
import ExamSession from '../../../shared/components/ExamSession'
import { finalCodeSets, finalCodeUnits } from '../data/finalCodePractice'
import './exam-papers.css'

const PICK_KEY = 'justStudy.algorithm.finalcode.pick.v1'
const kinds = { code: '코드 실행 결과' }

/** 기말 코드 읽기 연습: 알고리즘을 고르면 짧은 코드 2문제가 나온다. */
export default function FinalCodePractice({ onOpenMistakes }: { onOpenMistakes: () => void }) {
  const [view, setView] = useState(() => { try { const v = localStorage.getItem(PICK_KEY); return finalCodeSets.some(s => s.view === v) ? v! : finalCodeSets[0].view } catch { return finalCodeSets[0].view } })
  const pick = (v: string) => { setView(v); try { localStorage.setItem(PICK_KEY, v) } catch { /* 저장 불가 무시 */ } }
  const index = finalCodeSets.findIndex(s => s.view === view), selected = finalCodeSets[index]
  return <>
    <div className="exam-paper-heading"><h2>코드 문제 · 알고리즘 고르기</h2><p>알고리즘마다 짧은 코드 2문제입니다. 코드를 읽고 출력을 그대로 쓰세요. 정답은 코드를 실제로 실행한 결과이고, 공백·줄바꿈은 무시하고 채점합니다. 틀린 문제는 기말 오답 모음에 쌓입니다.</p></div>
    <div className="fc-picker">{finalCodeUnits.map(u => <section key={u.unit}><h3>{u.unit}</h3><div role="group" aria-label={u.unit}>{u.views.map(v => { const s = finalCodeSets.find(x => x.view === v)!
      return <button key={v} type="button" aria-pressed={view === v} onClick={() => pick(v)}>{s.short}</button> })}</div></section>)}</div>
    <ExamSession key={selected.view} title={selected.title} questions={selected.questions} kinds={kinds} storageKey={selected.storageKey} reviewCourse="algorithm" onOpenMistakes={onOpenMistakes}
      guide={<p>{selected.guide} · {index + 1} / {finalCodeSets.length}번째 알고리즘. 다 풀었으면 {index + 1 < finalCodeSets.length ? <button type="button" className="fc-next" onClick={() => pick(finalCodeSets[index + 1].view)}>다음 알고리즘: {finalCodeSets[index + 1].short} →</button> : '모든 알고리즘을 끝냈어요!'}</p>} />
  </>
}
