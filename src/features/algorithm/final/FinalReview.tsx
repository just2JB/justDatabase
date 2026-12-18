import type { ReactNode } from 'react'
import FloatingContents from '../../../shared/components/FloatingContents'
import { StudySection } from '../../../shared/components/StudyComponents'
import { BlurayVisual, HeightVisual, TraversalVisual, TreeBuildVisual } from './TreeVisuals'
import { CountingVisual, HorspoolVisual } from './SpaceVisuals'
import { BinomialVisual, FibTreeVisual, FloydOutput, FloydVisual, KnapsackVisual, LcsVisual } from './DpVisuals'
import { CoinCompare, DijkstraVisual, FractionalVisual, HuffmanVisual, KruskalVisual, PrimVisual } from './GreedyVisuals'
import { BnbVisual, bnbObjText, NQueenVisual, SubsetSumVisual } from './BacktrackVisuals'
import { NpVenn, OxCards, ReductionVisual, type Ox } from './NpVisuals'
import { Code, Key, Trap } from './kit'
import { finalTopics, type FinalTopicId } from './finalTopics'
import { cheatSections } from './CheatSheet'
import './final-review.css'

type Sec = { id: string; title: string; body: ReactNode }

const TREE_CODE = `def preorder(n):          # 전위: 루트 → 왼쪽 → 오른쪽
    if n is not None:
        print(n.data, end=' ')
        preorder(n.left)
        preorder(n.right)

def inorder(n):           # 중위: 왼쪽 → 루트 → 오른쪽
    if n is not None:
        inorder(n.left)
        print(n.data, end=' ')
        inorder(n.right)

def postorder(n):         # 후위: 왼쪽 → 오른쪽 → 루트
    if n is not None:
        postorder(n.left)
        postorder(n.right)
        print(n.data, end=' ')`
const HEIGHT_CODE = `def calc_height(root):
    if root is None:
        return 0
    hLeft = calc_height(root.left)
    hRight = calc_height(root.right)
    return max(hLeft, hRight) + 1`
const COUNTING_CODE = `def counting_sort(A, MAX_VAL):
    output = [0] * len(A)
    count = [0] * MAX_VAL
    for i in A:                       # ① 빈도 세기
        count[i] += 1
    for i in range(1, MAX_VAL):       # ② 누적합
        count[i] += count[i - 1]
    print("count :", count)
    for i in range(len(A)):           # ③ 자리에 넣기
        output[count[A[i]] - 1] = A[i]
        count[A[i]] -= 1
    return output`
const HORSPOOL_CODE = `def shift_table(pat):
    m = len(pat)
    tbl = [m] * 128                   # 기본값 m
    for i in range(m - 1):            # 마지막 글자는 제외
        tbl[ord(pat[i])] = m - 1 - i
    return tbl

def search_horspool(T, P):
    m, n = len(P), len(T)
    t = shift_table(P)
    i = m - 1                         # 패턴 끝 칸이 놓인 텍스트 위치
    while i <= n - 1:
        k = 0
        while k <= m - 1 and P[m-1-k] == T[i-k]:
            k += 1                    # 오른쪽에서 왼쪽으로 비교
        if k == m:
            return i - m + 1
        i += t[ord(T[i])]             # 패턴 끝 칸 아래 글자로 이동
    return -1`

