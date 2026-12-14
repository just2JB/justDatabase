import type { ReactNode } from 'react'
import { BlurayVisual, HeightVisual, TraversalVisual } from '../TreeVisuals'
import { CountingVisual, HorspoolVisual } from '../SpaceVisuals'
import { FloydVisual, KnapsackVisual, LcsVisual } from '../DpVisuals'
import { CoinCompare, DijkstraVisual, FractionalVisual, HuffmanVisual, KruskalVisual, PrimVisual } from '../GreedyVisuals'
import { BnbVisual, NQueenVisual, SubsetSumVisual } from '../BacktrackVisuals'
import { NpVenn, ReductionVisual } from '../NpVisuals'
import { BuildDrill, TraversalDrill } from '../DrillsTreeSpace'
import { CoinDrill, FractionalDrill } from '../DrillsGreedy'
import { NpDrill, QueenPlay, SubsetDrill } from '../DrillsBacktrackNp'
import { BlurayPractice, CountingPractice, DijkstraPractice, FloydPractice, HorspoolPractice, HuffmanPractice, KnapsackPractice, KruskalPractice, LcsPractice, PrimPractice } from './practices'

/** 시험지 노트의 한 유형 탭.
 * 예시문제 정답은 과제 코드(week11~14)와 같은 Python으로 실제 실행해 확인한 값이다. */
export type Prob = { lv: '기본' | '변형' | '함정'; q: ReactNode; code?: string; a: ReactNode }
export type NoteTab = {
  id: string; label: string; title: string; sub: string
  concept: ReactNode[]; formula?: string
  lecture: { q: ReactNode; a: ReactNode }[]; traps: ReactNode[]
  practice: { title: string; note: ReactNode; el: () => ReactNode }[]
  solve?: () => ReactNode
  code: { title: string; src: string }
  probs: Prob[]
}

const TNODE = `class TNode:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right`

