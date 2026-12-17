import { useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Choice } from './kit'
import { josa } from './josa'
import { CodePanel, Drill, Guide, shuffle, type DStep } from './drill'
import { npCode, queenCode, subsetCode } from './drillCode'
import { subsetSumRows } from './traces'

// ------------------------------------------------------------------ N-Queen: 직접 놓고 되돌리기
const solutionsCount: Record<number, number> = { 4: 2, 5: 10, 6: 4 }
type QEvent = { tags: string; title: string; why: ReactNode[] } | null
const queenGuide: ReactNode[] = [
  <>퀸은 <b>같은 행·같은 열·대각선</b>을 전부 공격합니다. N개를 서로 공격하지 않게 놓는 문제.</>,
  <>한 행에 하나씩 놓으니 행은 겹칠 일이 없고, <b>위쪽에 이미 놓은 퀸</b>과 열·대각선만 비교하면 됩니다.</>,
  <>대각선 판정: 두 칸의 <b>행 차이 = 열 차이</b>면 같은 대각선.</>,
  <>놓을 칸이 하나도 없으면 바로 위 행의 퀸을 치우고 옆 칸을 시도합니다. 이것이 <b>백트래킹</b>.</>,
  <>코드의 <code>isSafe(board, x, y)</code>는 <b>x가 열, y가 행</b>입니다. 칸은 <code>board[y][x]</code>.</>,
]
export function QueenPlay() {
  const [N, setN] = useState(4)
  const [queens, setQueens] = useState<number[]>([])
  const [bad, setBad] = useState<{ at: [number, number]; by: [number, number][] } | null>(null)
  const [found, setFound] = useState<string[]>([])
  const [log, setLog] = useState<string>('0행부터 한 행에 퀸 하나씩 놓습니다. 안전한 칸을 누르세요.')
  const [miss, setMiss] = useState(0)
  const [ev, setEv] = useState<QEvent>(null)
  const row = queens.length
  const attackers = (r: number, c: number) => queens.map((qc, qr) => [qr, qc] as [number, number]).filter(([qr, qc]) => qc === c || Math.abs(qc - c) === r - qr)
  const stuck = row < N && Array.from({ length: N }, (_, c) => c).every(c => attackers(row, c).length > 0)
  const place = (r: number, c: number) => {
    if (r !== row || row >= N) { setLog(r < row ? '이미 놓은 행입니다. 바꾸려면 “되돌리기(백트래킹)”를 누르세요.' : `지금은 ${row}행 차례입니다. 위 행부터 차례로 놓아요.`); return }
    const by = attackers(r, c)
    const why = (qr: number, qc: number): ReactNode => qc === c ? <>({qr}, {qc})의 퀸: 열이 {c}(으)로 같음 → <code>isSafe</code> ①에서 False.</> : <>({qr}, {qc})의 퀸: 행 차이 {r} − {qr} = {r - qr}, 열 차이 |{c} − {qc}| = {Math.abs(c - qc)} → 같은 대각선, {qc < c ? '② 왼쪽 위' : '③ 오른쪽 위'}에서 False.</>
    const diag = (step: -1 | 1) => Array.from({ length: r }, (_, k) => [r - 1 - k, c + step * (k + 1)]).filter(([, x]) => x >= 0 && x < N).map(([a, b]) => `(${a}, ${b})`).join(' ')
    if (by.length) setEv({ tags: [...new Set(by.map(([, qc]) => qc === c ? 'col' : qc < c ? 'dl' : 'dr'))].join(' '), title: `(${r}, ${c})에 왜 못 놓나`, why: by.map(([a, b]) => why(a, b)) })
    else setEv({ tags: r + 1 === N ? 'safe test put sol' : 'safe test put', title: `(${r}, ${c})에 왜 놓아도 되나`, why: r === 0 ? ['0행은 위에 퀸이 없으니 어디든 안전.'] : [<>① 같은 열 {c}: 위쪽 퀸의 열은 {queens.join(', ')} → 겹치지 않음.</>, <>② 왼쪽 위 대각선 칸: {diag(-1) || '없음(왼쪽 끝)'} → 퀸 없음.</>, <>③ 오른쪽 위 대각선 칸: {diag(1) || '없음(오른쪽 끝)'} → 퀸 없음.</>, r + 1 === N ? <>마지막 행까지 놓음 → 다음 호출에서 y == N → 해 출력.</> : <>세 검사 모두 통과 → 놓고 {r + 1}행으로.</>] })
    if (by.length) { setBad({ at: [r, c], by }); setMiss(m => m + 1); setLog(`(${r}, ${c})는 ${by.map(([a, b]) => `(${a}, ${b})`).join(', ')}의 퀸과 ${by.some(([, b]) => b === c) ? '같은 열' : '대각선'}이라 유망하지 않음`); return }
    const next = [...queens, c]; setBad(null); setQueens(next)
    if (next.length === N) { const key = next.join(','); const isNew = !found.includes(key); if (isNew) setFound([...found, key]); setLog(isNew ? `해 [${key}] 발견! (${found.length + 1}/${solutionsCount[N]}) 되돌리기로 다른 해를 찾아보세요.` : `[${key}]는 이미 찾은 해입니다. 되돌려서 다른 칸을 시도하세요.`) }
    else setLog(`(${r}, ${c})에 놓음 → ${r + 1}행으로`)
  }
  const undo = () => { if (!queens.length) return; const last = queens[queens.length - 1], y = queens.length - 1; setEv({ tags: 'undo loop', title: `${y}행의 퀸을 왜 치우나`, why: [queens.length === N ? <>해를 하나 찾았으니 다른 해를 찾으려고 되돌아감.</> : stuck ? <>{queens.length}행의 모든 칸이 공격받음 → 지금 배치로는 해가 나올 수 없음.</> : <>이 칸에서 나오는 경우를 그만 보고 다른 칸을 시도하려고.</>, <>재귀 호출이 끝나면 <code>board[y][x] = 0</code>으로 치우고, for 반복이 다음 x({last + 1 < N ? last + 1 : '끝'})로 넘어감.</>, ...(last + 1 >= N ? [<>더 시도할 열이 없으니 {y}행도 실패 → 한 번 더 되돌려야 할 수 있음.</>] : [])] }); setQueens(queens.slice(0, -1)); setBad(null); setLog(`백트래킹: ${queens.length - 1}행의 퀸(열 ${last})을 치우고 그 행의 다른 칸을 시도합니다.`) }
  const reset = (n = N) => { setN(n); setQueens([]); setBad(null); setEv(null); setFound([]); setMiss(0); setLog('0행부터 한 행에 퀸 하나씩 놓습니다. 안전한 칸을 누르세요.') }
  const all = found.length === solutionsCount[N]
  return <div className="algo-visual fr-drill">
    <div className="fr-drill-head"><h3>N-Queen · 직접 놓고 되돌리며 모든 해 찾기</h3><span className="fr-drill-score">해 {found.length} / {solutionsCount[N]} · 실수 {miss}</span></div>
    <Choice label="N" value={String(N)} onChange={v => reset(Number(v))} options={[4, 5, 6].map(n => ({ id: String(n), label: `${n}-Queen` }))} />
    <p className="fr-drill-goal">백트래킹을 손으로 해 봅니다. 공격받는 칸을 누르면 어느 퀸 때문인지 보여 줍니다. 놓을 칸이 없으면 되돌리세요.</p>
    <Guide items={queenGuide} />
    <div className="fr-split">
      <div className="fr-board" style={{ ['--n' as string]: N }} role="grid" aria-label={`${N}×${N} 체스판`}>{Array.from({ length: N * N }, (_, k) => { const r = Math.floor(k / N), c = k % N, q = queens[r] === c, isBad = bad && bad.at[0] === r && bad.at[1] === c, att = bad?.by.some(([a, b]) => a === r && b === c); return <button type="button" key={k} className={[(r + c) % 2 ? 'dark' : '', q ? 'queen' : '', isBad ? 'try-bad' : '', att ? 'attacker' : '', r === row && !stuck ? 'turn' : '', queens.length === N && q ? 'win' : ''].join(' ')} onClick={() => place(r, c)} aria-label={`${r}행 ${c}열${q ? ' 퀸' : ''}`}>{q ? '♛' : isBad ? '✕' : ''}</button> })}</div>
      <div className="fr-side">
        <p className="fr-status" aria-live="polite">{stuck ? <b>{row}행에 안전한 칸이 없습니다 → 되돌리기! </b> : null}{log}</p>
        <p className="fr-mini">현재 queens = [{queens.join(', ')}]</p>
        <p className="fr-mini">찾은 해: {found.length ? found.map(f => `[${f}]`).join(' ') : '없음'}</p>
        {all ? <p className="fr-drill-ok">🎉 {N}-Queen의 해 {solutionsCount[N]}개를 모두 찾았어요!</p> : null}
        <div className="fr-drill-tools"><button type="button" onClick={undo} disabled={!queens.length}>되돌리기 (백트래킹)</button><button type="button" onClick={() => reset()}>처음부터</button></div>
      </div>
    </div>
    <div className="fr-work">
      <div className="fr-drill-ask" aria-live="polite">{stuck ? <><p className="fr-drill-bad"><b>{row}행에 놓을 칸이 없는 이유</b></p><ol>{Array.from({ length: N }, (_, c) => { const [a, b] = attackers(row, c)[0]; return <li key={c}>({row}, {c}): ({a}, {b})의 퀸과 {b === c ? '같은 열' : `대각선 (행 차이 ${row - a} = 열 차이 ${Math.abs(b - c)})`}</li> })}</ol></> : ev ? <><p className={bad ? 'fr-drill-bad' : 'fr-drill-ok'}><b>{ev.title}</b></p><ol>{ev.why.map((w, k) => <li key={k}>{josa(w)}</li>)}</ol></> : <p>칸을 누르면 놓을 수 있는지, 왜 그런지 여기에 나옵니다.</p>}</div>
      <CodePanel code={queenCode} at="loop test" ran={stuck ? 'loop' : ev?.tags} />
    </div>
  </div>
}