const pairs: [string, string, string][] = [
  ['Prim', 'Dijkstra', 'Prim: dist[v] = min(dist[v], w(u,v)) 간선 하나. Dijkstra: dist[v] = min(dist[v], dist[u] + w(u,v)) 누적 거리. Prim은 MST, Dijkstra는 한 시작점에서의 최단 경로.'],
  ['Prim', 'Kruskal', 'Prim은 정점 중심(트리 하나를 키움, 밀집 그래프에 유리). Kruskal은 간선 중심(숲을 합침, 희소 그래프에 유리) + Union-Find로 사이클 검사.'],
  ['0-1 배낭', '분수 배낭', '0-1은 쪼갤 수 없음 → DP 또는 분기 한정. 분수는 쪼갤 수 있음 → 가치/무게 탐욕이 최적.'],
  ['메모이제이션', '테이블화', '메모이제이션은 재귀 + 저장(위→아래, 필요한 칸만). 테이블화는 반복문으로 작은 칸부터 전부(아래→위).'],
  ['분할 정복', '동적 계획법', '둘 다 작은 문제로 나누지만, 부분 문제가 겹치면 DP가 저장해 재사용합니다. 겹치지 않으면(병합 정렬) 분할 정복으로 충분.'],
  ['백트래킹', '분기 한정', '백트래킹은 유망성으로 자름(주로 해 찾기). 분기 한정은 한계값과 지금까지의 최선을 비교해 자름(최적화).'],
  ['NP-완전', 'NP-하드', 'NP-완전 = NP ∩ NP-하드. NP-하드는 NP 밖(정지 문제 등)도 포함.'],
  ['Y ≤p X', 'X ≤p Y', '“Y ≤p X” = Y를 X로 바꿔 풀 수 있다 = X가 더 어렵거나 같다. 새 문제 X가 어렵다는 걸 보이려면 알려진 NP-완전 문제를 X로 환원.'],
  ['카운팅 count 출력', '빈도', '과제 코드의 print("count :", count)는 누적합. 빈도 배열이 아닙니다.'],
  ['호스풀 이동 기준', '불일치 글자', '이동량은 항상 패턴 끝 칸 아래의 텍스트 글자 T[i]로 정합니다.'],
  ['트리 높이 (리프 = 1)', '트리 높이 (리프 = 0)', '이 과목 calc_height는 None이 0이라 리프가 1. 코드의 기반 상황을 보고 판단.'],
]

const npOx: Ox[] = [
  ['NP는 “다항 시간에 풀 수 없는 문제”라는 뜻이다.', false, 'NP는 비결정적 다항 시간(= 답을 주면 다항 시간에 검증 가능). P도 NP에 속합니다.'],
  ['P ⊆ NP 이다.', true, '다항 시간에 풀 수 있으면, 그냥 풀어서 답을 비교하면 되므로 검증도 다항 시간입니다.'],
  ['P ≠ NP 임이 증명되었다.', false, '아직 풀리지 않은 문제입니다.'],
  ['NP-완전 문제 하나를 다항 시간에 풀면 모든 NP 문제를 다항 시간에 풀 수 있다.', true, '모든 NP 문제가 그 문제로 다항 시간 환원되기 때문입니다.'],
  ['문제 X가 NP-완전임을 보이려면 X를 이미 알려진 NP-완전 문제로 환원하면 된다.', false, '방향이 반대입니다. 알려진 NP-완전 문제 Y를 X로 환원(Y ≤p X)해야 하고, X ∈ NP도 보여야 합니다.'],
  ['NP-하드 문제는 모두 NP에 속한다.', false, 'NP-하드는 NP 밖에도 있습니다(예: 정지 문제). NP에 속하는 NP-하드가 NP-완전입니다.'],
  ['최초로 NP-완전임이 증명된 문제는 SAT이다.', true, '쿡(Cook)의 정리.'],
  ['0-1 배낭 DP는 O(nW)이므로 0-1 배낭은 P에 속한다.', false, 'W는 수의 크기라 입력 길이에 대해 지수적입니다(의사 다항 시간). 0-1 배낭(결정형)은 NP-완전입니다.'],
  ['최소 신장 트리 문제는 P에 속한다.', true, 'Prim, Kruskal이 다항 시간 알고리즘입니다.'],
  ['TSP의 결정형(길이 K 이하인 순회가 있는가?)은 NP-완전이다.', true, '순회를 주면 길이를 더해 K와 비교하는 검증이 다항 시간이고, 해밀턴 사이클에서 환원됩니다.'],
]