export const noteTabs: NoteTab[] = [
  {
    id: 'tree', label: '트리 순회', title: '5장 · 트리 순회와 높이', sub: '코드로 만든 트리를 그리고 → 순서대로 출력',
    concept: [
      <>전위 <code>preorder</code>: <b>루트 → 왼쪽 → 오른쪽</b>. 첫 출력이 루트.</>,
      <>중위 <code>inorder</code>: <b>왼쪽 → 루트 → 오른쪽</b>. 이진 탐색 트리면 오름차순.</>,
      <>후위 <code>postorder</code>: <b>왼쪽 → 오른쪽 → 루트</b>. 마지막 출력이 루트.</>,
      <><code>calc_height</code>: 빈 트리 0, 노드 하나면 1. <code>max(왼쪽, 오른쪽) + 1</code>.</>,
      <><code>TNode(값, 왼쪽, 오른쪽)</code>에서 <code>None</code> 자리는 빈 자식. 인자 개수로 왼쪽/오른쪽을 구분합니다.</>,
    ],
    formula: 'height(None) = 0\nheight(n) = max(height(n.left), height(n.right)) + 1\n전위 + 중위 → 트리 복원 가능 (전위 첫 값 = 루트, 중위에서 루트 기준 좌/우 분할)',
    lecture: [
      { q: <>모의고사 트리 <code>TNode(7, TNode(3, TNode(9), TNode(1, TNode(6))), TNode(5, TNode(2, None, TNode(4)), TNode(8)))</code>의 전위·중위·후위는?</>, a: <>전위 7 3 9 1 6 5 2 4 8 · 중위 9 3 6 1 7 2 4 5 8 · 후위 9 6 1 3 4 2 8 5 7</> },
      { q: '같은 트리의 높이는?', a: '4 (7 → 3 → 1 → 6 또는 7 → 5 → 2 → 4)' },
    ],
    traps: [
      <><code>TNode(2, None, TNode(4))</code>의 4는 <b>오른쪽</b> 자식입니다. None을 빠뜨리면 왼쪽으로 잘못 그립니다.</>,
      <>높이 정의: 이 과목 코드는 None을 0으로 두므로 <b>노드 하나 = 1</b>. 간선 수로 세는 정의(노드 하나 = 0)와 헷갈리지 마세요.</>,
      <>출력은 <code>print(n.data, end=' ')</code>라 한 줄에 공백으로 이어집니다. 세 순회를 연달아 부르면 <code>print()</code>가 줄을 바꿉니다.</>,
    ],
    practice: [
      { title: '순회 순서대로 노드 누르기', note: '전위·중위·후위·레벨 중 하나를 고르고 트리의 노드를 순서대로 누르세요. 랜덤 트리도 됩니다.', el: () => <TraversalDrill /> },
      { title: '코드 보고 트리 채우기', note: 'TNode(…) 코드를 읽고 각 자리에 들어갈 값을 고르세요.', el: () => <BuildDrill /> },
    ],
    solve: () => <><TraversalVisual /><HeightVisual /></>,
    code: { title: '과제·특강 코드 (TNode · 순회 · 높이)', src: `${TNODE}

def preorder(n):          # 루트 → 왼 → 오
    if n is not None:
        print(n.data, end=' ')
        preorder(n.left)
        preorder(n.right)

def inorder(n):           # 왼 → 루트 → 오
    if n is not None:
        inorder(n.left)
        print(n.data, end=' ')
        inorder(n.right)

def postorder(n):         # 왼 → 오 → 루트
    if n is not None:
        postorder(n.left)
        postorder(n.right)
        print(n.data, end=' ')

def calc_height(root):
    if root is None:
        return 0
    hLeft = calc_height(root.left)
    hRight = calc_height(root.right)
    return max(hLeft, hRight) + 1` },
    probs: [
      { lv: '기본', q: '세 순회의 출력은?', code: 'root = TNode(1, TNode(2, TNode(4, None, TNode(7))),\n               TNode(3, TNode(5), TNode(6)))\npreorder(root); print()\ninorder(root); print()\npostorder(root)', a: <>1 2 4 7 3 5 6<br />4 7 2 1 5 3 6<br />7 4 2 5 6 3 1<br /><small>4의 오른쪽 자식이 7이라 중위에서 4 다음에 7이 바로 나옵니다.</small></> },
      { lv: '변형', q: '이진 탐색 트리 TNode(5, TNode(3, None, TNode(4)), TNode(8, TNode(7)))의 중위 순회와 calc_height 값은?', a: <>중위 3 4 5 7 8 (BST라 오름차순), 높이 3</> },
      { lv: '함정', q: '전위 A B D E C F, 중위 D B E A F C일 때 후위 순회는?', a: <>D E B F C A<br /><small>전위 첫 값 A가 루트 → 중위에서 A 왼쪽 D B E, 오른쪽 F C. 오른쪽의 전위는 C F라 C가 루트, F는 C의 <b>왼쪽</b> 자식(중위에서 F가 C 앞).</small></> },
    ],
  },
  {
    id: 'bluray', label: '블루레이', title: '5장 · 블루레이 (답을 이진 탐색)', sub: '최소 크기 = “크기 X로 M장 이하에 담을 수 있나?”의 경계',
    concept: [
      <>강의 <b>순서는 고정</b>. 앞에서부터 담다가 넘치면 다음 장으로 넘깁니다.</>,
      <>크기 X가 커질수록 필요한 장 수는 줄어듭니다(단조성) → 가능/불가능 경계를 이진 탐색.</>,
      <><code>lo = max(강의)</code>, <code>hi = sum(강의)</code>. 가능하면 <code>hi = mid − 1</code>, 불가능하면 <code>lo = mid + 1</code>. 끝나면 <b>lo</b>가 답.</>,
    ],
    formula: 'need(X): cnt=1, cur=0 / 각 x: cur+x > X 이면 cnt+=1, cur=0 / cur += x\nneed(mid) ≤ M → hi = mid − 1   (더 작은 답 찾기)\nneed(mid) > M → lo = mid + 1',
    lecture: [{ q: '강의 [5, 9, 3, 8, 4, 6, 2], 블루레이 3장. 최소 크기는?', a: '14 (mid: 23 → 15 → 11 → 13 → 14)' }],
    traps: [
      <>lo는 0이나 1이 아니라 <b>가장 긴 강의 길이</b>. 그보다 작으면 그 강의가 어디에도 안 들어갑니다.</>,
      <>필요 장 수가 M보다 <b>적어도</b> 가능입니다. “정확히 M장”이 아니에요.</>,
      <>정렬하면 안 됩니다. 순서를 바꾸면 다른 문제가 됩니다.</>,
    ],
    practice: [{ title: '크기 넣어 끊어 보기 · 사이 눌러 자르기', note: '크기를 넣으면 앞에서부터 자동으로 끊고 필요한 장 수를 기록합니다. 강의 사이 점(·)을 눌러 직접 잘라 볼 수도 있어요.', el: () => <BlurayPractice /> }],
    solve: () => <BlurayVisual />,
    code: { title: '풀이 코드', src: `def disks_needed(L, size):
    cnt, cur = 1, 0
    for x in L:
        if cur + x > size:      # 넘치면 다음 장
            cnt, cur = cnt + 1, 0
        cur += x
    return cnt

def bluray(L, M):
    lo, hi = max(L), sum(L)
    while lo <= hi:
        mid = (lo + hi) // 2
        if disks_needed(L, mid) <= M:
            hi = mid - 1          # 되면 더 작게
        else:
            lo = mid + 1          # 안 되면 더 크게
    return lo` },
    probs: [
      { lv: '기본', q: '강의 [1, 2, 3, 4, 5, 6, 7, 8, 9], 3장. 최소 크기는?', a: <>17<br /><small>mid 27(2장) → 17(3장, 가능) → 12(5장) → 14(5장) → 15(4장) → 16(4장) → lo = 17. 크기 17이면 [1~5] = 15, [6, 7] = 13, [8, 9] = 17로 3장.</small></> },
      { lv: '변형', q: '[5, 9, 3, 8, 4, 6, 2], 3장일 때 이진 탐색에서 처음 세 mid 값은?', a: <>23, 15, 11<br /><small>lo=9, hi=37 → 23 가능 → hi=22 → 15 가능 → hi=14 → 11 불가(5장) → lo=12.</small></> },
      { lv: '함정', q: '[9, 1, 1, 1, 1], 4장. 최소 크기는?', a: <>9<br /><small>lo가 가장 긴 강의 9에서 시작합니다. 크기 9면 [9], [1,1,1,1] 2장으로 충분.</small></> },
    ],
  },
  {
    id: 'counting', label: '카운팅 정렬', title: '6장 · 카운팅 정렬', sub: '빈도 → 누적 → 자리 배치',
    concept: [
      <>값의 범위가 <code>0 ~ MAX_VAL − 1</code>일 때. 비교 없이 O(n + k), 대신 count·output 메모리를 더 씀.</>,
      <>① <code>count[i] += 1</code> 빈도 → ② <code>count[i] += count[i − 1]</code> 누적 → <code>print("count :", count)</code> 는 <b>누적</b> 값.</>,
      <>③ <code>output[count[A[i]] − 1] = A[i]</code> 후 <code>count[A[i]] −= 1</code>. 누적값 = 그 값이 들어갈 <b>마지막 자리 + 1</b>.</>,
    ],
    formula: '누적[v] = 빈도[0] + … + 빈도[v]\n누적 마지막 값 = 원소 개수 n  (검산)\n배치 후 count[v] = 원래 누적[v] − 빈도[v] = 누적[v−1]',
    lecture: [{ q: <>A = [1, 4, 1, 2, 7, 5, 2], <code>counting_sort(A, 8)</code>의 출력은?</>, a: <>count : [0, 2, 4, 4, 5, 6, 6, 7]<br />[1, 1, 2, 2, 4, 5, 7]</> }],
    traps: [
      <>출력되는 count는 빈도가 아니라 <b>누적합</b>입니다. 없는 값(3, 6)은 앞의 누적값을 그대로 이어받아요.</>,
      <>배치가 끝난 뒤 count를 다시 출력하면 각 칸이 빈도만큼 줄어 <b>누적[v−1]</b>이 됩니다.</>,
      <>MAX_VAL은 최댓값 + 1 이상. 최댓값과 같게 주면 IndexError.</>,
    ],
    practice: [{ title: '빈도 · 누적 · 정렬 결과 칸 채우기', note: '칸에 숫자를 쓰면 바로 초록/빨강으로 채점됩니다. Enter로 다음 칸.', el: () => <CountingPractice /> }],
    solve: () => <CountingVisual />,
    code: { title: '과제·특강 코드', src: `def counting_sort(A, MAX_VAL):
    output = [0] * len(A)
    count = [0] * MAX_VAL
    for i in A:                       # ① 빈도
        count[i] += 1
    for i in range(1, MAX_VAL):       # ② 누적합
        count[i] += count[i - 1]
    print("count :", count)
    for i in range(len(A)):           # ③ 자리에 넣기
        output[count[A[i]] - 1] = A[i]
        count[A[i]] -= 1
    return output` },
    probs: [
      { lv: '기본', q: '출력 2줄은?', code: 'print(counting_sort([3, 1, 4, 1, 0, 3, 3], 5))', a: <>count : [1, 3, 3, 6, 7]<br />[0, 1, 1, 3, 3, 3, 4]</> },
      { lv: '변형', q: '배치 후 count도 출력하면?', code: 'A = [2, 5, 3, 0, 2, 3, 0, 3]   # MAX_VAL = 6\n# 배치 루프 뒤에 print("after :", count) 추가', a: <>count : [2, 2, 4, 7, 7, 8]<br />after : [0, 2, 2, 4, 7, 7]<br />[0, 0, 2, 2, 3, 3, 3, 5]</> },
      { lv: '함정', q: '출력 2줄은?', code: 'print(counting_sort([2, 2, 2, 0], 4))', a: <>count : [1, 1, 4, 4]<br />[0, 2, 2, 2]<br /><small>값 1, 3은 없지만 누적이라 0이 아니라 앞 값을 이어받습니다.</small></> },
    ],
  },
  {
    id: 'horspool', label: '호스풀', title: '6장 · 호스풀 문자열 매칭', sub: '시프트표 → 오른쪽 끝부터 비교 → 창 끝 글자만큼 이동',
    concept: [
      <>시프트표: 패턴의 <b>마지막 글자를 뺀</b> 부분에서 글자 c의 가장 오른쪽 위치 i → <code>m − 1 − i</code>. 없으면 <code>m</code>.</>,
      <>비교는 패턴 <b>오른쪽 끝부터</b> 왼쪽으로.</>,
      <>불일치하면 <b>창 맨 오른쪽 칸 아래의 텍스트 글자</b>(불일치한 글자 아님!)의 시프트만큼 이동.</>,
      <>과제 코드의 <code>i</code>는 패턴 끝 칸 위치. 찾으면 <code>i − m + 1</code>(시작 위치)을 반환.</>,
    ],
    formula: 'shift[c] = m − 1 − (P[0..m−2]에서 c의 가장 오른쪽 위치),  없으면 m\n다음 시작 = 현재 시작 + shift[T[현재 시작 + m − 1]]\n다음 시작 > n − m 이면 종료 (−1)',
    lecture: [{ q: <><code>search_horspool("APPLEMANGOBANANAGRAPE", "BANANA")</code>의 반환값은?</>, a: '10 (시프트 A=2, N=1, B=5, 그 외 6. i = 5 → 11 → 13 → 15에서 일치, 15 − 6 + 1)' }],
    traps: [
      <>마지막 글자는 표를 만들 때 <b>빼고</b> 봅니다. BANANA의 마지막 A는 무시하고 앞의 A(인덱스 3)로 2.</>,
      <>마지막 글자가 패턴 앞쪽에 또 없으면 그 글자의 시프트는 <b>m</b>입니다. (예: AAAB의 B = 4)</>,
      <>이동량은 불일치 위치와 상관없이 <b>창 끝 글자</b>로만 정합니다.</>,
    ],
    practice: [{ title: '시프트표 칸 채우기 → 다음 시작 인덱스 쓰기', note: '① 표의 칸을 채우고 ② 시작 인덱스를 직접 써서 패턴을 미세요. 끝나면 ‘여기서 찾음’ 또는 ‘더 없음’.', el: () => <HorspoolPractice /> }],
    solve: () => <HorspoolVisual />,
    code: { title: '과제·특강 코드', src: `def shift_table(pat):
    m = len(pat)
    tbl = [m] * 128                   # 기본값 m
    for i in range(m - 1):            # 마지막 글자 제외
        tbl[ord(pat[i])] = m - 1 - i
    return tbl

def search_horspool(T, P):
    m, n = len(P), len(T)
    t = shift_table(P)
    i = m - 1                         # 패턴 끝 칸이 놓인 위치
    while i <= n - 1:
        k = 0
        while k <= m - 1 and P[m-1-k] == T[i-k]:
            k += 1
        if k == m:
            return i - m + 1
        i += t[ord(T[i])]
    return -1` },
    probs: [
      { lv: '기본', q: '출력 2줄은?', code: 't = shift_table("GCAGAGAG")\nprint(t[ord("A")], t[ord("C")], t[ord("G")], t[ord("T")])\nprint(search_horspool("GCATCGCAGAGAGTATACAGTACG", "GCAGAGAG"))', a: <>1 6 2 8<br />5<br /><small>시작 위치 0 → 1 → 3 → 5에서 일치.</small></> },
      { lv: '변형', q: <>T = “BESS KNEW ABOUT BAOBABS”, P = “BAOBAB”. 시프트표와 반환값은?</>, a: <>B = 2, A = 1, O = 3, 그 외 6 · 반환 16<br /><small>시작 위치 0 → 6 → 8 → 14 → 16.</small></> },
      { lv: '함정', q: <>T = “AAAAAAAAA”, P = “AAAB”. 시프트표와 반환값, 비교한 창의 수는?</>, a: <>A = 1, B = 4 · 반환 −1 · 창 6개 (시작 0~5)<br /><small>매번 끝 칸 B ≠ A로 바로 불일치, 창 끝 글자 A의 시프트 1씩 이동.</small></> },
    ],
  },
  {
    id: 'knapsack', label: '0-1 배낭', title: '7장 · 동적 계획법과 0-1 배낭', sub: '피보나치·이항계수·배낭 표 채우기',
    concept: [
      <>DP = 작은 문제의 답을 <b>표에 저장</b>해 다시 씀. 메모이제이션(재귀 + 저장, 위→아래) / 테이블화(반복문, 아래→위).</>,
      <>이항계수 <code>C[i][j] = C[i−1][j−1] + C[i−1][j]</code>, 양 끝은 1. 분할 정복으로 하면 같은 칸을 여러 번 계산.</>,
      <>배낭 <code>A[i][w]</code> = 앞의 i개 물건, 용량 w일 때 최대 가치. 첫 행·0열은 0.</>,
      <>역추적: 오른쪽 아래에서 <b>A[i][w] ≠ A[i−1][w]</b>이면 i번을 넣은 것 → w −= 무게, 윗행으로.</>,
    ],
    formula: 'wt[i−1] > w  →  A[i][w] = A[i−1][w]\n그 외        →  A[i][w] = max(A[i−1][w], val[i−1] + A[i−1][w − wt[i−1]])\n시간 O(nW)',
    lecture: [{ q: <>11주차 과제: val = [60, 100, 190, 120, 200, 150], wt = [2, 5, 8, 4, 7, 6], W = 18. 최대 가치는?</>, a: '480 (1, 2, 4, 5번: 무게 2+5+4+7 = 18)' }],
    traps: [
      <>i번째 물건은 리스트의 <b>i − 1</b>번 칸. <code>wt[i−1]</code>을 <code>wt[i]</code>로 쓰면 한 칸 밀립니다.</>,
      <>“넣기”는 <b>윗행</b>의 <code>w − 무게</code> 칸 + 가치. 같은 행을 보면 같은 물건을 두 번 넣는 셈.</>,
      <>가치가 큰 것부터 넣는 탐욕은 0-1 배낭에서 최적이 아닙니다.</>,
    ],
    practice: [{ title: 'DP표 칸 채우기 → 최대 가치·넣은 물건 고르기', note: '첫 행과 용량 0 열은 채워 둡니다. 힌트를 누르면 다음 칸의 식이 나와요.', el: () => <KnapsackPractice /> }],
    solve: () => <KnapsackVisual />,
    code: { title: '11주차 과제 코드', src: `def knapSack_dp(W, wt, val, n):
    A = [[0 for _ in range(W + 1)] for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(1, W + 1):
            weight, value = wt[i-1], val[i-1]
            if weight > w:                       # 못 넣으면 위 칸
                A[i][w] = A[i-1][w]
            else:
                valWith = value + A[i-1][w-weight]
                valWithout = A[i-1][w]
                A[i][w] = max(valWith, valWithout)
    return A[n][W]` },
    probs: [
      { lv: '기본', q: '물건 (무게, 가치) = (1, 6), (2, 10), (3, 12), W = 5. 최대 가치와 넣은 물건은?', a: <>22 · 2번, 3번 (무게 5)</> },
      { lv: '변형', q: <><code>bino_coef_dc(6, 3)</code>의 값과 호출 횟수 cnt는?</>, a: <>20, 39<br /><small>분할 정복 호출 수 = 2 × C(6,3) − 1. 같은 칸을 반복 계산하는 게 DP가 필요한 이유.</small></> },
      { lv: '함정', q: '(5, 10), (4, 40), (6, 30), (3, 50), W = 10. 최대 가치는?', a: <>90 · 2번 + 4번 (무게 7)<br /><small>3번(30)을 넣으면 2번+3번 = 70, 무게 10. 남는 용량이 있어도 90이 최대.</small></> },
    ],
  },
  {
    id: 'lcs', label: 'LCS', title: '7장 · 최장 공통 부분 수열 (LCS)', sub: '같으면 ↖+1, 다르면 위·왼쪽 중 큰 값',
    concept: [
      <><code>L[i][j]</code> = X의 앞 i글자, Y의 앞 j글자의 LCS 길이. 0행·0열은 0.</>,
      <>X[i−1] = Y[j−1] → <code>L[i−1][j−1] + 1</code>. 다르면 <code>max(L[i−1][j], L[i][j−1])</code>.</>,
      <>역추적(과제 코드): 왼쪽·위·대각선보다 모두 크면 글자 기록 ↖, 왼쪽과 같고 위보다 크면 ←, 아니면 ↑.</>,
    ],
    formula: 'L[i][j] = L[i−1][j−1] + 1                (X[i−1] == Y[j−1])\nL[i][j] = max(L[i−1][j], L[i][j−1])     (다를 때)\n시간 O(mn)',
    lecture: [{ q: <>12주차 과제: X = “GAME OVER”, Y = “HELLO WORLD”. LCS 길이와 traceback 결과는?</>, a: <>4, “E OR” (공백도 글자!)</> }],
    traps: [
      <>공백도 한 글자입니다. “GAME OVER”는 9글자.</>,
      <>LCS가 여러 개일 수 있어요. 시험에서는 <b>과제 코드의 traceback 규칙</b>이 고르는 문자열을 써야 합니다.</>,
      <>부분 문자열(연속)이 아니라 부분 수열(순서만 유지)입니다.</>,
    ],
    practice: [{ title: 'L 표 · 길이 · traceback 문자열 쓰기', note: '칸마다 숫자를 쓰고, 마지막에 길이와 역추적 문자열까지 쓰세요.', el: () => <LcsPractice /> }],
    solve: () => <LcsVisual />,
    code: { title: '12주차 과제 코드', src: `def lcs_dp(X, Y):
    m, n = len(X), len(Y)
    L = [[None] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        for j in range(n + 1):
            if i == 0 or j == 0:
                L[i][j] = 0
            elif X[i - 1] == Y[j - 1]:
                L[i][j] = L[i - 1][j - 1] + 1
            else:
                L[i][j] = max(L[i - 1][j], L[i][j - 1])
    return L[m][n]

def lcs_dp_traceback(X, Y, L):
    lcs = ""
    i, j = len(X), len(Y)
    while i > 0 and j > 0:
        v = L[i][j]
        if v > L[i][j-1] and v > L[i-1][j] and v > L[i-1][j-1]:
            lcs = X[i - 1] + lcs
            i -= 1; j -= 1
        elif v == L[i][j-1] and v > L[i-1][j]:
            j -= 1
        else:
            i -= 1
    return lcs` },
    probs: [
      { lv: '기본', q: 'X = “ABCBDAB”, Y = “BDCABA”. 길이와 traceback 결과는?', a: <>4, “BCBA”</> },
      { lv: '변형', q: 'X = “AGGTAB”, Y = “GXTXAYB”. 길이와 traceback 결과는?', a: <>4, “GTAB”</> },
      { lv: '함정', q: 'X = “ABCB”, Y = “BDCAB”의 L 표 마지막 행(i = 4)은?', a: <>[0, 1, 1, 2, 2, 3] · LCS “BCB”<br /><small>0열의 0까지 6칸입니다.</small></> },
    ],
  },
  {
    id: 'floyd', label: 'Floyd', title: '7장 · Floyd 최단 경로', sub: 'k를 경유지로 허용할 때마다 D 갱신',
    concept: [
      <>모든 쌍 최단 경로. <b>바깥 루프가 k(경유 정점)</b>, 안쪽이 i, j.</>,
      <><code>D[i][k] + D[k][j] &lt; D[i][j]</code>이면 갱신. 못 가는 곳은 INF(9999).</>,
      <>k 단계에서 <b>k행과 k열은 바뀌지 않습니다</b> (D[k][k] = 0).</>,
    ],
    formula: 'for k: for i: for j:\n    D[i][j] = min(D[i][j], D[i][k] + D[k][j])\n시간 O(n³)',
    lecture: [{ q: '12주차 과제 그래프(A~G)에서 A → D 최단 거리는?', a: '11 (A → E → B → C → D = 3 + 2 + 4 + 2)' }],
    traps: [
      <>루프 순서가 i, j, k로 바뀌면 틀린 알고리즘이 됩니다. <b>k가 가장 바깥</b>.</>,
      <>방향 그래프면 D가 대칭이 아닙니다. 행 = 출발, 열 = 도착.</>,
      <>INF + 값은 INF보다 크므로 갱신되지 않습니다(9999 + 3 &lt; 9999 거짓).</>,
    ],
    practice: [{ title: 'k 단계마다 D 칸 채우기', note: 'k 단계 후의 D를 채우세요. 다 맞으면 다음 k로 넘어갈 수 있어요. INF는 9999라고 써도 됩니다.', el: () => <FloydPractice /> }],
    solve: () => <FloydVisual />,
    code: { title: '12주차 과제 코드', src: `def shortest_path_floyd(vertex, W):
    vsize = len(vertex)
    D = copy.deepcopy(W)
    for k in range(vsize):            # 경유 정점
        for i in range(vsize):        # 출발
            for j in range(vsize):    # 도착
                if D[i][k] + D[k][j] < D[i][j]:
                    D[i][j] = D[i][k] + D[k][j]
    printD(D)` },
    probs: [
      { lv: '기본', q: <>W = [[0, 4, 11], [6, 0, 2], [3, INF, 0]] (방향). 최종 D는?</>, a: <>[[0, 4, 6], [5, 0, 2], [3, 7, 0]]<br /><small>k=A: C→B = 3+4 = 7 · k=B: A→C = 4+2 = 6 · k=C: B→A = 2+3 = 5.</small></> },
      { lv: '변형', q: '같은 W에서 k = A 단계만 끝낸 뒤 D[C][B]는?', a: <>7 (C→A 3 + A→B 4)</> },
      { lv: '함정', q: <>W = [[0, 2, INF], [INF, 0, INF], [INF, 1, 0]]. 최종 D[C][A]는?</>, a: <>INF (9999)<br /><small>C → B는 가도 B에서 나가는 간선이 없습니다. 방향 그래프라 A → B만 있고 B → A는 없어요.</small></> },
    ],
  },
  {
    id: 'prim', label: 'Prim', title: '8장 · Prim MST', sub: 'dist = 트리까지의 간선 하나 비용',
    concept: [
      <>트리 하나를 키웁니다. 트리 밖에서 <code>dist</code>가 가장 작은 정점 u를 고르고, u의 간선으로 dist를 줄임.</>,
      <>Prim의 dist는 <b>간선 하나</b> 비용(<code>adj[u][v]</code>). 누적 거리가 아닙니다.</>,
      <>과제 코드의 <code>print(vertex[u], ':', dist)</code>는 u를 고른 <b>직후, 갱신 전</b>.</>,
    ],
    formula: 'u = 트리 밖 dist 최소\ntotal += dist[u]\nadj[u][v] < dist[v] 이면 dist[v] = adj[u][v]',
    lecture: [{ q: '13주차 과제 그래프(A~G, 시작 A). 고르는 순서와 총 비용은?', a: 'A → F → E → D → C → B → G, 총 102' }],
    traps: [
      <>Dijkstra와 갱신식이 다릅니다: Prim은 <code>adj[u][v]</code>, Dijkstra는 <code>dist[u] + adj[u][v]</code>.</>,
      <>첫 줄 출력은 A만 0이고 나머지 전부 INF (아직 갱신 전).</>,
      <>이미 트리에 들어간 정점의 dist는 더 바뀌지 않습니다.</>,
    ],
    practice: [{ title: 'print(vertex[u], ":", dist) 출력 칸 채우기', note: '각 줄의 정점과 dist 배열을 쓰세요. 마지막에 총 비용까지.', el: () => <PrimPractice /> }],
    solve: () => <PrimVisual />,
    code: { title: '13주차 과제 코드', src: `def MSTPrim(vertex, adj):
    vsize = len(vertex)
    dist = [INF] * vsize
    dist[0] = 0
    selected = [False] * vsize
    total = 0
    for i in range(vsize):
        u = getMinVertex(dist, selected)
        selected[u] = True
        total += dist[u]
        print(vertex[u], ':', dist)
        for v in range(vsize):
            if not selected[v] and adj[u][v] is not None:
                if adj[u][v] < dist[v]:
                    dist[v] = adj[u][v]
    print('MST 총 비용 =', total)` },
    probs: [
      { lv: '기본', q: '정점 A, B, C, D · 간선 A-B 1, A-C 4, B-C 2, B-D 6, C-D 3. 출력 4줄과 총 비용은?', a: <>A : [0, 9999, 9999, 9999]<br />B : [0, 1, 4, 9999]<br />C : [0, 1, 2, 6]<br />D : [0, 1, 2, 3]<br />MST 총 비용 = 6</> },
      { lv: '변형', q: '13주차 과제 그래프에서 세 번째 줄(E를 고를 때) 출력은?', a: <>E : [0, 29, 9999, 9999, 27, 10, 9999]</> },
      { lv: '함정', q: '위 기본 문제의 마지막 줄에서 dist[D]가 6이 아니라 3인 이유는?', a: <>C를 넣은 뒤 C-D 간선 3이 B-D 6보다 작아서. Prim은 <b>간선 하나</b>만 보니까 A→B→C→D의 누적 6과 무관합니다.</> },
    ],
  },
  {
    id: 'kruskal', label: 'Kruskal', title: '8장 · Kruskal MST', sub: '간선 오름차순 + Union-Find로 사이클 검사',
    concept: [
      <>간선을 비용 오름차순 정렬. 두 끝점의 대표(<code>find</code>)가 다르면 선택하고 <code>union</code>.</>,
      <>과제 union: 두 대표 중 <b>번호가 작은 쪽이 부모</b>. find는 경로 압축으로 parent를 루트로 바꿈.</>,
      <>간선을 n − 1개 고르면 MST 완성. 과제 코드는 그 뒤 간선도 끝까지 출력합니다.</>,
    ],
    formula: 'edges.sort()  # (비용, a, b)\nfind(a) != find(b) → union, result += cost\nunion: a, b = find(a), find(b); 작은 번호가 부모',
    lecture: [{ q: '13주차 과제 (정점 1~7, 간선 9개). MST 총 비용은?', a: '159 (7, 13, 23, 29, 34, 53 선택. 25, 35, 75 버림)' }],
    traps: [
      <><code>print(a, b, parent)</code>는 선택 여부와 상관없이 <b>간선마다</b> 출력합니다.</>,
      <>parent 리스트는 0번 칸(안 쓰는 칸)까지 n + 1개 출력됩니다.</>,
      <>경로 압축은 find를 부를 때만 일어나요. 루트가 바뀌어도 다른 노드의 parent는 그대로일 수 있습니다.</>,
    ],
    practice: [{ title: '간선마다 선택 O/X와 parent 칸 채우기', note: '정렬된 순서대로 선택 여부와 print(a, b, parent)의 parent[1..n]을 쓰세요.', el: () => <KruskalPractice /> }],
    solve: () => <KruskalVisual />,
    code: { title: '13주차 과제 코드', src: `def find(x):
    if parent[x] != x: parent[x] = find(parent[x])
    return parent[x]

def union(a, b):
    a, b = find(a), find(b)
    if a < b: parent[b] = a
    else: parent[a] = b

edges.sort()                  # 비용 오름차순
for cost, a, b in edges:
    if find(a) != find(b):
        union(a, b); result += cost
    print(a, b, parent)` },
    probs: [
      { lv: '기본', q: '정점 1~5, 간선 (4,1,2) (1,1,3) (3,2,3) (2,2,4) (5,3,4) (7,4,5) (6,3,5). 선택 간선과 총 비용은?', a: <>(1,3) 1, (2,4) 2, (2,3) 3, (3,5) 6 · 총 12</> },
      { lv: '변형', q: '위 문제에서 세 번째로 출력되는 줄 (간선 2-3 처리 후)은?', a: <>2 3 [0, 1, 1, 1, 2, 5]<br /><small>find(2) = 2, find(3) = 1 → 작은 1이 부모 → parent[2] = 1. parent[4]는 아직 2.</small></> },
      { lv: '함정', q: '13주차 과제에서 (6, 7, 25)를 처리한 뒤 출력되는 parent는?', a: <>6 7 [0, 1, 2, 3, 3, 5, 3, 3] (버림)<br /><small>6과 7은 이미 같은 집합(대표 3)이라 사이클.</small></> },
    ],
  },
  {
    id: 'dijkstra', label: 'Dijkstra', title: '8장 · Dijkstra 최단 경로', sub: 'dist = 시작점에서의 누적 거리',
    concept: [
      <>시작점에서 한 정점씩 확정. 미확정 중 dist 최소 u를 확정하고 <code>dist[u] + adj[u][w]</code>로 갱신.</>,
      <>과제 코드: <code>dist = list(adj[start])</code>로 시작 → <code>print('Step%2d:')</code>는 u를 고르기 <b>전</b> 출력.</>,
      <><code>path[w]</code> = w 직전 정점. 거꾸로 따라가면 경로.</>,
      <>음수 간선이 있으면 안 됩니다.</>,
    ],
    formula: 'u = 미확정 dist 최소, found[u] = True\ndist[u] + adj[u][w] < dist[w] 이면 dist[w] 갱신, path[w] = u\nStep은 n − 1번 + 최종 1줄',
    lecture: [{ q: '13주차 과제 그래프(시작 A). 최종 dist와 A → D 경로는?', a: <>[0, 5, 9, 11, 3, 10, 8] · D ← C ← B ← E ← A</> }],
    traps: [
      <>Step 1은 adj[A] 그대로입니다. 아직 아무것도 갱신 안 했어요.</>,
      <>Prim과 달리 <b>누적</b> 거리. 그래서 dist 값이 점점 커 보여도 정상.</>,
      <>출력 줄 수는 n − 1개의 Step + 최종 1줄.</>,
    ],
    practice: [{ title: 'Step 출력 칸 채우기', note: '각 Step 줄의 dist 배열을 쓰세요. 동점이면 앞 정점을 먼저 고릅니다.', el: () => <DijkstraPractice /> }],
    solve: () => <DijkstraVisual />,
    code: { title: '13주차 과제 코드', src: `def shortest_path_dijkstra(vtx, adj, start):
    vsize = len(vtx)
    dist = list(adj[start])
    dist[start] = 0
    path = [start] * vsize
    found = [False] * vsize
    found[start] = True
    for i in range(vsize - 1):
        print('Step%2d:' % (i + 1), dist)
        u = getMinVertex(dist, found)
        found[u] = True
        for w in range(vsize):
            if not found[w] and dist[u] + adj[u][w] < dist[w]:
                dist[w] = dist[u] + adj[u][w]
                path[w] = u
    print('최종  :', dist)
    return path` },
    probs: [
      { lv: '기본', q: '13주차 과제 그래프의 Step 2 출력은?', a: <>Step 2: [0, 5, 9999, 14, 3, 10, 8]<br /><small>Step 1 뒤 E(3)를 확정 → B = 3+2 = 5, D = 3+11 = 14, G = 3+5 = 8.</small></> },
      { lv: '변형', q: <>방향 그래프 A→B 10, A→C 3, B→C 1, B→D 2, C→B 4, C→D 8, C→E 2, D→E 7, E→D 9. 시작 A의 최종 dist는?</>, a: <>[0, 7, 3, 9, 5]<br /><small>C(3) 확정 → B = 7, D = 11, E = 5 → E 확정 → B(7) 확정 → D = 9.</small></> },
      { lv: '함정', q: '13주차 과제에서 path 배열은? (정점 이름으로)', a: <>[A, E, B, C, A, A, E]<br /><small>F는 A에서 바로 10이 최소라 A, D는 C를 거쳐 갱신.</small></> },
    ],
  },
  {
    id: 'greedy', label: '허프만·동전·분수', title: '8장 · 허프만 코드 · 거스름돈 · 분수 배낭', sub: '매번 가장 좋아 보이는 것 고르기',
    concept: [
      <>허프만: 빈도가 <b>가장 작은 두 개</b>를 합쳐 새 노드. 하나 남을 때까지. 코드 길이 = 리프 깊이.</>,
      <>전체 비트 수 = Σ 빈도 × 코드 길이 = (리프 제외) 내부 노드 빈도의 합.</>,
      <>거스름돈: 큰 동전부터 <code>V // coin</code>개. 동전 단위가 배수 관계가 아니면 최적이 아닐 수 있음.</>,
      <>분수 배낭: <b>가치/무게</b> 큰 순서로 넣고 마지막은 쪼갬 → 항상 최적.</>,
    ],
    formula: '허프만 비트 수 = Σ freq(c) × depth(c)\n분수 배낭: 남은 용량 W < 무게 → 가치 × (W / 무게)',
    lecture: [
      { q: <>13주차: <code>min_coins_greedy([500, 100, 50, 10, 5, 1], 580)</code>은?</>, a: '[1, 0, 1, 3, 0, 0] (6개)' },
      { q: <>13주차: 분수 배낭 A(10, 60), B(40, 40), C(20, 100), D(30, 120), W = 50.</>, a: '240.0 (A → C → D의 2/3)' },
    ],
    traps: [
      <>동전 [500, 400, 100, 50, 10]으로 800원: 탐욕 500+100+100+100 = 4개, 최적 400+400 = 2개.</>,
      <>분수 배낭 정렬 기준은 가치가 아니라 <b>가치/무게</b>.</>,
      <>허프만 동점일 때 트리 모양은 달라질 수 있지만 <b>전체 비트 수는 같습니다</b>.</>,
    ],
    practice: [
      { title: '허프만: 합친 빈도 · 코드 길이 · 비트 수 쓰기', note: '합칠 때마다 생기는 노드 빈도를 쓰고, 글자별 코드 길이와 전체 비트 수를 구하세요.', el: () => <HuffmanPractice /> },
      { title: '거스름돈 탐욕이 최적인가', note: '동전 단위와 금액을 보고 판정하세요.', el: () => <CoinDrill /> },
      { title: '분수 배낭 순서와 쪼개기', note: '가치/무게 순서로 넣고 마지막 물건의 비율을 정하세요.', el: () => <FractionalDrill /> },
    ],
    solve: () => <><HuffmanVisual /><CoinCompare /><FractionalVisual /></>,
    code: { title: '13주차 과제 코드', src: `def min_coins_greedy(coins, V):
    count = []
    for i in range(len(coins)):
        cnt = V // coins[i]
        count.append(cnt)
        V -= cnt * coins[i]
    return count

def knapSack_fractional_greedy(obj, W):   # obj = (이름, 무게, 가치)
    obj.sort(key=lambda o: o[2] / o[1], reverse=True)
    totalValue = 0
    for o in obj:
        if W <= 0: break
        if W - o[1] >= 0:
            W -= o[1]; totalValue += o[2]
        else:
            fraction = W / o[1]
            totalValue += o[2] * fraction
            W = int(W - (o[1] * fraction))
    return totalValue` },
    probs: [
      { lv: '기본', q: '허프만: A 5, B 9, C 12, D 13, E 16, F 45. 전체 비트 수는?', a: <>224<br /><small>합친 노드 14, 25, 30, 55, 100 → 합 224 (= 내부 노드 빈도의 합). F 1비트, C·D·E 3비트, A·B 4비트.</small></> },
      { lv: '변형', q: <><code>knapSack_fractional_greedy([("A", 6, 30), ("B", 3, 24), ("C", 5, 20)], 10)</code>은?</>, a: <>58.0<br /><small>B(8/kg) → A(5/kg) → C 1kg만 = 24 + 30 + 4.</small></> },
      { lv: '함정', q: <><code>min_coins_greedy([7, 5, 1], 10)</code>은? 최적과 비교하면?</>, a: <>[1, 0, 3] → 4개. 최적은 5 + 5 = 2개라 탐욕이 실패합니다.</> },
    ],
  },
  {
    id: 'backtrack', label: '백트래킹', title: '9장 · 백트래킹 · 분기 한정', sub: '상태 공간 트리를 DFS로 돌며 가지치기',
    concept: [
      <>백트래킹 = DFS + <b>유망성 검사</b>. 가망 없으면 그 아래는 안 봄.</>,
      <>부분집합의 합: <code>sum(sol) == M</code>이면 해, <code>sum &gt; M</code> 또는 <code>남은 합 + sum &lt; M</code>이면 가지치기.</>,
      <>N-Queen: 행마다 하나씩, <code>isSafe</code>는 <b>위쪽 행만</b> 같은 열·양 대각선 검사.</>,
      <>분기 한정: 한계값(bound) ≤ 지금까지 최고면 그 가지를 버림. 과제 bound는 남은 물건을 전부 넣는다고 가정.</>,
    ],
    formula: 'N-Queen 해의 개수: N=4 → 2, 5 → 10, 6 → 4, 7 → 40, 8 → 92\n완전 탐색 N^N vs 백트래킹 호출 수: N=4 → 256 vs 17',
    lecture: [
      { q: <>14주차: S = [3, 34, 4, 12, 5, 2], M = 9의 출력 순서는?</>, a: '[3, 4, 2] → [4, 5]' },
      { q: <>14주차: 분기 한정 배낭 (A~E, W = 10)의 최대 가치와 방문 노드 수는?</>, a: '180 (B + C + D), 노드 16개 (완전 탐색 63)' },
    ],
    traps: [
      <>해를 찾으면 <code>return</code> — 그 아래로 더 내려가지 않습니다.</>,
      <>N-Queen 4의 해는 [1, 3, 0, 2]와 [2, 0, 3, 1] 두 개. <b>[1, 3, 0, 2]가 먼저</b> 출력됩니다.</>,
      <>분기 한정에서 bound <b>≥</b> maxProfit이면 계속 탐색(같을 때도 내려감).</>,
    ],
    practice: [
      { title: '부분집합의 합: 노드 판정', note: '각 노드가 계속 / 해 / 가지치기 중 무엇인지 고르세요.', el: () => <SubsetDrill /> },
      { title: 'N-Queen 직접 두기', note: '퀸을 놓고 되돌리며 모든 해를 찾으세요.', el: () => <QueenPlay /> },
    ],
    solve: () => <><SubsetSumVisual /><NQueenVisual /><BnbVisual /></>,
    code: { title: '14주차 과제 코드', src: `def DFS_sum_of_subsets(S, M, level, sol, remaining):
    if sum(sol) == M:
        print(sol); return
    if sum(sol) > M or (remaining + sum(sol)) < M:
        return
    for i in range(level, len(S)):
        sol.append(S[i])
        DFS_sum_of_subsets(S, M, i+1, sol, remaining-S[i])
        sol.pop()

def solve_N_Queen(board, y):
    N = len(board)
    if y == N:
        printBoard(board); return
    for x in range(N):
        if isSafe(board, x, y):
            board[y][x] = 1
            solve_N_Queen(board, y + 1)
            board[y][x] = 0` },
    probs: [
      { lv: '기본', q: 'S = [1, 2, 3, 4], M = 5일 때 출력되는 해의 순서는?', a: <>[1, 4] → [2, 3]</> },
      { lv: '변형', q: 'S = [5, 10, 12, 13, 15, 18], M = 30의 해를 출력 순서대로.', a: <>[5, 10, 15] → [5, 12, 13] → [12, 18]</> },
      { lv: '함정', q: <>14주차 count_N_Queen에서 N = 5일 때 해의 개수와 호출 횟수는?</>, a: <>해 10개, 호출 54번 (완전 탐색 5⁵ = 3125)<br /><small>N = 6은 해가 4개로 오히려 줄어듭니다.</small></> },
    ],
  },
  {
    id: 'np', label: 'NP-완전', title: '10장 · P, NP, NP-완전', sub: '환원의 방향과 포함 관계',
    concept: [
      <><b>P</b>: 다항 시간에 <b>풀</b> 수 있음. <b>NP</b>: 답이 주어지면 다항 시간에 <b>검증</b>할 수 있음. P ⊆ NP.</>,
      <><b>NP-하드</b>: 모든 NP 문제가 다항 시간에 환원되는 문제 (NP에 속하지 않아도 됨).</>,
      <><b>NP-완전</b> = NP ∩ NP-하드. 예: SAT, 3-SAT, 부분집합의 합, 0-1 배낭(결정형), 해밀턴 회로, TSP(결정형).</>,
      <>A ≤p B (A를 B로 환원): B를 풀면 A도 풂 → <b>B가 A보다 어렵거나 같다</b>.</>,
    ],
    formula: '이미 알려진 NP-완전 문제 A ≤p 새 문제 X,  X ∈ NP  →  X는 NP-완전\nP = NP 인지는 아직 모름',
    lecture: [{ q: '새 문제 X가 NP-완전임을 보이려면 환원 방향은?', a: '알려진 NP-완전 문제 → X (X로 환원). 반대 방향은 아무것도 증명 못 함.' }],
    traps: [
      <>NP는 “Non-Polynomial”이 아니라 <b>Nondeterministic Polynomial</b>. P도 NP에 들어갑니다.</>,
      <>NP-하드는 NP 밖에 있을 수 있어요 (예: 정지 문제).</>,
      <>최단 경로·MST·정렬은 P. 0-1 배낭의 O(nW) DP는 W가 입력 크기에 대해 지수라 다항 시간이 아닙니다(의사 다항).</>,
    ],
    practice: [{ title: '벤 다이어그램 영역 눌러 분류', note: '문제 이름을 보고 P / NP-완전 / NP-하드 영역을 누르세요.', el: () => <NpDrill /> }],
    solve: () => <><NpVenn /><ReductionVisual /></>,
    code: { title: '검증은 쉽다: 부분집합의 합 인증서 검사 (다항 시간)', src: `def verify(S, M, cert):      # cert = 고른 원소의 인덱스들
    return len(set(cert)) == len(cert) and \\
           all(0 <= i < len(S) for i in cert) and \\
           sum(S[i] for i in cert) == M
# 찾는 것은 2^n 가지를 봐야 할 수 있지만, 검사는 O(n) → NP` },
    probs: [
      { lv: '기본', q: 'P ⊆ NP는 참인가?', a: <>참. 풀 수 있으면 검증도 그 시간 안에 됩니다.</> },
      { lv: '변형', q: 'A가 NP-완전이고 A ≤p B이다. B에 대해 확실히 말할 수 있는 것은?', a: <>B는 NP-하드. B가 NP에 속한다는 것까지 보이면 NP-완전.</> },
      { lv: '함정', q: '“NP-하드 문제는 모두 NP에 속한다.” O/X?', a: <>X. NP-완전만 NP에 속합니다. 정지 문제는 NP-하드지만 NP가 아닙니다.</> },
    ],
  },
]
