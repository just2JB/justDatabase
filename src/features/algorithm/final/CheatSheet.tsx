import type { ReactNode } from 'react'
import { Key, Trap } from './kit'

/** 시험 직전에 볼 페이지 · 코드 한 줄로 알고리즘 알아보기 (11~14주차 과제 코드 기준) */

type Row = [code: string, algo: string, note?: string]

const SigTable = ({ rows }: { rows: Row[] }) => <div className="fr-compare"><table>
  <thead><tr><th>이 코드가 보이면</th><th>알고리즘</th></tr></thead>
  <tbody>{rows.map(([code, algo, note]) => <tr key={code}>
    <td><code className="fr-sig">{code}</code>{note ? <div className="fr-sig-note">{note}</div> : null}</td>
    <th>{algo}</th>
  </tr>)}</tbody>
</table></div>

export const sigTree: Row[] = [
  ['print(n.data) → preorder(n.left) → preorder(n.right)', '전위 순회', 'print가 재귀 두 줄 앞'],
  ['inorder(n.left) → print(n.data) → inorder(n.right)', '중위 순회', 'print가 재귀 사이'],
  ['postorder(n.left) → postorder(n.right) → print(n.data)', '후위 순회', 'print가 재귀 뒤'],
  ['n = queue.pop(0) … queue.append(n.left)', '레벨 순회', '큐 = 위층부터, 같은 층은 왼쪽부터'],
  ['return max(calc_height(n.left), calc_height(n.right)) + 1', '트리 높이', 'None은 0 → 리프의 높이 1'],
  ['return 1 + count_node(n.left) + count_node(n.right)', '노드 수'],
  ['if n.left is None and n.right is None: return 1', '단말 노드 수'],
  ['lo, hi = max(L), sum(L)  ·  if cur + x > size: (새 장)', '블루레이 (이진 탐색)', 'M장 이하면 hi = mid − 1, 아니면 lo = mid + 1, 답은 lo'],
  ['math.sqrt(...)  ·  for j in range(i + 1, n)', '최근접 쌍 (억지 기법)', '출력이 실수 (3.0)'],
  ['mid_x = P[mid][0]  ·  abs(p[0] - mid_x) < d', '최근접 쌍 (분할 정복, strip)', '부등호에 등호 없음'],
]

export const sigSpace: Row[] = [
  ['count[i] += count[i - 1]  ·  output[count[A[i]] - 1] = A[i]', '카운팅 정렬', '값 자체가 인덱스 · 누적합 마지막 = 원소 수'],
  ['queues[(x // factor) % 10]  ·  factor *= 10', '기수 정렬', '자릿수가 인덱스 · 버킷은 큐(FIFO)'],
  ['tbl = [m] * 128  ·  tbl[ord(pat[i])] = m - 1 - i', '호스풀 시프트 표', '마지막 글자는 제외 → 기본값 m'],
  ['P[m - 1 - k] == T[i - k]  ·  i += t[ord(T[i])]', '호스풀 검색', '오른쪽에서 왼쪽으로 비교'],
]

export const sigDp: Row[] = [
  ['if mem[n] is None:', '피보나치 메모이제이션', '호출 수 = 2n − 1'],
  ['f[0] = 0; f[1] = 1  ·  f[i] = f[i - 1] + f[i - 2]', '피보나치 테이블화'],
  ['f[1] = 2; f[2] = 3  ·  f[i] = f[i - 1] + f[i - 2]', '아파트 칠하기', '식은 피보나치와 같고 초기값이 다름'],
  ['f[1] = 2; f[2] = 5  ·  f[i] = 2 * f[i - 1] + f[i - 2]', '막대 만들기'],
  ['if k == 0 or k == n: return 1  ·  bino(n-1, k-1) + bino(n-1, k)', '이항계수 (분할 정복)', '호출 수 = 2·C(n, k) − 1'],
  ['range(min(i, k) + 1)  ·  C[i-1][j-1] + C[i-1][j]', '이항계수 (DP)'],
  ['max(valWith, valWithout)  ·  knapSack_bf(W - wt[n-1], …, n - 1)', '0-1 배낭 (분할 정복)'],
  ['A[i-1][w - weight]  (윗줄)', '0-1 배낭 (DP)', '물건은 한 번만 → 윗줄'],
  ['X[i-1] == Y[j-1] → L[i-1][j-1] + 1  ·  else max(위, 왼쪽)', 'LCS'],
  ['for k: for i: for j:  ·  D[i][k] + D[k][j] < D[i][j]', 'Floyd', 'k가 가장 바깥 반복'],
  ['C[i][j - d] + 1  (같은 줄)  ·  C[i-1][j]', '거스름돈 DP (2차원)', '동전은 여러 번 → 같은 줄'],
  ['C = [0] + [INF] * V  ·  C[v - c] + 1', '거스름돈 DP (1차원)'],
]

