import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AlgoAbout, AlgoOverview } from './AlgoAbout'
import { finalTopics } from './finalTopics'
import { BlurayDrill, BuildDrill, CountingDrill, HorspoolDrill, TraversalDrill } from './DrillsTreeSpace'
import { FloydDrill, KnapsackDrill, LcsDrill } from './DrillsDp'
import { CoinDrill, DijkstraDrill, FractionalDrill, HuffmanDrill, KruskalDrill, PrimDrill } from './DrillsGreedy'
import { NpDrill, QueenPlay, SubsetDrill } from './DrillsBacktrackNp'
import { AlphaDrill, BinoDrill, BnbDrill, ClosestDrill, CoinDpDrill, FibMemoDrill, MazeDrill, PermDrill, RadixDrill, RecurDrill } from './DrillsHw'
import './final-review.css'

type DrillDef = { id: string; topic: string; title: string; what: string; el: () => ReactNode }
export const drills: DrillDef[] = [
  { id: 'traversal', topic: 'final-tree', title: '순회 순서대로 노드 누르기', what: '전위·중위·후위·레벨 · 랜덤 트리', el: () => <TraversalDrill /> },
  { id: 'build', topic: 'final-tree', title: '코드 보고 트리 채우기', what: 'root = TNode(…) 읽기', el: () => <BuildDrill /> },
  { id: 'bluray', topic: 'final-tree', title: '블루레이 이진 탐색 판정', what: 'lo·hi·mid 가능/불가능', el: () => <BlurayDrill /> },
  { id: 'closest', topic: 'final-tree', title: '최근접 쌍 단계', what: 'mid·dl·dr·strip 점 누르기 (9주차)', el: () => <ClosestDrill /> },
  { id: 'counting', topic: 'final-space', title: '카운팅 정렬 직접 배치', what: '누적합 → output 칸 누르기', el: () => <CountingDrill /> },
  { id: 'horspool', topic: 'final-space', title: '호스풀 직접 밀기', what: '시프트표 → 다음 시작 위치 누르기', el: () => <HorspoolDrill /> },
  { id: 'radix', topic: 'final-space', title: '기수 정렬 버킷', what: '자리마다 버킷 누르기 (10주차)', el: () => <RadixDrill /> },
  { id: 'alpha', topic: 'final-space', title: '알파벳 카운팅 키', what: '키 = 번호×2 + 대문자 (10주차)', el: () => <AlphaDrill /> },
  { id: 'bino', topic: 'final-dp', title: '이항계수 표와 cnt', what: '순환 관계식 칸 채우기 (11주차)', el: () => <BinoDrill /> },
  { id: 'fibmemo', topic: 'final-dp', title: '피보나치 메모 호출 순서', what: 'fib(n) 호출 순서와 cnt (11주차)', el: () => <FibMemoDrill /> },
  { id: 'knapsack', topic: 'final-dp', title: '0-1 배낭 표 채우기', what: '칸마다 넣기/안 넣기 → 역추적', el: () => <KnapsackDrill /> },
  { id: 'recur', topic: 'final-dp', title: '칠하기·막대 점화식', what: 'f(n) 표 채우기 (12주차 1·2)', el: () => <RecurDrill /> },
  { id: 'coindp', topic: 'final-dp', title: '거스름돈 DP 표', what: '같은 행 왼쪽 + 1 vs 위 칸 (12주차 3)', el: () => <CoinDpDrill /> },
  { id: 'lcs', topic: 'final-dp', title: 'LCS 표 채우기', what: '↖ / ↑ / ← 고르기', el: () => <LcsDrill /> },
  { id: 'floyd', topic: 'final-dp', title: 'Floyd 바뀌는 칸 찾기', what: 'k 단계마다 갱신 칸 전부 누르기', el: () => <FloydDrill /> },
  { id: 'coin', topic: 'final-greedy', title: '거스름돈 탐욕', what: '탐욕이 최적인지 판정', el: () => <CoinDrill /> },
  { id: 'fractional', topic: 'final-greedy', title: '분수 배낭', what: '가치/무게 순서와 쪼개기', el: () => <FractionalDrill /> },
  { id: 'prim', topic: 'final-greedy', title: 'Prim 다음 정점', what: '그래프에서 정점 누르기', el: () => <PrimDrill /> },
  { id: 'kruskal', topic: 'final-greedy', title: 'Kruskal 선택/버림', what: 'Union-Find 판정', el: () => <KruskalDrill /> },
  { id: 'dijkstra', topic: 'final-greedy', title: 'Dijkstra 다음 확정', what: '누적 거리 최소 정점 누르기', el: () => <DijkstraDrill /> },
  { id: 'huffman', topic: 'final-greedy', title: '허프만 합치기', what: '가장 작은 두 트리 누르기 → 코드·비트 수', el: () => <HuffmanDrill /> },
  { id: 'queen', topic: 'final-backtrack', title: 'N-Queen 직접 두기', what: '놓고 되돌리며 모든 해 찾기', el: () => <QueenPlay /> },
  { id: 'perm', topic: 'final-backtrack', title: '순열 출력 순서', what: '상태 공간 트리 잎 누르기 (14주차 1)', el: () => <PermDrill /> },
  { id: 'maze', topic: 'final-backtrack', title: '미로 DFS 이동', what: '오른쪽→아래→왼쪽→위 (14주차 3)', el: () => <MazeDrill /> },
  { id: 'subset', topic: 'final-backtrack', title: '부분집합의 합 노드 판정', what: '계속 / 해 / 가지치기', el: () => <SubsetDrill /> },
  { id: 'bnb', topic: 'final-backtrack', title: '배낭 분기 한정', what: '들어감 / 초과 / 가지치기 (14주차 5)', el: () => <BnbDrill /> },
  { id: 'np', topic: 'final-np', title: 'NP 분류 벤 다이어그램', what: '영역을 눌러 분류', el: () => <NpDrill /> },
]
const units = finalTopics.filter(t => drills.some(d => d.topic === t.id))

