import { useEffect, useState } from 'react'
import { noteTabs, type NoteTab } from './noteTabs'
import '../final-review.css'
import './notes.css'

/** 기말 ‘시험지 노트’: 유형별로 개념 → 과제·특강 문제 → 함정 → 직접 풀기 → 풀이 보기 → 코드 → 예시문제. */
const CHECK_KEY = 'justStudy.algorithm.finalNoteChecklist.v1'

const strategy: [string, string, string, string, string][] = [
  ['tree', '트리 순회·높이', 'TNode 중첩 코드 → 전위·중위·후위 출력, calc_height', '트리 모양, None 위치, 순회 종류', '노드 수 = 출력 개수 · 전위 첫 값 = 후위 끝 값 = 루트'],
  ['bluray', '블루레이', '강의 길이 + 장 수 → 최소 크기', '길이 목록, M, mid 몇 번째 값', 'lo = 최댓값부터 · 답 크기로 끊으면 M장 이하, 1 작으면 초과'],
  ['counting', '카운팅 정렬', 'print("count :") 누적값 + 정렬 결과', 'A, MAX_VAL, 배치 후 count 출력', '누적 마지막 = n · 없는 값은 앞 누적 그대로'],
  ['horspool', '호스풀', '시프트표 값 + 반환 인덱스', '텍스트·패턴, 표의 특정 글자', '마지막 글자 빼고 표 · 반환 = i − m + 1'],
  ['knapsack', '0-1 배낭 / 이항계수', 'A 표의 특정 칸, 최대 가치, 호출 횟수', '물건·용량, 분할 정복 cnt', '역추적 무게 합 ≤ W · 가치 합 = 오른쪽 아래'],
  ['lcs', 'LCS', '길이 + traceback 문자열', 'X, Y (공백 포함)', '답 문자열이 X, Y 둘 다의 부분 수열인지'],
  ['floyd', 'Floyd', '최종 D 또는 특정 k 단계 후 칸', '그래프, 단계 k', 'k행·k열은 그 단계에서 안 바뀜 · 대각선 0'],
  ['prim', 'Prim / Kruskal', 'print 출력 줄 · MST 총 비용', '그래프, 시작 정점, 간선 목록', '고른 간선 n − 1개 · 총 비용 = 고른 dist 합'],
  ['dijkstra', 'Dijkstra', 'Step 출력 · 최종 dist · path', '그래프, 시작 정점', 'Step 1 = adj[시작] · 확정된 값은 다시 안 바뀜'],
  ['greedy', '허프만·탐욕', '전체 비트 수 · 동전 개수 · 분수 배낭 값', '빈도, 동전 단위, 물건', '비트 수 = 합친 노드 빈도의 합'],
  ['backtrack', '백트래킹·분기 한정', '해 출력 순서 · 해 개수 · 호출 횟수', 'S, M, N', '해를 찾으면 return · N=4 → 2, 8 → 92'],
  ['np', 'NP', 'P/NP/NP-완전/NP-하드 OX, 환원 방향', '문제 이름, 환원 문장', '알려진 NP-완전 → 새 문제 방향'],
]
const checklist = [
  'TNode(값, 왼, 오)에서 None 자리를 보고 트리를 그릴 수 있다',
  '블루레이 lo = 가장 긴 강의, 끝나면 lo가 답',
  '카운팅 정렬에서 print되는 count는 누적합',
  '호스풀 시프트표는 마지막 글자를 빼고, 없으면 m',
  '배낭 표의 “넣기”는 윗행 w − 무게 칸 + 가치',
  'LCS traceback 규칙(↖ / ← / ↑)을 과제 코드대로 따라갈 수 있다',
  'Floyd 루프는 k가 가장 바깥',
  'Prim dist = 간선 하나, Dijkstra dist = 누적 거리',
  'Prim은 고른 직후·갱신 전 출력, Dijkstra Step은 고르기 전 출력',
  'Kruskal union은 작은 번호가 부모, print는 간선마다',
  '허프만 비트 수 = 합친 노드 빈도의 합',
  'N-Queen 4의 첫 해 [1, 3, 0, 2], 해 개수 4 → 2, 8 → 92',
  'NP-완전 증명은 알려진 문제 → 새 문제로 환원',
]

function useChecks() {
  const [c, setC] = useState<boolean[]>(() => { try { const v = JSON.parse(localStorage.getItem(CHECK_KEY) ?? '[]'); return Array.isArray(v) ? v : [] } catch { return [] } })
  useEffect(() => { try { localStorage.setItem(CHECK_KEY, JSON.stringify(c)) } catch { /* 저장 불가 무시 */ } }, [c])
  return [c, (i: number, v: boolean) => setC(p => { const n = [...p]; n[i] = v; return n })] as const
}

