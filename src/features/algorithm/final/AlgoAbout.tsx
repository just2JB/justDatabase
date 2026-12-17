import { useState, type ReactNode } from 'react'
import { AlgoPic, hasPic } from './AlgoPics'

/* 시각화 문제의 각 알고리즘이 ‘무슨 문제를 푸는지’ 한 장에 모은 정리.
 * 문제를 풀기 전에 입력 → 출력 예시, 동작 순서, 시간 복잡도, 함정을 먼저 본다. 예시 값은 과제 코드 규칙대로 손으로 계산했다. */
export type About = { name: string; kind: string; does: ReactNode; inp: ReactNode; out: ReactNode; how: ReactNode[]; time: string; trap?: ReactNode }

export const about: Record<string, About> = {
  closest: { name: '최근접 쌍', kind: '분할 정복', does: '평면의 점들 중 가장 가까운 두 점 사이의 거리를 구한다.',
    inp: <>점 6개 (x순 정렬)</>, out: <>최소 거리 1.414</>,
    how: ['x순 정렬 후 반으로 나눔', '왼쪽 dl, 오른쪽 dr (점 3개 이하는 억지 기법)', 'd = min(dl, dr)', '가운데 선에서 d 안쪽 점(strip)만 y순으로 비교'],
    time: 'O(n log² n)', trap: 'strip 조건은 |x − mid_x| < d (등호 없음). strip 안에서는 y 차이가 d보다 작은 동안만 비교.' },
  radix: { name: '기수 정렬', kind: '분배 정렬 (비교 안 함)', does: '정수를 낮은 자리부터 한 자리씩 버킷(큐)에 나눠 담았다 꺼내 정렬한다.',
    inp: <>[329, 457, 657, 839, 436, 720, 355]</>, out: <>step 3에서 정렬 완료</>,
    how: ['일의 자리 숫자로 버킷 0~9에 넣기', '버킷 0부터 앞에서 꺼내기 (FIFO)', '십의 자리, 백의 자리로 반복'],
    time: 'O(d·(n + k))', trap: '버킷이 큐라서 같은 숫자끼리는 앞 단계 순서 유지(안정). 그래서 낮은 자리부터 해도 맞다.' },
  alpha: { name: '알파벳 카운팅 정렬', kind: '카운팅 정렬 응용', does: '대소문자 섞인 글자를 알파벳 순(같은 글자면 소문자 먼저)으로 정렬한다.',
    inp: <>['a', 'F', 'c', 'Z', 'y', 'D', 'o']</>, out: <>a c D F o y Z</>,
    how: ['키 = 알파벳 번호 × 2 (+1 대문자), k = 52', '키로 빈도 → 누적합', '뒤에서부터 배치'],
    time: 'O(n + k)', trap: 'ASCII 순서면 대문자가 전부 먼저 나온다. 키를 직접 만드는 이유.' },
  bino: { name: '이항계수', kind: '동적 계획법 vs 분할 정복', does: 'n개 중 k개를 고르는 경우의 수 C(n, k)를 구한다.',
    inp: <>C(5, 3)</>, out: <>10</>,
    how: ['기반 상황: k = 0 또는 k = n → 1', '일반 상황: C(n−1, k−1) + C(n−1, k)', 'DP는 표를 위에서부터 채움', '분할 정복은 같은 칸을 다시 계산'],
    time: 'DP O(nk) · 분할 정복 호출 2C − 1번', trap: 'cnt += 1이 함수 맨 앞이면 cnt = 2 × C(n, k) − 1. C(6, 3) = 20 → 39.' },
  fibmemo: { name: '피보나치 메모이제이션', kind: '동적 계획법 (하향식)', does: '재귀로 fib(n)을 구하되, 한 번 구한 값은 mem에 저장해 다시 쓴다.',
    inp: <>fib_dp_mem(8)</>, out: <>21, cnt 15</>,
    how: ['mem[n]이 None이면 계산하러 내려감', 'n < 2면 mem[n] = n', '아니면 fib(n−1) + fib(n−2)', '값이 있으면 바로 반환'],
    time: 'O(n) · 호출 2n − 1번', trap: '그냥 재귀는 fib(8)에 67번 호출. is None 대신 not mem[n]을 쓰면 mem[0] = 0 때문에 틀린다.' },
  recur: { name: '칠하기 · 막대 만들기', kind: '동적 계획법 (점화식)', does: '조건을 지키며 칠하거나 이어 붙이는 방법의 수를 점화식으로 센다.',
    inp: <>n = 8 (칠하기) · n = 6 (막대)</>, out: <>55 · 169</>,
    how: ['맨 끝 하나가 무엇이냐로 경우를 나눔', '칠하기 f(n) = f(n−1) + f(n−2)', '막대 f(n) = 2f(n−1) + f(n−2)', '작은 n부터 표를 채움'],
    time: 'O(n)', trap: '칠하기 f(2) = 3 (파파 불가), 막대 f(2) = 5 (1cm 두 개 4가지 + 빨강 1가지).' },
  coindp: { name: '거스름돈 DP', kind: '동적 계획법', does: '주어진 동전으로 금액을 만드는 최소 동전 수를 항상 최적으로 구한다.',
    inp: <>동전 1·4·6원, 8원</>, out: <>2개 (4 + 4)</>,
    how: ['C[i][j] = 동전 1~i로 j원 만드는 최소 개수', '안 쓰기 = 위 칸', '쓰기 = 같은 행 d칸 왼쪽 + 1', '둘 중 작은 값'],
    time: 'O(n·M)', trap: '0-1 배낭과 달리 같은 행을 본다(동전 반복 사용). 탐욕은 6 + 1 + 1 = 3개로 실패.' },
  perm: { name: '순열', kind: '백트래킹', does: '주어진 원소를 한 번씩 써서 만들 수 있는 모든 순서를 출력한다.',
    inp: <>['A', 'B', 'C']</>, out: <>ABC, ACB, BAC, BCA, CAB, CBA</>,
    how: ['level마다 안 쓴 글자를 i = 0부터 고름', 'bUsed로 사용 표시', 'level = n이면 출력', 'pop하고 bUsed = False로 되돌림'],
    time: 'O(n · n!)', trap: '출력은 사전 순. 맨 오른쪽 자리부터 바뀐다.' },
  maze: { name: '미로 탐색', kind: '백트래킹 (DFS)', does: '입구에서 출구까지 가는 길을 깊이 우선으로 찾아 sol에 표시한다.',
    inp: <>9 × 11 미로, 입구 (3, 0)</>, out: <>출구까지의 길에 1</>,
    how: ['범위 안·길·미방문이면 안전', '방문 표시 후 sol = 1', '오른쪽 → 아래 → 왼쪽 → 위', '다 막히면 sol = 0으로 지우고 돌아감'],
    time: 'O(칸 수)', trap: 'maze[y][x]: y가 행, x가 열. 방향 순서가 바뀌면 경로가 달라진다.' },
  bnb: { name: '0-1 배낭 분기 한정', kind: '분기 한정', does: '상태 공간 트리를 돌며 bound가 maxProfit보다 작은 가지를 잘라 최대 가치를 찾는다.',
    inp: <>W = 10, 물건 5개</>, out: <>180, 노드 16개</>,
    how: ['넣는 가지: 무게 초과면 안 감', '넣으면 maxProfit 먼저 갱신', 'bound = profit + 남은 물건 가치 전부', 'bound < maxProfit이면 가지치기'],
    time: '최악 O(2ⁿ)', trap: '이 과제의 bound는 남은 가치를 무게 상관없이 다 더한다. 완전 탐색 63노드 → 16노드.' },
  traversal: { name: '트리 순회', kind: '분할 정복 (재귀)', does: '트리의 모든 노드를 정해진 순서로 한 번씩 방문해 값을 출력한다.',
    inp: <>루트 A, 왼쪽 B, 오른쪽 C</>, out: <>전위 A B C · 중위 B A C · 후위 B C A · 레벨 A B C</>,
    how: ['전위: 나 → 왼쪽 → 오른쪽', '중위: 왼쪽 → 나 → 오른쪽', '후위: 왼쪽 → 오른쪽 → 나', '레벨: 큐에 넣고 위층부터, 같은 층은 왼쪽부터'],
    time: 'O(n)', trap: '“나”를 언제 출력하느냐만 다르다. 전위 첫 값 = 후위 끝 값 = 루트.' },
  build: { name: 'TNode 코드 → 트리', kind: '트리 읽기', does: '중첩된 TNode(값, 왼쪽, 오른쪽) 코드를 보고 트리 모양을 복원한다. 순회·높이 문제의 첫 단계다.',
    inp: <code>TNode('A', TNode('B', None, None), None)</code>, out: <>A의 왼쪽 자식 B, 오른쪽은 빈 자리</>,
    how: ['첫 칸 = 값', '둘째 칸 = 왼쪽 자식, 셋째 칸 = 오른쪽 자식', 'None = 그 자리에 노드 없음', '괄호 짝을 맞춰 안쪽 TNode부터 묶기'],
    time: '노드마다 한 번', trap: 'None 위치를 놓치면 왼쪽과 오른쪽이 뒤바뀐다.' },
  bluray: { name: '블루레이', kind: '이진 탐색 (답을 찾기)', does: '강의 N개를 순서 그대로 M장 이하의 디스크에 나눠 담을 때, 디스크 한 장 크기의 최솟값을 구한다.',
    inp: <>강의 길이 [1, 2, …, 9], M = 3</>, out: <>최소 크기 17</>,
    how: ['lo = 가장 긴 강의, hi = 전체 합', 'mid 크기로 앞에서부터 채워 장 수를 센다', 'M장 이하면 된다 → hi = mid − 1 (더 작게)', '초과면 안 된다 → lo = mid + 1, 끝나면 lo가 답'],
    time: 'O(N log 합)', trap: 'lo가 가장 긴 강의부터인 이유: 그보다 작으면 그 강의가 한 장에 안 들어간다.' },
  counting: { name: '카운팅 정렬', kind: '시간-공간 트레이드오프', does: '값의 범위가 작은 정수 배열을, 비교하지 않고 개수를 세어 정렬한다.',
    inp: <>A = [2, 0, 2, 1], MAX_VAL = 3</>, out: <>[0, 1, 2, 2]</>,
    how: ['빈도 세기: count = [1, 1, 2]', '누적합: count = [1, 2, 4] (= 이 값 이하의 개수)', 'A를 앞에서부터: output[count[x] − 1] = x, 그다음 count[x] −= 1'],
    time: 'O(n + k)', trap: 'print되는 count는 빈도가 아니라 누적합이다. 누적 마지막 값 = n.' },
  horspool: { name: '호스풀 문자열 검색', kind: '시간-공간 트레이드오프', does: '긴 텍스트에서 패턴이 처음 나오는 시작 위치를 찾는다. 없으면 −1.',
    inp: <>텍스트 “HELLO WORLD”, 패턴 “WORLD”</>, out: <>6</>,
    how: ['시프트표: 마지막 글자를 뺀 각 글자 = m − 1 − 위치, 표에 없는 글자 = m', '패턴 끝을 텍스트에 맞추고 오른쪽부터 비교', '틀리면 패턴 끝 칸에 놓인 텍스트 글자로 표를 보고 그만큼 민다', '전부 맞으면 i − m + 1 반환'],
    time: '최악 O(mn), 평균 O(n)', trap: '표에서 마지막 글자는 뺀다. 같은 글자가 여러 번이면 더 오른쪽 위치 값(작은 값)이 남는다.' },
  knapsack: { name: '0-1 배낭', kind: '동적 계획법', does: '용량 W 안에서 물건을 통째로 넣거나 빼서 가치 합을 최대로 만든다.',
    inp: <>W = 5, (무게, 가치) = (2, 3) (3, 4) (4, 5)</>, out: <>최대 가치 7 (물건 1 + 2)</>,
    how: ['A[i][w] = 물건 1~i만, 용량 w일 때 최대 가치', '안 넣기: A[i−1][w]', '넣기 (w ≥ 무게): A[i−1][w − 무게] + 가치', '둘 중 큰 값. 오른쪽 아래가 답이고 거기서 역추적'],
    time: 'O(nW)', trap: '자를 수 없으니 가치/무게 순 탐욕을 쓰면 틀릴 수 있다.' },
  lcs: { name: 'LCS (최장 공통 부분 수열)', kind: '동적 계획법', does: '두 문자열에서 순서를 유지한 채 골라 만들 수 있는 가장 긴 공통 부분 수열을 구한다.',
    inp: <>“ABCBDAB”, “BDCABA”</>, out: <>길이 4 (예: BCBA)</>,
    how: ['L[i][j] = X 앞 i글자, Y 앞 j글자의 LCS 길이', '두 글자가 같으면 ↖ + 1', '다르면 max(↑, ←)', '오른쪽 아래가 길이, 화살표를 따라가면 문자열'],
    time: 'O(mn)', trap: '부분 수열은 글자가 붙어 있을 필요가 없다 (부분 문자열과 다름).' },
  floyd: { name: 'Floyd', kind: '동적 계획법', does: '모든 정점 쌍 (i, j) 사이의 최단 거리를 한 번에 구한다.',
    inp: <>A→B 5, B→C 2, A→C 9</>, out: <>D[A][C] = 7 (B를 거쳐 감)</>,
    how: ['k = 거쳐도 되는 정점을 하나씩 늘린다 (가장 바깥 반복)', 'D[i][j] = min(D[i][j], D[i][k] + D[k][j])', 'k행과 k열은 그 단계에서 바뀌지 않는다'],
    time: 'O(n³)', trap: 'Dijkstra는 한 시작점에서, Floyd는 모든 쌍.' },
  coin: { name: '거스름돈 (탐욕)', kind: '탐욕', does: '금액을 동전 개수가 가장 적게 되도록 거슬러 준다. 큰 동전부터 최대한 쓴다.',
    inp: <>동전 500 · 100 · 50 · 10, 760원</>, out: <>[1, 2, 1, 1] → 5개</>,
    how: ['큰 동전부터: 개수 = 남은 금액 // 동전', '남은 금액 −= 개수 × 동전', '한 번 정한 개수는 되돌리지 않는다'],
    time: 'O(동전 종류 수)', trap: '동전 1 · 4 · 6으로 8원: 탐욕 6+1+1 = 3개, 최적 4+4 = 2개. 탐욕이 늘 최적은 아니다.' },
  fractional: { name: '분수 배낭', kind: '탐욕', does: '물건을 잘라서 일부만 넣을 수 있는 배낭에서 가치 합을 최대로 만든다.',
    inp: <>W = 50, (무게, 가치) = (10, 60) (20, 100) (30, 120)</>, out: <>240 (앞의 둘 전부 + 셋째의 20/30)</>,
    how: ['가치/무게(1kg당 가치)가 큰 순서로 정렬', '통째로 들어가면 전부 넣는다', '안 들어가면 남은 용량만큼 잘라 넣고 끝'],
    time: 'O(n log n)', trap: '0-1 배낭과 입력이 같아도 답이 다르다 (자를 수 있으니까).' },
  prim: { name: 'Prim', kind: '탐욕 · 최소 신장 트리', does: '모든 정점을 사이클 없이 최소 총 비용으로 잇는 최소 신장 트리(MST)를, 정점을 하나씩 붙여 가며 만든다.',
    inp: <>무방향 가중 그래프 + 시작 정점</>, out: <>MST 간선 n − 1개와 총 비용</>,
    how: ['시작 정점 하나만 있는 트리에서 출발', '트리 밖 정점 중 dist가 가장 작은 정점을 붙인다', '붙인 정점의 간선으로 dist[v] = min(dist[v], w(u, v)) 갱신'],
    time: 'O(n²) (배열)', trap: 'dist = 트리까지 간선 하나의 비용. 누적 거리가 아니다 (Dijkstra와 다른 점).' },
  kruskal: { name: 'Kruskal', kind: '탐욕 · 최소 신장 트리', does: 'Prim과 같은 MST를 간선 기준으로 만든다. 싼 간선부터 보고 사이클이 안 생기면 고른다.',
    inp: <>간선 목록 (u, v, 비용)</>, out: <>MST 간선 n − 1개와 총 비용</>,
    how: ['간선을 비용 오름차순으로 정렬', '두 끝의 대표(find)가 다르면 선택하고 union', '대표가 같으면 사이클이 생기니 버림', '간선이 n − 1개 모이면 끝'],
    time: 'O(e log e)', trap: '고르는 순서는 Prim과 달라도 총 비용은 같다.' },
  dijkstra: { name: 'Dijkstra', kind: '탐욕 · 최단 경로', does: '한 시작점에서 다른 모든 정점까지의 최단 거리를 구한다 (음수 간선 없음).',
    inp: <>가중 그래프 + 시작 정점 A</>, out: <>A에서 각 정점까지의 dist (+ 경로)</>,
    how: ['dist = 시작점에서 바로 가는 간선 값 (없으면 INF)', '미확정 정점 중 dist가 가장 작은 u를 확정', 'dist[v] = min(dist[v], dist[u] + w(u, v)) 갱신', '모두 확정될 때까지 반복'],
    time: 'O(n²) (배열)', trap: 'dist = 시작점부터의 누적 거리. 한 번 확정된 값은 다시 바뀌지 않는다.' },
  huffman: { name: '허프만 코드', kind: '탐욕', does: '글자 빈도를 보고 자주 나오는 글자에 짧은 코드를 줘서, 전체 비트 수가 가장 적은 코드를 만든다.',
    inp: <>빈도 a5 b2 c1 d1</>, out: <>a 1비트, b 2비트, c·d 3비트 → 총 15비트</>,
    how: ['글자마다 빈도를 가진 노드 하나', '빈도가 가장 작은 두 개를 합쳐 새 노드 (빈도 = 합)', '하나 남을 때까지 반복. 왼쪽 0, 오른쪽 1'],
    time: 'O(n log n)', trap: '총 비트 수 = 합쳐서 만든 노드 빈도의 합 (2 + 4 + 9 = 15).' },
  queen: { name: 'N-Queen', kind: '백트래킹', does: 'N×N 판에 퀸 N개를 서로 공격하지 않게(같은 열·같은 대각선 없이) 놓는 모든 방법을 찾는다.',
    inp: <>N = 4</>, out: <>해 2개 (N = 8이면 92개)</>,
    how: ['한 행에 퀸 하나씩, 위 행부터 놓는다', '같은 열이나 대각선에 퀸이 있으면 유망하지 않음 → 다음 열', '놓을 곳이 없으면 이전 행으로 되돌아간다', '마지막 행까지 놓으면 해 하나'],
    time: '최악 지수 시간', trap: '대각선 판정: 행 차이 = 열 차이.' },
  subset: { name: '부분집합의 합', kind: '백트래킹', does: '집합 S에서 원소를 골라 합이 정확히 M이 되는 조합을 모두 찾는다.',
    inp: <>S = [1, 2, 3, 4], M = 5</>, out: <>[1, 4], [2, 3]</>,
    how: ['sol에 원소를 하나씩 더 골라 깊이 들어간다', '합 = M이면 출력하고 return', '합 > M이면 가지치기 (더 볼 필요 없음)', '돌아올 때 pop하고 다음 원소를 시도'],
    time: '최악 O(2ⁿ)', trap: '과제 코드의 “남은 합 + 지금 합 < M” 조건은 전체 합이 M보다 작을 때만 걸린다.' },
  np: { name: 'P · NP · NP-완전 · NP-하드', kind: '문제 분류 (알고리즘 아님)', does: '알고리즘이 아니라, 문제를 얼마나 어려운지로 나누는 분류다.',
    inp: <>문제 이름 (정렬, 부분집합의 합, 정지 문제 …)</>, out: <>정렬 → P · 부분집합의 합 → NP-완전 · 정지 문제 → NP-하드</>,
    how: ['P: 다항 시간에 푸는 방법이 있다', 'NP: 답을 주면 다항 시간에 검증할 수 있다 (P ⊆ NP)', 'NP-완전: NP이면서, 모든 NP 문제가 이 문제로 환원된다', 'NP-하드: NP-완전만큼 어렵지만 NP가 아닐 수도 있다'],
    time: '-', trap: '환원 방향: 이미 아는 NP-완전 문제 → 새 문제.' },
}