// ------------------------------------------------------------------ 부분집합의 합: 노드마다 판정
const ssSets = { hw: { S: [3, 34, 4, 12, 5, 2], M: 9, name: '14주차 과제 (M = 9)' }, small: { S: [2, 3, 5, 7], M: 10, name: '[2, 3, 5, 7], M = 10' }, tight: { S: [1, 4, 6, 8], M: 12, name: '[1, 4, 6, 8], M = 12' } }
export function SubsetDrill() {
  const [key, setKey] = useState<keyof typeof ssSets>('small')
  const { S, M } = ssSets[key]
  const rows = useMemo(() => subsetSumRows(S, M), [S, M])
  const total = S.reduce((a, b) => a + b, 0)
  const steps: DStep[] = rows.map((r, k) => {
    const nums = r.label === '[]' ? [] : r.label.slice(1, -1).split(', ').map(Number), sum = nums.reduce((a, b) => a + b, 0), calc = nums.length ? `${nums.join(' + ')} = ${sum}` : '아무것도 안 고름 = 0'
    const kids = rows.slice(k + 1).findIndex(x => x.depth <= r.depth), next = rows.slice(k + 1, kids < 0 ? undefined : k + 1 + kids).filter(x => x.depth === r.depth + 1).map(x => x.label)
    const c1 = <>① sum(sol) == M ? {calc} → {sum} {sum === M ? '=' : '≠'} {M}{sum === M ? ' → 맞음!' : ' → 아님, 다음 줄로'}</>, c2 = <>② sum(sol) &gt; M ? {sum} {sum > M ? '>' : '<'} {M}{sum > M ? ' → 넘었음!' : ' → 아님'}</>, c3 = <>③ remaining + sum(sol) &lt; M ? {total - sum} + {sum} = {total} {total < M ? '<' : '≥'} {M}{total < M ? ' → 모자람!' : ' → 아님, 다음 줄로'}</>
    const why: Record<string, ReactNode[]> = {
      solution: [c1, <>print(sol) 후 return. 수는 모두 양수라 더 골라 봐야 {M}을(를) 넘기만 하니 아래로 안 내려감.</>],
      over: [c1, c2, <>수는 모두 양수라 더 고르면 더 커질 뿐 → return (가지치기).</>],
      short: [c1, c2, c3, <>남은 걸 다 더해도 모자람 → return (가지치기).</>],
      expand: [c1, c2, c3, <>아직 모름 → for문으로 {nums.length ? `${nums[nums.length - 1]} 뒤의` : ''} 수를 하나씩 더 골라 봄: {next.join(', ')}</>],
      leaf: [c1, c2, c3, <>for문까지 왔지만 {nums[nums.length - 1]}이(가) 마지막 원소라 더 고를 수가 없음 → 반복 0번, 그냥 끝. (잘라 낸 게 아님)</>],
    }
    const ans = r.status === 'cut' ? (r.detail.includes('>') ? 'over' : 'short') : r.status
    return { prompt: <>노드 <b>{r.label}</b> (합 {sum}). 어떻게 될까?</>, answers: [ans], options: [{ id: 'expand', label: '유망 → 자식으로 계속' }, { id: 'solution', label: '합 = M → 해 출력' }, { id: 'over', label: '합 > M → 가지치기' }, { id: 'short', label: '남은 걸 다 더해도 M 미만 → 가지치기' }, { id: 'leaf', label: '더 고를 원소 없음 → 끝' }], at: 'sol cut loop', ran: ans === 'solution' ? 'sol' : ans === 'over' || ans === 'short' ? 'cut cutret' : 'loop', why: why[ans], no: id => id === 'leaf' ? <>뒤에 아직 고를 수 있는 수가 있거나, 그 전에 이미 return 됩니다.</> : id === 'short' ? <>remaining + sum = {total - sum} + {sum} = {total}(이)라 M = {M}보다 작지 않아요.</> : <>합은 {sum}, M은 {M}. ①부터 차례로 비교해 보세요.</>, hint: <>코드 위에서부터 차례로: ① 합 = {M}이면 해 ② 합 &gt; {M}이면 가지치기 ③ 남은 걸 다 더해도 {M} 미만이면 가지치기 ④ 여기까지 왔는데 뒤에 고를 수가 없으면 끝, 있으면 계속.</>, explain: ans === 'leaf' ? <>{r.label}: 합 {sum}, 더 고를 원소 없음 → 끝</> : <>{r.label}: {r.detail}</> }
  })
  return <>
    <Choice label="집합" value={key} onChange={setKey} options={(Object.keys(ssSets) as (keyof typeof ssSets)[]).map(id => ({ id, label: ssSets[id].name }))} />
    <Drill key={key} title="부분집합의 합 · 상태 공간 트리 노드 판정" goal={<>S = [{S.join(', ')}], M = {M}. 과제 코드가 방문하는 순서대로 노드가 나옵니다. 각 노드에서 무슨 일이 일어나는지 고르세요.</>} steps={steps} code={subsetCode} guide={[<>S에서 몇 개를 골라 합이 <b>정확히 M</b>이 되는 조합을 모두 찾는 문제입니다.</>, <>노드 하나 = 지금까지 고른 수들 <code>sol</code>. <code>[2, 3]</code>은 2와 3을 고른 상태이고, 한 칸 들여 쓴 것이 거기서 하나 더 고른 상태입니다.</>, <>노드에 올 때마다 코드를 <b>위에서부터</b> 검사합니다. 먼저 걸리는 줄에서 return.</>, <>참고: 이 과제 코드의 <code>remaining</code>은 고른 수만 빼고 <b>건너뛴 수는 빼지 않아서</b>, <code>remaining + sum(sol)</code>이 항상 전체 합({total})입니다. 그래서 ③은 전체 합이 M보다 작을 때만 걸려요.</>]}>{d => <ol className="fr-outline" aria-label="방문한 노드">{rows.slice(0, Math.min(d.i + 1, rows.length)).map((r, k) => <li key={k} className={k === d.i ? 'now' : r.status} style={{ paddingLeft: 10 + r.depth * 18 }}><span className="tag">{k === d.i ? '?' : r.status === 'solution' ? '해!' : r.status === 'cut' ? '가지치기' : r.status === 'leaf' ? '끝' : '계속'}</span><b>{r.label}</b>{k < d.i ? <small>{r.detail}</small> : null}</li>)}</ol>}</Drill>
  </>
}