/** 기말 범위 ‘눌러서 푸는 시각화 문제’ 모음. ?qtopic=단원, ?drill=문제 로 바로 열 수 있다. */
export default function FinalDrills() {
  const params = new URLSearchParams(location.search)
  const [unit, setUnit] = useState(() => { const q = params.get('qtopic'); return q && units.some(u => u.id === q) ? q : units[0].id })
  const [open, setOpen] = useState(() => { const q = params.get('drill'); return drills.find(d => d.id === q && d.topic === unit)?.id ?? drills.find(d => d.topic === unit)!.id })
  useEffect(() => { const url = new URL(location.href); if (url.searchParams.has('qtopic') || url.searchParams.has('drill')) { url.searchParams.delete('qtopic'); url.searchParams.delete('drill'); history.replaceState(history.state, '', url) } }, [])
  const list = drills.filter(d => d.topic === unit), cur = list.find(d => d.id === open) ?? list[0]
  const top = useRef<HTMLDivElement>(null)
  const groups = units.map(u => ({ id: u.id, title: u.title, items: drills.filter(d => d.topic === u.id) }))
  const jump = (u: string, id: string) => { setUnit(u); setOpen(id); requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' })) }
  return <section id="final-visual-practice" className="content-enter fr-drills" role="tabpanel">
    <p className="algo-source-note">그림 위의 노드·칸·영역을 직접 눌러 알고리즘을 한 단계씩 진행하는 문제입니다. 맞히면 방금 실행된 코드 줄(초록)과 판단 근거를 보여 주고, 틀리면 왜 아닌지 알려 줍니다. 전혀 모르겠으면 ‘모르겠어 · 정답과 근거 보기’로 풀이부터 따라가 보세요. 익숙해지면 ‘시험처럼’으로 바꾸면 됩니다. ‘다른 문제/랜덤’으로 새 입력을 계속 만들 수 있습니다.</p>
    <AlgoOverview groups={groups} onPick={jump} />
    <div ref={top} className="algo-controls fr-choice" role="group" aria-label="단원">{units.map(u => <button key={u.id} type="button" aria-pressed={unit === u.id} onClick={() => { setUnit(u.id); setOpen(drills.find(d => d.topic === u.id)!.id) }}>{u.title}</button>)}</div>
    <div className="fr-drill-menu" role="group" aria-label="문제">{list.map(d => <button key={d.id} type="button" aria-pressed={cur.id === d.id} onClick={() => setOpen(d.id)}><b>{d.title}</b><small>{d.what}</small></button>)}</div>
    <AlgoAbout key={`about-${cur.id}`} id={cur.id} />
    <div key={cur.id}>{cur.el()}</div>
  </section>
}