/** 같은 문제를 다르게 푸는 쌍 */
const versus: [string, [string, ReactNode], [string, ReactNode], ReactNode][] = [
  ['MST (전부 가장 싸게 연결)', ['Prim', '정점을 하나씩 붙임 · O(n²)'], ['Kruskal', '싼 간선부터 고름 · O(e log e)'], '총 비용은 같다'],
  ['최단 경로', ['Dijkstra', '한 시작점 → 모든 정점 · 탐욕'], ['Floyd', '모든 쌍 · DP'], '둘 다 dist = 누적 거리'],
  ['배낭', ['0-1 배낭', '통째로만 · DP · O(nW)'], ['분수 배낭', '잘라 넣기 가능 · 탐욕 · O(n log n)'], '같은 입력이어도 답이 다르다'],
  ['dist 배열의 뜻', ['Prim', '트리까지 간선 하나의 비용'], ['Dijkstra', '시작점부터의 누적 거리'], '갱신식이 다르다'],
  ['거스름돈', ['탐욕', '큰 동전부터 · 최적이 아닐 수 있음'], ['DP', '항상 최적'], '동전 1·4·6, 8원이 반례'],
]

/** 입력 → 출력 흐름 그림 */
function Flow({ a }: { a: About }) {
  return <div className="fr-ab-flow"><span className="in"><small>입력</small>{a.inp}</span><span className="arrow" aria-hidden="true">→</span><span className="out"><small>출력</small>{a.out}</span></div>
}

