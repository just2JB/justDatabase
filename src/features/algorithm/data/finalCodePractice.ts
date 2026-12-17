import type { AlgorithmMockSet } from './algorithmMockSets'

// 기말 범위 코드 읽기 연습: 알고리즘마다 짧은 코드 2문제. 학습용이며 실제 기출이 아닙니다.
// 정답은 scripts/algorithm-mock/code_practice_gen.py가 코드를 실제로 실행한 출력입니다. 손으로 고치지 말고 생성기를 다시 돌리세요.
// 실행: python scripts/algorithm-mock/code_practice_gen.py src/features/algorithm/data/finalCodePractice.ts
export const finalCodeUnits: { unit: string; views: string[] }[] = [{"unit": "5장 트리·분할 정복", "views": ["fc-trav", "fc-height", "fc-bluray", "fc-closest"]}, {"unit": "6장 시간-공간", "views": ["fc-counting", "fc-radix", "fc-horspool"]}, {"unit": "7장 동적 계획법", "views": ["fc-fib", "fc-bino", "fc-knapsack", "fc-lcs", "fc-floyd", "fc-coindp", "fc-recur"]}, {"unit": "8장 탐욕적 기법", "views": ["fc-coin", "fc-fractional", "fc-prim", "fc-kruskal", "fc-dijkstra", "fc-huffman"]}, {"unit": "9장 백트래킹·분기 한정", "views": ["fc-queen", "fc-subset", "fc-perm", "fc-maze", "fc-bnb"]}]