export const sigGreedy: Row[] = [
  ['cnt = V // coins[i]  ·  V -= cnt * coins[i]', '거스름돈 (탐욕)'],
  ['sort(key=lambda o: o[2] / o[1], reverse=True)  ·  fraction = W / o[1]', '분할 가능한 배낭'],
  ['getMinVertex  ·  dist[v] = adj[u][v]  ·  total += dist[u]', 'Prim', '간선 하나와 비교'],
  ['getMinVertex  ·  dist[u] + adj[u][w] < dist[w]  ·  path[w] = u', 'Dijkstra', '누적 거리와 비교'],
  ['edges.sort()  ·  if find(a) != find(b): union(a, b)', 'Kruskal'],
  ['parent[x] = find(parent[x])', 'Union-Find (경로 압축)'],
  ['heappop 두 번 → heappush(a + b)', '허프만', '합친 값의 합 = 전체 비트 수'],
]

export const sigBack: Row[] = [
  ['bUsed[i]  ·  for i in range(len(data))  (매번 0부터)', '순열'],
  ['for i in range(level, len(S))  ·  재귀에 i + 1  ·  remaining', '부분집합의 합'],
  ['maze[y][x] == 2  ·  재귀 4번 (x+1, y) (x, y+1) (x-1, y) (x, y-1)', '미로 (DFS)', '오른쪽 → 아래 → 왼쪽 → 위'],
  ['isSafe 안에 대각선 while (i-1, j-1) / (i-1, j+1)  ·  if y == N:', 'N-Queen'],
  ['bound(…)  ·  pBound  ·  >= maxProfit  ·  넣기 / 안 넣기 두 갈래', '0-1 배낭 (분기 한정)'],
]