/** 지금 푸는 문제의 알고리즘 설명 카드 */
export function AlgoAbout({ id }: { id: string }) {
  const a = about[id]
  if (!a) return null
  return <details className="fr-ab" open><summary>이 알고리즘은 뭐 하는 거? · <b>{a.name}</b><span className="kind">{a.kind}</span></summary>
    <p className="does">{a.does}</p>
    <div className="fr-ab-top">{hasPic(id) ? <div className="fr-ab-pic"><AlgoPic id={id} label={a.name} /></div> : null}<Flow a={a} /></div>
    <div className="fr-ab-body"><div><h4>어떻게</h4><ol>{a.how.map((h, i) => <li key={i}>{h}</li>)}</ol></div>
      <div><h4>시간</h4><p className="time">{a.time}</p>{a.trap && <><h4>헷갈리는 점</h4><p>{a.trap}</p></>}</div></div>
  </details>
}

const OV_KEY = 'justStudy.algorithm.drillOverview.v1'
/** 전체 알고리즘 한눈에 보기. 카드를 누르면 그 문제로 간다. */
export function AlgoOverview({ groups, onPick }: { groups: { id: string; title: string; items: { id: string; title: string }[] }[]; onPick: (unit: string, id: string) => void }) {
  const [open, setOpen] = useState(() => { try { return localStorage.getItem(OV_KEY) !== 'closed' } catch { return true } })
  const toggle = (v: boolean) => { setOpen(v); try { localStorage.setItem(OV_KEY, v ? 'open' : 'closed') } catch { /* 저장 불가 무시 */ } }
  return <details className="fr-ov" open={open} onToggle={e => toggle((e.currentTarget as HTMLDetailsElement).open)}>
    <summary>알고리즘 한눈에 보기 · 뭐 하는 알고리즘인지부터</summary>
    <p className="fr-ov-lead">문제를 풀기 전에 각 알고리즘이 <b>무엇을 넣으면 무엇이 나오는지</b>부터 보세요. 카드를 누르면 그 문제로 이동합니다.</p>
    {groups.map(g => <section key={g.id} className="fr-ov-unit" data-unit={g.id}><h3>{g.title}</h3>
      <div className="fr-ov-grid">{g.items.map(d => { const a = about[d.id]; if (!a) return null
        return <button key={d.id} type="button" className="fr-ov-card" onClick={() => onPick(g.id, d.id)}>
          <span className="head"><b>{a.name}</b><span className="kind">{a.kind}</span></span>
          <span className="does">{a.does}</span>
          {hasPic(d.id) ? <span className="fr-ov-pic"><AlgoPic id={d.id} label={a.name} /></span> : null}
          <Flow a={a} />
          <span className="foot"><span>시간 {a.time}</span><span className="go">문제 풀기 →</span></span>
        </button> })}</div></section>)}
    <section className="fr-ov-unit fr-ov-vs"><h3>같은 문제, 다른 풀이</h3>
      <div className="fr-compare"><table><thead><tr><th>문제</th><th colSpan={2}>풀이 A · 풀이 B</th><th>기억할 것</th></tr></thead><tbody>
        {versus.map(([p, a, b, memo]) => <tr key={p}><th>{p}</th><td><b>{a[0]}</b><br />{a[1]}</td><td><b>{b[0]}</b><br />{b[1]}</td><td>{memo}</td></tr>)}
      </tbody></table></div></section>
  </details>
}