function Strategy({ go }: { go: (id: string) => void }) {
  const [checks, setCheck] = useChecks()
  const done = checklist.filter((_, i) => checks[i]).length
  return <>
    <div className="fn-block"><h3>시험 정보</h3><p>12월 18일(금) 12:30 · 50분 · 16문제 30점 · 범위 5장 후반 ~ 10장 NP-완전 · 절반 정도가 <b>코드 읽고 출력 쓰기</b>.</p><p className="fn-red">→ 문제당 3분 남짓. 표를 끝까지 다 그리기보다, 묻는 칸까지만 정확히 채우고 검산 한 줄로 확인하세요.</p></div>
    <div className="fn-block"><h3>유형별 요약</h3><div className="fr-grid-wrap"><table className="fn-table"><thead><tr><th>유형</th><th>과제·특강에서 물은 것</th><th>시험에서 바뀔 부분</th><th>30초 검산</th></tr></thead><tbody>{strategy.map(([id, a, b, c, d]) => <tr key={a}><th><button type="button" className="fn-link" onClick={() => go(id)}>{a}</button></th><td>{b}</td><td>{c}</td><td className="fn-hl-cell">{d}</td></tr>)}</tbody></table></div></div>
    <div className="fn-block"><h3>시험 직전 체크리스트 <small>{done} / {checklist.length}</small></h3><ul className="fn-checks">{checklist.map((t, i) => <li key={i}><label><input type="checkbox" checked={!!checks[i]} onChange={e => setCheck(i, e.target.checked)} />{t}</label></li>)}</ul></div>
    <div className="fn-block"><h3>공부 순서 추천</h3><ol className="fn-order"><li><b>출력이 바로 나오는 유형</b>: 카운팅 · 호스풀 · 트리 순회 (각 탭 예시문제 3개 → 직접 풀기 2판)</li><li><b>표 채우기</b>: 0-1 배낭 · LCS · Floyd (칸 입력 연습을 힌트 없이 1판)</li><li><b>그래프 출력</b>: Prim · Dijkstra · Kruskal (print 줄 채우기, 13주차 과제 그래프로 1판 + 새 문제 1판)</li><li><b>개수·순서</b>: 허프만 · 백트래킹 · 블루레이</li><li>NP는 함정 OX 위주로 마지막에.</li></ol></div>
  </>
}

function CodeBox({ title, src }: { title: string; src: string }) {
  const [copied, setCopied] = useState(false)
  return <details className="fn-code"><summary>{title}</summary><button type="button" className="fn-copy" onClick={() => { void navigator.clipboard?.writeText(src).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200) }) }}>{copied ? '복사됨' : '복사'}</button><pre><code>{src}</code></pre></details>
}

function TopicTab({ t }: { t: NoteTab }) {
  const [solve, setSolve] = useState(false)
  return <>
    <header className="fn-head"><h3>{t.title}</h3><p>{t.sub}</p></header>
    <div className="fn-two">
      <div className="fn-block"><h4>개념</h4><ul>{t.concept.map((c, i) => <li key={i}>{c}</li>)}</ul>{t.formula ? <pre className="fn-formula">{t.formula}</pre> : null}</div>
      <div className="fn-stack">
        {t.lecture.map((l, i) => <div key={i} className="fn-lecture"><span className="fn-tag">과제·특강</span><p>{l.q}</p><p className="fn-ans">답: {l.a}</p></div>)}
        <div className="fn-trap"><span className="fn-tag red">함정</span><ul>{t.traps.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      </div>
    </div>
    {t.practice.map((p, i) => <div key={i} className="fn-block fn-practice-block"><h4>직접 풀기{t.practice.length > 1 ? ` ${i + 1}` : ''} · {p.title}</h4><p className="fn-note">{p.note}</p>{p.el()}</div>)}
    {t.solve ? <div className="fn-block"><h4>풀이 보기 <button type="button" className="fn-toggle" aria-expanded={solve} onClick={() => setSolve(s => !s)}>{solve ? '접기' : '단계별 풀이 펼치기'}</button></h4>{solve ? t.solve() : <p className="fn-note">정리 페이지의 단계별 그림(이전/다음)을 여기서 바로 볼 수 있어요.</p>}</div> : null}
    <CodeBox title={`파이썬 코드 · ${t.code.title}`} src={t.code.src} />
    <div className="fn-block"><h4>예시문제</h4><div className="fn-probs">{t.probs.map((p, i) => <div key={i} className={`fn-q ${p.lv === '함정' ? 'trapq' : ''}`}><div className="fn-qhead"><b>Q{i + 1}</b><span className={`fn-lv ${p.lv === '함정' ? 'red' : ''}`}>{p.lv}</span></div><p>{p.q}</p>{p.code ? <pre className="fn-qcode"><code>{p.code}</code></pre> : null}<details><summary>정답과 풀이 보기</summary><div className="fn-qans">{p.a}</div></details></div>)}</div></div>
  </>
}

export default function FinalNotes() {
  const [tab, setTab] = useState(() => { const q = new URLSearchParams(location.search).get('note'); return q && noteTabs.some(t => t.id === q) ? q : 'strategy' })
  useEffect(() => { const url = new URL(location.href); if (url.searchParams.has('note')) { url.searchParams.delete('note'); history.replaceState(history.state, '', url) } }, [])
  const go = (id: string) => { setTab(id); document.getElementById('final-note')?.scrollIntoView({ block: 'start' }) }
  const cur = noteTabs.find(t => t.id === tab)
  return <section id="final-note" className="content-enter fn-page" role="tabpanel">
    <p className="algo-source-note">유형마다 개념 → 과제·특강 문제 → 함정 → <b>칸에 직접 써서 풀기</b>(바로 채점) → 단계별 풀이 → 코드 → 예시문제 순서입니다. 예시문제 정답은 과제 코드와 같은 Python으로 실행해 확인했어요.</p>
    <nav className="fn-tabs" aria-label="유형">{[{ id: 'strategy', label: '0 전략' }, ...noteTabs.map((t, i) => ({ id: t.id, label: `${i + 1} ${t.label}` }))].map(x => <button key={x.id} type="button" aria-pressed={tab === x.id} onClick={() => go(x.id)}>{x.label}</button>)}</nav>
    <div key={tab} className="fn-body">{cur ? <TopicTab t={cur} /> : <Strategy go={go} />}</div>
  </section>
}