// ------------------------------------------------------------------ NP 분류: 벤 다이어그램에 넣기
type Region = 'P' | 'NPC' | 'NPH'
const problems: [string, Region, string, string[]][] = [
  ['정렬', 'P', 'O(n log n) 알고리즘이 있습니다.', ['빨리 푸는 방법이 있나? 병합 정렬 O(n log n) → 있음.', '다항 시간에 풀리면 P.']],
  ['최소 신장 트리', 'P', 'Prim·Kruskal로 다항 시간.', ['빨리 푸는 방법이 있나? Prim O(n²), Kruskal O(E log E) → 있음.', '8장에서 직접 짠 탐욕 알고리즘이 그 증거.']],
  ['단일 출발 최단 경로', 'P', 'Dijkstra로 다항 시간.', ['빨리 푸는 방법이 있나? Dijkstra O(n²) → 있음.', 'TSP(모든 도시를 한 번씩 도는 문제)와 헷갈리지 말 것. 이건 두 점 사이 최단 거리.']],
  ['이진 탐색', 'P', 'O(log n).', ['빨리 푸는 방법이 있나? O(log n) → 다항 시간보다도 빠름.']],
  ['SAT', 'NPC', '쿡의 정리: 최초의 NP-완전 문제.', ['빨리 푸는 방법? 알려진 것이 없음.', '검사는 빠른가? 참/거짓 값을 주면 식에 넣어 보면 됨 → NP.', '모든 NP 문제가 SAT로 환원됨(쿡의 정리) → NP-하드. 둘 다 → NP-완전.']],
  ['3-SAT', 'NPC', 'SAT에서 환원되는 대표 NP-완전 문제.', ['빨리 푸는 방법? 알려진 것이 없음.', '검사는 빠른가? 값을 넣어 보면 됨 → NP.', '이미 NP-완전인 SAT를 3-SAT로 바꿀 수 있음 → NP-하드. 둘 다 → NP-완전.', '주의: 2-SAT는 P.']],
  ['해밀턴 사이클', 'NPC', '증거(순서)를 주면 다항 시간 검증, NP-하드.', ['질문: 모든 정점을 한 번씩 지나 돌아오는 길이 있나? (예/아니오)', '검사는 빠른가? 방문 순서를 주면 간선이 있는지만 확인 → NP.', 'NP-하드임이 증명됨 → NP-완전.']],
  ['TSP 결정형 (길이 K 이하?)', 'NPC', '결정형 TSP는 NP-완전.', ['질문이 예/아니오: 길이 K 이하인 순회가 있나?', '검사는 빠른가? 순회를 주면 길이를 더해 K와 비교 → NP.', 'NP-하드이기도 함 → NP-완전. (최단 길이를 “구하라”면 이야기가 달라짐)']],
  ['부분집합의 합 (결정형)', 'NPC', '대표 NP-완전 문제.', ['질문: 합이 정확히 M인 부분집합이 있나? (예/아니오)', '검사는 빠른가? 고른 수를 더해 보면 됨, O(n) → NP. (옆 코드의 verify)', '찾는 건 2^n가지. NP-하드임이 증명됨 → NP-완전.']],
  ['0-1 배낭 (결정형)', 'NPC', 'O(nW)는 의사 다항 시간 → 여전히 NP-완전.', ['질문: 용량 W 안에서 가치 V 이상이 되나? (예/아니오)', '검사는 빠른가? 고른 물건의 무게·가치를 더해 보면 됨 → NP.', 'DP가 O(nW)인데 왜 P가 아닌가? W는 숫자 하나라 자릿수가 1 늘면 W는 10배. 입력 길이에 대해서는 지수 시간(의사 다항).']],
  ['그래프 3-색칠', 'NPC', '결정형 그래프 색칠은 NP-완전.', ['질문: 이웃끼리 다른 색으로 3가지 색만 써서 칠할 수 있나?', '검사는 빠른가? 칠한 결과를 주면 간선마다 양 끝 색만 비교 → NP.', 'NP-하드임이 증명됨 → NP-완전. 주의: 2-색칠은 P.']],
  ['정지 문제', 'NPH', 'NP-하드이지만 결정 불가능해서 NP가 아닙니다.', ['질문: 이 프로그램이 언젠가 멈추나?', '어떤 알고리즘으로도 항상 맞게 답할 수 없음(결정 불가능) → NP일 수 없음.', 'NP 문제들은 정지 문제로 환원할 수 있음 → NP-하드. NP 밖의 NP-하드.']],
  ['TSP 최적화형 (최단 순회 길이 구하기)', 'NPH', '예/아니오 문제가 아니라 NP에 속하지 않는 NP-하드.', ['질문이 예/아니오가 아니라 “최단 길이를 구하라”. P·NP는 예/아니오 문제만 모은 것 → NP에 안 들어감.', '이걸 풀면 결정형 TSP도 바로 풀림(구한 길이를 K와 비교) → 결정형 이상으로 어려움 → NP-하드.']],
]
const regionName: Record<Region | 'NP', string> = { P: 'P', NPC: 'NP-완전', NPH: 'NP-하드 (NP 밖)', NP: 'NP (P도 NP-완전도 아님)' }
export function NpDrill() {
  const [seed, setSeed] = useState(0)
  const order = useMemo(() => shuffle(problems), [seed])
  const svg = useRef<SVGSVGElement>(null)
  const steps: DStep[] = order.map(([name, region, why, reasons]) => ({ prompt: <>“<b>{name}</b>” → 어느 영역에 속할까? (P ≠ NP라고 가정)</>, answers: [region], options: (['P', 'NPC', 'NPH'] as Region[]).map(r => ({ id: r, label: regionName[r] })), hint: 'P: 다항 시간에 풂 · NP-완전: NP이면서 NP-하드 · NP-하드만: NP 밖(결정 불가능하거나 결정 문제가 아님).', at: region === 'NPC' ? 'verify solve' : undefined, why: reasons, no: id => id === 'NP' ? <>그 영역(P도 NP-완전도 아닌 NP)에 들어가는 문제는 여기 없어요.</> : id === 'P' ? <>P는 빨리 “푸는” 방법이 알려진 문제만. 이 문제는 그런 방법이 알려져 있지 않아요.</> : region === 'P' ? <>이 문제는 배운 알고리즘으로 빨리 풀려요. 어떤 알고리즘이었는지 떠올려 보세요.</> : id === 'NPH' ? <>답을 주면 빨리 검사할 수 있으니 NP 안에 있어요.</> : <>NP-완전이 되려면 예/아니오 문제이고 답을 빨리 검사할 수 있어야 하는데, 이 문제는 아니에요.</>, explain: <>{name} → {regionName[region]}: {why}</> }))
  const regionAt = (e: MouseEvent<SVGSVGElement>): Region | 'NP' | null => {
    const el = svg.current; if (!el) return null
    const pt = el.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY
    const m = el.getScreenCTM(); if (!m) return null
    const { x, y } = pt.matrixTransform(m.inverse())
    const inE = (cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
    const inNP = inE(200, 150, 170, 125), inNPH = inE(430, 150, 175, 135), inP = inE(150, 150, 80, 70)
    if (inP) return 'P'; if (inNP && inNPH) return 'NPC'; if (inNPH) return 'NPH'; if (inNP) return 'NP'; return null
  }
  return <Drill key={seed} title="P · NP · NP-완전 · NP-하드 분류하기" goal="문제 이름을 보고 벤 다이어그램의 영역을 눌러 넣으세요(아래 버튼도 가능)." steps={steps} code={npCode} guide={[<>질문 1. 빨리(다항 시간에) <b>푸는</b> 방법을 배웠나? 예 → <b>P</b>.</>, <>질문 2. 아니라면, 예/아니오 문제이고 답을 보여 주면 빨리 <b>검사</b>할 수 있나? 예 → 여기 나온 문제들은 모두 <b>NP-완전</b>.</>, <>질문 3. 검사조차 안 되거나 예/아니오 문제가 아닌가? → <b>NP 밖의 NP-하드</b>.</>, <>10장은 코드가 아니라 개념이라, 코드 칸에는 “검사는 빠르고 찾기는 느리다”는 예를 넣었어요.</>]} onNew={() => setSeed(s => s + 1)} newLabel="순서 섞기">{d => {
    const placed = order.slice(0, d.i)
    const at: Record<Region, [number, number]> = { P: [150, 150], NPC: [330, 150], NPH: [520, 150] }
    return <svg ref={svg} className="fr-np-drill" viewBox="0 0 620 300" role="img" aria-label="P, NP, NP-완전, NP-하드 벤 다이어그램. 영역을 눌러 답합니다." onClick={e => { const r = regionAt(e); if (r && !d.done) d.pick(r) }}>
      <ellipse cx="430" cy="150" rx="175" ry="135" className="nph" /><ellipse cx="200" cy="150" rx="170" ry="125" className="np" /><ellipse cx="150" cy="150" rx="80" ry="70" className="p" />
      <text x="60" y="40" className="lbl">NP</text><text x="560" y="34" className="lbl">NP-하드</text><text x="150" y="98" textAnchor="middle" className="lbl">P</text><text x="330" y="52" textAnchor="middle" className="lbl">NP-완전</text>
      {(['P', 'NPC', 'NPH'] as Region[]).map(r => { const list = placed.filter(p => p[1] === r); return list.map((p, k) => <text key={p[0]} x={at[r][0]} y={at[r][1] - 30 + k * 16 + (r === 'P' ? 0 : 0)} textAnchor="middle" className="item">{p[0].length > 12 ? p[0].slice(0, 11) + '…' : p[0]}</text>) })}
      {d.wrong ? <text x="310" y="292" textAnchor="middle" className="bad">✕ {regionName[d.wrong as Region]} 아님</text> : null}
    </svg>
  }}</Drill>
}