const lookAlike: [string, string, ReactNode][] = [
  ['Prim', 'Dijkstra', <>둘 다 <code>getMinVertex</code>. 갱신 줄을 봅니다. Prim은 <code>adj[u][v] &lt; dist[v]</code>(간선 하나), Dijkstra는 <code>dist[u] + adj[u][w] &lt; dist[w]</code>(누적). 시작도 달라서 Prim은 <code>dist[0] = 0</code>, 나머지 INF이고 Dijkstra는 <code>dist = list(adj[start])</code>.</>],
  ['거스름돈 DP', '0-1 배낭 DP', <>거스름돈은 <code>C[i][j - d]</code> 같은 줄(같은 동전 여러 번), 배낭은 <code>A[i-1][w - weight]</code> 윗줄(물건은 한 번).</>],
  ['미로 isSafe', 'N-Queen isSafe', <>이름이 같습니다. 미로는 <code>x &lt; W and y &lt; H</code>·<code>mark[y][x] == 0</code>(범위·방문), N-Queen은 <code>board[i][x] == 1</code>·대각선 while(같은 열·대각선).</>],
  ['순열', '부분집합의 합', <>순열은 <code>range(len(data))</code> 매번 0부터 + <code>bUsed</code>. 부분집합은 <code>range(level, …)</code> + <code>i + 1</code>로 뒤쪽만 봅니다.</>],
  ['피보나치', '칠하기 · 막대', <>반복문이 거의 같습니다. 초기값을 봅니다. 피보나치 0, 1 · 칠하기 2, 3 · 막대 2, 5 (계수 2).</>],
  ['이항계수 분할 정복', '배낭 분할 정복', <>이항계수는 두 재귀를 <b>더하고</b>, 배낭은 <b>max</b>를 고릅니다.</>],
  ['카운팅 정렬', '기수 정렬', <>카운팅은 <code>count[A[i]]</code> 값 자체가 인덱스, 기수는 <code>(x // factor) % 10</code> 자릿수가 인덱스.</>],
]

const traps: ReactNode[] = [
  <><b>반복 범위부터.</b> <code>floyd(D, 1)</code>처럼 <code>range(upto)</code>면 k = 0 한 번만 돕니다. 끝까지 돈 결과를 쓰면 틀립니다.</>,
  <><b>print 모양 그대로.</b> <code>print(row)</code>는 <code>[0, 3, 999, 7]</code>처럼 대괄호·쉼표, <code>end=' '</code>면 한 줄. INF는 ∞가 아니라 그 값(9999 또는 999)으로 찍힙니다.</>,
  <><b>print 위치.</b> Prim은 u를 고른 뒤 갱신 <b>전</b> dist, Dijkstra는 u를 고르기 <b>전</b> dist(Step 1 = 시작 행), Kruskal은 <b>모든 간선</b>마다(사이클이라 건너뛴 것도) parent를 찍습니다.</>,
  <><b>호출 수 공식.</b> 이항계수 분할 정복 2·C(n, k) − 1, 피보나치 메모이제이션 2n − 1. 재귀 피보나치는 공식 대신 트리를 그려 셉니다.</>,
  <><b>카운팅 정렬의 count.</b> 과제 코드에서 출력하는 count는 빈도가 아니라 <b>누적합</b>입니다. 배치가 끝난 뒤의 count는 “그 값보다 작은 개수”까지 줄어 있습니다.</>,
  <><b>검산.</b> 누적합 마지막 = n, MST 간선 수 = n − 1, 허프만 마지막 합 = 빈도 합, 배낭 무게 합 ≤ W.</>,
]

export const cheatSections: { id: string; title: string; body: ReactNode }[] = [
  { id: 'fc-check', title: '시험 직전 체크 · 출력 문제에서 틀리는 곳', body: <>
    <Key title="푸는 순서">① 코드의 특징 줄로 <b>어떤 알고리즘인지</b> 정한다 → ② <b>반복 범위</b>(range·upto)와 입력값 확인 → ③ <b>print 위치·모양</b> 확인 → ④ 표를 그려 한 단계씩 채운다.</Key>
    <ol className="fr-steps">{traps.map((t, i) => <li key={i}>{t}</li>)}</ol>
  </> },
  { id: 'fc-ch5', title: '5장 · 트리·블루레이·최근접 쌍', body: <SigTable rows={sigTree} /> },
  { id: 'fc-ch6', title: '6장 · 카운팅·기수·호스풀', body: <SigTable rows={sigSpace} /> },
  { id: 'fc-ch7', title: '7장 · 동적 계획법', body: <SigTable rows={sigDp} /> },
  { id: 'fc-ch8', title: '8장 · 탐욕적 기법', body: <SigTable rows={sigGreedy} /> },
  { id: 'fc-ch9', title: '9장 · 백트래킹·분기 한정', body: <SigTable rows={sigBack} /> },
  { id: 'fc-alike', title: '모양이 비슷한 코드 구분하기', body: <>
    <div className="fr-pairs">{lookAlike.map(([a, b, tip]) => <article key={a + b}><h4>{a} <span>vs</span> {b}</h4><p>{tip}</p></article>)}</div>
    <Trap title="10장 · NP-완전">코드 문제는 없고 개념(P ⊆ NP, NP-완전 = NP ∩ NP-하드, 환원 방향 Y ≤p X)만 나옵니다. ‘10장 · NP-완전’ 페이지의 OX를 한 번 훑으세요.</Trap>
  </> },
]
