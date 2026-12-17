import type { AlgorithmMockSet } from './algorithmMockSets'

// 기말(5장 후반 ~ 10장) 학습용 예상 문제이며 실제 기출이 아닙니다.
// 정답은 scripts/algorithm-mock/final_gen.py가 문제의 코드를 실제로 실행하거나 알고리즘으로 계산했습니다. 손으로 고치지 말고 생성기를 다시 돌리세요.
// 실행: python scripts/algorithm-mock/final_gen.py src/features/algorithm/data/finalExamSets.ts
export const finalExamKinds: Record<string, string> = {"code": "코드 실행 결과", "table": "표·그래프 계산", "concept": "개념"}

export const finalExamSets: AlgorithmMockSet[] = [
  {
    "view": "final1",
    "title": "기말 모의고사 1회 · 과제·특강 입력",
    "short": "1회 기본",
    "guide": "과제·2차 퀴즈 특강의 입력 그대로 · 코드 8 · 표 5 · 개념 3",
    "storageKey": "justStudy.algorithm.final1.v1",
    "questions": [
      {
        "id": "algo-final1-1",
        "kind": "code",
        "unit": "5장 트리·분할 정복",
        "prompt": "다음 코드의 실행 결과(3줄)를 쓰시오.",
        "answer": "7 3 9 1 6 5 2 4 8\n9 3 6 1 7 2 4 5 8\n9 6 1 3 4 2 8 5 7",
        "explanation": "전위 = 루트→왼쪽→오른쪽, 중위 = 왼쪽→루트→오른쪽, 후위 = 왼쪽→오른쪽→루트. 2차 퀴즈 특강의 트리와 같습니다.\n7 3 9 1 6 5 2 4 8\n9 3 6 1 7 2 4 5 8\n9 6 1 3 4 2 8 5 7",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef preorder(n):\n    if n is not None:\n        print(n.data, end=' ')\n        preorder(n.left)\n        preorder(n.right)\n\ndef inorder(n):\n    if n is not None:\n        inorder(n.left)\n        print(n.data, end=' ')\n        inorder(n.right)\n\ndef postorder(n):\n    if n is not None:\n        postorder(n.left)\n        postorder(n.right)\n        print(n.data, end=' ')\n\nroot = TNode(7, TNode(3, TNode(9), TNode(1, TNode(6))),\n               TNode(5, TNode(2, None, TNode(4)), TNode(8)))\npreorder(root); print()\ninorder(root); print()\npostorder(root)",
        "accepted": [
          "7 3 9 1 6 5 2 4 8\n9 3 6 1 7 2 4 5 8\n9 6 1 3 4 2 8 5 7"
        ]
      },
      {
        "id": "algo-final1-2",
        "kind": "code",
        "unit": "5장 트리·분할 정복",
        "prompt": "위 트리(root)에서 다음 코드의 출력은?",
        "answer": "트리의 높이 = 4",
        "explanation": "빈 트리(None)는 0, 그 외에는 max(왼쪽 높이, 오른쪽 높이) + 1. 가장 긴 경로 7→3→1→6 이 4층이라 높이는 4입니다. 출력: 트리의 높이 = 4",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef preorder(n):\n    if n is not None:\n        print(n.data, end=' ')\n        preorder(n.left)\n        preorder(n.right)\n\ndef inorder(n):\n    if n is not None:\n        inorder(n.left)\n        print(n.data, end=' ')\n        inorder(n.right)\n\ndef postorder(n):\n    if n is not None:\n        postorder(n.left)\n        postorder(n.right)\n        print(n.data, end=' ')\ndef calc_height(root):\n    if root is None:\n        return 0\n    hLeft = calc_height(root.left)\n    hRight = calc_height(root.right)\n    return max(hLeft, hRight) + 1\n\nroot = TNode(7, TNode(3, TNode(9), TNode(1, TNode(6))),\n               TNode(5, TNode(2, None, TNode(4)), TNode(8)))\nprint(\"트리의 높이 =\", calc_height(root))",
        "accepted": [
          "트리의 높이 = 4"
        ]
      },
      {
        "id": "algo-final1-3",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "다음 카운팅 정렬 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "count : [0, 2, 4, 4, 5, 6, 6, 7]\n[1, 1, 2, 2, 4, 5, 7]",
        "explanation": "① 빈도 세기 → ② 앞에서부터 누적합: count[v] = v 이하 값의 개수 = v가 들어갈 마지막 자리 번호(1부터). ③ count[A[i]]-1 자리에 넣고 1 감소.\ncount : [0, 2, 4, 4, 5, 6, 6, 7]\n[1, 1, 2, 2, 4, 5, 7]",
        "code": "def counting_sort(A, MAX_VAL):\n    output = [0] * len(A)\n    count = [0] * MAX_VAL\n    for i in A:\n        count[i] += 1\n    for i in range(1, MAX_VAL):\n        count[i] += count[i - 1]\n    print(\"count :\", count)\n    for i in range(len(A)):\n        output[count[A[i]] - 1] = A[i]\n        count[A[i]] -= 1\n    return output\n\nA = [1, 4, 1, 2, 7, 5, 2]\nprint(counting_sort(A, 8))",
        "accepted": [
          "count : [0, 2, 4, 4, 5, 6, 6, 7]\n[1, 1, 2, 2, 4, 5, 7]"
        ]
      },
      {
        "id": "algo-final1-4",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "다음 코드의 출력은?",
        "answer": "10",
        "explanation": "시프트표: A=2, N=1, B=5, 그 외=6. i=5에서 T[5]=M(그 외) → +6 → i=11, T[11]=A → +2 → i=13, +2 → i=15에서 6글자 일치. 시작 위치 = 15-6+1 = 10",
        "code": "def shift_table(pat):\n    m = len(pat)\n    tbl = [m] * 128\n    for i in range(m - 1):\n        tbl[ord(pat[i])] = m - 1 - i\n    return tbl\n\ndef search_horspool(T, P):\n    m, n = len(P), len(T)\n    t = shift_table(P)\n    i = m - 1                      # 패턴 맨 끝 칸이 놓인 텍스트 위치\n    while i <= n - 1:\n        k = 0\n        while k <= m - 1 and P[m - 1 - k] == T[i - k]:\n            k += 1\n        if k == m:\n            return i - m + 1\n        i += t[ord(T[i])]\n    return -1\n\nprint(search_horspool(\"APPLEMANGOBANANAGRAPE\", \"BANANA\"))",
        "accepted": [
          "10"
        ]
      },
      {
        "id": "algo-final1-5",
        "kind": "code",
        "unit": "7장 동적 계획법",
        "prompt": "다음 코드의 출력은?",
        "answer": "20 39",
        "explanation": "분할 정복은 같은 C(i, j)를 여러 번 다시 계산합니다. 호출 수 = 2·C(n,k) − 1 = 2·20 − 1 = 39. 출력: 20 39",
        "code": "cnt = 0\ndef bino_coef_dc(n, k):\n    global cnt\n    cnt += 1\n    if k == 0 or k == n:\n        return 1\n    return bino_coef_dc(n-1, k-1) + bino_coef_dc(n-1, k)\n\nprint(bino_coef_dc(6, 3), cnt)",
        "accepted": [
          "20 39"
        ]
      },
      {
        "id": "algo-final1-6",
        "kind": "code",
        "unit": "7장 동적 계획법",
        "prompt": "다음 LCS 코드의 출력(2줄)은?",
        "answer": "4\nE OR",
        "explanation": "12주차 과제와 같은 입력입니다. 같은 문자면 대각선+1, 다르면 max(위, 왼쪽). 오른쪽 아래에서 역추적하면 \"E OR\"(공백 포함). 출력:\n4\nE OR",
        "code": "def lcs_dp(X, Y):\n    m, n = len(X), len(Y)\n    L = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if X[i-1] == Y[j-1]:\n                L[i][j] = L[i-1][j-1] + 1\n            else:\n                L[i][j] = max(L[i-1][j], L[i][j-1])\n    i, j, s = m, n, \"\"\n    while i > 0 and j > 0:\n        v = L[i][j]\n        if v > L[i][j-1] and v > L[i-1][j] and v > L[i-1][j-1]:\n            s = X[i-1] + s; i -= 1; j -= 1\n        elif v == L[i][j-1] and v > L[i-1][j]:\n            j -= 1\n        else:\n            i -= 1\n    print(L[m][n])\n    print(s)\n\nlcs_dp(\"GAME OVER\", \"HELLO WORLD\")",
        "accepted": [
          "4\nE OR"
        ]
      },
      {
        "id": "algo-final1-7",
        "kind": "code",
        "unit": "8장 탐욕적 기법",
        "prompt": "다음 코드의 출력은?",
        "answer": "[1, 0, 1, 3, 0, 0]",
        "explanation": "큰 동전부터 최대한 사용: 500×1 → 80, 100×0, 50×1 → 30, 10×3 → 0. 출력: [1, 0, 1, 3, 0, 0]",
        "code": "def min_coins_greedy(coins, V):\n    count = []\n    for c in coins:\n        cnt = V // c\n        count.append(cnt)\n        V -= cnt * c\n    return count\n\nprint(min_coins_greedy([500, 100, 50, 10, 5, 1], 580))",
        "accepted": [
          "[1, 0, 1, 3, 0, 0]"
        ]
      },
      {
        "id": "algo-final1-8",
        "kind": "code",
        "unit": "9장 백트래킹·분기 한정",
        "prompt": "다음 부분집합 합 코드의 출력(2줄)은?",
        "answer": "[3, 4, 2]\n[4, 5]",
        "explanation": "14주차 과제 입력. 앞에서부터 넣어 보다가 합이 M을 넘으면 되돌아갑니다(가지치기). 찾는 순서대로 출력:\n[3, 4, 2]\n[4, 5]",
        "code": "def DFS(S, M, level, sol):\n    if sum(sol) == M:\n        print(sol)\n        return\n    if sum(sol) > M:\n        return\n    for i in range(level, len(S)):\n        sol.append(S[i])\n        DFS(S, M, i + 1, sol)\n        sol.pop()\n\nDFS([3, 34, 4, 12, 5, 2], 9, 0, [])",
        "accepted": [
          "[3, 4, 2]\n[4, 5]"
        ]
      },
      {
        "id": "algo-final1-9",
        "kind": "table",
        "unit": "6장 시간-공간",
        "prompt": "배열 A = [6, 2, 1, 4, 0, 6, 3, 2, 5, 1]를 카운팅 정렬할 때 (1) 누적합 배열과 (2) 최종 정렬 결과를 쓰시오.",
        "answer": "(1) 누적합: [1, 3, 5, 6, 7, 8, 10]\n(2) 정렬 결과: [0, 1, 1, 2, 2, 3, 4, 5, 6, 6]",
        "explanation": "값 0~6의 빈도 [1, 2, 2, 1, 1, 1, 2] → 앞에서부터 더하면 누적합. 누적합의 마지막 값은 원소 개수 10와 같아야 합니다. (2차 퀴즈 특강 1번)"
      },
      {
        "id": "algo-final1-10",
        "kind": "table",
        "unit": "6장 시간-공간",
        "prompt": "호스풀 알고리즘으로 T = \"DBACABCABACAD\"에서 P = \"CABACA\"를 찾는다. (첫 인덱스 0, 패턴에 없는 문자의 시프트 = 패턴 길이) (1) A, B, C, D의 시프트 값 (2) 패턴 시작 인덱스가 이동하는 과정을 쓰시오.",
        "answer": "(1) A=2, B=3, C=1, D=6\n(2) 0 → 3 → 6 (인덱스 6에서 발견)",
        "explanation": "시프트 = m−1−(마지막 문자를 뺀 패턴에서 그 문자가 나오는 가장 오른쪽 인덱스). 오른쪽 끝부터 비교하고, 불일치하면 패턴 맨 끝에 놓인 텍스트 문자의 시프트만큼 이동합니다. (2차 퀴즈 특강 4번)"
      },
      {
        "id": "algo-final1-11",
        "kind": "table",
        "unit": "7장 동적 계획법",
        "prompt": "용량 7인 배낭, 물건 (무게, 가치) = 1:(2, 3), 2:(3, 9), 3:(5, 5). 각 물건은 한 번만 선택할 수 있다. 동적 계획법 표를 채우고 (1) 최대 가치 (2) 선택한 물건 번호를 쓰시오.",
        "answer": "1번까지: [0, 0, 3, 3, 3, 3, 3, 3]\n2번까지: [0, 0, 3, 9, 9, 12, 12, 12]\n3번까지: [0, 0, 3, 9, 9, 12, 12, 12]\n(1) 최대 가치: 12\n(2) 선택한 물건: 1, 2번",
        "explanation": "A[i][w] = max(A[i−1][w], 가치ᵢ + A[i−1][w−무게ᵢ]) (무게ᵢ ≤ w일 때). 오른쪽 아래에서 값이 윗줄과 다르면 그 물건을 넣은 것입니다. (2차 퀴즈 특강 5번)"
      },
      {
        "id": "algo-final1-12",
        "kind": "table",
        "unit": "8장 탐욕적 기법",
        "prompt": "간선 AB=29, AF=10, BC=16, BG=15, CD=12, DG=18, DE=22, EG=25, EF=27 인 그래프에서 A부터 Prim 알고리즘을 수행할 때 정점 선택 순서와 MST 총 비용을 쓰시오.",
        "answer": "순서: A → F → E → D → C → B → G\n총 비용: 102",
        "explanation": "트리에 붙은 간선 중 가장 가벼운 것으로 이어지는 정점을 하나씩 추가합니다. dist[] = 트리까지의 최소 간선 가중치. (13주차 과제)",
        "accepted": [
          "AFEDCBG 102"
        ]
      },
      {
        "id": "algo-final1-13",
        "kind": "table",
        "unit": "8장 탐욕적 기법",
        "prompt": "방향 그래프 0→1(11), 0→2(9), 0→4(3), 1→4(6), 1→6(30), 2→4(19), 2→5(12), 3→6(21), 4→2(4), 4→3(16), 4→5(21), 4→6(44), 5→6(18)에서 정점 0부터 Dijkstra를 수행한다. (1) 최단거리가 확정되는 순서 (2) 최종 dist (3) 0→6 최단 경로를 쓰시오. (거리가 같으면 번호가 작은 정점 먼저)",
        "answer": "(1) 0 → 4 → 2 → 1 → 3 → 5 → 6\n(2) [0, 11, 7, 19, 3, 19, 37]\n(3) 0 → 4 → 2 → 5 → 6 (거리 37)",
        "explanation": "미확정 정점 중 dist가 가장 작은 정점을 확정하고, 그 정점을 거쳐 가는 경로가 더 짧으면 갱신합니다. 3과 5가 19로 같을 때 3을 먼저 확정합니다. (13주차 과제)"
      },
      {
        "id": "algo-final1-14",
        "kind": "concept",
        "unit": "10장 NP-완전",
        "prompt": "P와 NP에 대한 설명으로 옳은 것은?",
        "answer": "P ⊆ NP 이고, P = NP 인지는 아직 모른다",
        "explanation": "P는 다항 시간에 풀 수 있는 결정 문제, NP는 주어진 해(증거)를 다항 시간에 검증할 수 있는 결정 문제입니다. P에 속하면 검증도 다항 시간이므로 P ⊆ NP. P = NP인지는 아직 증명되지 않았습니다.",
        "options": [
          "NP는 다항 시간에 풀 수 없다고 증명된 문제들이다",
          "P ⊆ NP 이고, P = NP 인지는 아직 모른다",
          "NP-완전 문제는 모두 P에 속한다",
          "P와 NP는 서로 겹치지 않는다"
        ],
        "correct": 1
      },
      {
        "id": "algo-final1-15",
        "kind": "concept",
        "unit": "8장 탐욕적 기법",
        "prompt": "분할 가능한 배낭 문제는 \"무게당 가치가 큰 물건부터 넣는\" 탐욕적 기법으로 항상 최적해를 얻는다. (O / X)",
        "answer": "O",
        "explanation": "물건을 쪼갤 수 있으면 남은 용량을 효율이 가장 높은 물건으로 끝까지 채울 수 있어 항상 최적입니다. 0-1 배낭에서는 남는 용량이 생겨 최적이 아닐 수 있습니다.",
        "options": [
          "O",
          "X"
        ],
        "correct": 0
      },
      {
        "id": "algo-final1-16",
        "kind": "concept",
        "unit": "7장 동적 계획법",
        "prompt": "동적 계획법을 적용하기 위한 두 조건으로 옳은 것은?",
        "answer": "최적 부분 구조, 중복되는 부분 문제",
        "explanation": "큰 문제의 최적해에 작은 문제의 최적해가 들어 있고(최적 부분 구조), 같은 작은 문제가 여러 번 반복해서 나타날 때(중복되는 부분 문제) 표에 저장해 다시 쓰면 효율적입니다.",
        "options": [
          "최적 부분 구조, 중복되는 부분 문제",
          "탐욕적 선택 속성, 최적 부분 구조",
          "분할 가능성, 독립적인 부분 문제",
          "정렬된 입력, 유일한 해"
        ],
        "correct": 0
      }
    ]
  },
  {
    "view": "final2",
    "title": "기말 모의고사 2회 · 입력 바꿔 풀기",
    "short": "2회 응용",
    "guide": "입력을 바꾼 코드 읽기와 Floyd·LCS·허프만·Union-Find",
    "storageKey": "justStudy.algorithm.final2.v1",
    "questions": [
      {
        "id": "algo-final2-1",
        "kind": "code",
        "unit": "5장 트리·분할 정복",
        "prompt": "다음 코드의 실행 결과(3줄)를 쓰시오.",
        "answer": "A B D E G H C F I\nD B G E H A C I F\nD G H E B I F C A",
        "explanation": "자식이 하나뿐인 노드(C는 오른쪽만, F는 왼쪽만)는 비어 있는 쪽을 건너뜁니다. 중위에서 C는 왼쪽이 없으므로 C가 F 서브트리보다 먼저 나옵니다.\nA B D E G H C F I\nD B G E H A C I F\nD G H E B I F C A",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef preorder(n):\n    if n is not None:\n        print(n.data, end=' ')\n        preorder(n.left)\n        preorder(n.right)\n\ndef inorder(n):\n    if n is not None:\n        inorder(n.left)\n        print(n.data, end=' ')\n        inorder(n.right)\n\ndef postorder(n):\n    if n is not None:\n        postorder(n.left)\n        postorder(n.right)\n        print(n.data, end=' ')\n\nroot = TNode('A', TNode('B', TNode('D'), TNode('E', TNode('G'), TNode('H'))),\n               TNode('C', None, TNode('F', TNode('I'))))\npreorder(root); print()\ninorder(root); print()\npostorder(root)",
        "accepted": [
          "A B D E G H C F I\nD B G E H A C I F\nD G H E B I F C A"
        ]
      },
      {
        "id": "algo-final2-2",
        "kind": "code",
        "unit": "5장 트리·분할 정복",
        "prompt": "calc_height가 호출된 총 횟수(None으로 호출된 것 포함)와 트리의 높이를 출력한다. 출력은?",
        "answer": "19 4",
        "explanation": "노드 9개마다 1번 + 비어 있는 자식(None) 10번 = 2n+1 = 19번 호출됩니다. 높이는 A→B→E→G 또는 A→C→F→I 의 4. 출력: 19 4",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef preorder(n):\n    if n is not None:\n        print(n.data, end=' ')\n        preorder(n.left)\n        preorder(n.right)\n\ndef inorder(n):\n    if n is not None:\n        inorder(n.left)\n        print(n.data, end=' ')\n        inorder(n.right)\n\ndef postorder(n):\n    if n is not None:\n        postorder(n.left)\n        postorder(n.right)\n        print(n.data, end=' ')\ncalls = 0\ndef calc_height(root):\n    global calls\n    calls += 1\n    if root is None:\n        return 0\n    hLeft = calc_height(root.left)\n    hRight = calc_height(root.right)\n    return max(hLeft, hRight) + 1\n\nroot = TNode('A', TNode('B', TNode('D'), TNode('E', TNode('G'), TNode('H'))),\n               TNode('C', None, TNode('F', TNode('I'))))\nh = calc_height(root)\nprint(calls, h)",
        "accepted": [
          "19 4"
        ]
      },
      {
        "id": "algo-final2-3",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "다음 카운팅 정렬 코드의 실행 결과(2줄)를 쓰시오.",
        "answer": "count : [2, 3, 5, 8]\n[0, 0, 1, 2, 2, 3, 3, 3]",
        "explanation": "빈도 [2, 1, 2, 3] → 누적합 [2, 3, 5, 8]. 마지막 값 8 = 원소 개수.\ncount : [2, 3, 5, 8]\n[0, 0, 1, 2, 2, 3, 3, 3]",
        "code": "def counting_sort(A, MAX_VAL):\n    output = [0] * len(A)\n    count = [0] * MAX_VAL\n    for i in A:\n        count[i] += 1\n    for i in range(1, MAX_VAL):\n        count[i] += count[i - 1]\n    print(\"count :\", count)\n    for i in range(len(A)):\n        output[count[A[i]] - 1] = A[i]\n        count[A[i]] -= 1\n    return output\n\nA = [3, 0, 2, 3, 1, 0, 2, 3]\nprint(counting_sort(A, 4))",
        "accepted": [
          "count : [2, 3, 5, 8]\n[0, 0, 1, 2, 2, 3, 3, 3]"
        ]
      },
      {
        "id": "algo-final2-4",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "다음 코드의 출력(2줄)은?",
        "answer": "1 6 2 8\n5",
        "explanation": "마지막 문자를 뺀 \"GCAGAGA\"에서 가장 오른쪽 위치로 시프트를 구합니다: A=1(인덱스 6), C=6(인덱스 1), G=2(인덱스 5), T=8(패턴에 없음 → m). 출력:\n1 6 2 8\n5",
        "code": "def shift_table(pat):\n    m = len(pat)\n    tbl = [m] * 128\n    for i in range(m - 1):\n        tbl[ord(pat[i])] = m - 1 - i\n    return tbl\n\ndef search_horspool(T, P):\n    m, n = len(P), len(T)\n    t = shift_table(P)\n    i = m - 1                      # 패턴 맨 끝 칸이 놓인 텍스트 위치\n    while i <= n - 1:\n        k = 0\n        while k <= m - 1 and P[m - 1 - k] == T[i - k]:\n            k += 1\n        if k == m:\n            return i - m + 1\n        i += t[ord(T[i])]\n    return -1\n\nt = shift_table(\"GCAGAGAG\")\nprint(t[ord(\"A\")], t[ord(\"C\")], t[ord(\"G\")], t[ord(\"T\")])\nprint(search_horspool(\"GCATCGCAGAGAGTATACAGTACG\", \"GCAGAGAG\"))",
        "accepted": [
          "1 6 2 8\n5"
        ]
      },
      {
        "id": "algo-final2-5",
        "kind": "code",
        "unit": "7장 동적 계획법",
        "prompt": "다음 코드의 출력은?",
        "answer": "21 15",
        "explanation": "메모이제이션은 각 mem[k]를 한 번만 계산합니다. fib(n−2) 호출은 이미 저장된 값을 바로 돌려주므로 호출 수는 2n−1 = 15. 분할 정복이면 67번입니다. 출력: 21 15",
        "code": "cnt = 0\ndef fib_dp_mem(n):\n    global cnt\n    cnt += 1\n    if mem[n] is None:\n        if n < 2:\n            mem[n] = n\n        else:\n            mem[n] = fib_dp_mem(n - 1) + fib_dp_mem(n - 2)\n    return mem[n]\n\nn = 8\nmem = [None] * (n + 1)\nprint(fib_dp_mem(n), cnt)",
        "accepted": [
          "21 15"
        ]
      },
      {
        "id": "algo-final2-6",
        "kind": "code",
        "unit": "7장 동적 계획법",
        "prompt": "같은 거스름돈 문제를 탐욕과 동적 계획법으로 풀었다. 출력(2줄)은?",
        "answer": "3\n2",
        "explanation": "탐욕: 9 + 1 + 1 = 3개. DP: C[v] = min(C[v−c] + 1) → 5 + 6 = 2개. 동전이 서로 배수가 아니면 탐욕이 최적을 보장하지 않습니다.\n3\n2",
        "code": "def greedy(coins, V):\n    cnt = 0\n    for c in sorted(coins, reverse=True):\n        cnt += V // c\n        V %= c\n    return cnt\n\ndef coin_dp(coins, V):\n    INF = float(\"inf\")\n    C = [0] + [INF] * V\n    for v in range(1, V + 1):\n        for c in coins:\n            if c <= v and C[v - c] + 1 < C[v]:\n                C[v] = C[v - c] + 1\n    return C[V]\n\ncoins = [1, 5, 6, 9]\nprint(greedy(coins, 11))\nprint(coin_dp(coins, 11))",
        "accepted": [
          "3\n2"
        ]
      },
      {
        "id": "algo-final2-7",
        "kind": "code",
        "unit": "9장 백트래킹·분기 한정",
        "prompt": "다음 코드의 출력은?",
        "answer": "4 2\n5 10\n6 4",
        "explanation": "퀸은 위쪽 행부터 한 줄에 하나씩 놓고, 같은 열·왼쪽 위·오른쪽 위 대각선만 검사합니다. 해의 개수는 N=4: 2, N=5: 10, N=6: 4 — N이 커진다고 항상 늘지 않습니다.\n4 2\n5 10\n6 4",
        "code": "def isSafe(board, x, y):\n    for i in range(y):\n        if board[i][x] == 1: return False\n    i, j = y - 1, x - 1\n    while i >= 0 and j >= 0:\n        if board[i][j] == 1: return False\n        i, j = i - 1, j - 1\n    i, j = y - 1, x + 1\n    while i >= 0 and j < len(board):\n        if board[i][j] == 1: return False\n        i, j = i - 1, j + 1\n    return True\n\ncount = 0\ndef solve(board, y):\n    global count\n    if y == len(board):\n        count += 1\n        return\n    for x in range(len(board)):\n        if isSafe(board, x, y):\n            board[y][x] = 1\n            solve(board, y + 1)\n            board[y][x] = 0\n\nfor N in [4, 5, 6]:\n    count = 0\n    solve([[0] * N for _ in range(N)], 0)\n    print(N, count)",
        "accepted": [
          "4 2\n5 10\n6 4"
        ]
      },
      {
        "id": "algo-final2-8",
        "kind": "code",
        "unit": "9장 백트래킹·분기 한정",
        "prompt": "다음 순열 생성 코드는 모두 몇 줄을 출력하고, 그중 4번째 줄은 무엇인가?",
        "answer": "24줄, 4번째 줄: [1, 3, 4, 2]",
        "explanation": "백트래킹: 사용하지 않은 원소를 앞에서부터 고르고, 재귀가 끝나면 선택을 취소합니다. 4! = 24줄, 출력 순서 [1, 2, 3, 4], [1, 2, 4, 3], [1, 3, 2, 4], [1, 3, 4, 2], …",
        "code": "def perm(data, sol, used):\n    if len(sol) == len(data):\n        print(sol)\n        return\n    for i in range(len(data)):\n        if not used[i]:\n            sol.append(data[i]); used[i] = True\n            perm(data, sol, used)\n            sol.pop(); used[i] = False\n\nperm([1, 2, 3, 4], [], [False] * 4)",
        "accepted": [
          "24 [1, 3, 4, 2]",
          "24, [1, 3, 4, 2]",
          "24줄 [1, 3, 4, 2]"
        ]
      },
      {
        "id": "algo-final2-9",
        "kind": "table",
        "unit": "5장 트리·분할 정복",
        "prompt": "강의 길이(분)가 순서대로 [2, 3, 5, 7, 4, 6, 1, 8, 3]이다. 순서를 바꾸거나 강의를 나눌 수 없을 때, 같은 크기의 블루레이 3장 이하에 모두 담기 위한 블루레이 한 장의 최소 크기는?",
        "answer": "17",
        "explanation": "크기를 정해 놓고 앞에서부터 채워 몇 장이 필요한지 셉니다. 가능한 크기의 범위는 [가장 긴 강의 8, 전체 합 39]이고, 이 범위를 이분 탐색합니다.\nlo=8, hi=39, mid=23 → 2장 필요 → 가능, 더 작게\nlo=8, hi=22, mid=15 → 4장 필요 → 불가능, 더 크게\nlo=16, hi=22, mid=19 → 3장 필요 → 가능, 더 작게\nlo=16, hi=18, mid=17 → 3장 필요 → 가능, 더 작게\nlo=16, hi=16, mid=16 → 4장 필요 → 불가능, 더 크게",
        "accepted": [
          "17",
          "17분"
        ]
      },
      {
        "id": "algo-final2-10",
        "kind": "table",
        "unit": "7장 동적 계획법",
        "prompt": "정점 0~3의 방향 그래프 인접 행렬이 [[0, 3, ∞, 7], [8, 0, 2, ∞], [5, ∞, 0, 1], [2, ∞, ∞, 0]] 이다. Floyd-Warshall로 구한 최종 최단거리 행렬을 쓰시오.",
        "answer": "[0, 3, 5, 6]\n[5, 0, 2, 3]\n[3, 6, 0, 1]\n[2, 5, 7, 0]",
        "explanation": "k = 0, 1, 2, 3 순서로 \"k를 거쳐 가는 경로 D[i][k] + D[k][j]가 더 짧으면 갱신\"합니다. 예: 1→3은 1→2→3 = 2 + 1 = 3, 3→1은 3→0→1 = 2 + 3 = 5. 시간 복잡도 O(n³)."
      },
      {
        "id": "algo-final2-11",
        "kind": "table",
        "unit": "7장 동적 계획법",
        "prompt": "X = \"ABCBDAB\"(행), Y = \"BDCABA\"(열)의 LCS 표를 채울 때 (1) LCS 길이 (2) 12주차 과제의 역추적 규칙(↖: 세 방향보다 모두 클 때, ←: 왼쪽과 같고 위보다 클 때, 그 외 ↑)으로 얻는 LCS 문자열을 쓰시오.",
        "answer": "(1) 4\n(2) BCBA",
        "explanation": "같은 문자면 L[i−1][j−1] + 1, 다르면 max(위, 왼쪽). 마지막 행: [0, 1, 2, 2, 3, 4, 4]",
        "accepted": [
          "4 BCBA",
          "4, BCBA"
        ]
      },
      {
        "id": "algo-final2-12",
        "kind": "table",
        "unit": "8장 탐욕적 기법",
        "prompt": "문자 빈도 A:5, B:9, C:12, D:13, E:16, F:45로 허프만 코드를 만들 때 (1) F의 코드 길이 (2) 전체 인코딩 비트 수(빈도 × 코드 길이의 합)를 쓰시오.",
        "answer": "(1) 1비트\n(2) 224비트",
        "explanation": "빈도가 가장 작은 두 노드를 합치는 과정을 반복: 5+9=14, 12+13=25, 14+16=30, 25+30=55, 45+55=100. 코드 길이 = 트리 깊이 → A:4, B:4, C:3, D:3, E:3, F:1",
        "accepted": [
          "1 224",
          "1, 224"
        ]
      },
      {
        "id": "algo-final2-13",
        "kind": "table",
        "unit": "8장 탐욕적 기법",
        "prompt": "노드 1~6, parent[i] = i 로 시작해 union(2,4), union(1,2), union(5,6), union(3,5), union(4,6)을 차례로 수행한다. (find는 경로 압축, union은 대표 번호가 작은 쪽이 부모) 각 union 직후 parent[1..6]을 쓰시오.",
        "answer": "union(2, 4) → [1, 2, 3, 2, 5, 6]\nunion(1, 2) → [1, 1, 3, 2, 5, 6]\nunion(5, 6) → [1, 1, 3, 2, 5, 5]\nunion(3, 5) → [1, 1, 3, 2, 3, 5]\nunion(4, 6) → [1, 1, 1, 1, 3, 3]",
        "explanation": "마지막 union(4,6)에서 find(4) = 1, find(6) = 3 → 1 < 3 이므로 parent[3] = 1. find(6) 과정에서 경로 압축으로 parent[6]이 대표 3으로 바뀝니다."
      },
      {
        "id": "algo-final2-14",
        "kind": "concept",
        "unit": "10장 NP-완전",
        "prompt": "NP-완전 문제 중 하나라도 다항 시간 알고리즘이 발견되면 P = NP 이다. (O / X)",
        "answer": "O",
        "explanation": "NP의 모든 문제는 NP-완전 문제로 다항 시간에 환원됩니다. 그러므로 NP-완전 문제 하나를 다항 시간에 풀면 모든 NP 문제를 다항 시간에 풀 수 있어 P = NP가 됩니다.",
        "options": [
          "O",
          "X"
        ],
        "correct": 0
      },
      {
        "id": "algo-final2-15",
        "kind": "concept",
        "unit": "10장 NP-완전",
        "prompt": "다음 중 다항 시간 알고리즘이 알려져 있어 NP-완전으로 분류하지 않는 문제는?",
        "answer": "최소 신장 트리 문제",
        "explanation": "최소 신장 트리는 Prim·Kruskal로 다항 시간에 풉니다. 외판원(결정 문제), 부분집합 합, 해밀턴 사이클은 대표적인 NP-완전 문제입니다.",
        "options": [
          "외판원 문제(결정 버전)",
          "부분집합 합 문제",
          "최소 신장 트리 문제",
          "해밀턴 사이클 문제"
        ],
        "correct": 2
      },
      {
        "id": "algo-final2-16",
        "kind": "concept",
        "unit": "9장 백트래킹·분기 한정",
        "prompt": "백트래킹과 분기 한정에 대한 설명으로 옳지 않은 것은?",
        "answer": "가지치기를 하면 최악의 경우에도 다항 시간이 보장된다",
        "explanation": "분기 한정은 주로 최적화 문제에서 한계값(bound)으로 더 좋은 해가 나올 수 없는 서브트리를 잘라냅니다. 가지치기를 해도 최악의 경우 시간 복잡도는 여전히 지수 시간입니다.",
        "options": [
          "백트래킹은 상태 공간 트리를 DFS로 탐색하며 유망하지 않은 노드에서 되돌아간다",
          "분기 한정은 한계값이 현재 최고값보다 나쁘면 그 서브트리를 탐색하지 않는다",
          "가지치기를 하면 최악의 경우에도 다항 시간이 보장된다",
          "N-Queen은 백트래킹, 0-1 배낭 최적화는 분기 한정으로 풀 수 있다"
        ],
        "correct": 2
      }
    ]
  },
  {
    "view": "final3",
    "title": "기말 모의고사 3회 · 계산량 많은 문제",
    "short": "3회 고난도",
    "guide": "분기 한정·Kruskal·Prim·DP 표 등 시간이 걸리는 문제",
    "storageKey": "justStudy.algorithm.final3.v1",
    "questions": [
      {
        "id": "algo-final3-1",
        "kind": "code",
        "unit": "5장 트리·분할 정복",
        "prompt": "다음 코드의 출력(2줄)은?",
        "answer": "9 4\n7 4 5 2 8 9 6 3 1",
        "explanation": "노드 수 = 1 + 왼쪽 + 오른쪽, 단말 노드 = 자식이 없는 노드(7, 5, 8, 9). 후위 순회는 왼쪽→오른쪽→루트.\n9 4\n7 4 5 2 8 9 6 3 1",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef preorder(n):\n    if n is not None:\n        print(n.data, end=' ')\n        preorder(n.left)\n        preorder(n.right)\n\ndef inorder(n):\n    if n is not None:\n        inorder(n.left)\n        print(n.data, end=' ')\n        inorder(n.right)\n\ndef postorder(n):\n    if n is not None:\n        postorder(n.left)\n        postorder(n.right)\n        print(n.data, end=' ')\ndef count_node(n):\n    if n is None:\n        return 0\n    return 1 + count_node(n.left) + count_node(n.right)\n\ndef count_leaf(n):\n    if n is None:\n        return 0\n    if n.left is None and n.right is None:\n        return 1\n    return count_leaf(n.left) + count_leaf(n.right)\n\nroot = TNode(1, TNode(2, TNode(4, None, TNode(7)), TNode(5)),\n               TNode(3, TNode(6, TNode(8), TNode(9))))\nprint(count_node(root), count_leaf(root))\npostorder(root)",
        "accepted": [
          "9 4\n7 4 5 2 8 9 6 3 1"
        ]
      },
      {
        "id": "algo-final3-2",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "호스풀 탐색에서 패턴을 비교한 위치(패턴 시작 인덱스)를 모두 출력하도록 고쳤다. 출력(2줄)은?",
        "answer": "0 4 5 11 13 16\n16",
        "explanation": "시프트표(BARBE에서 가장 오른쪽): B=2, A=4, R=3, E=1, 그 외=6. 매번 패턴 맨 끝에 놓인 텍스트 문자로 이동량을 정합니다.\n0 4 5 11 13 16\n16",
        "code": "def shift_table(pat):\n    m = len(pat)\n    tbl = [m] * 128\n    for i in range(m - 1):\n        tbl[ord(pat[i])] = m - 1 - i\n    return tbl\n\ndef search_horspool(T, P):\n    m, n = len(P), len(T)\n    t = shift_table(P)\n    i = m - 1                      # 패턴 맨 끝 칸이 놓인 텍스트 위치\n    while i <= n - 1:\n        print(i - m + 1, end=\" \")\n        k = 0\n        while k <= m - 1 and P[m - 1 - k] == T[i - k]:\n            k += 1\n        if k == m:\n            return i - m + 1\n        i += t[ord(T[i])]\n    return -1\n\nr = search_horspool(\"JIM SAW ME IN A BARBERSHOP\", \"BARBER\")\nprint()\nprint(r)",
        "accepted": [
          "0 4 5 11 13 16\n16"
        ]
      },
      {
        "id": "algo-final3-3",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "카운팅 정렬에서 원소를 모두 배치한 뒤 count 배열을 출력하도록 했다. 출력(3줄)은?",
        "answer": "count : [2, 2, 4, 7, 7, 8]\nafter : [0, 2, 2, 4, 7, 7]\n[0, 0, 2, 2, 3, 3, 3, 5]",
        "explanation": "배치할 때마다 count[A[i]]를 1씩 줄이므로, 모두 배치한 뒤 count[v]는 \"v가 처음 놓인 자리 번호(0부터)\"가 됩니다. 출력:\ncount : [2, 2, 4, 7, 7, 8]\nafter : [0, 2, 2, 4, 7, 7]\n[0, 0, 2, 2, 3, 3, 3, 5]",
        "code": "def counting_sort(A, MAX_VAL):\n    output = [0] * len(A)\n    count = [0] * MAX_VAL\n    for i in A:\n        count[i] += 1\n    for i in range(1, MAX_VAL):\n        count[i] += count[i - 1]\n    print(\"count :\", count)\n    for i in range(len(A)):\n        output[count[A[i]] - 1] = A[i]\n        count[A[i]] -= 1\n    print(\"after :\", count)\n    return output\n\nprint(counting_sort([2, 5, 3, 0, 2, 3, 0, 3], 6))",
        "accepted": [
          "count : [2, 2, 4, 7, 7, 8]\nafter : [0, 2, 2, 4, 7, 7]\n[0, 0, 2, 2, 3, 3, 3, 5]"
        ]
      },
      {
        "id": "algo-final3-4",
        "kind": "code",
        "unit": "7장 동적 계획법",
        "prompt": "다음 코드의 출력은?",
        "answer": "70 139 70",
        "explanation": "분할 정복 호출 수 = 2·C(8,4) − 1 = 2·70 − 1 = 139. DP는 표를 한 번씩만 채우므로 O(nk). 출력: 70 139 70",
        "code": "cnt = 0\ndef bino_coef_dc(n, k):\n    global cnt\n    cnt += 1\n    if k == 0 or k == n:\n        return 1\n    return bino_coef_dc(n-1, k-1) + bino_coef_dc(n-1, k)\n\ndef bino_coef_dp(n, k):\n    C = [[0] * (k + 1) for _ in range(n + 1)]\n    for i in range(n + 1):\n        for j in range(min(i, k) + 1):\n            C[i][j] = 1 if j == 0 or j == i else C[i-1][j-1] + C[i-1][j]\n    return C[n][k]\n\nprint(bino_coef_dc(8, 4), cnt, bino_coef_dp(8, 4))",
        "accepted": [
          "70 139 70"
        ]
      },
      {
        "id": "algo-final3-5",
        "kind": "code",
        "unit": "7장 동적 계획법",
        "prompt": "다음 코드의 출력은?",
        "answer": "40\n22",
        "explanation": "W=11: 물건3 + 물건4 (5 + 6kg) → 18 + 22 = 40. W=6: 물건4 하나(22)가 물건1 + 물건3(1 + 5kg → 19)보다 큽니다. 출력:\n40\n22",
        "code": "def knapsack_dp(W, wt, val, n):\n    A = [[0] * (W + 1) for _ in range(n + 1)]\n    for i in range(1, n + 1):\n        for w in range(1, W + 1):\n            if wt[i-1] > w:\n                A[i][w] = A[i-1][w]\n            else:\n                A[i][w] = max(val[i-1] + A[i-1][w-wt[i-1]], A[i-1][w])\n    return A[n][W]\n\nval = [1, 6, 18, 22, 28]\nwt = [1, 2, 5, 6, 7]\nprint(knapsack_dp(11, wt, val, 5))\nprint(knapsack_dp(6, wt, val, 5))",
        "accepted": [
          "40\n22"
        ]
      },
      {
        "id": "algo-final3-6",
        "kind": "code",
        "unit": "8장 탐욕적 기법",
        "prompt": "다음 Dijkstra 코드의 출력(2줄)은?",
        "answer": "[0, 3, 1, 4, 7]\n[0, 2, 0, 1, 3]",
        "explanation": "path[w]는 w 바로 앞 정점. 0→2(1)→1(3)→3(4)→4(7). path를 거꾸로 따라가면 4 ← 3 ← 1 ← 2 ← 0.\n[0, 3, 1, 4, 7]\n[0, 2, 0, 1, 3]",
        "code": "INF = 9999\ndef dijkstra(adj, start):\n    n = len(adj)\n    dist = list(adj[start]); dist[start] = 0\n    path = [start] * n\n    found = [False] * n; found[start] = True\n    for _ in range(n - 1):\n        u, best = -1, INF\n        for v in range(n):\n            if not found[v] and dist[v] < best:\n                u, best = v, dist[v]\n        found[u] = True\n        for w in range(n):\n            if not found[w] and dist[u] + adj[u][w] < dist[w]:\n                dist[w] = dist[u] + adj[u][w]\n                path[w] = u\n    return dist, path\n\nadj = [[0, 4, 1, INF, INF],\n       [4, 0, 2, 1, INF],\n       [1, 2, 0, 5, 8],\n       [INF, 1, 5, 0, 3],\n       [INF, INF, 8, 3, 0]]\ndist, path = dijkstra(adj, 0)\nprint(dist)\nprint(path)",
        "accepted": [
          "[0, 3, 1, 4, 7]\n[0, 2, 0, 1, 3]"
        ]
      },
      {
        "id": "algo-final3-7",
        "kind": "code",
        "unit": "9장 백트래킹·분기 한정",
        "prompt": "다음 분기 한정 0-1 배낭 코드의 출력(2줄)은?",
        "answer": "65\n7",
        "explanation": "14주차 knapSack_bnb와 같은 규칙. 한계합(가치합 + 남은 물건 가치 전부)이 최고값보다 작으면 그 아래로 내려가지 않습니다. 최적은 무게 4+5 → 40+25 = 65. 완전 탐색 노드 31개보다 적게 방문합니다.\n65\n7",
        "code": "obj = [(4, 40), (7, 42), (5, 25), (3, 12)]   # (무게, 가치)\nW = 10\nnodes = 0\n\ndef bound(level, weight, profit):\n    if weight > W:\n        return 0\n    return profit + sum(v for _, v in obj[level + 1:])\n\ndef bnb(level=0, weight=0, profit=0, maxProfit=0):\n    global nodes\n    nodes += 1\n    if level == len(obj):\n        return maxProfit\n    w, p = weight + obj[level][0], profit + obj[level][1]\n    if w <= W:\n        maxProfit = max(maxProfit, p)\n        if bound(level, w, p) >= maxProfit:\n            maxProfit = bnb(level + 1, w, p, maxProfit)\n    if bound(level, weight, profit) >= maxProfit:\n        maxProfit = bnb(level + 1, weight, profit, maxProfit)\n    return maxProfit\n\nprint(bnb())\nprint(nodes)",
        "accepted": [
          "65\n7"
        ]
      },
      {
        "id": "algo-final3-8",
        "kind": "code",
        "unit": "9장 백트래킹·분기 한정",
        "prompt": "다음 부분집합 합 코드의 출력은?",
        "answer": "[1, 3, 5]\n[3, 6]\n[4, 5]",
        "explanation": "앞의 원소부터 넣어 보다가 합이 9가 되면 출력, 넘으면 되돌아갑니다. 합이 9인 부분집합을 찾은 순서대로:\n[1, 3, 5]\n[3, 6]\n[4, 5]",
        "code": "def DFS(S, M, level, sol):\n    if sum(sol) == M:\n        print(sol)\n        return\n    if sum(sol) > M:\n        return\n    for i in range(level, len(S)):\n        sol.append(S[i])\n        DFS(S, M, i + 1, sol)\n        sol.pop()\n\nDFS([1, 3, 4, 5, 6], 9, 0, [])",
        "accepted": [
          "[1, 3, 5]\n[3, 6]\n[4, 5]"
        ]
      },
      {
        "id": "algo-final3-9",
        "kind": "table",
        "unit": "8장 탐욕적 기법",
        "prompt": "간선 AB=6, AC=1, AD=5, BC=5, BE=3, CD=5, CE=6, CF=4, DF=2, EF=6 에 Kruskal을 적용한다. 가중치 오름차순(같으면 간선 이름순)으로 정렬해 각 간선의 선택(O)/제외(X)를 쓰고 MST 총 비용을 구하시오.",
        "answer": "AC(1)O, DF(2)O, BE(3)O, CF(4)O, AD(5)X, BC(5)O, CD(5)X, AB(6)X, CE(6)X, EF(6)X\n총 비용: 15",
        "explanation": "사이클이 생기는지는 두 끝 정점의 대표(find)가 같은지로 판단합니다. 정점 6개 → 간선 5개를 고르면 끝납니다.",
        "accepted": [
          "15"
        ]
      },
      {
        "id": "algo-final3-10",
        "kind": "table",
        "unit": "8장 탐욕적 기법",
        "prompt": "같은 그래프에서 D부터 Prim을 수행할 때 정점 선택 순서와 총 비용을 쓰시오. (dist가 같으면 알파벳이 빠른 정점 먼저)",
        "answer": "순서: D → F → C → A → B → E\n총 비용: 15",
        "explanation": "선택할 때마다 dist[] 갱신: [5, inf, 5, 0, inf, 2] / [5, inf, 4, 0, 6, 2] / [1, 5, 4, 0, 6, 2] … Kruskal과 총 비용이 같습니다(MST 비용은 유일).",
        "accepted": [
          "DFCABE 15"
        ]
      },
      {
        "id": "algo-final3-11",
        "kind": "table",
        "unit": "7장 동적 계획법",
        "prompt": "용량 11, 물건 (무게, 가치) = 1:(1,1), 2:(2,6), 3:(5,18), 4:(6,22), 5:(7,28) 의 0-1 배낭 DP 표에서 (1) 마지막 행 A[5][0..11] (2) 최대 가치 (3) 선택한 물건을 쓰시오.",
        "answer": "(1) [0, 1, 6, 7, 7, 18, 22, 28, 29, 34, 35, 40]\n(2) 40\n(3) 3, 4번",
        "explanation": "무게당 가치가 가장 큰 물건5(28/7=4)를 먼저 넣는 탐욕은 7 + 2 + 1 = 10kg → 35로 최적이 아닙니다. DP는 물건3 + 물건4 = 11kg → 40."
      },
      {
        "id": "algo-final3-12",
        "kind": "table",
        "unit": "8장 탐욕적 기법",
        "prompt": "문자 빈도 a:10, e:15, i:12, s:3, t:4, p:13, n:1로 허프만 트리를 만들 때 전체 인코딩 비트 수를 구하시오.",
        "answer": "146비트",
        "explanation": "가장 작은 두 빈도를 계속 합칩니다: 1+3=4, 4+4=8, 8+10=18, 12+13=25, 15+18=33, 25+33=58. 합친 값들의 합 = 4+8+18+25+33+58 = 전체 비트 수.",
        "accepted": [
          "146",
          "146비트"
        ]
      },
      {
        "id": "algo-final3-13",
        "kind": "table",
        "unit": "5장 트리·분할 정복",
        "prompt": "강의 길이 [9, 1, 8, 2, 7, 3, 6, 4, 5]를 순서대로 블루레이 4장 이하에 담는다. 한 장의 최소 크기와, 이분 탐색에서 처음 검사하는 mid 값을 쓰시오.",
        "answer": "최소 크기: 15\n첫 mid: 27",
        "explanation": "탐색 범위 [9, 45].\nlo=9, hi=45, mid=27 → 2장 → 가능\nlo=9, hi=26, mid=17 → 4장 → 가능\nlo=9, hi=16, mid=12 → 5장 → 불가능\nlo=13, hi=16, mid=14 → 5장 → 불가능\nlo=15, hi=16, mid=15 → 4장 → 가능",
        "accepted": [
          "15 27",
          "15, 27"
        ]
      },
      {
        "id": "algo-final3-14",
        "kind": "concept",
        "unit": "10장 NP-완전",
        "prompt": "NP-하드(NP-hard)와 NP-완전(NP-complete)의 관계로 옳은 것은?",
        "answer": "NP-완전 문제는 모두 NP-하드이지만, NP-하드 문제가 모두 NP에 속하지는 않는다",
        "explanation": "NP-완전 = NP-하드 이면서 NP에 속하는 문제. NP-하드는 모든 NP 문제가 다항 시간에 환원되기만 하면 되고 NP에 속할 필요가 없습니다(예: 정지 문제, 외판원 최적화 문제).",
        "options": [
          "NP-완전 문제는 모두 NP-하드이지만, NP-하드 문제가 모두 NP에 속하지는 않는다",
          "NP-하드 문제는 모두 NP-완전이다",
          "NP-하드는 P에 속하는 문제 중 가장 어려운 문제이다",
          "NP-완전 문제는 NP에 속하지 않는다"
        ],
        "correct": 0
      },
      {
        "id": "algo-final3-15",
        "kind": "concept",
        "unit": "10장 NP-완전",
        "prompt": "새로운 결정 문제 X가 NP-완전임을 보이는 방법으로 옳은 것은?",
        "answer": "X ∈ NP이고, 알려진 NP-완전 문제를 X로 다항 시간 환원한다",
        "explanation": "① X ∈ NP (해를 다항 시간에 검증) ② 이미 NP-완전으로 알려진 문제 Y를 X로 다항 시간 환원(Y ≤p X). 방향이 반대(X를 Y로 환원)이면 X가 Y보다 쉽다는 것만 보여 줍니다.",
        "options": [
          "X를 이미 알려진 NP-완전 문제로 다항 시간 환원한다",
          "X ∈ NP이고, 알려진 NP-완전 문제를 X로 다항 시간 환원한다",
          "X를 지수 시간에 푸는 알고리즘을 제시한다",
          "X의 입력 크기가 지수적으로 커짐을 보인다"
        ],
        "correct": 1
      },
      {
        "id": "algo-final3-16",
        "kind": "concept",
        "unit": "8장 탐욕적 기법",
        "prompt": "알고리즘과 시간 복잡도의 연결이 옳지 않은 것은? (n: 정점 또는 원소 수, e: 간선 수, k: 값의 범위)",
        "answer": "Floyd-Warshall – O(n² log n)",
        "explanation": "Floyd-Warshall은 3중 반복으로 O(n³)입니다. 인접 행렬 Prim·Dijkstra O(n²), Kruskal O(e log e), 카운팅 정렬 O(n + k), 호스풀 최악 O(mn).",
        "options": [
          "Prim(인접 행렬) – O(n²)",
          "Kruskal – O(e log e)",
          "카운팅 정렬 – O(n + k)",
          "Floyd-Warshall – O(n² log n)"
        ],
        "correct": 3
      }
    ]
  },
  {
    "view": "final4",
    "title": "기말 모의고사 4회 · 9~14주차 과제 코드",
    "short": "4회 과제",
    "guide": "1~3회에 없던 과제: 최근접 쌍·기수 정렬·알파벳 카운팅·Prim·Kruskal·Dijkstra 코드 그대로·미로·칠하기",
    "storageKey": "justStudy.algorithm.final4.v1",
    "questions": [
      {
        "id": "algo-final4-1",
        "kind": "code",
        "unit": "5장 트리·분할 정복",
        "prompt": "9주차 과제 1·2의 트리(A~J)다. 다음 코드의 실행 결과(4줄)를 쓰시오.",
        "answer": "A B D H I E J C F G\nH D I B J E A F C G\nH I D J E B F G C A\n높이 = 4",
        "explanation": "E는 왼쪽 자식 J만 있습니다. 중위에서 J가 E보다 먼저, 후위에서 J E 순서. 가장 긴 경로 A→B→D→H(또는 I, J)가 4층이라 높이 4. 재귀는 None에서 0을 돌려주며 끝납니다.\nA B D H I E J C F G\nH D I B J E A F C G\nH I D J E B F G C A\n높이 = 4",
        "code": "class TNode:\n    def __init__(self, data, left=None, right=None):\n        self.data = data\n        self.left = left\n        self.right = right\n\ndef preorder(n):\n    if n is not None:\n        print(n.data, end=' ')\n        preorder(n.left)\n        preorder(n.right)\n\ndef inorder(n):\n    if n is not None:\n        inorder(n.left)\n        print(n.data, end=' ')\n        inorder(n.right)\n\ndef postorder(n):\n    if n is not None:\n        postorder(n.left)\n        postorder(n.right)\n        print(n.data, end=' ')\ndef calc_height(root):\n    if root is None:\n        return 0\n    hLeft = calc_height(root.left)\n    hRight = calc_height(root.right)\n    return max(hLeft, hRight) + 1\n\nroot = TNode('A', TNode('B', TNode('D', TNode('H'), TNode('I')), TNode('E', TNode('J'))),\n               TNode('C', TNode('F'), TNode('G')))\npreorder(root); print()\ninorder(root); print()\npostorder(root); print()\nprint(\"높이 =\", calc_height(root))",
        "accepted": [
          "A B D H I E J C F G\nH D I B J E A F C G\nH I D J E B F G C A\n높이 = 4"
        ]
      },
      {
        "id": "algo-final4-2",
        "kind": "code",
        "unit": "5장 트리·분할 정복",
        "prompt": "9주차 과제 3·4의 최근접 쌍 분할 정복 코드다. 출력(2줄)을 쓰시오.",
        "answer": "dl = 1.414 dr = 20.0 strip = [(12, 30), (12, 10)]\n1.414",
        "explanation": "x로 정렬: (2,3) (3,4) (5,1) | (12,30) (12,10) (40,50). 점 6개 → 왼쪽 3개·오른쪽 3개는 억지 기법. 왼쪽 최소 = (2,3)-(3,4) = √2 ≈ 1.414, 오른쪽 최소 = (12,30)-(12,10) = 20. d = 1.414. 가운데 x = 12에서 d 안쪽(|x−12| < 1.414) 점만 strip에 넣고 y순으로 비교하는데, y 차이 20 ≥ d라 거리 계산 없이 끝납니다.\ndl = 1.414 dr = 20.0 strip = [(12, 30), (12, 10)]\n1.414",
        "code": "import math\n\ndef distance(p1, p2):\n    return math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2)\n\ndef closest_pair(P):                      # 억지 기법 (점이 적을 때)\n    n = len(P)\n    mindist = float(\"inf\")\n    for i in range(n - 1):\n        for j in range(i + 1, n):\n            mindist = min(mindist, distance(P[i], P[j]))\n    return mindist\n\ndef strip_closest(P, d):\n    d_min = d\n    P.sort(key=lambda p: p[1])            # y좌표 순으로 정렬\n    for i in range(len(P)):\n        j = i + 1\n        while j < len(P) and (P[j][1] - P[i][1]) < d_min:\n            d_min = min(d_min, distance(P[i], P[j]))\n            j += 1\n    return d_min\n\ndef closest_pair_dist(P, n):\n    if n <= 3:\n        return closest_pair(P)\n    mid = n // 2\n    mid_x = P[mid][0]\n    dl = closest_pair_dist(P[:mid], mid)\n    dr = closest_pair_dist(P[mid:], n - mid)\n    d = min(dl, dr)\n    Pm = [p for p in P if abs(p[0] - mid_x) < d]\n    print(\"dl =\", round(dl, 3), \"dr =\", round(dr, 3), \"strip =\", Pm)\n    return strip_closest(Pm, d)\n\nP = [(2, 3), (12, 30), (40, 50), (5, 1), (12, 10), (3, 4)]\nP.sort(key=lambda p: p[0])            # x좌표 순 정렬\nprint(round(closest_pair_dist(P, len(P)), 3))",
        "accepted": [
          "dl = 1.414 dr = 20.0 strip = [(12, 30), (12, 10)]\n1.414"
        ]
      },
      {
        "id": "algo-final4-3",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "10주차 과제 1의 기수 정렬이다. 출력(3줄)을 쓰시오.",
        "answer": "step 1 [720, 355, 436, 457, 657, 329, 839]\nstep 2 [720, 329, 436, 839, 355, 457, 657]\nstep 3 [329, 355, 436, 457, 657, 720, 839]",
        "explanation": "step 1은 일의 자리(0,5,6,7,7,9,9), step 2는 십의 자리, step 3은 백의 자리 기준. 같은 버킷 안에서는 먼저 들어간 순서(FIFO)를 지키므로 앞 자리 정렬 결과가 유지됩니다.\nstep 1 [720, 355, 436, 457, 657, 329, 839]\nstep 2 [720, 329, 436, 839, 355, 457, 657]\nstep 3 [329, 355, 436, 457, 657, 720, 839]",
        "code": "BUCKETS = 10                   # 버킷(큐)의 개수 (십진수)\nDIGITS = 3                     # 정렬할 숫자의 자릿수\n\ndef radix_sort(A):\n    queues = [[] for _ in range(BUCKETS)]\n    factor = 1                 # 현재 자리의 단위 (1, 10, 100)\n    for d in range(DIGITS):    # 낮은 자리부터\n        for x in A:\n            queues[(x // factor) % BUCKETS].append(x)\n        i = 0\n        for b in range(BUCKETS):          # 버킷 0~9를 순서대로 꺼냄\n            while queues[b]:\n                A[i] = queues[b].pop(0)   # 먼저 들어간 것부터 (FIFO)\n                i += 1\n        factor *= BUCKETS\n        print(\"step\", d + 1, A)\n\ndata = [329, 457, 657, 839, 436, 720, 355]\nradix_sort(data)",
        "accepted": [
          "step 1 [720, 355, 436, 457, 657, 329, 839]\nstep 2 [720, 329, 436, 839, 355, 457, 657]\nstep 3 [329, 355, 436, 457, 657, 720, 839]"
        ]
      },
      {
        "id": "algo-final4-4",
        "kind": "code",
        "unit": "6장 시간-공간",
        "prompt": "10주차 과제 4(카운팅 정렬 응용)를 이렇게 풀었다. 출력(2줄)을 쓰시오.",
        "answer": "[0, 11, 4, 51, 48, 7, 28]\n['a', 'c', 'D', 'F', 'o', 'y', 'Z']",
        "explanation": "키 = (알파벳 번호)×2 + (대문자면 1). a=0, c=4, D=3×2+1=7, F=5×2+1=11, o=14×2=28, y=24×2=48, Z=25×2+1=51. 키가 작은 순서가 곧 출력 순서입니다.\n[0, 11, 4, 51, 48, 7, 28]\n['a', 'c', 'D', 'F', 'o', 'y', 'Z']",
        "code": "def key(ch):\n    # 알파벳 순서가 먼저, 같은 글자면 소문자 → 대문자  (키 범위 k = 52)\n    return (ord(ch.lower()) - ord('a')) * 2 + (1 if ch.isupper() else 0)\n\ndef counting_sort_alpha(A):\n    k = 52\n    output = [None] * len(A)\n    count = [0] * k\n    for ch in A:                          # ① 빈도\n        count[key(ch)] += 1\n    for i in range(1, k):                 # ② 누적합\n        count[i] += count[i - 1]\n    for i in range(len(A) - 1, -1, -1):   # ③ 뒤에서부터 배치\n        count[key(A[i])] -= 1\n        output[count[key(A[i])]] = A[i]\n    return output\n\ndata = ['a', 'F', 'c', 'Z', 'y', 'D', 'o']\nprint([key(c) for c in data])\nprint(counting_sort_alpha(data))",
        "accepted": [
          "[0, 11, 4, 51, 48, 7, 28]\n['a', 'c', 'D', 'F', 'o', 'y', 'Z']"
        ]
      },
      {
        "id": "algo-final4-5",
        "kind": "code",
        "unit": "7장 동적 계획법",
        "prompt": "12주차 과제 1(아파트 칠하기)·2(막대 만들기)다. 출력은?",
        "answer": "55 169",
        "explanation": "칠하기 f(n) = f(n−1) + f(n−2): 2, 3, 5, 8, 13, 21, 34, 55. 막대 f(n) = 2f(n−1) + f(n−2): 2, 5, 12, 29, 70, 169. 마지막이 1cm(파랑·노랑 2가지)면 f(n−1), 2cm(빨강)면 f(n−2).\n55 169",
        "code": "def paint_dp(n):           # 파랑은 연속 불가, 노랑은 연속 가능\n    f = [0] * (n + 1)\n    f[1] = 2\n    if n >= 2:\n        f[2] = 3\n    for i in range(3, n + 1):\n        f[i] = f[i - 1] + f[i - 2]\n    return f\n\ndef stick_dp(n):           # 파랑 1cm, 노랑 1cm, 빨강 2cm\n    f = [0] * (n + 1)\n    f[1] = 2\n    if n >= 2:\n        f[2] = 5\n    for i in range(3, n + 1):\n        f[i] = 2 * f[i - 1] + f[i - 2]\n    return f\n\nprint(paint_dp(8)[8], stick_dp(6)[6])",
        "accepted": [
          "55 169"
        ]
      },
      {
        "id": "algo-final4-6",
        "kind": "code",
        "unit": "8장 탐욕적 기법",
        "prompt": "13주차 과제 Prim 코드 그대로다. 실행 결과(14줄)를 쓰시오.",
        "answer": "A : [0, 9999, 9999, 9999, 9999, 9999, 9999]\nF : [0, 29, 9999, 9999, 9999, 10, 9999]\nE : [0, 29, 9999, 9999, 27, 10, 9999]\nD : [0, 29, 9999, 22, 27, 10, 25]\nC : [0, 29, 12, 22, 27, 10, 18]\nB : [0, 16, 12, 22, 27, 10, 18]\nG : [0, 16, 12, 22, 27, 10, 15]\n간선: C B 16\n간선: D C 12\n간선: E D 22\n간선: F E 27\n간선: A F 10\n간선: B G 15\nMST 총 비용 = 102",
        "explanation": "dist[0] = 0이라 첫 선택은 A. print는 u를 고른 직후·갱신 전에 찍힙니다. dist는 트리에 붙이는 간선 하나의 가중치라 B 29→16, G 25→18→15처럼 줄어듭니다. 간선은 선택 순서가 아니라 정점 번호(B~G) 순서로 출력됩니다.\nA : [0, 9999, 9999, 9999, 9999, 9999, 9999]\nF : [0, 29, 9999, 9999, 9999, 10, 9999]\nE : [0, 29, 9999, 9999, 27, 10, 9999]\nD : [0, 29, 9999, 22, 27, 10, 25]\nC : [0, 29, 12, 22, 27, 10, 18]\nB : [0, 16, 12, 22, 27, 10, 18]\nG : [0, 16, 12, 22, 27, 10, 15]\n간선: C B 16\n간선: D C 12\n간선: E D 22\n간선: F E 27\n간선: A F 10\n간선: B G 15\nMST 총 비용 = 102",
        "code": "INF = 9999\n\ndef getMinVertex(dist, selected):\n    minv = -1\n    mindist = INF\n    for v in range(len(dist)):\n        if not selected[v] and dist[v] < mindist:\n            mindist = dist[v]\n            minv = v\n    return minv\n\nvertex = ['A','B','C','D','E','F','G']\nweight = [[None, 29,None,None,None, 10,None],\n          [  29,None, 16,None,None,None, 15],\n          [None, 16,None, 12,None,None,None],\n          [None,None, 12,None, 22,None, 18],\n          [None,None,None, 22,None, 27, 25],\n          [  10,None,None,None, 27,None,None],\n          [None, 15,None, 18, 25,None,None]]\n\ndef MSTPrim(vertex, adj):\n    vsize = len(vertex)\n    dist = [INF] * vsize\n    dist[0] = 0                  # 시작 정점 A\n    selected = [False] * vsize\n    total = 0\n    parent = [-1] * vsize\n    for i in range(vsize):\n        u = getMinVertex(dist, selected)\n        selected[u] = True\n        total += dist[u]\n        print(vertex[u], ':', dist)\n        for v in range(vsize):\n            if not selected[v] and adj[u][v] is not None:\n                if adj[u][v] < dist[v]:\n                    dist[v] = adj[u][v]\n                    parent[v] = u\n    for v in range(vsize):\n        p = parent[v]\n        if p != -1:\n            print('간선:', vertex[p], vertex[v], adj[p][v])\n    print('MST 총 비용 =', total)\n\nMSTPrim(vertex, weight)",
        "accepted": [
          "A : [0, 9999, 9999, 9999, 9999, 9999, 9999]\nF : [0, 29, 9999, 9999, 9999, 10, 9999]\nE : [0, 29, 9999, 9999, 27, 10, 9999]\nD : [0, 29, 9999, 22, 27, 10, 25]\nC : [0, 29, 12, 22, 27, 10, 18]\nB : [0, 16, 12, 22, 27, 10, 18]\nG : [0, 16, 12, 22, 27, 10, 15]\n간선: C B 16\n간선: D C 12\n간선: E D 22\n간선: F E 27\n간선: A F 10\n간선: B G 15\nMST 총 비용 = 102"
        ]
      },
      {
        "id": "algo-final4-7",
        "kind": "code",
        "unit": "8장 탐욕적 기법",
        "prompt": "13주차 과제 Kruskal 코드 그대로다. 실행 결과(10줄)를 쓰시오.",
        "answer": "3 4 [0, 1, 2, 3, 3, 5, 6, 7]\n4 7 [0, 1, 2, 3, 3, 5, 6, 3]\n4 6 [0, 1, 2, 3, 3, 5, 3, 3]\n6 7 [0, 1, 2, 3, 3, 5, 3, 3]\n1 2 [0, 1, 1, 3, 3, 5, 3, 3]\n2 6 [0, 1, 1, 1, 3, 5, 3, 3]\n2 3 [0, 1, 1, 1, 3, 5, 3, 3]\n5 6 [0, 1, 1, 1, 3, 1, 1, 3]\n1 5 [0, 1, 1, 1, 3, 1, 1, 3]\nMST 총 비용 = 159",
        "explanation": "비용 순: 7(3-4) 13(4-7) 23(4-6) 25(6-7)✗ 29(1-2) 34(2-6) 35(2-3)✗ 53(5-6) 75(1-5)✗. union은 번호가 작은 대표를 부모로, find는 경로 압축으로 parent를 바로 루트로 바꿉니다. 사이클이어도 parent는 출력됩니다.\n3 4 [0, 1, 2, 3, 3, 5, 6, 7]\n4 7 [0, 1, 2, 3, 3, 5, 6, 3]\n4 6 [0, 1, 2, 3, 3, 5, 3, 3]\n6 7 [0, 1, 2, 3, 3, 5, 3, 3]\n1 2 [0, 1, 1, 3, 3, 5, 3, 3]\n2 6 [0, 1, 1, 1, 3, 5, 3, 3]\n2 3 [0, 1, 1, 1, 3, 5, 3, 3]\n5 6 [0, 1, 1, 1, 3, 1, 1, 3]\n1 5 [0, 1, 1, 1, 3, 1, 1, 3]\nMST 총 비용 = 159",
        "code": "def find(x):\n    if parent[x] != x: parent[x] = find(parent[x])\n    return parent[x]\n\ndef union(a, b):\n    a, b = find(a), find(b)\n    if a < b: parent[b] = a\n    else: parent[a] = b\n\nn = 7                                  # 정점 1 ~ 7\nedges = [(29,1,2), (75,1,5), (35,2,3), (34,2,6), (7,3,4),\n         (23,4,6), (13,4,7), (53,5,6), (25,6,7)]  # (비용, a, b)\nparent = list(range(n + 1))\nedges.sort()                           # 비용 오름차순\nresult = 0\nfor cost, a, b in edges:\n    if find(a) != find(b):\n        union(a, b); result += cost\n    print(a, b, parent)\nprint('MST 총 비용 =', result)",
        "accepted": [
          "3 4 [0, 1, 2, 3, 3, 5, 6, 7]\n4 7 [0, 1, 2, 3, 3, 5, 6, 3]\n4 6 [0, 1, 2, 3, 3, 5, 3, 3]\n6 7 [0, 1, 2, 3, 3, 5, 3, 3]\n1 2 [0, 1, 1, 3, 3, 5, 3, 3]\n2 6 [0, 1, 1, 1, 3, 5, 3, 3]\n2 3 [0, 1, 1, 1, 3, 5, 3, 3]\n5 6 [0, 1, 1, 1, 3, 1, 1, 3]\n1 5 [0, 1, 1, 1, 3, 1, 1, 3]\nMST 총 비용 = 159"
        ]
      },
      {
        "id": "algo-final4-8",
        "kind": "code",
        "unit": "8장 탐욕적 기법",
        "prompt": "13주차 과제 Dijkstra 코드 그대로다. 실행 결과(8줄)를 쓰시오.",
        "answer": "Step 1: [0, 7, 9999, 9999, 3, 10, 9999]\nStep 2: [0, 5, 9999, 14, 3, 10, 8]\nStep 3: [0, 5, 9, 14, 3, 10, 8]\nStep 4: [0, 5, 9, 12, 3, 10, 8]\nStep 5: [0, 5, 9, 11, 3, 10, 8]\nStep 6: [0, 5, 9, 11, 3, 10, 8]\n최종  : [0, 5, 9, 11, 3, 10, 8]\npath = ['A', 'E', 'B', 'C', 'A', 'A', 'E']",
        "explanation": "dist는 adj[A] 행으로 시작하고 A는 루프 전에 이미 확정(found). 그래서 Step 1 다음에 고르는 정점은 A가 아니라 E(3). 확정 순서는 E(3) → B(5) → G(8) → C(9) → F(10) → D(11). 각 Step 줄은 고르기 전 dist입니다. dist는 누적 거리라 dist[u] + adj[u][w]로 비교: D는 14 → 12(G 경유) → 11(C 경유). path[w]는 w 직전 정점.\nStep 1: [0, 7, 9999, 9999, 3, 10, 9999]\nStep 2: [0, 5, 9999, 14, 3, 10, 8]\nStep 3: [0, 5, 9, 14, 3, 10, 8]\nStep 4: [0, 5, 9, 12, 3, 10, 8]\nStep 5: [0, 5, 9, 11, 3, 10, 8]\nStep 6: [0, 5, 9, 11, 3, 10, 8]\n최종  : [0, 5, 9, 11, 3, 10, 8]\npath = ['A', 'E', 'B', 'C', 'A', 'A', 'E']",
        "code": "INF = 9999\n\ndef getMinVertex(dist, selected):\n    minv = -1\n    mindist = INF\n    for v in range(len(dist)):\n        if not selected[v] and dist[v] < mindist:\n            mindist = dist[v]\n            minv = v\n    return minv\n\ndef shortest_path_dijkstra(vtx, adj, start):\n    vsize = len(vtx)\n    dist = list(adj[start])         # start에서 직접 가는 거리\n    dist[start] = 0\n    path = [start] * vsize          # path[w] : w 직전 정점\n    found = [False] * vsize\n    found[start] = True\n    for i in range(vsize - 1):\n        print('Step%2d:' % (i + 1), dist)\n        u = getMinVertex(dist, found)\n        found[u] = True\n        for w in range(vsize):\n            if not found[w] and dist[u] + adj[u][w] < dist[w]:\n                dist[w] = dist[u] + adj[u][w]\n                path[w] = u\n    print('최종  :', dist)\n    return path\n\nvtx = list('ABCDEFG')\nadj = [[  0,  7,INF,INF,  3, 10,INF],\n       [  7,  0,  4, 10,  2,  6,INF],\n       [INF,  4,  0,  2,INF,INF,INF],\n       [INF, 10,  2,  0, 11,  9,  4],\n       [  3,  2,INF, 11,  0,INF,  5],\n       [ 10,  6,INF,  9,INF,  0,INF],\n       [INF,INF,INF,  4,  5,INF,  0]]\npath = shortest_path_dijkstra(vtx, adj, 0)\nprint('path =', [vtx[p] for p in path])",
        "accepted": [
          "Step 1: [0, 7, 9999, 9999, 3, 10, 9999]\nStep 2: [0, 5, 9999, 14, 3, 10, 8]\nStep 3: [0, 5, 9, 14, 3, 10, 8]\nStep 4: [0, 5, 9, 12, 3, 10, 8]\nStep 5: [0, 5, 9, 11, 3, 10, 8]\nStep 6: [0, 5, 9, 11, 3, 10, 8]\n최종  : [0, 5, 9, 11, 3, 10, 8]\npath = ['A', 'E', 'B', 'C', 'A', 'A', 'E']"
        ]
      },
      {
        "id": "algo-final4-9",
        "kind": "code",
        "unit": "8장 탐욕적 기법",
        "prompt": "13주차 과제 분할 가능한 배낭 코드다. 출력(2줄)을 쓰시오.",
        "answer": "168.0\n240.0",
        "explanation": "무게당 가치: ① B 10, A 8, C 7.5 → B(12) + A 6/10 = 120 + 48 = 168.0 ② C 5, A 6, D 4, B 1 → A(10) + C(20) + D 20/30 = 60 + 100 + 80 = 240.0. fraction이 실수라 결과가 .0으로 끝납니다.\n168.0\n240.0",
        "code": "def knapSack_fractional_greedy(obj, W):\n    obj.sort(key=lambda o: o[2] / o[1], reverse=True)   # 무게당 가치 내림차순\n    totalValue = 0\n    for o in obj:\n        if W <= 0:\n            break\n        if W - o[1] >= 0:\n            W -= o[1]\n            totalValue += o[2]\n        else:\n            fraction = W / o[1]\n            totalValue += o[2] * fraction\n            W = int(W - (o[1] * fraction))\n    return totalValue\n\nobj = [(\"A\",10,80), (\"B\",12,120), (\"C\",8,60)]          # (이름, 무게, 가치)\nprint(knapSack_fractional_greedy(obj, 18))\n\nobj = [(\"A\",10,60), (\"B\",40,40), (\"C\",20,100), (\"D\",30,120)]\nprint(knapSack_fractional_greedy(obj, 50))",
        "accepted": [
          "168.0\n240.0"
        ]
      },
      {
        "id": "algo-final4-10",
        "kind": "code",
        "unit": "9장 백트래킹·분기 한정",
        "prompt": "14주차 과제 미로 찾기 코드(작은 미로)다. 출력은? (경로 칸 수, 방문한 칸 수)",
        "answer": "9 12",
        "explanation": "방향 순서는 오른쪽 → 아래 → 왼쪽 → 위. (1,1)에서 오른쪽부터 가서 (2,1) (3,1) (3,2)까지 갔다가 막혀 되돌아오고(sol만 0으로, mark는 남음), 아래로 내려가 (1,4)에서 오른쪽 끝 출구(5,4)에 닿습니다. 경로 9칸, 방문 12칸.\n9 12",
        "code": "maze = [[0, 1, 0, 0, 0, 0],\n        [0, 1, 1, 1, 0, 0],\n        [0, 1, 0, 1, 0, 0],\n        [0, 1, 0, 0, 0, 0],\n        [0, 1, 1, 1, 1, 2],\n        [0, 0, 0, 0, 0, 0]]\n# 0: 벽, 1: 길, 2: 출구\n\ndef isSafe(maze, x, y, mark):\n    W, H = len(maze[0]), len(maze)\n    if x >= 0 and x < W and y >= 0 and y < H:\n        if maze[y][x] != 0 and mark[y][x] == 0:\n            return True\n    return False\n\ndef DFS_maze(maze, x, y, sol, mark):\n    if not isSafe(maze, x, y, mark):\n        return False\n    mark[y][x] = 1\n    sol[y][x] = 1\n    if maze[y][x] == 2:\n        return True\n    if DFS_maze(maze, x + 1, y, sol, mark): return True   # 오른쪽\n    if DFS_maze(maze, x, y + 1, sol, mark): return True   # 아래\n    if DFS_maze(maze, x - 1, y, sol, mark): return True   # 왼쪽\n    if DFS_maze(maze, x, y - 1, sol, mark): return True   # 위\n    sol[y][x] = 0                                         # 막다른 길: 백트래킹\n    return False\n\nW, H = len(maze[0]), len(maze)\nsol = [[0] * W for _ in range(H)]\nmark = [[0] * W for _ in range(H)]\nDFS_maze(maze, 1, 0, sol, mark)          # 입구: x=1, y=0\nprint(sum(map(sum, sol)), sum(map(sum, mark)))",
        "accepted": [
          "9 12"
        ]
      },
      {
        "id": "algo-final4-11",
        "kind": "table",
        "unit": "5장 트리·분할 정복",
        "prompt": "9주차 과제 5의 트리: 루트 6, 6의 자식 4·9, 4의 자식 2·5, 9의 자식 7·10, 2의 자식 1·3, 7의 오른쪽 자식 8, 10의 오른쪽 자식 11. 전위·중위·후위 순회 결과를 쓰시오.",
        "answer": "전위: 6 4 2 1 3 5 9 7 8 10 11\n중위: 1 2 3 4 5 6 7 8 9 10 11\n후위: 1 3 2 5 4 8 7 11 10 9 6",
        "explanation": "이진 탐색 트리라 중위 순회는 1~11 오름차순입니다. 8은 7의 오른쪽이라 전위에서 7 다음, 후위에서 7 앞에 나옵니다."
      },
      {
        "id": "algo-final4-12",
        "kind": "table",
        "unit": "6장 시간-공간",
        "prompt": "10주차 과제 3의 확인 문제: shift_table(\"BANANA\")에서 A, B, N, M의 값을 쓰시오.",
        "answer": "A=2, B=5, N=1, M=6",
        "explanation": "for i in range(m−1)이라 마지막 A(i=5)는 빼고 i=0~4만 봅니다. B(0)=5, A(1)=4 → A(3)=2로 덮어씀, N(2)=3 → N(4)=1로 덮어씀. M은 패턴에 없어 m=6. 같은 문자는 가장 오른쪽 위치 값이 남습니다.",
        "accepted": [
          "2 5 1 6",
          "A=2, B=5, N=1, M=6"
        ]
      },
      {
        "id": "algo-final4-13",
        "kind": "table",
        "unit": "6장 시간-공간",
        "prompt": "10주차 과제 2: A = [1, 4, 1, 2, 7, 5, 2]를 카운팅 정렬한다. (1) 누적합 직후 count 배열 (2) count[2]의 값과 그 의미를 쓰시오.",
        "answer": "(1) [0, 2, 4, 4, 5, 6, 6, 7]\n(2) 4 — 2 이하인 값이 4개, 즉 값 2가 들어갈 마지막 자리가 4번째(인덱스 3)",
        "explanation": "빈도 [0, 2, 2, 0, 1, 1, 0, 1]를 앞에서부터 더합니다. count[v] = v가 끝나는 위치 + 1. 배치할 때 count[v]를 1 줄이고 그 인덱스에 넣으므로, 2 두 개는 인덱스 3, 2에 들어갑니다."
      },
      {
        "id": "algo-final4-14",
        "kind": "concept",
        "unit": "6장 시간-공간",
        "prompt": "기수 정렬을 낮은 자리(일의 자리)부터 해도 결과가 맞는 이유로 옳은 것은?",
        "answer": "같은 버킷 안에서 이전 순서를 유지(안정 정렬)하기 때문",
        "explanation": "각 자리를 정렬할 때 같은 버킷 안에서는 먼저 들어온 것이 먼저 나오므로(FIFO, 안정 정렬) 앞에서 정렬한 낮은 자리의 순서가 깨지지 않습니다. 비교는 하지 않습니다.",
        "options": [
          "같은 버킷 안에서 이전 순서를 유지(안정 정렬)하기 때문",
          "높은 자리 숫자가 항상 더 크기 때문",
          "버킷 안에서 다시 비교 정렬하기 때문",
          "자릿수가 모두 같아야만 하기 때문"
        ],
        "correct": 0
      },
      {
        "id": "algo-final4-15",
        "kind": "concept",
        "unit": "6장 시간-공간",
        "prompt": "카운팅 정렬의 마지막 배치 반복문을 뒤에서부터가 아니라 앞에서부터 돌리면 어떻게 되는가?",
        "answer": "같은 값끼리의 원래 순서가 뒤바뀌어 안정 정렬이 아니게 된다",
        "explanation": "count[v]는 v가 들어갈 마지막 자리부터 줄어듭니다. 앞에서부터 꺼내면 같은 값 중 먼저 나온 원소가 뒤쪽 자리에 들어가 순서가 뒤집힙니다. 숫자만 정렬하면 결과는 같아 보이지만, 레코드(키+데이터)나 기수 정렬의 자리별 정렬에서는 틀린 결과가 됩니다.",
        "options": [
          "같은 값끼리의 원래 순서가 뒤바뀌어 안정 정렬이 아니게 된다",
          "정렬 결과가 오름차순이 아니게 된다",
          "IndexError가 난다",
          "시간 복잡도가 O(n²)이 된다"
        ],
        "correct": 0
      },
      {
        "id": "algo-final4-16",
        "kind": "concept",
        "unit": "6장 시간-공간",
        "prompt": "호스풀 shift_table에서 for문을 range(m)이 아니라 range(m−1)로 도는 이유는?",
        "answer": "마지막 문자의 시프트 값이 0이 되어 이동하지 못하기 때문",
        "explanation": "마지막 문자까지 넣으면 그 문자의 값이 m−1−(m−1) = 0이 됩니다. 텍스트에서 패턴 끝에 그 문자가 놓이고 불일치하면 0칸 이동이라 무한 반복합니다. 마지막 문자는 \"패턴의 앞부분 중 가장 오른쪽 위치\"로만 계산해야 합니다.",
        "options": [
          "마지막 문자의 시프트 값이 0이 되어 이동하지 못하기 때문",
          "마지막 문자는 항상 패턴에 없는 문자로 취급하기 때문",
          "IndexError를 피하기 위해서",
          "첫 문자만 따로 처리하기 위해서"
        ],
        "correct": 0
      }
    ]
  }
]
