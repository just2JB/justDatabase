import { useEffect, useState } from 'react'
import { mustCount, mustGroups, mustTagLabel, type MustTag } from './mustKnowData'

const storageKey = 'justStudy.ergonomics.mustknow.v1'
type Filter = 'all' | MustTag

function readDone(): string[] {
  try { const v = JSON.parse(localStorage.getItem(storageKey) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [] } catch { return [] }
}

export default function MustKnow() {
  const [done, setDone] = useState<string[]>(readDone)
  const [hide, setHide] = useState(false)
  const [hideDone, setHideDone] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [shown, setShown] = useState<string[]>([])
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(done)) } catch { /* 저장 불가 시 화면에서만 유지 */ } }, [done])
  const toggle = (list: string[], id: string) => list.includes(id) ? list.filter(x => x !== id) : [...list, id]
  const visible = (tags: MustTag[]) => filter === 'all' || tags.includes(filter)
  const filters: [Filter, string][] = [['all', '전체'], ['essay', mustTagLabel.essay], ['past', mustTagLabel.past], ['num', mustTagLabel.num]]
  return <article className="ergo-must">
    <header className="eng-intro"><span className="course-eyebrow">MUST MEMORIZE · 시험 직전</span><h1>이건 무조건 외운다</h1>
      <p>생체신호 서술형 5문항, 기출에 나온 개념, 숫자·공식·목록만 {mustCount}개로 추렸습니다. 답을 가리고 떠올려 본 뒤, 외운 항목은 체크하세요.</p></header>
    <div className="ergo-must-bar">
      <div className="ergo-toggle">{filters.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}</div>
      <div className="ergo-toggle">
        <button type="button" aria-pressed={hide} onClick={() => { setHide(h => !h); setShown([]) }}>{hide ? '답 보이기' : '답 가리기 (암기 테스트)'}</button>
        <button type="button" aria-pressed={hideDone} onClick={() => setHideDone(h => !h)}>외운 것 숨기기</button>
      </div>
      <div className="ergo-must-progress"><span>외운 항목 {done.length} / {mustCount}</span><div className="ergo-bar"><i style={{ width: `${done.length / mustCount * 100}%` }} /></div>{done.length ? <button type="button" onClick={() => setDone([])}>초기화</button> : null}</div>
    </div>
    {mustGroups.map(group => {
      const items = group.items.filter(item => visible(item.tags) && !(hideDone && done.includes(item.id)))
      if (!items.length) return null
      return <section key={group.id} id={`ergo-must-${group.id}`} className="ergo-must-group">
        <h2>{group.title}</h2>
        <ul>{items.map(item => {
          const open = !hide || shown.includes(item.id), checked = done.includes(item.id)
          return <li key={item.id} id={`ergo-must-${item.id}`} className={checked ? 'done' : ''}>
            <label className="ergo-must-check"><input type="checkbox" checked={checked} onChange={() => setDone(d => toggle(d, item.id))} /><span className="sr-only">외웠어요</span></label>
            <div>
              <strong>{item.q}{item.tags.map(t => <em key={t} className={`tag-${t}`}>{mustTagLabel[t]}</em>)}</strong>
              {open ? <p>{item.a}</p> : <button type="button" className="ergo-must-reveal" onClick={() => setShown(s => [...s, item.id])}>떠올려 본 뒤 눌러서 확인</button>}
            </div>
          </li>
        })}</ul>
      </section>
    })}
    <p className="ergo-small">‘자료 밖’ 표시는 받은 강의 자료(1–13강)에 없는 기출 내용이라 일반적인 정의로 적은 것입니다. 수업 필기와 맞춰 보세요.</p>
  </article>
}