const sections: Record<FinalTopicId, Sec[]> = {
  'final-cheat': cheatSections,
  'final-tree': [
    { id: 'ft-build', title: '코드로 트리 만들기 · TNode가 실행되는 순서', body: <>
      <Key>문제의 트리는 보통 <code>root = TNode(7, TNode(3, …), TNode(5, …))</code>처럼 한 줄로 주어집니다. <b>TNode(데이터, 왼쪽, 오른쪽)</b> 순서이고, 오른쪽 자식만 있으면 왼쪽 자리에 <b>None</b>을 씁니다. 인자를 생략하면 None이 들어갑니다.</Key>
      <Code title="TNode 클래스 (과제·특강)">{`class TNode:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right`}</Code>
      <TreeBuildVisual />
      <Trap>괄호를 읽을 때는 <b>“TNode( 바로 뒤 값 = 부모, 그 뒤 첫 번째 TNode = 왼쪽, 두 번째 = 오른쪽”</b>으로 끊어 읽으세요. <code>TNode(1, TNode(6))</code>은 6이 <b>왼쪽</b> 자식이고, <code>TNode(2, None, TNode(4))</code>는 4가 <b>오른쪽</b> 자식입니다. 이 차이가 중위 순회 결과를 바꿉니다.</Trap>
    </> },
    { id: 'ft-traversal', title: '이진 트리 순회 · 출력 순서 바로 쓰기', body: <>
      <Key>세 함수의 코드는 <b>print 줄의 위치</b>만 다릅니다. print가 재귀 호출 두 줄의 앞이면 전위, 사이면 중위, 뒤면 후위입니다. 레벨 순회는 재귀가 아니라 <b>큐</b>를 씁니다(BFS).</Key>
      <Code title="과제·특강 코드">{TREE_CODE}</Code>
      <TraversalVisual />
      <Trap title="손으로 빨리 쓰는 법 · 점 트릭">트리 바깥을 루트 왼쪽에서 출발해 시계 반대 방향으로 한 바퀴 돈다고 생각하세요. 각 노드에서 <b>전위는 왼쪽 점</b>, <b>중위는 아래 점</b>, <b>후위는 오른쪽 점</b>을 지나는 순서가 출력 순서입니다. 위 그림의 빨간 점이 그 위치입니다.<br />자식이 하나뿐인 노드를 조심하세요. 1은 <b>왼쪽</b> 자식 6만 있어 중위가 “6 1”, 2는 <b>오른쪽</b> 자식 4만 있어 중위가 “2 4”입니다.</Trap>
      <p className="fr-answer">정답 · 전위 7 3 9 1 6 5 2 4 8 / 중위 9 3 6 1 7 2 4 5 8 / 후위 9 6 1 3 4 2 8 5 7 / 레벨 7 3 5 9 1 2 8 6 4</p>
    </> },
    { id: 'ft-height', title: '트리 높이 · calc_height', body: <>
      <Code>{HEIGHT_CODE}</Code>
      <HeightVisual />
      <Trap>이 과목 코드에서 <b>빈 트리(None)는 0, 노드 하나짜리 트리(리프)는 1</b>입니다. 리프를 0으로 세는 책도 있으니, 시험에서는 코드의 기반 상황(return 0)을 보고 정하세요. 노드 수 세기도 같은 모양입니다: <code>return 1 + count(left) + count(right)</code>.</Trap>
    </> },
    { id: 'ft-bluray', title: '블루레이 · 답을 이진 탐색으로 찾기', body: <>
      <Key>“최소 크기는?”(최적화 문제)을 “크기 X로 m장 이하에 담을 수 있나?”(결정 문제)로 바꿉니다. X가 커질수록 필요한 장 수는 줄어드니(단조성), 가능/불가능의 경계를 이진 탐색으로 찾을 수 있습니다.</Key>
      <BlurayVisual />
      <Trap><b>lo는 0이 아니라 가장 긴 강의 길이</b>, hi는 전체 합입니다. 가능하면 <b>hi = mid − 1</b>(더 작은 답이 있는지 확인), 불가능하면 lo = mid + 1. 반복이 끝나면 <b>lo</b>가 답입니다. 강의 순서는 바꿀 수 없습니다.</Trap>
    </> },
  ],
  'final-space': [
    { id: 'fs-counting', title: '카운팅 정렬 · 비교 없이 세서 정렬', body: <>
      <Key>값의 범위가 0 ~ k−1로 작을 때 쓰는 정렬입니다. 비교를 하지 않아 O(n + k). 대신 count와 output 배열만큼 <b>메모리를 더 씁니다</b>. 이것이 시간-공간 트레이드오프입니다.</Key>
      <Code title="과제·특강 코드">{COUNTING_CODE}</Code>
      <CountingVisual />
      <Trap><b>print 되는 count는 빈도가 아니라 누적합</b>입니다. 마지막 칸은 항상 원소 개수(n)와 같으니 검산에 쓰세요. 누적합 count[v]는 “v 이하 값의 개수” = v가 들어갈 <b>마지막 자리 번호(1부터)</b>라서 인덱스는 <b>count − 1</b>입니다.<br />이 코드는 A를 앞에서부터 넣기 때문에 같은 값끼리 순서가 뒤집힙니다. 안정 정렬로 만들려면 뒤에서부터(<code>range(len(A)-1, -1, -1)</code>) 넣습니다.</Trap>
    </> },
    { id: 'fs-horspool', title: '호스풀 · 시프트표와 이동', body: <>
      <Key>패턴을 텍스트 위에 놓고 <b>오른쪽 끝부터 왼쪽으로</b> 비교합니다. 틀리면 <b>패턴 끝 칸 아래에 있는 텍스트 글자</b>로 시프트표를 찾아 그만큼 오른쪽으로 옮깁니다. 표를 미리 만들어 두는(공간) 대가로 많이 건너뜁니다(시간).</Key>
      <Code title="과제 코드">{HORSPOOL_CODE}</Code>
      <HorspoolVisual />
      <Trap><ol><li>시프트표는 <b>마지막 글자를 빼고</b> 만듭니다. 값 = m − 1 − i.</li><li>같은 글자가 여러 번 나오면 <b>더 오른쪽(작은 값)</b>이 남습니다. CABACA에서 A는 i=1(4), i=3(2) → 2.</li><li>패턴에 없는 글자, 그리고 <b>마지막 글자에만 있는 글자</b>는 m입니다.</li><li>이동량을 정하는 글자는 <b>불일치한 글자가 아닙니다</b>. 항상 패턴 끝 칸 아래의 텍스트 글자 T[i]입니다.</li><li>반환값은 패턴이 시작하는 위치 i − m + 1이고, 0부터 셉니다.</li></ol></Trap>
    </> },
  ],
  'final-dp': [
    { id: 'fd-idea', title: '동적 계획법이란 · 분할 정복과 비교', body: <>
      <Key>분할 정복은 같은 작은 문제를 <b>여러 번 다시 풉니다</b>(중복되는 부분 문제). DP는 한 번 푼 답을 표에 저장해 다시 씁니다. <b>메모이제이션</b>은 위에서 아래로(재귀 + 저장), <b>테이블화</b>는 아래에서 위로(반복문으로 작은 것부터) 채웁니다.</Key>
      <FibTreeVisual />
      <Trap>“DP를 쓸 수 있는 조건” 두 가지: <b>최적 부분 구조</b>(큰 문제의 최적해에 작은 문제의 최적해가 들어 있음)와 <b>중복되는 부분 문제</b>. 분할 정복 fib(n)은 O(2ⁿ)급, DP는 O(n)입니다. fib(5)를 분할 정복으로 구하면 호출 15번, 메모이제이션은 9번입니다.</Trap>
    </> },
    { id: 'fd-binomial', title: '이항계수 · 파스칼 삼각형', body: <>
      <Key>C(n, k) = C(n−1, k−1) + C(n−1, k), C(n, 0) = C(n, n) = 1. 표의 칸은 <b>윗줄 왼쪽 + 윗줄</b>.</Key>
      <BinomialVisual />
      <Trap>분할 정복 호출 횟수는 <b>2·C(n, k) − 1</b> (C(6,3)=20 → 39번). DP는 O(nk).</Trap>
    </> },
    { id: 'fd-knapsack', title: '0-1 배낭 · DP 표와 역추적', body: <>
      <Key>A[i][c] = 물건 1~i만 쓰고 용량 c일 때 최대 가치. 무게 w가 c보다 크면 위 칸 그대로, 아니면 <b>max(위 칸, 가치 + A[i−1][c−w])</b>.</Key>
      <KnapsackVisual />
      <Trap>역추적: 오른쪽 아래에서 시작해 <b>위 칸과 값이 다르면 그 물건을 넣은 것</b> → 용량에서 무게를 빼고 한 줄 위로. 같으면 넣지 않은 것 → 바로 위로. <br />0-1 배낭은 탐욕(가치/무게 순)으로 풀면 최적이 아닐 수 있어 DP를 씁니다. 물건을 쪼갤 수 있는 <b>분수 배낭</b>은 탐욕이 최적입니다.</Trap>
    </> },
    { id: 'fd-lcs', title: 'LCS · 최장 공통 부분 수열', body: <>
      <Key>같은 글자면 <b>L[i−1][j−1] + 1</b>(대각선), 다르면 <b>max(L[i−1][j], L[i][j−1])</b>(위, 왼쪽).</Key>
      <LcsVisual />
      <Trap>부분 <b>수열</b>은 연속하지 않아도 됩니다(순서만 유지). 공백도 한 글자입니다. 길이 L[m][n]은 하나지만 LCS 문자열은 여러 개일 수 있어, 과제 코드의 역추적 규칙(대각선 → 왼쪽 → 위 우선)으로 나온 것을 씁니다.</Trap>
    </> },
    { id: 'fd-floyd', title: 'Floyd · 모든 쌍 최단 경로', body: <>
      <Key>D[i][j] = min(D[i][j], D[i][k] + D[k][j])를 k = 0, 1, …, n−1 순서로 반복합니다. k 단계가 끝나면 “정점 0~k만 거쳐 가는” 최단 거리가 됩니다. O(n³).</Key>
      <FloydVisual />
      <FloydOutput />
      <Trap><b>k 반복문이 가장 바깥</b>입니다. 시험에 “k = C까지 끝난 행렬”이 나오면 A, B, C를 차례로 경유지로 허용한 결과를 쓰세요. Dijkstra는 시작점 하나, Floyd는 모든 쌍입니다.</Trap>
    </> },
  ],
  'final-greedy': [
    { id: 'fg-coin', title: '탐욕 기법과 거스름돈', body: <>
      <Key>지금 가장 좋아 보이는 것(가장 큰 동전)을 고르고 되돌리지 않습니다. 빠르지만 <b>항상 최적인 것은 아닙니다</b>. 최적을 보장하려면 “탐욕 선택 속성”을 증명해야 합니다.</Key>
      <CoinCompare />
      <Trap>동전 단위가 서로 배수 관계(500, 100, 50, 10…)면 탐욕도 최적입니다. 60원짜리나 400원짜리처럼 끼어 있으면 실패할 수 있고, 그때는 DP C[v] = min(C[v − c] + 1)를 씁니다.</Trap>
    </> },
    { id: 'fg-fractional', title: '분수 배낭 · 가치/무게 순', body: <>
      <FractionalVisual />
      <Trap>정렬 기준은 가치가 아니라 <b>가치 ÷ 무게</b>입니다. 마지막 물건은 남은 용량만큼만 잘라 넣습니다. 0-1 배낭에는 이 방법이 통하지 않습니다.</Trap>
    </> },
    { id: 'fg-prim', title: 'Prim · 정점을 하나씩 붙이는 MST', body: <>
      <Key>트리에 들어간 정점들에서 밖으로 나가는 간선 중 <b>가장 싼 간선</b>으로 정점 하나를 붙입니다. 배열 구현 O(n²).</Key>
      <PrimVisual />
      <Trap>Prim의 dist[v]는 <b>트리에서 v로 가는 간선 하나의 비용</b>입니다(시작점까지의 누적 거리 X). 과제 코드는 정점을 고른 직후, <b>갱신하기 전에</b> dist를 출력합니다.</Trap>
    </> },
    { id: 'fg-kruskal', title: 'Kruskal · 간선을 싼 순서로', body: <>
      <Key>간선을 비용 오름차순으로 보면서, 두 끝점의 대표(find)가 다르면 선택하고 합칩니다(union). 같으면 사이클이라 버립니다. 간선 n−1개를 고르면 끝. O(e log e).</Key>
      <KruskalVisual />
      <Trap>과제 코드의 union은 <b>대표 번호가 작은 쪽이 부모</b>가 됩니다. find는 지나간 노드의 parent를 루트로 바로 고칩니다(경로 압축). 그래서 버려지는 간선 차례에도 parent 배열이 바뀔 수 있습니다.</Trap>
    </> },
    { id: 'fg-dijkstra', title: 'Dijkstra · 한 정점에서의 최단 경로', body: <>
      <Key>아직 확정 안 된 정점 중 dist가 가장 작은 u를 확정하고, u를 거쳐 가면 더 짧은 정점을 갱신합니다: <b>dist[w] = min(dist[w], dist[u] + 가중치(u, w))</b>. 배열 구현 O(n²). 음수 가중치에는 쓸 수 없습니다.</Key>
      <DijkstraVisual />
      <Trap>Prim과 코드가 거의 같아 헷갈립니다. 다른 곳은 갱신식 하나입니다. Prim은 <b>간선 하나</b>(w(u,v))와 비교하고, Dijkstra는 <b>누적 거리</b>(dist[u] + w(u,v))와 비교합니다. 과제 코드는 Step을 출력한 다음 정점을 고릅니다.</Trap>
    </> },
    { id: 'fg-huffman', title: '허프만 코드', body: <>
      <Key>빈도가 가장 작은 두 개를 합쳐 다시 넣기를 하나 남을 때까지 반복합니다. 빈도가 큰 문자일수록 짧은 코드를 받고, 어떤 코드도 다른 코드의 앞부분이 아닙니다(접두어 코드).</Key>
      <HuffmanVisual />
      <Trap>전체 비트 수 = <b>Σ 빈도 × 코드 길이(깊이)</b>. 0/1을 붙이는 방향이 바뀌어도 코드 길이와 전체 비트 수는 같습니다. 같은 빈도가 있으면 트리 모양이 달라질 수 있으니 문제의 규칙을 따르세요.</Trap>
    </> },
  ],
  'final-backtrack': [
    { id: 'fb-idea', title: '백트래킹 · 상태 공간 트리', body: <>
      <Key>해가 될 수 있는 모든 경우를 트리(상태 공간 트리)로 보고 <b>깊이 우선</b>으로 내려가다가, 더 내려가도 해가 없다고 판단되면(<b>유망하지 않음</b>) 그 가지를 자르고 되돌아갑니다.</Key>
      <SubsetSumVisual />
      <Trap>부분집합 합의 가지치기 조건 두 가지: ① 지금 합이 이미 M보다 큼 ② <b>지금 합 + 남은 수 전부</b>를 더해도 M이 안 됨. 해를 찾으면 그 아래로는 내려가지 않습니다(return).</Trap>
    </> },
    { id: 'fb-nqueen', title: 'N-Queen', body: <>
      <NQueenVisual />
      <Trap>한 행에 퀸을 하나씩 놓으므로 <b>같은 행은 검사하지 않습니다</b>. 위쪽 행만 보면 되는 이유도 아래 행은 아직 비어 있기 때문입니다. 4-Queen의 해는 2개, 8-Queen은 92개.</Trap>
    </> },
    { id: 'fb-bnb', title: '분기 한정 · 0-1 배낭', body: <>
      <Key>최적화 문제에서, 각 노드에서 “이 아래로 가면 최대로 얼마까지 될 수 있나”(<b>한계값, bound</b>)를 계산해 지금까지의 최선(maxProfit)보다 못하면 가지를 자릅니다. 물건: {bnbObjText} (무게, 가치).</Key>
      <BnbVisual />
      <Trap>이 과제 코드의 bound는 <b>지금 가치 + 남은 물건 가치 전부</b>(무게 무시)입니다. 교재처럼 남은 용량만큼 쪼개 넣는 bound를 쓰면 더 많이 잘립니다. 문제에 주어진 bound 식을 그대로 따르세요. 넣는 경우를 먼저, 빼는 경우를 나중에 봅니다.</Trap>
      <div className="fr-compare"><table><thead><tr><th></th><th>백트래킹</th><th>분기 한정</th></tr></thead><tbody><tr><th>주로 푸는 문제</th><td>해를 찾는 문제 (N-Queen, 부분집합 합)</td><td>최적화 문제 (배낭, TSP)</td></tr><tr><th>탐색 순서</th><td>깊이 우선(DFS)</td><td>DFS, BFS, 최선 우선 모두 가능</td></tr><tr><th>자르는 기준</th><td>유망성 (조건을 어김)</td><td>한계값 ≤ 지금까지의 최선</td></tr></tbody></table></div>
    </> },
  ],
  'final-np': [
    { id: 'fn-classes', title: 'P · NP · NP-완전 · NP-하드', body: <>
      <div className="fr-defs">
        <p><b>결정 문제</b> 답이 예/아니오인 문제. “길이 K 이하인 경로가 있나?” NP 이론은 결정 문제로 이야기합니다.</p>
        <p><b>P</b> 결정적 알고리즘으로 <b>다항 시간에 풀 수 있는</b> 문제.</p>
        <p><b>NP</b> 답(증거)이 주어지면 <b>다항 시간에 맞는지 검증</b>할 수 있는 문제 = 비결정적 다항 시간. “풀 수 없는 문제”라는 뜻이 아닙니다.</p>
        <p><b>NP-하드</b> 모든 NP 문제가 다항 시간에 이 문제로 환원되는 문제. NP에 속하지 않아도 됩니다.</p>
        <p><b>NP-완전</b> NP이면서 NP-하드인 문제. 하나라도 다항 시간에 풀리면 P = NP. 최초의 NP-완전 문제는 SAT (쿡의 정리).</p>
      </div>
      <NpVenn />
      <Trap>P ⊆ NP는 확실합니다(풀 수 있으면 검증도 가능). P = NP인지는 <b>아직 모릅니다</b>. 위 그림은 P ≠ NP라고 가정한 그림입니다.</Trap>
    </> },
    { id: 'fn-reduction', title: '환원 · 방향이 핵심', body: <>
      <ReductionVisual />
      <Key title="NP-완전 증명 2단계">① X ∈ NP: 해를 주면 다항 시간에 검증된다. ② 이미 NP-완전인 Y를 X로 다항 시간에 환원한다 (Y ≤p X).</Key>
      <div className="fr-compare"><table><thead><tr><th>분류</th><th>대표 문제</th></tr></thead><tbody><tr><th>P</th><td>정렬, 이진 탐색, 최단 경로(Dijkstra·Floyd), MST(Prim·Kruskal), LCS</td></tr><tr><th>NP-완전</th><td>SAT, 3-SAT, 부분집합 합, 0-1 배낭(결정형), 해밀턴 경로·사이클, TSP(결정형), 정점 커버, 클리크, 그래프 색칠(k ≥ 3)</td></tr><tr><th>NP-하드 (NP 아님)</th><td>TSP 최적화형(최소 길이 자체를 구하기), 정지 문제</td></tr></tbody></table></div>
      <Trap>0-1 배낭 DP는 O(nW)인데 왜 NP-완전일까요? W는 입력 <b>값</b>이라 입력 크기(비트 수)에 대해 지수입니다(의사 다항 시간). 그래서 다항 시간 알고리즘이 아닙니다.</Trap>
    </> },
    { id: 'fn-ox', title: 'OX로 확인', body: <OxCards items={npOx} /> },
  ],
  'final-summary': [
    { id: 'fsum-methods', title: '기법 한눈에 비교', body: <div className="fr-compare"><table><thead><tr><th>기법</th><th>핵심 아이디어</th><th>최적 보장</th><th>이 과목 예제</th></tr></thead><tbody>
      <tr><th>분할 정복</th><td>나누어 풀고 합친다 (위→아래)</td><td>문제에 따라</td><td>트리 순회·높이, 병합·퀵 정렬, 블루레이(이진 탐색)</td></tr>
      <tr><th>시간-공간 트레이드오프</th><td>표를 미리 만들어 시간 단축</td><td>-</td><td>카운팅 정렬, 호스풀</td></tr>
      <tr><th>동적 계획법</th><td>작은 답을 저장해 재사용 (아래→위)</td><td>O (최적 부분 구조일 때)</td><td>피보나치, 이항계수, 0-1 배낭, LCS, Floyd, 동전 DP</td></tr>
      <tr><th>탐욕</th><td>지금 최선을 고르고 되돌리지 않음</td><td>문제에 따라 (증명 필요)</td><td>거스름돈, 분수 배낭, Prim, Kruskal, Dijkstra, 허프만</td></tr>
      <tr><th>백트래킹</th><td>DFS + 유망하지 않으면 되돌아감</td><td>모든 해 탐색</td><td>순열, 부분집합 합, 미로, N-Queen</td></tr>
      <tr><th>분기 한정</th><td>한계값으로 최적화 문제의 가지 자르기</td><td>O</td><td>0-1 배낭, TSP</td></tr>
    </tbody></table></div> },
    { id: 'fsum-time', title: '시간 복잡도 모음', body: <div className="fr-compare"><table><thead><tr><th>알고리즘</th><th>시간</th><th>메모</th></tr></thead><tbody>
      <tr><th>트리 순회·높이</th><td>O(n)</td><td>노드마다 한 번</td></tr>
      <tr><th>카운팅 정렬</th><td>O(n + k)</td><td>k = 값의 범위, 비교 정렬 하한 O(n log n)보다 빠를 수 있음</td></tr>
      <tr><th>호스풀</th><td>최악 O(mn), 평균 O(n)</td><td>시프트표 O(m + 문자 수)</td></tr>
      <tr><th>피보나치</th><td>분할 정복 O(2ⁿ) → DP O(n)</td><td></td></tr>
      <tr><th>이항계수</th><td>DP O(nk)</td><td>분할 정복 호출 2·C(n,k) − 1</td></tr>
      <tr><th>0-1 배낭 DP</th><td>O(nW)</td><td>의사 다항 시간</td></tr>
      <tr><th>LCS</th><td>O(mn)</td><td></td></tr>
      <tr><th>Floyd</th><td>O(n³)</td><td>모든 쌍</td></tr>
      <tr><th>Prim / Dijkstra (배열)</th><td>O(n²)</td><td>힙을 쓰면 O(e log n)</td></tr>
      <tr><th>Kruskal</th><td>O(e log e)</td><td>간선 정렬이 대부분</td></tr>
      <tr><th>허프만</th><td>O(n log n)</td><td>힙 사용</td></tr>
      <tr><th>분수 배낭</th><td>O(n log n)</td><td>정렬</td></tr>
      <tr><th>백트래킹·분기 한정</th><td>최악 지수 시간</td><td>가지치기로 실제로는 훨씬 적게 봄</td></tr>
    </tbody></table></div> },
    { id: 'fsum-pairs', title: '자주 헷갈리는 쌍', body: <div className="fr-pairs">
      {pairs.map(([a, b, tip]) => <article key={a + b}><h4>{a} <span>vs</span> {b}</h4><p>{tip}</p></article>)}
    </div> },
    { id: 'fsum-code', title: '코드 출력 문제 푸는 순서', body: <ol className="fr-steps">
      <li><b>print가 어디서 몇 번 실행되는지</b> 먼저 찾습니다. 반복문 안인지, 갱신 전인지 후인지 (Prim, Dijkstra, Kruskal 모두 다름).</li>
      <li>출력 형식을 그대로 씁니다. 리스트면 대괄호와 쉼표, <code>end=' '</code>면 한 줄에 공백으로.</li>
      <li>배열 값은 <b>표를 그려서</b> 한 단계씩 갱신합니다. 머리로만 하면 한 칸씩 밀립니다.</li>
      <li>INF(9999)가 그대로 출력되는지 확인합니다. 과제 코드는 9999를 그대로 출력합니다.</li>
      <li>검산: 카운팅 누적합 마지막 = n, MST 간선 수 = n − 1, 허프만 루트 = 빈도 합, 배낭 역추적 무게 합 ≤ W.</li>
    </ol> },
  ],
}

export default function FinalReview({ topic, onJump }: { topic: FinalTopicId; onJump: (target: string) => void }) {
  const info = finalTopics.find(t => t.id === topic)!
  const list = sections[topic]
  const index = finalTopics.findIndex(t => t.id === topic), next = finalTopics[index + 1]
  return <>
    <div className="page-heading fr-heading"><span className="fr-badge">기말고사 범위</span><h1>{info.title}</h1><p>{info.intro}</p></div>
    <FloatingContents links={list.map(s => ({ title: s.title, target: s.id }))} onJump={onJump} />
    {list.map((s, i) => <StudySection key={s.id} id={s.id} number={String(i + 1).padStart(2, '0')} title={s.title}><div className="fr-body">{s.body}</div></StudySection>)}
    <div className="algo-controls fr-next">
      {topic !== 'final-summary' && topic !== 'final-cheat' ? <a className="algo-practice-link" href={`?course=algorithm&topic=quiz&qtopic=${topic}#final-visual-practice`}>이 단원 시각화 문제 (직접 눌러 풀기) →</a> : null}
      {topic === 'final-cheat' ? <a className="algo-practice-link" href="?course=algorithm&topic=quiz#final-code-practice">코드 보고 출력 쓰기 (알고리즘별 2문제) →</a> : <a className="algo-practice-link" href={`?course=algorithm&topic=quiz${topic === 'final-summary' ? '' : `&qtopic=${topic}`}#final-concept-practice`}>{topic === 'final-summary' ? '기말 개념 문제 전체 풀기' : '이 단원 개념 문제 풀기'} →</a>}
      {next ? <a className="algo-practice-link" href={`?course=algorithm&topic=${next.id}`}>다음 정리: {next.title} →</a> : null}
      <a className="algo-practice-link" href="?course=algorithm&topic=quiz#final-exam-1">기말 모의고사 풀기 →</a>
    </div>
    <p className="algo-source-note">시각화의 입력은 11~14주차 과제와 2차 퀴즈 특강 예제이고, 각 단계 값은 과제 코드와 같은 규칙으로 계산했습니다. 10장은 강의 자료가 없어 표준 정의로 정리했으니, 동영상 강의의 표현과 다르면 강의를 따르세요.</p>
  </>
}