export const finalCodeSets: AlgorithmMockSet[] = [
  {
    "view": "fc-trav",
    "title": "트리 순회 · 코드 2문제",
    "short": "트리 순회",
    "guide": "5장 트리·분할 정복",
    "storageKey": "justStudy.algorithm.finalcode.trav.v1",
    "questions": [
      {
        "id": "algo-fc-trav-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "A B D E C F\nD B E A C F",
        "explanation": "전위 = 나 → 왼쪽 → 오른쪽, 중위 = 왼쪽 → 나 → 오른쪽. C는 왼쪽 자식이 없으니(None) 중위에서 C가 F보다 먼저 나옵니다.\n\n출력:\nA B D E C F\nD B E A C F",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef preorder(n):\n    if n is not None:\n        print(n.data, end=' ')\n        preorder(n.left)\n        preorder(n.right)\n\ndef inorder(n):\n    if n is not None:\n        inorder(n.left)\n        print(n.data, end=' ')\n        inorder(n.right)\n\nroot = TNode('A', TNode('B', TNode('D'), TNode('E')), TNode('C', None, TNode('F')))\npreorder(root)\nprint()\ninorder(root)",
        "accepted": [
          "A B D E C F\nD B E A C F"
        ],
        "unit": "5장 트리·분할 정복"
      },
      {
        "id": "algo-fc-trav-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "6 4 2 5 3 1\n1 2 3 4 5 6",
        "explanation": "후위 = 왼쪽 → 오른쪽 → 나 (루트가 맨 끝). 레벨 = 큐에 넣고 위층부터, 같은 층은 왼쪽부터. 2의 왼쪽은 None, 오른쪽이 4.\n\n출력:\n6 4 2 5 3 1\n1 2 3 4 5 6",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef postorder(n):\n    if n is not None:\n        postorder(n.left)\n        postorder(n.right)\n        print(n.data, end=' ')\n\ndef levelorder(root):\n    queue = [root]\n    while len(queue) > 0:\n        n = queue.pop(0)\n        print(n.data, end=' ')\n        if n.left is not None:\n            queue.append(n.left)\n        if n.right is not None:\n            queue.append(n.right)\n\nroot = TNode(1, TNode(2, None, TNode(4, TNode(6))), TNode(3, TNode(5)))\npostorder(root)\nprint()\nlevelorder(root)",
        "accepted": [
          "6 4 2 5 3 1\n1 2 3 4 5 6"
        ],
        "unit": "5장 트리·분할 정복"
      }
    ]
  },
  {
    "view": "fc-height",
    "title": "트리 높이·노드 수 · 코드 2문제",
    "short": "트리 높이·노드 수",
    "guide": "5장 트리·분할 정복",
    "storageKey": "justStudy.algorithm.finalcode.height.v1",
    "questions": [
      {
        "id": "algo-fc-height-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "7 4",
        "explanation": "노드 수 = 나(1) + 왼쪽 + 오른쪽. 높이 = 더 깊은 쪽 + 1, None은 0. 가장 깊은 경로는 1 → 2 → 5 → 7.\n\n출력:\n7 4",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef count_node(n):\n    if n is None:\n        return 0\n    return 1 + count_node(n.left) + count_node(n.right)\n\ndef calc_height(n):\n    if n is None:\n        return 0\n    return max(calc_height(n.left), calc_height(n.right)) + 1\n\nroot = TNode(1, TNode(2, TNode(4), TNode(5, TNode(7))), TNode(3, None, TNode(6)))\nprint(count_node(root), calc_height(root))",
        "accepted": [
          "7 4"
        ],
        "unit": "5장 트리·분할 정복"
      },
      {
        "id": "algo-fc-height-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "3 4",
        "explanation": "단말 노드 = 자식이 둘 다 None인 노드: D, E, G. 높이는 A → C → F → G 경로.\n\n출력:\n3 4",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef count_leaf(n):\n    if n is None:\n        return 0\n    if n.left is None and n.right is None:\n        return 1\n    return count_leaf(n.left) + count_leaf(n.right)\n\ndef calc_height(n):\n    if n is None:\n        return 0\n    return max(calc_height(n.left), calc_height(n.right)) + 1\n\nroot = TNode('A', TNode('B', TNode('D')), TNode('C', TNode('E'), TNode('F', None, TNode('G'))))\nprint(count_leaf(root), calc_height(root))",
        "accepted": [
          "3 4"
        ],
        "unit": "5장 트리·분할 정복"
      }
    ]
  },
  {
    "view": "fc-bluray",
    "title": "블루레이 (이진 탐색) · 코드 2문제",
    "short": "블루레이 (이진 탐색)",
    "guide": "5장 트리·분할 정복",
    "storageKey": "justStudy.algorithm.finalcode.bluray.v1",
    "questions": [
      {
        "id": "algo-fc-bluray-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "4 2 2",
        "explanation": "앞에서부터 담다가 넘치면 새 장. 크기 10: [4] [8] [3 6] [2] → 4장. 크기가 커질수록 장 수가 줄어듭니다.\n\n출력:\n4 2 2",
        "code": "def disks_needed(L, size):\n    cnt, cur = 1, 0\n    for x in L:\n        if cur + x > size:\n            cnt, cur = cnt + 1, 0\n        cur += x\n    return cnt\n\nL = [4, 8, 3, 6, 2]\nprint(disks_needed(L, 10), disks_needed(L, 12), disks_needed(L, 14))",
        "accepted": [
          "4 2 2"
        ],
        "unit": "5장 트리·분할 정복"
      },
      {
        "id": "algo-fc-bluray-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(5줄)를 쓰시오.",
        "answer": "5 15 10\n5 9 7\n8 9 8\n9 9 9\n9",
        "explanation": "lo = 가장 긴 강의 5, hi = 합 15에서 시작. M장 이하로 되면 hi = mid − 1(더 작게), 안 되면 lo = mid + 1. 끝나면 lo가 답.\n\n출력:\n5 15 10\n5 9 7\n8 9 8\n9 9 9\n9",
        "code": "def disks_needed(L, size):\n    cnt, cur = 1, 0\n    for x in L:\n        if cur + x > size:\n            cnt, cur = cnt + 1, 0\n        cur += x\n    return cnt\n\ndef bluray(L, M):\n    lo, hi = max(L), sum(L)\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        print(lo, hi, mid)\n        if disks_needed(L, mid) <= M:\n            hi = mid - 1\n        else:\n            lo = mid + 1\n    return lo\n\nprint(bluray([1, 2, 3, 4, 5], 2))",
        "accepted": [
          "5 15 10\n5 9 7\n8 9 8\n9 9 9\n9"
        ],
        "unit": "5장 트리·분할 정복"
      }
    ]
  },
  {
    "view": "fc-closest",
    "title": "최근접 쌍 · 코드 2문제",
    "short": "최근접 쌍",
    "guide": "5장 트리·분할 정복",
    "storageKey": "justStudy.algorithm.finalcode.closest.v1",
    "questions": [
      {
        "id": "algo-fc-closest-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "3.0",
        "explanation": "억지 기법: 모든 쌍의 거리 중 최소. (3, 4)–(3, 1)이 3으로 가장 가깝고, math.sqrt 결과라 실수(3.0)로 출력됩니다.\n\n출력:\n3.0",
        "code": "import math\n\ndef distance(p1, p2):\n    return math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2)\n\ndef closest_pair(P):\n    n = len(P)\n    mindist = float(\"inf\")\n    for i in range(n - 1):\n        for j in range(i + 1, n):\n            mindist = min(mindist, distance(P[i], P[j]))\n    return mindist\n\nP = [(0, 0), (3, 4), (6, 0), (3, 1)]\nprint(closest_pair(P))",
        "accepted": [
          "3.0"
        ],
        "unit": "5장 트리·분할 정복"
      },
      {
        "id": "algo-fc-closest-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "6 [(4, 9), (5, 1), (6, 7)]",
        "explanation": "mid = 6 // 2 = 3 → mid_x = P[3]의 x = 6. strip에는 |x − 6| < 3인 점만 (등호 없음): x = 4, 5, 6. x = 9는 차이가 3이라 제외.\n\n출력:\n6 [(4, 9), (5, 1), (6, 7)]",
        "code": "P = [(1, 2), (4, 9), (5, 1), (6, 7), (9, 3), (12, 8)]   # x좌표 순\nmid = len(P) // 2\nmid_x = P[mid][0]\nd = 3\nPm = [p for p in P if abs(p[0] - mid_x) < d]\nprint(mid_x, Pm)",
        "accepted": [
          "6 [(4, 9), (5, 1), (6, 7)]"
        ],
        "unit": "5장 트리·분할 정복"
      }
    ]
  },
  {
    "view": "fc-counting",
    "title": "카운팅 정렬 · 코드 2문제",
    "short": "카운팅 정렬",
    "guide": "6장 시간-공간",
    "storageKey": "justStudy.algorithm.finalcode.counting.v1",
    "questions": [
      {
        "id": "algo-fc-counting-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[2, 0, 2, 3, 0, 1]\n[2, 2, 4, 7, 7, 8]",
        "explanation": "첫 줄은 빈도(각 값이 몇 개), 둘째 줄은 누적합(그 값 이하의 개수). 누적합의 마지막 값 = 원소 수 8.\n\n출력:\n[2, 0, 2, 3, 0, 1]\n[2, 2, 4, 7, 7, 8]",
        "code": "A = [2, 5, 3, 0, 2, 3, 0, 3]\ncount = [0] * 6\nfor i in A:\n    count[i] += 1\nprint(count)\nfor i in range(1, 6):\n    count[i] += count[i - 1]\nprint(count)",
        "accepted": [
          "[2, 0, 2, 3, 0, 1]\n[2, 2, 4, 7, 7, 8]"
        ],
        "unit": "6장 시간-공간"
      },
      {
        "id": "algo-fc-counting-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[0, 1, 3, 4]\n[0, 1, 1, 2, 3, 3]",
        "explanation": "배치가 끝나면 count[x]는 “x보다 작은 값의 개수”(= x가 처음 놓인 칸)까지 줄어듭니다. 출력 배열은 오름차순.\n\n출력:\n[0, 1, 3, 4]\n[0, 1, 1, 2, 3, 3]",
        "code": "def counting_sort(A, MAX_VAL):\n    output = [0] * len(A)\n    count = [0] * MAX_VAL\n    for i in A:\n        count[i] += 1\n    for i in range(1, MAX_VAL):\n        count[i] += count[i - 1]\n    for i in range(len(A)):\n        output[count[A[i]] - 1] = A[i]\n        count[A[i]] -= 1\n    print(count)\n    return output\n\nprint(counting_sort([3, 1, 2, 3, 0, 1], 4))",
        "accepted": [
          "[0, 1, 3, 4]\n[0, 1, 1, 2, 3, 3]"
        ],
        "unit": "6장 시간-공간"
      }
    ]
  },
  {
    "view": "fc-radix",
    "title": "기수 정렬 · 코드 2문제",
    "short": "기수 정렬",
    "guide": "6장 시간-공간",
    "storageKey": "justStudy.algorithm.finalcode.radix.v1",
    "questions": [
      {
        "id": "algo-fc-radix-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "[[802], [24], [45], [170, 75], [90]]",
        "explanation": "(x // 10) % 10 = 십의 자리. 802 → 0, 24 → 2, 45 → 4, 170·75 → 7, 90 → 9. 같은 버킷 안은 넣은 순서(170이 75보다 먼저).\n\n출력:\n[[802], [24], [45], [170, 75], [90]]",
        "code": "A = [170, 45, 75, 90, 802, 24]\nqueues = [[] for _ in range(10)]\nfor x in A:\n    queues[(x // 10) % 10].append(x)\nprint([q for q in queues if q])",
        "accepted": [
          "[[802], [24], [45], [170, 75], [90]]"
        ],
        "unit": "6장 시간-공간"
      },
      {
        "id": "algo-fc-radix-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "step 1 [31, 22, 13, 43, 45, 27]\nstep 2 [13, 22, 27, 31, 43, 45]",
        "explanation": "step 1은 일의 자리, step 2는 십의 자리 기준. 버킷이 큐(FIFO)라 step 1의 순서가 같은 십의 자리 안에서 유지됩니다.\n\n출력:\nstep 1 [31, 22, 13, 43, 45, 27]\nstep 2 [13, 22, 27, 31, 43, 45]",
        "code": "def radix_sort(A, DIGITS):\n    queues = [[] for _ in range(10)]\n    factor = 1\n    for d in range(DIGITS):\n        for x in A:\n            queues[(x // factor) % 10].append(x)\n        i = 0\n        for b in range(10):\n            while queues[b]:\n                A[i] = queues[b].pop(0)\n                i += 1\n        factor *= 10\n        print(\"step\", d + 1, A)\n\nradix_sort([27, 13, 45, 31, 22, 43], 2)",
        "accepted": [
          "step 1 [31, 22, 13, 43, 45, 27]\nstep 2 [13, 22, 27, 31, 43, 45]"
        ],
        "unit": "6장 시간-공간"
      }
    ]
  },
  {
    "view": "fc-horspool",
    "title": "호스풀 문자열 검색 · 코드 2문제",
    "short": "호스풀 문자열 검색",
    "guide": "6장 시간-공간",
    "storageKey": "justStudy.algorithm.finalcode.horspool.v1",
    "questions": [
      {
        "id": "algo-fc-horspool-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "4 2 1 5 5",
        "explanation": "값 = m − 1 − i (m = 5), 마지막 글자 E는 제외라 기본값 5. P는 두 번 나오는데 뒤쪽(i = 2) 값 2가 덮어씀. 패턴에 없는 Z도 5.\n\n출력:\n4 2 1 5 5",
        "code": "def shift_table(pat):\n    m = len(pat)\n    tbl = [m] * 128\n    for i in range(m - 1):\n        tbl[ord(pat[i])] = m - 1 - i\n    return tbl\n\nt = shift_table(\"APPLE\")\nprint(t[ord('A')], t[ord('P')], t[ord('L')], t[ord('E')], t[ord('Z')])",
        "accepted": [
          "4 2 1 5 5"
        ],
        "unit": "6장 시간-공간"
      },
      {
        "id": "algo-fc-horspool-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "2 5 6 9 7",
        "explanation": "i = 패턴 끝이 놓인 텍스트 위치. 틀리면 T[i] 글자의 시프트 값만큼 이동. 출력 마지막 수는 찾은 시작 위치.\n\n출력:\n2 5 6 9 7",
        "code": "def shift_table(pat):\n    m = len(pat)\n    tbl = [m] * 128\n    for i in range(m - 1):\n        tbl[ord(pat[i])] = m - 1 - i\n    return tbl\n\ndef search_horspool(T, P):\n    m, n = len(P), len(T)\n    t = shift_table(P)\n    i = m - 1\n    while i <= n - 1:\n        print(i, end=' ')\n        k = 0\n        while k <= m - 1 and P[m - 1 - k] == T[i - k]:\n            k += 1\n        if k == m:\n            return i - m + 1\n        i += t[ord(T[i])]\n    return -1\n\nprint(search_horspool(\"ABCDABCABD\", \"ABD\"))",
        "accepted": [
          "2 5 6 9 7"
        ],
        "unit": "6장 시간-공간"
      }
    ]
  },
  {
    "view": "fc-fib",
    "title": "피보나치 (메모·재귀) · 코드 2문제",
    "short": "피보나치 (메모·재귀)",
    "guide": "7장 동적 계획법",
    "storageKey": "justStudy.algorithm.finalcode.fib.v1",
    "questions": [
      {
        "id": "algo-fc-fib-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "13 13",
        "explanation": "메모이제이션: 새로 계산 n + 1번 + mem에서 꺼냄 n − 2번 = 2n − 1번 호출. fib(7) = 13.\n\n출력:\n13 13",
        "code": "cnt = 0\ndef fib_dp_mem(n):\n    global cnt\n    cnt += 1\n    if mem[n] is None:\n        if n < 2:\n            mem[n] = n\n        else:\n            mem[n] = fib_dp_mem(n - 1) + fib_dp_mem(n - 2)\n    return mem[n]\n\nn = 7\nmem = [None] * (n + 1)\nprint(fib_dp_mem(n), cnt)",
        "accepted": [
          "13 13"
        ],
        "unit": "7장 동적 계획법"
      },
      {
        "id": "algo-fc-fib-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "5 15",
        "explanation": "메모 없는 재귀는 같은 값을 다시 계산. 호출 수 = 2 × fib(n+1) − 1 = 2 × 8 − 1 = 15.\n\n출력:\n5 15",
        "code": "cnt = 0\ndef fib(n):\n    global cnt\n    cnt += 1\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(5), cnt)",
        "accepted": [
          "5 15"
        ],
        "unit": "7장 동적 계획법"
      }
    ]
  },
  {
    "view": "fc-bino",
    "title": "이항계수 · 코드 2문제",
    "short": "이항계수",
    "guide": "7장 동적 계획법",
    "storageKey": "justStudy.algorithm.finalcode.bino.v1",
    "questions": [
      {
        "id": "algo-fc-bino-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "10 19",
        "explanation": "C(5, 2) = 10. 기반 상황 호출 10번 + 갈라지는 호출 9번 → cnt = 2C − 1 = 19.\n\n출력:\n10 19",
        "code": "cnt = 0\ndef bino_coef_dc(n, k):\n    global cnt\n    cnt += 1\n    if k == 0 or k == n:\n        return 1\n    return bino_coef_dc(n-1, k-1) + bino_coef_dc(n-1, k)\n\nprint(bino_coef_dc(5, 2), cnt)",
        "accepted": [
          "10 19"
        ],
        "unit": "7장 동적 계획법"
      },
      {
        "id": "algo-fc-bino-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[1, 1, -1] [1, 4, 6]\n10",
        "explanation": "각 행은 min(i, k)열까지만 채우므로 C[1]의 2번 칸은 −1 그대로. C[4] = [1, 4, 6], C(5, 2) = 4 + 6 = 10.\n\n출력:\n[1, 1, -1] [1, 4, 6]\n10",
        "code": "def bino_coef_dp(n, k):\n    C = [[-1 for _ in range(k + 1)] for _ in range(n + 1)]\n    for i in range(n + 1):\n        for j in range(min(i, k) + 1):\n            if j == 0 or j == i:\n                C[i][j] = 1\n            else:\n                C[i][j] = C[i-1][j-1] + C[i-1][j]\n    print(C[1], C[4])\n    return C[n][k]\n\nprint(bino_coef_dp(5, 2))",
        "accepted": [
          "[1, 1, -1] [1, 4, 6]\n10"
        ],
        "unit": "7장 동적 계획법"
      }
    ]
  },
  {
    "view": "fc-knapsack",
    "title": "0-1 배낭 (DP) · 코드 2문제",
    "short": "0-1 배낭 (DP)",
    "guide": "7장 동적 계획법",
    "storageKey": "justStudy.algorithm.finalcode.knapsack.v1",
    "questions": [
      {
        "id": "algo-fc-knapsack-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "7\n[0, 0, 3, 4, 4, 7]",
        "explanation": "A[i][w] = 물건 1~i, 용량 w의 최대 가치. A[2]는 물건 1(2, 3)·2(3, 4)만 쓸 때: 용량 5면 둘 다 넣어 7.\n\n출력:\n7\n[0, 0, 3, 4, 4, 7]",
        "code": "def knapSack_dp(W, wt, val, n):\n    A = [[0 for x in range(W + 1)] for x in range(n + 1)]\n    for i in range(1, n + 1):\n        for w in range(1, W + 1):\n            if wt[i-1] > w:\n                A[i][w] = A[i-1][w]\n            else:\n                valWith = val[i-1] + A[i-1][w-wt[i-1]]\n                valWithout = A[i-1][w]\n                A[i][w] = max(valWith, valWithout)\n    return A\n\nA = knapSack_dp(5, [2, 3, 4], [3, 4, 5], 3)\nprint(A[3][5])\nprint(A[2])",
        "accepted": [
          "7\n[0, 0, 3, 4, 4, 7]"
        ],
        "unit": "7장 동적 계획법"
      },
      {
        "id": "algo-fc-knapsack-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[0, 15, 15, 15, 15, 15, 15]\n45",
        "explanation": "물건 1만 있으면 무게 1 이상부터 15. 용량 6: 물건 1 + 3(무게 5, 가치 45)이 최대.\n\n출력:\n[0, 15, 15, 15, 15, 15, 15]\n45",
        "code": "def knapSack_dp(W, wt, val, n):\n    A = [[0 for x in range(W + 1)] for x in range(n + 1)]\n    for i in range(1, n + 1):\n        for w in range(1, W + 1):\n            if wt[i-1] > w:\n                A[i][w] = A[i-1][w]\n            else:\n                valWith = val[i-1] + A[i-1][w-wt[i-1]]\n                valWithout = A[i-1][w]\n                A[i][w] = max(valWith, valWithout)\n    return A\n\nA = knapSack_dp(6, [1, 3, 4], [15, 20, 30], 3)\nprint(A[1])\nprint(A[3][6])",
        "accepted": [
          "[0, 15, 15, 15, 15, 15, 15]\n45"
        ],
        "unit": "7장 동적 계획법"
      }
    ]
  },
  {
    "view": "fc-lcs",
    "title": "LCS · 코드 2문제",
    "short": "LCS",
    "guide": "7장 동적 계획법",
    "storageKey": "justStudy.algorithm.finalcode.lcs.v1",
    "questions": [
      {
        "id": "algo-fc-lcs-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "3",
        "explanation": "같은 글자면 ↖ + 1, 다르면 위·왼쪽 중 큰 값. 공통 부분 수열 예: BCB → 길이 3.\n\n출력:\n3",
        "code": "def lcs(X, Y):\n    m, n = len(X), len(Y)\n    L = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if X[i-1] == Y[j-1]:\n                L[i][j] = L[i-1][j-1] + 1\n            else:\n                L[i][j] = max(L[i-1][j], L[i][j-1])\n    return L\n\nL = lcs(\"ABCB\", \"BDCAB\")\nprint(L[4][5])",
        "accepted": [
          "3"
        ],
        "unit": "7장 동적 계획법"
      },
      {
        "id": "algo-fc-lcs-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[0, 0, 1, 1]\n[0, 1, 2, 2]",
        "explanation": "L[1]은 X의 첫 글자 A만 봤을 때: Y의 A(2번째)부터 1. 마지막 행의 끝 값이 LCS 길이(GA 또는 AC → 2).\n\n출력:\n[0, 0, 1, 1]\n[0, 1, 2, 2]",
        "code": "def lcs(X, Y):\n    m, n = len(X), len(Y)\n    L = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if X[i-1] == Y[j-1]:\n                L[i][j] = L[i-1][j-1] + 1\n            else:\n                L[i][j] = max(L[i-1][j], L[i][j-1])\n    return L\n\nL = lcs(\"AGCAT\", \"GAC\")\nprint(L[1])\nprint(L[5])",
        "accepted": [
          "[0, 0, 1, 1]\n[0, 1, 2, 2]"
        ],
        "unit": "7장 동적 계획법"
      }
    ]
  },
  {
    "view": "fc-floyd",
    "title": "Floyd · 코드 2문제",
    "short": "Floyd",
    "guide": "7장 동적 계획법",
    "storageKey": "justStudy.algorithm.finalcode.floyd.v1",
    "questions": [
      {
        "id": "algo-fc-floyd-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(3줄)를 쓰시오.",
        "answer": "[0, 4, 6]\n[5, 0, 2]\n[3, 7, 0]",
        "explanation": "k = 0, 1, 2를 차례로 경유. 2 → 1은 2 → 0 → 1 = 3 + 4 = 7, 0 → 2는 0 → 1 → 2 = 4 + 2 = 6, 1 → 0은 1 → 2 → 0 = 2 + 3 = 5로 줄어듭니다.\n\n출력:\n[0, 4, 6]\n[5, 0, 2]\n[3, 7, 0]",
        "code": "INF = 999\ndef floyd(D, upto):\n    n = len(D)\n    for k in range(upto):\n        for i in range(n):\n            for j in range(n):\n                if D[i][k] + D[k][j] < D[i][j]:\n                    D[i][j] = D[i][k] + D[k][j]\n    return D\n\nD = [[0, 4, 11],\n     [6, 0, 2],\n     [3, INF, 0]]\nfor row in floyd(D, 3):\n    print(row)",
        "accepted": [
          "[0, 4, 6]\n[5, 0, 2]\n[3, 7, 0]"
        ],
        "unit": "7장 동적 계획법"
      },
      {
        "id": "algo-fc-floyd-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(4줄)를 쓰시오.",
        "answer": "[0, 3, 999, 7]\n[8, 0, 2, 15]\n[5, 8, 0, 1]\n[2, 5, 999, 0]",
        "explanation": "upto = 1 → k = 0(정점 0 경유)만 실행. D[i][0] + D[0][j] < D[i][j]인 칸만 바뀜: 1 → 3, 2 → 1, 3 → 1.\n\n출력:\n[0, 3, 999, 7]\n[8, 0, 2, 15]\n[5, 8, 0, 1]\n[2, 5, 999, 0]",
        "code": "INF = 999\ndef floyd(D, upto):\n    n = len(D)\n    for k in range(upto):\n        for i in range(n):\n            for j in range(n):\n                if D[i][k] + D[k][j] < D[i][j]:\n                    D[i][j] = D[i][k] + D[k][j]\n    return D\n\nD = [[0, 3, INF, 7],\n     [8, 0, 2, INF],\n     [5, INF, 0, 1],\n     [2, INF, INF, 0]]\nfor row in floyd(D, 1):\n    print(row)",
        "accepted": [
          "[0, 3, 999, 7]\n[8, 0, 2, 15]\n[5, 8, 0, 1]\n[2, 5, 999, 0]"
        ],
        "unit": "7장 동적 계획법"
      }
    ]
  },
  {
    "view": "fc-coindp",
    "title": "거스름돈 (DP) · 코드 2문제",
    "short": "거스름돈 (DP)",
    "guide": "7장 동적 계획법",
    "storageKey": "justStudy.algorithm.finalcode.coindp.v1",
    "questions": [
      {
        "id": "algo-fc-coindp-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "[0, 1, 2, 1, 1, 2, 2]",
        "explanation": "C[v] = v원을 만드는 최소 동전 수. 6원은 3 + 3 = 2개 (탐욕이면 4 + 1 + 1 = 3개).\n\n출력:\n[0, 1, 2, 1, 1, 2, 2]",
        "code": "INF = float('inf')\ndef min_coins_dp(coins, V):\n    C = [0] + [INF] * V\n    for v in range(1, V + 1):\n        for c in coins:\n            if c <= v and C[v - c] + 1 < C[v]:\n                C[v] = C[v - c] + 1\n    return C\n\nprint(min_coins_dp([1, 3, 4], 6))",
        "accepted": [
          "[0, 1, 2, 1, 1, 2, 2]"
        ],
        "unit": "7장 동적 계획법"
      },
      {
        "id": "algo-fc-coindp-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[0, 1, 2, 3, 1, 2, 3, 4, 2]\n2",
        "explanation": "C[2] = 동전 1·4원만 쓸 때. 쓰기는 같은 행 왼쪽 + 1(동전 반복 가능). 8원 최소는 4 + 4 = 2개.\n\n출력:\n[0, 1, 2, 3, 1, 2, 3, 4, 2]\n2",
        "code": "INF = float('inf')\ndef coin_change_dp(coins, M):\n    n = len(coins)\n    C = [[INF] * (M + 1) for _ in range(n + 1)]\n    C[0][0] = 0\n    for i in range(1, n + 1):\n        d = coins[i - 1]\n        for j in range(M + 1):\n            C[i][j] = C[i - 1][j]\n            if j >= d:\n                C[i][j] = min(C[i][j - d] + 1, C[i][j])\n    return C\n\nC = coin_change_dp([1, 4, 6], 8)\nprint(C[2])\nprint(C[3][8])",
        "accepted": [
          "[0, 1, 2, 3, 1, 2, 3, 4, 2]\n2"
        ],
        "unit": "7장 동적 계획법"
      }
    ]
  },
  {
    "view": "fc-recur",
    "title": "칠하기·막대 (점화식) · 코드 2문제",
    "short": "칠하기·막대 (점화식)",
    "guide": "7장 동적 계획법",
    "storageKey": "justStudy.algorithm.finalcode.recur.v1",
    "questions": [
      {
        "id": "algo-fc-recur-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "[0, 2, 3, 5, 8, 13, 21]",
        "explanation": "f(n) = f(n−1) + f(n−2), f(1) = 2, f(2) = 3. 인덱스 0은 안 쓰고 0 그대로.\n\n출력:\n[0, 2, 3, 5, 8, 13, 21]",
        "code": "def paint_dp(n):           # 파랑은 연속 불가\n    f = [0] * (n + 1)\n    f[1] = 2\n    if n >= 2:\n        f[2] = 3\n    for i in range(3, n + 1):\n        f[i] = f[i - 1] + f[i - 2]\n    return f\n\nprint(paint_dp(6))",
        "accepted": [
          "[0, 2, 3, 5, 8, 13, 21]"
        ],
        "unit": "7장 동적 계획법"
      },
      {
        "id": "algo-fc-recur-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "[12, 29, 70]",
        "explanation": "f(n) = 2f(n−1) + f(n−2): f(3) = 2·5 + 2 = 12, f(4) = 2·12 + 5 = 29, f(5) = 2·29 + 12 = 70. [3:]은 3번 칸부터.\n\n출력:\n[12, 29, 70]",
        "code": "def stick_dp(n):           # 파랑·노랑 1cm, 빨강 2cm\n    f = [0] * (n + 1)\n    f[1] = 2\n    if n >= 2:\n        f[2] = 5\n    for i in range(3, n + 1):\n        f[i] = 2 * f[i - 1] + f[i - 2]\n    return f\n\nprint(stick_dp(5)[3:])",
        "accepted": [
          "[12, 29, 70]"
        ],
        "unit": "7장 동적 계획법"
      }
    ]
  },
  {
    "view": "fc-coin",
    "title": "거스름돈 (탐욕) · 코드 2문제",
    "short": "거스름돈 (탐욕)",
    "guide": "8장 탐욕적 기법",
    "storageKey": "justStudy.algorithm.finalcode.coin.v1",
    "questions": [
      {
        "id": "algo-fc-coin-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "[2, 2, 1, 1] 6",
        "explanation": "큰 동전부터 최대한: 500 × 2, 100 × 2, 50 × 1, 10 × 1.\n\n출력:\n[2, 2, 1, 1] 6",
        "code": "def min_coins_greedy(coins, V):\n    count = []\n    for c in coins:\n        cnt = V // c\n        count.append(cnt)\n        V -= cnt * c\n    return count\n\nc = min_coins_greedy([500, 100, 50, 10], 1260)\nprint(c, sum(c))",
        "accepted": [
          "[2, 2, 1, 1] 6"
        ],
        "unit": "8장 탐욕적 기법"
      },
      {
        "id": "algo-fc-coin-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "[1, 0, 2] 3",
        "explanation": "6 × 1, 남은 2원은 1 × 2 → 3개. 하지만 4 + 4 = 2개가 최적 → 탐욕이 실패하는 반례.\n\n출력:\n[1, 0, 2] 3",
        "code": "def min_coins_greedy(coins, V):\n    count = []\n    for c in coins:\n        cnt = V // c\n        count.append(cnt)\n        V -= cnt * c\n    return count\n\nc = min_coins_greedy([6, 4, 1], 8)\nprint(c, sum(c))",
        "accepted": [
          "[1, 0, 2] 3"
        ],
        "unit": "8장 탐욕적 기법"
      }
    ]
  },
  {
    "view": "fc-fractional",
    "title": "분수 배낭 · 코드 2문제",
    "short": "분수 배낭",
    "guide": "8장 탐욕적 기법",
    "storageKey": "justStudy.algorithm.finalcode.fractional.v1",
    "questions": [
      {
        "id": "algo-fc-fractional-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "240.0",
        "explanation": "무게당 가치 A 6, B 5, C 4 → A, B 통째(무게 30, 가치 160), C는 20/30만큼 = 80. 나눗셈이 들어가 실수로 출력.\n\n출력:\n240.0",
        "code": "def knapSack_fractional_greedy(obj, W):\n    obj.sort(key=lambda o: o[2] / o[1], reverse=True)   # 무게당 가치 내림차순\n    totalValue = 0\n    for o in obj:\n        if W <= 0:\n            break\n        if W - o[1] >= 0:\n            W -= o[1]\n            totalValue += o[2]\n        else:\n            fraction = W / o[1]\n            totalValue += o[2] * fraction\n            W = int(W - (o[1] * fraction))\n    return totalValue\n\nobj = [(\"A\", 10, 60), (\"B\", 20, 100), (\"C\", 30, 120)]   # (이름, 무게, 가치)\nprint(knapSack_fractional_greedy(obj, 50))",
        "accepted": [
          "240.0"
        ],
        "unit": "8장 탐욕적 기법"
      },
      {
        "id": "algo-fc-fractional-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "['B', 'A', 'C']",
        "explanation": "sort는 리스트 자체를 바꿈. 무게당 가치 B 7, A 5, C 3 순서.\n\n출력:\n['B', 'A', 'C']",
        "code": "def knapSack_fractional_greedy(obj, W):\n    obj.sort(key=lambda o: o[2] / o[1], reverse=True)   # 무게당 가치 내림차순\n    totalValue = 0\n    for o in obj:\n        if W <= 0:\n            break\n        if W - o[1] >= 0:\n            W -= o[1]\n            totalValue += o[2]\n        else:\n            fraction = W / o[1]\n            totalValue += o[2] * fraction\n            W = int(W - (o[1] * fraction))\n    return totalValue\n\nobj = [(\"A\", 4, 20), (\"B\", 2, 14), (\"C\", 5, 15)]\nknapSack_fractional_greedy(obj, 6)\nprint([o[0] for o in obj])",
        "accepted": [
          "['B', 'A', 'C']"
        ],
        "unit": "8장 탐욕적 기법"
      }
    ]
  },
  {
    "view": "fc-prim",
    "title": "Prim · 코드 2문제",
    "short": "Prim",
    "guide": "8장 탐욕적 기법",
    "storageKey": "justStudy.algorithm.finalcode.prim.v1",
    "questions": [
      {
        "id": "algo-fc-prim-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(5줄)를 쓰시오.",
        "answer": "A [0, 9999, 9999, 9999]\nC [0, 3, 1, 9999]\nB [0, 2, 1, 5]\nD [0, 2, 1, 4]\n7",
        "explanation": "dist[0] = 0이라 A부터. dist는 정점을 고른 직후(갱신 전)에 출력. 매번 아직 안 고른 정점 중 dist 최소를 고름: A → C → B → D.\n\n출력:\nA [0, 9999, 9999, 9999]\nC [0, 3, 1, 9999]\nB [0, 2, 1, 5]\nD [0, 2, 1, 4]\n7",
        "code": "INF = 9999\n\ndef getMinVertex(dist, selected):\n    minv = -1\n    mindist = INF\n    for v in range(len(dist)):\n        if not selected[v] and dist[v] < mindist:\n            mindist = dist[v]\n            minv = v\n    return minv\n\ndef MSTPrim(vertex, adj):\n    vsize = len(vertex)\n    dist = [INF] * vsize\n    dist[0] = 0\n    selected = [False] * vsize\n    total = 0\n    for i in range(vsize):\n        u = getMinVertex(dist, selected)\n        selected[u] = True\n        total += dist[u]\n        print(vertex[u], dist)\n        for v in range(vsize):\n            if not selected[v] and adj[u][v] is not None:\n                if adj[u][v] < dist[v]:\n                    dist[v] = adj[u][v]\n    print(total)\n\nvertex = ['A', 'B', 'C', 'D']\nweight = [[None, 3, 1, None],\n          [3, None, 2, 4],\n          [1, 2, None, 5],\n          [None, 4, 5, None]]\nMSTPrim(vertex, weight)",
        "accepted": [
          "A [0, 9999, 9999, 9999]\nC [0, 3, 1, 9999]\nB [0, 2, 1, 5]\nD [0, 2, 1, 4]\n7"
        ],
        "unit": "8장 탐욕적 기법"
      },
      {
        "id": "algo-fc-prim-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(6줄)를 쓰시오.",
        "answer": "A [0, 9999, 9999, 9999, 9999]\nB [0, 4, 9999, 6, 9999]\nC [0, 4, 3, 6, 5]\nE [0, 4, 3, 6, 2]\nD [0, 4, 3, 6, 2]\n15",
        "explanation": "간선 하나의 무게만 dist에 들어감(누적 아님, Dijkstra와 차이). A → B(4) → C(3) → E(2) → D(6).\n\n출력:\nA [0, 9999, 9999, 9999, 9999]\nB [0, 4, 9999, 6, 9999]\nC [0, 4, 3, 6, 5]\nE [0, 4, 3, 6, 2]\nD [0, 4, 3, 6, 2]\n15",
        "code": "INF = 9999\n\ndef getMinVertex(dist, selected):\n    minv = -1\n    mindist = INF\n    for v in range(len(dist)):\n        if not selected[v] and dist[v] < mindist:\n            mindist = dist[v]\n            minv = v\n    return minv\n\ndef MSTPrim(vertex, adj):\n    vsize = len(vertex)\n    dist = [INF] * vsize\n    dist[0] = 0\n    selected = [False] * vsize\n    total = 0\n    for i in range(vsize):\n        u = getMinVertex(dist, selected)\n        selected[u] = True\n        total += dist[u]\n        print(vertex[u], dist)\n        for v in range(vsize):\n            if not selected[v] and adj[u][v] is not None:\n                if adj[u][v] < dist[v]:\n                    dist[v] = adj[u][v]\n    print(total)\n\nvertex = ['A', 'B', 'C', 'D', 'E']\nweight = [[None, 4, None, 6, None],\n          [4, None, 3, None, 5],\n          [None, 3, None, 7, 2],\n          [6, None, 7, None, 8],\n          [None, 5, 2, 8, None]]\nMSTPrim(vertex, weight)",
        "accepted": [
          "A [0, 9999, 9999, 9999, 9999]\nB [0, 4, 9999, 6, 9999]\nC [0, 4, 3, 6, 5]\nE [0, 4, 3, 6, 2]\nD [0, 4, 3, 6, 2]\n15"
        ],
        "unit": "8장 탐욕적 기법"
      }
    ]
  },
  {
    "view": "fc-kruskal",
    "title": "Kruskal·Union-Find · 코드 2문제",
    "short": "Kruskal·Union-Find",
    "guide": "8장 탐욕적 기법",
    "storageKey": "justStudy.algorithm.finalcode.kruskal.v1",
    "questions": [
      {
        "id": "algo-fc-kruskal-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[0, 1, 1, 1, 3, 0]\nTrue False",
        "explanation": "union은 루트끼리 합치고 작은 번호가 루트. union(2, 4): find(2) = 1, find(4) = 3 → parent[3] = 1. parent는 find(4) 전에 출력되므로 4의 경로 압축은 아직 안 됨.\n\n출력:\n[0, 1, 1, 1, 3, 0]\nTrue False",
        "code": "def find(x):\n    if parent[x] != x:\n        parent[x] = find(parent[x])\n    return parent[x]\n\ndef union(a, b):\n    a, b = find(a), find(b)\n    if a < b:\n        parent[b] = a\n    else:\n        parent[a] = b\n\nparent = list(range(6))\nunion(1, 2)\nunion(3, 4)\nunion(2, 4)\nunion(5, 0)\nprint(parent)\nprint(find(4) == find(1), find(5) == find(3))",
        "accepted": [
          "[0, 1, 1, 1, 3, 0]\nTrue False"
        ],
        "unit": "8장 탐욕적 기법"
      },
      {
        "id": "algo-fc-kruskal-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(5줄)를 쓰시오.",
        "answer": "1 3 1\n3 4 2\n2 3 3\n4 5 5\n11",
        "explanation": "비용 오름차순으로 보면서 사이클이 안 생기면(루트가 다르면) 선택. (1, 2) 비용 4는 이미 1–3–2가 연결돼 버림.\n\n출력:\n1 3 1\n3 4 2\n2 3 3\n4 5 5\n11",
        "code": "def find(x):\n    if parent[x] != x:\n        parent[x] = find(parent[x])\n    return parent[x]\n\ndef union(a, b):\n    a, b = find(a), find(b)\n    if a < b:\n        parent[b] = a\n    else:\n        parent[a] = b\n\nn = 5\nedges = [(4, 1, 2), (1, 1, 3), (3, 2, 3), (2, 3, 4), (5, 4, 5), (6, 2, 5)]   # (비용, a, b)\nparent = list(range(n + 1))\nedges.sort()\ntotal = 0\nfor cost, a, b in edges:\n    if find(a) != find(b):\n        union(a, b)\n        total += cost\n        print(a, b, cost)\nprint(total)",
        "accepted": [
          "1 3 1\n3 4 2\n2 3 3\n4 5 5\n11"
        ],
        "unit": "8장 탐욕적 기법"
      }
    ]
  },
  {
    "view": "fc-dijkstra",
    "title": "Dijkstra · 코드 2문제",
    "short": "Dijkstra",
    "guide": "8장 탐욕적 기법",
    "storageKey": "justStudy.algorithm.finalcode.dijkstra.v1",
    "questions": [
      {
        "id": "algo-fc-dijkstra-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "2 1 3\n[0, 3, 1, 8]",
        "explanation": "첫 줄은 확정 순서, 둘째 줄은 최종 거리. 0에서 1은 직접 4보다 0 → 2 → 1 = 1 + 2 = 3이 짧음. 3은 3 + 5 = 8.\n\n출력:\n2 1 3\n[0, 3, 1, 8]",
        "code": "INF = 9999\n\ndef getMinVertex(dist, selected):\n    minv = -1\n    mindist = INF\n    for v in range(len(dist)):\n        if not selected[v] and dist[v] < mindist:\n            mindist = dist[v]\n            minv = v\n    return minv\n\ndef dijkstra(adj, start):\n    vsize = len(adj)\n    dist = list(adj[start])\n    dist[start] = 0\n    found = [False] * vsize\n    found[start] = True\n    for i in range(vsize - 1):\n        u = getMinVertex(dist, found)\n        found[u] = True\n        print(u, end=' ')\n        for w in range(vsize):\n            if not found[w] and dist[u] + adj[u][w] < dist[w]:\n                dist[w] = dist[u] + adj[u][w]\n    print()\n    return dist\n\nadj = [[0, 4, 1, INF],\n       [4, 0, 2, 5],\n       [1, 2, 0, 8],\n       [INF, 5, 8, 0]]\nprint(dijkstra(adj, 0))",
        "accepted": [
          "2 1 3\n[0, 3, 1, 8]"
        ],
        "unit": "8장 탐욕적 기법"
      },
      {
        "id": "algo-fc-dijkstra-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "1 2 3 4\n[0, 2, 5, 7, 8]",
        "explanation": "누적 거리가 가장 작은 정점부터 확정: 1(2) → 2(5) → 3(7) → 4(8). Prim과 달리 dist는 출발점부터의 합.\n\n출력:\n1 2 3 4\n[0, 2, 5, 7, 8]",
        "code": "INF = 9999\n\ndef getMinVertex(dist, selected):\n    minv = -1\n    mindist = INF\n    for v in range(len(dist)):\n        if not selected[v] and dist[v] < mindist:\n            mindist = dist[v]\n            minv = v\n    return minv\n\ndef dijkstra(adj, start):\n    vsize = len(adj)\n    dist = list(adj[start])\n    dist[start] = 0\n    found = [False] * vsize\n    found[start] = True\n    for i in range(vsize - 1):\n        u = getMinVertex(dist, found)\n        found[u] = True\n        print(u, end=' ')\n        for w in range(vsize):\n            if not found[w] and dist[u] + adj[u][w] < dist[w]:\n                dist[w] = dist[u] + adj[u][w]\n    print()\n    return dist\n\nadj = [[0, 2, 6, INF, INF],\n       [2, 0, 3, 8, INF],\n       [6, 3, 0, 2, 9],\n       [INF, 8, 2, 0, 1],\n       [INF, INF, 9, 1, 0]]\nprint(dijkstra(adj, 0))",
        "accepted": [
          "1 2 3 4\n[0, 2, 5, 7, 8]"
        ],
        "unit": "8장 탐욕적 기법"
      }
    ]
  },
  {
    "view": "fc-huffman",
    "title": "허프만 · 코드 2문제",
    "short": "허프만",
    "guide": "8장 탐욕적 기법",
    "storageKey": "justStudy.algorithm.finalcode.huffman.v1",
    "questions": [
      {
        "id": "algo-fc-huffman-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(4줄)를 쓰시오.",
        "answer": "1 + 2 = 3\n3 + 3 = 6\n4 + 6 = 10\n19",
        "explanation": "최소 힙에서 가장 작은 두 개를 꺼내 합침. 합친 값의 합계 = 전체 비트 수 (빈도 × 코드 길이의 합).\n\n출력:\n1 + 2 = 3\n3 + 3 = 6\n4 + 6 = 10\n19",
        "code": "import heapq\ndef huffman_bits(freq):\n    heap = list(freq.values())\n    heapq.heapify(heap)\n    total = 0\n    while len(heap) > 1:\n        a = heapq.heappop(heap)\n        b = heapq.heappop(heap)\n        print(a, '+', b, '=', a + b)\n        total += a + b\n        heapq.heappush(heap, a + b)\n    return total\n\nprint(huffman_bits({'a': 1, 'b': 2, 'c': 3, 'd': 4}))",
        "accepted": [
          "1 + 2 = 3\n3 + 3 = 6\n4 + 6 = 10\n19"
        ],
        "unit": "8장 탐욕적 기법"
      },
      {
        "id": "algo-fc-huffman-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(6줄)를 쓰시오.",
        "answer": "5 + 9 = 14\n12 + 13 = 25\n14 + 16 = 30\n25 + 30 = 55\n45 + 55 = 100\n224",
        "explanation": "교재 예제. 합친 값을 다시 힙에 넣으므로 매번 남은 것 중 가장 작은 두 개가 합쳐집니다.\n\n출력:\n5 + 9 = 14\n12 + 13 = 25\n14 + 16 = 30\n25 + 30 = 55\n45 + 55 = 100\n224",
        "code": "import heapq\ndef huffman_bits(freq):\n    heap = list(freq.values())\n    heapq.heapify(heap)\n    total = 0\n    while len(heap) > 1:\n        a = heapq.heappop(heap)\n        b = heapq.heappop(heap)\n        print(a, '+', b, '=', a + b)\n        total += a + b\n        heapq.heappush(heap, a + b)\n    return total\n\nprint(huffman_bits({'A': 5, 'B': 9, 'C': 12, 'D': 13, 'E': 16, 'F': 45}))",
        "accepted": [
          "5 + 9 = 14\n12 + 13 = 25\n14 + 16 = 30\n25 + 30 = 55\n45 + 55 = 100\n224"
        ],
        "unit": "8장 탐욕적 기법"
      }
    ]
  },
  {
    "view": "fc-queen",
    "title": "N-Queen · 코드 2문제",
    "short": "N-Queen",
    "guide": "9장 백트래킹·분기 한정",
    "storageKey": "justStudy.algorithm.finalcode.queen.v1",
    "questions": [
      {
        "id": "algo-fc-queen-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "False False False True",
        "explanation": "isSafe(board, x, y): x = 열, y = 행. 0행 1열의 퀸과 같은 열(x = 1)이거나 대각선(x = 0, 2)이면 False. x = 3만 안전.\n\n출력:\nFalse False False True",
        "code": "def isSafe(board, x, y):\n    N = len(board)\n    for i in range(y):\n        if board[i][x] == 1: return False\n    i, j = y - 1, x - 1\n    while i >= 0 and j >= 0:\n        if board[i][j] == 1: return False\n        i, j = i - 1, j - 1\n    i, j = y - 1, x + 1\n    while i >= 0 and j < N:\n        if board[i][j] == 1: return False\n        i, j = i - 1, j + 1\n    return True\n\nboard = [[0, 1, 0, 0],\n         [0, 0, 0, 0],\n         [0, 0, 0, 0],\n         [0, 0, 0, 0]]\nprint(isSafe(board, 0, 1), isSafe(board, 1, 1), isSafe(board, 2, 1), isSafe(board, 3, 1))",
        "accepted": [
          "False False False True"
        ],
        "unit": "9장 백트래킹·분기 한정"
      },
      {
        "id": "algo-fc-queen-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[1, 3, 0, 2]\n[2, 0, 3, 1]",
        "explanation": "4-Queen의 해는 2개. 각 행에서 퀸이 놓인 열 번호를 출력. 0행의 x를 0부터 시도하므로 0행이 1인 해가 먼저 나옵니다.\n\n출력:\n[1, 3, 0, 2]\n[2, 0, 3, 1]",
        "code": "def isSafe(board, x, y):\n    N = len(board)\n    for i in range(y):\n        if board[i][x] == 1: return False\n    i, j = y - 1, x - 1\n    while i >= 0 and j >= 0:\n        if board[i][j] == 1: return False\n        i, j = i - 1, j - 1\n    i, j = y - 1, x + 1\n    while i >= 0 and j < N:\n        if board[i][j] == 1: return False\n        i, j = i - 1, j + 1\n    return True\n\ndef solve(board, y):\n    N = len(board)\n    if y == N:\n        print([row.index(1) for row in board])\n        return\n    for x in range(N):\n        if isSafe(board, x, y):\n            board[y][x] = 1\n            solve(board, y + 1)\n            board[y][x] = 0\n\nsolve([[0] * 4 for _ in range(4)], 0)",
        "accepted": [
          "[1, 3, 0, 2]\n[2, 0, 3, 1]"
        ],
        "unit": "9장 백트래킹·분기 한정"
      }
    ]
  },
  {
    "view": "fc-subset",
    "title": "부분집합의 합 · 코드 2문제",
    "short": "부분집합의 합",
    "guide": "9장 백트래킹·분기 한정",
    "storageKey": "justStudy.algorithm.finalcode.subset.v1",
    "questions": [
      {
        "id": "algo-fc-subset-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[2, 6]\n[3, 5]",
        "explanation": "앞에서부터 하나씩 더 골라 봄. 합이 M이면 출력, 넘치거나 남은 것을 다 더해도 모자라면 가지치기.\n\n출력:\n[2, 6]\n[3, 5]",
        "code": "def DFS_sum_of_subsets(S, M, level, sol, remaining):\n    if sum(sol) == M:\n        print(sol)\n        return\n    if sum(sol) > M or (remaining + sum(sol)) < M:\n        return\n    for i in range(level, len(S)):\n        sol.append(S[i])\n        DFS_sum_of_subsets(S, M, i + 1, sol, remaining - S[i])\n        sol.pop()\n\nS = [2, 3, 5, 6]\nDFS_sum_of_subsets(S, 8, 0, [], sum(S))",
        "accepted": [
          "[2, 6]\n[3, 5]"
        ],
        "unit": "9장 백트래킹·분기 한정"
      },
      {
        "id": "algo-fc-subset-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "[1, 5]\n[2, 4]",
        "explanation": "합 6을 만드는 부분집합을 고른 순서대로 출력. [1, 2]에서 4를 더하면 7 > 6이라 가지치기.\n\n출력:\n[1, 5]\n[2, 4]",
        "code": "def DFS_sum_of_subsets(S, M, level, sol, remaining):\n    if sum(sol) == M:\n        print(sol)\n        return\n    if sum(sol) > M or (remaining + sum(sol)) < M:\n        return\n    for i in range(level, len(S)):\n        sol.append(S[i])\n        DFS_sum_of_subsets(S, M, i + 1, sol, remaining - S[i])\n        sol.pop()\n\nS = [1, 2, 4, 5]\nDFS_sum_of_subsets(S, 6, 0, [], sum(S))",
        "accepted": [
          "[1, 5]\n[2, 4]"
        ],
        "unit": "9장 백트래킹·분기 한정"
      }
    ]
  },
  {
    "view": "fc-perm",
    "title": "순열 · 코드 2문제",
    "short": "순열",
    "guide": "9장 백트래킹·분기 한정",
    "storageKey": "justStudy.algorithm.finalcode.perm.v1",
    "questions": [
      {
        "id": "algo-fc-perm-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(6줄)를 쓰시오.",
        "answer": "[1, 2, 3]\n[1, 3, 2]\n[2, 1, 3]\n[2, 3, 1]\n[3, 1, 2]\n[3, 2, 1]",
        "explanation": "자리마다 아직 안 쓴 값을 i = 0부터 고름 → 사전 순 3! = 6줄. 맨 오른쪽 자리부터 바뀝니다.\n\n출력:\n[1, 2, 3]\n[1, 3, 2]\n[2, 1, 3]\n[2, 3, 1]\n[3, 1, 2]\n[3, 2, 1]",
        "code": "def DFS_permutation(data, sol, level, bUsed):\n    if level == len(data):\n        print(sol)\n        return\n    for i in range(len(data)):\n        if not bUsed[i]:\n            sol.append(data[i])\n            bUsed[i] = True\n            DFS_permutation(data, sol, level + 1, bUsed)\n            sol.pop()\n            bUsed[i] = False\n\nDFS_permutation([1, 2, 3], [], 0, [False] * 3)",
        "accepted": [
          "[1, 2, 3]\n[1, 3, 2]\n[2, 1, 3]\n[2, 3, 1]\n[3, 1, 2]\n[3, 2, 1]"
        ],
        "unit": "9장 백트래킹·분기 한정"
      },
      {
        "id": "algo-fc-perm-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "XX XY YX YY",
        "explanation": "bUsed 검사가 없으면 같은 값을 여러 번 씀 → 중복 순열 2² = 4개.\n\n출력:\nXX XY YX YY",
        "code": "def DFS(data, sol, level):\n    if level == len(data):\n        print(''.join(sol), end=' ')\n        return\n    for i in range(len(data)):\n        sol.append(data[i])\n        DFS(data, sol, level + 1)\n        sol.pop()\n\nDFS(['X', 'Y'], [], 0)",
        "accepted": [
          "XX XY YX YY"
        ],
        "unit": "9장 백트래킹·분기 한정"
      }
    ]
  },
  {
    "view": "fc-maze",
    "title": "미로 (DFS) · 코드 2문제",
    "short": "미로 (DFS)",
    "guide": "9장 백트래킹·분기 한정",
    "storageKey": "justStudy.algorithm.finalcode.maze.v1",
    "questions": [
      {
        "id": "algo-fc-maze-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과(4줄)를 쓰시오.",
        "answer": "[1, 1, 0, 0]\n[0, 1, 0, 0]\n[0, 1, 1, 1]\n[0, 0, 0, 0]",
        "explanation": "(0, 0)에서 오른쪽 → 아래 → 왼쪽 → 위 순서로 시도. 막다른 길이 없어 sol이 곧 지나간 길. maze[y][x]: y가 행.\n\n출력:\n[1, 1, 0, 0]\n[0, 1, 0, 0]\n[0, 1, 1, 1]\n[0, 0, 0, 0]",
        "code": "def isSafe(maze, x, y, mark):\n    W, H = len(maze[0]), len(maze)\n    if x >= 0 and x < W and y >= 0 and y < H:\n        if maze[y][x] != 0 and mark[y][x] == 0:\n            return True\n    return False\n\ndef DFS_maze(maze, x, y, sol, mark):\n    if not isSafe(maze, x, y, mark):\n        return False\n    mark[y][x] = 1\n    sol[y][x] = 1\n    if maze[y][x] == 2:\n        return True\n    if DFS_maze(maze, x + 1, y, sol, mark): return True   # 오른쪽\n    if DFS_maze(maze, x, y + 1, sol, mark): return True   # 아래\n    if DFS_maze(maze, x - 1, y, sol, mark): return True   # 왼쪽\n    if DFS_maze(maze, x, y - 1, sol, mark): return True   # 위\n    sol[y][x] = 0\n    return False\n\nmaze = [[1, 1, 0, 0],\n        [0, 1, 0, 0],\n        [0, 1, 1, 2],\n        [0, 0, 0, 0]]\nsol = [[0] * 4 for _ in range(4)]\nmark = [[0] * 4 for _ in range(4)]\nDFS_maze(maze, 0, 0, sol, mark)\nfor row in sol:\n    print(row)",
        "accepted": [
          "[1, 1, 0, 0]\n[0, 1, 0, 0]\n[0, 1, 1, 1]\n[0, 0, 0, 0]"
        ],
        "unit": "9장 백트래킹·분기 한정"
      },
      {
        "id": "algo-fc-maze-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "10 7",
        "explanation": "오른쪽이 먼저라 (1, 0) → (2, 0) → (2, 1)로 갔다가 막혀서 되돌아옴(sol만 0, mark는 1 그대로). 그래서 mark 개수 > sol 개수.\n\n출력:\n10 7",
        "code": "def isSafe(maze, x, y, mark):\n    W, H = len(maze[0]), len(maze)\n    if x >= 0 and x < W and y >= 0 and y < H:\n        if maze[y][x] != 0 and mark[y][x] == 0:\n            return True\n    return False\n\ndef DFS_maze(maze, x, y, sol, mark):\n    if not isSafe(maze, x, y, mark):\n        return False\n    mark[y][x] = 1\n    sol[y][x] = 1\n    if maze[y][x] == 2:\n        return True\n    if DFS_maze(maze, x + 1, y, sol, mark): return True   # 오른쪽\n    if DFS_maze(maze, x, y + 1, sol, mark): return True   # 아래\n    if DFS_maze(maze, x - 1, y, sol, mark): return True   # 왼쪽\n    if DFS_maze(maze, x, y - 1, sol, mark): return True   # 위\n    sol[y][x] = 0\n    return False\n\nmaze = [[1, 1, 1, 0],\n        [1, 0, 1, 0],\n        [1, 0, 0, 0],\n        [1, 1, 1, 2]]\nsol = [[0] * 4 for _ in range(4)]\nmark = [[0] * 4 for _ in range(4)]\nDFS_maze(maze, 0, 0, sol, mark)\nprint(sum(map(sum, mark)), sum(map(sum, sol)))",
        "accepted": [
          "10 7"
        ],
        "unit": "9장 백트래킹·분기 한정"
      }
    ]
  },
  {
    "view": "fc-bnb",
    "title": "0-1 배낭 (분기 한정) · 코드 2문제",
    "short": "0-1 배낭 (분기 한정)",
    "guide": "9장 백트래킹·분기 한정",
    "storageKey": "justStudy.algorithm.finalcode.bnb.v1",
    "questions": [
      {
        "id": "algo-fc-bnb-1",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "150 150 0",
        "explanation": "bound = profit + (level 다음부터) 남은 물건 가치 전부. weight가 W를 넘으면 0.\n\n출력:\n150 150 0",
        "code": "nodes = 0\ndef bound(obj, W, level, weight, profit):\n    if weight > W:\n        return 0\n    pBound = profit\n    for j in range(level + 1, len(obj)):\n        pBound += obj[j][1]\n    return pBound\n\ndef knapSack_bnb(obj, W, level=0, weight=0, profit=0, maxProfit=0):\n    global nodes\n    nodes += 1\n    if level == len(obj):\n        return maxProfit\n    w, p = weight + obj[level][0], profit + obj[level][1]\n    if w <= W:\n        maxProfit = max(maxProfit, p)\n        if bound(obj, W, level, w, p) >= maxProfit:\n            maxProfit = knapSack_bnb(obj, W, level + 1, w, p, maxProfit)\n    if bound(obj, W, level, weight, profit) >= maxProfit:\n        maxProfit = knapSack_bnb(obj, W, level + 1, weight, profit, maxProfit)\n    return maxProfit\n\nobj = [(2, 40), (3, 50), (4, 60)]   # (무게, 가치)\nprint(bound(obj, 5, 0, 2, 40), bound(obj, 5, 1, 5, 90), bound(obj, 5, 1, 6, 100))",
        "accepted": [
          "150 150 0"
        ],
        "unit": "9장 백트래킹·분기 한정"
      },
      {
        "id": "algo-fc-bnb-2",
        "kind": "code",
        "prompt": "다음 코드의 실행 결과를 쓰시오.",
        "answer": "90 7",
        "explanation": "넣는 가지 → 안 넣는 가지 순서. 넣으면 maxProfit을 먼저 갱신하고 bound가 maxProfit보다 작으면 내려가지 않음. 최대 가치는 물건 1 + 2 = 90.\n\n출력:\n90 7",
        "code": "nodes = 0\ndef bound(obj, W, level, weight, profit):\n    if weight > W:\n        return 0\n    pBound = profit\n    for j in range(level + 1, len(obj)):\n        pBound += obj[j][1]\n    return pBound\n\ndef knapSack_bnb(obj, W, level=0, weight=0, profit=0, maxProfit=0):\n    global nodes\n    nodes += 1\n    if level == len(obj):\n        return maxProfit\n    w, p = weight + obj[level][0], profit + obj[level][1]\n    if w <= W:\n        maxProfit = max(maxProfit, p)\n        if bound(obj, W, level, w, p) >= maxProfit:\n            maxProfit = knapSack_bnb(obj, W, level + 1, w, p, maxProfit)\n    if bound(obj, W, level, weight, profit) >= maxProfit:\n        maxProfit = knapSack_bnb(obj, W, level + 1, weight, profit, maxProfit)\n    return maxProfit\n\nobj = [(2, 40), (3, 50), (4, 60)]\nprint(knapSack_bnb(obj, 5), nodes)",
        "accepted": [
          "90 7"
        ],
        "unit": "9장 백트래킹·분기 한정"
      }
    ]
  }
]
