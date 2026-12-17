"""Usage: python code_practice_gen.py <app data .ts path>

기말 범위 '코드 보고 출력 쓰기' 연습. 알고리즘마다 짧은 코드 2문제씩 묶는다.
정답은 문제에 보이는 코드를 그대로 실행한 출력이다. 손으로 고치지 말고 이 파일을 고친 뒤 다시 실행한다."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from algo_engine import run_python

APP_FILE = Path(sys.argv[1])
U5, U6, U7, U8, U9 = '5장 트리·분할 정복', '6장 시간-공간', '7장 동적 계획법', '8장 탐욕적 기법', '9장 백트래킹·분기 한정'

TNODE = '''class TNode:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right
'''
GETMIN = '''INF = 9999

def getMinVertex(dist, selected):
    minv = -1
    mindist = INF
    for v in range(len(dist)):
        if not selected[v] and dist[v] < mindist:
            mindist = dist[v]
            minv = v
    return minv
'''
UF = '''def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])
    return parent[x]

def union(a, b):
    a, b = find(a), find(b)
    if a < b:
        parent[b] = a
    else:
        parent[a] = b
'''


def cq(code, explanation):
    out = run_python(code)
    lines = len(out.split('\n'))
    prompt = '다음 코드의 실행 결과를 쓰시오.' if lines == 1 else f'다음 코드의 실행 결과({lines}줄)를 쓰시오.'
    return {'kind': 'code', 'prompt': prompt, 'answer': out, 'explanation': explanation.rstrip() + '\n\n출력:\n' + out, 'code': code.strip('\n'), 'accepted': [out]}


ALGOS = []


def algo(key, name, unit):
    def deco(fn):
        ALGOS.append((key, name, unit, fn))
        return fn
    return deco


# ================================================================ 5장
@algo('trav', '트리 순회', U5)
def _():
    return [
        cq(TNODE + '''
def preorder(n):
    if n is not None:
        print(n.data, end=' ')
        preorder(n.left)
        preorder(n.right)

def inorder(n):
    if n is not None:
        inorder(n.left)
        print(n.data, end=' ')
        inorder(n.right)

root = TNode('A', TNode('B', TNode('D'), TNode('E')), TNode('C', None, TNode('F')))
preorder(root)
print()
inorder(root)''', '전위 = 나 → 왼쪽 → 오른쪽, 중위 = 왼쪽 → 나 → 오른쪽. C는 왼쪽 자식이 없으니(None) 중위에서 C가 F보다 먼저 나옵니다.'),
        cq(TNODE + '''
def postorder(n):
    if n is not None:
        postorder(n.left)
        postorder(n.right)
        print(n.data, end=' ')

def levelorder(root):
    queue = [root]
    while len(queue) > 0:
        n = queue.pop(0)
        print(n.data, end=' ')
        if n.left is not None:
            queue.append(n.left)
        if n.right is not None:
            queue.append(n.right)

root = TNode(1, TNode(2, None, TNode(4, TNode(6))), TNode(3, TNode(5)))
postorder(root)
print()
levelorder(root)''', '후위 = 왼쪽 → 오른쪽 → 나 (루트가 맨 끝). 레벨 = 큐에 넣고 위층부터, 같은 층은 왼쪽부터. 2의 왼쪽은 None, 오른쪽이 4.'),
    ]


@algo('height', '트리 높이·노드 수', U5)
def _():
    return [
        cq(TNODE + '''
def count_node(n):
    if n is None:
        return 0
    return 1 + count_node(n.left) + count_node(n.right)

def calc_height(n):
    if n is None:
        return 0
    return max(calc_height(n.left), calc_height(n.right)) + 1

root = TNode(1, TNode(2, TNode(4), TNode(5, TNode(7))), TNode(3, None, TNode(6)))
print(count_node(root), calc_height(root))''', '노드 수 = 나(1) + 왼쪽 + 오른쪽. 높이 = 더 깊은 쪽 + 1, None은 0. 가장 깊은 경로는 1 → 2 → 5 → 7.'),
        cq(TNODE + '''
def count_leaf(n):
    if n is None:
        return 0
    if n.left is None and n.right is None:
        return 1
    return count_leaf(n.left) + count_leaf(n.right)

def calc_height(n):
    if n is None:
        return 0
    return max(calc_height(n.left), calc_height(n.right)) + 1

root = TNode('A', TNode('B', TNode('D')), TNode('C', TNode('E'), TNode('F', None, TNode('G'))))
print(count_leaf(root), calc_height(root))''', '단말 노드 = 자식이 둘 다 None인 노드: D, E, G. 높이는 A → C → F → G 경로.'),
    ]


@algo('bluray', '블루레이 (이진 탐색)', U5)
def _():
    need = '''def disks_needed(L, size):
    cnt, cur = 1, 0
    for x in L:
        if cur + x > size:
            cnt, cur = cnt + 1, 0
        cur += x
    return cnt
'''
    return [
        cq(need + '''
L = [4, 8, 3, 6, 2]
print(disks_needed(L, 10), disks_needed(L, 12), disks_needed(L, 14))''', '앞에서부터 담다가 넘치면 새 장. 크기 10: [4] [8] [3 6] [2] → 4장. 크기가 커질수록 장 수가 줄어듭니다.'),
        cq(need + '''
def bluray(L, M):
    lo, hi = max(L), sum(L)
    while lo <= hi:
        mid = (lo + hi) // 2
        print(lo, hi, mid)
        if disks_needed(L, mid) <= M:
            hi = mid - 1
        else:
            lo = mid + 1
    return lo

print(bluray([1, 2, 3, 4, 5], 2))''', 'lo = 가장 긴 강의 5, hi = 합 15에서 시작. M장 이하로 되면 hi = mid − 1(더 작게), 안 되면 lo = mid + 1. 끝나면 lo가 답.'),
    ]


@algo('closest', '최근접 쌍', U5)
def _():
    dist = '''import math

def distance(p1, p2):
    return math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2)
'''
    return [
        cq(dist + '''
def closest_pair(P):
    n = len(P)
    mindist = float("inf")
    for i in range(n - 1):
        for j in range(i + 1, n):
            mindist = min(mindist, distance(P[i], P[j]))
    return mindist

P = [(0, 0), (3, 4), (6, 0), (3, 1)]
print(closest_pair(P))''', '억지 기법: 모든 쌍의 거리 중 최소. (3, 4)–(3, 1)이 3으로 가장 가깝고, math.sqrt 결과라 실수(3.0)로 출력됩니다.'),
        cq('''P = [(1, 2), (4, 9), (5, 1), (6, 7), (9, 3), (12, 8)]   # x좌표 순
mid = len(P) // 2
mid_x = P[mid][0]
d = 3
Pm = [p for p in P if abs(p[0] - mid_x) < d]
print(mid_x, Pm)''', 'mid = 6 // 2 = 3 → mid_x = P[3]의 x = 6. strip에는 |x − 6| < 3인 점만 (등호 없음): x = 4, 5, 6. x = 9는 차이가 3이라 제외.'),
    ]


# ================================================================ 6장
@algo('counting', '카운팅 정렬', U6)
def _():
    return [
        cq('''A = [2, 5, 3, 0, 2, 3, 0, 3]
count = [0] * 6
for i in A:
    count[i] += 1
print(count)
for i in range(1, 6):
    count[i] += count[i - 1]
print(count)''', '첫 줄은 빈도(각 값이 몇 개), 둘째 줄은 누적합(그 값 이하의 개수). 누적합의 마지막 값 = 원소 수 8.'),
        cq('''def counting_sort(A, MAX_VAL):
    output = [0] * len(A)
    count = [0] * MAX_VAL
    for i in A:
        count[i] += 1
    for i in range(1, MAX_VAL):
        count[i] += count[i - 1]
    for i in range(len(A)):
        output[count[A[i]] - 1] = A[i]
        count[A[i]] -= 1
    print(count)
    return output

print(counting_sort([3, 1, 2, 3, 0, 1], 4))''', '배치가 끝나면 count[x]는 “x보다 작은 값의 개수”(= x가 처음 놓인 칸)까지 줄어듭니다. 출력 배열은 오름차순.'),
    ]


@algo('radix', '기수 정렬', U6)
def _():
    return [
        cq('''A = [170, 45, 75, 90, 802, 24]
queues = [[] for _ in range(10)]
for x in A:
    queues[(x // 10) % 10].append(x)
print([q for q in queues if q])''', '(x // 10) % 10 = 십의 자리. 802 → 0, 24 → 2, 45 → 4, 170·75 → 7, 90 → 9. 같은 버킷 안은 넣은 순서(170이 75보다 먼저).'),
        cq('''def radix_sort(A, DIGITS):
    queues = [[] for _ in range(10)]
    factor = 1
    for d in range(DIGITS):
        for x in A:
            queues[(x // factor) % 10].append(x)
        i = 0
        for b in range(10):
            while queues[b]:
                A[i] = queues[b].pop(0)
                i += 1
        factor *= 10
        print("step", d + 1, A)

radix_sort([27, 13, 45, 31, 22, 43], 2)''', 'step 1은 일의 자리, step 2는 십의 자리 기준. 버킷이 큐(FIFO)라 step 1의 순서가 같은 십의 자리 안에서 유지됩니다.'),
    ]


@algo('horspool', '호스풀 문자열 검색', U6)
def _():
    table = '''def shift_table(pat):
    m = len(pat)
    tbl = [m] * 128
    for i in range(m - 1):
        tbl[ord(pat[i])] = m - 1 - i
    return tbl
'''
    return [
        cq(table + '''
t = shift_table("APPLE")
print(t[ord('A')], t[ord('P')], t[ord('L')], t[ord('E')], t[ord('Z')])''', '값 = m − 1 − i (m = 5), 마지막 글자 E는 제외라 기본값 5. P는 두 번 나오는데 뒤쪽(i = 2) 값 2가 덮어씀. 패턴에 없는 Z도 5.'),
        cq(table + '''
def search_horspool(T, P):
    m, n = len(P), len(T)
    t = shift_table(P)
    i = m - 1
    while i <= n - 1:
        print(i, end=' ')
        k = 0
        while k <= m - 1 and P[m - 1 - k] == T[i - k]:
            k += 1
        if k == m:
            return i - m + 1
        i += t[ord(T[i])]
    return -1

print(search_horspool("ABCDABCABD", "ABD"))''', 'i = 패턴 끝이 놓인 텍스트 위치. 틀리면 T[i] 글자의 시프트 값만큼 이동. 출력 마지막 수는 찾은 시작 위치.'),
    ]


# ================================================================ 7장
@algo('fib', '피보나치 (메모·재귀)', U7)
def _():
    return [
        cq('''cnt = 0
def fib_dp_mem(n):
    global cnt
    cnt += 1
    if mem[n] is None:
        if n < 2:
            mem[n] = n
        else:
            mem[n] = fib_dp_mem(n - 1) + fib_dp_mem(n - 2)
    return mem[n]

n = 7
mem = [None] * (n + 1)
print(fib_dp_mem(n), cnt)''', '메모이제이션: 새로 계산 n + 1번 + mem에서 꺼냄 n − 2번 = 2n − 1번 호출. fib(7) = 13.'),
        cq('''cnt = 0
def fib(n):
    global cnt
    cnt += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(5), cnt)''', '메모 없는 재귀는 같은 값을 다시 계산. 호출 수 = 2 × fib(n+1) − 1 = 2 × 8 − 1 = 15.'),
    ]


@algo('bino', '이항계수', U7)
def _():
    return [
        cq('''cnt = 0
def bino_coef_dc(n, k):
    global cnt
    cnt += 1
    if k == 0 or k == n:
        return 1
    return bino_coef_dc(n-1, k-1) + bino_coef_dc(n-1, k)

print(bino_coef_dc(5, 2), cnt)''', 'C(5, 2) = 10. 기반 상황 호출 10번 + 갈라지는 호출 9번 → cnt = 2C − 1 = 19.'),
        cq('''def bino_coef_dp(n, k):
    C = [[-1 for _ in range(k + 1)] for _ in range(n + 1)]
    for i in range(n + 1):
        for j in range(min(i, k) + 1):
            if j == 0 or j == i:
                C[i][j] = 1
            else:
                C[i][j] = C[i-1][j-1] + C[i-1][j]
    print(C[1], C[4])
    return C[n][k]

print(bino_coef_dp(5, 2))''', '각 행은 min(i, k)열까지만 채우므로 C[1]의 2번 칸은 −1 그대로. C[4] = [1, 4, 6], C(5, 2) = 4 + 6 = 10.'),
    ]


@algo('knapsack', '0-1 배낭 (DP)', U7)
def _():
    ks = '''def knapSack_dp(W, wt, val, n):
    A = [[0 for x in range(W + 1)] for x in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(1, W + 1):
            if wt[i-1] > w:
                A[i][w] = A[i-1][w]
            else:
                valWith = val[i-1] + A[i-1][w-wt[i-1]]
                valWithout = A[i-1][w]
                A[i][w] = max(valWith, valWithout)
    return A
'''
    return [
        cq(ks + '''
A = knapSack_dp(5, [2, 3, 4], [3, 4, 5], 3)
print(A[3][5])
print(A[2])''', 'A[i][w] = 물건 1~i, 용량 w의 최대 가치. A[2]는 물건 1(2, 3)·2(3, 4)만 쓸 때: 용량 5면 둘 다 넣어 7.'),
        cq(ks + '''
A = knapSack_dp(6, [1, 3, 4], [15, 20, 30], 3)
print(A[1])
print(A[3][6])''', '물건 1만 있으면 무게 1 이상부터 15. 용량 6: 물건 1 + 3(무게 5, 가치 45)이 최대.'),
    ]


@algo('lcs', 'LCS', U7)
def _():
    lcs = '''def lcs(X, Y):
    m, n = len(X), len(Y)
    L = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if X[i-1] == Y[j-1]:
                L[i][j] = L[i-1][j-1] + 1
            else:
                L[i][j] = max(L[i-1][j], L[i][j-1])
    return L
'''
    return [
        cq(lcs + '''
L = lcs("ABCB", "BDCAB")
print(L[4][5])''', '같은 글자면 ↖ + 1, 다르면 위·왼쪽 중 큰 값. 공통 부분 수열 예: BCB → 길이 3.'),
        cq(lcs + '''
L = lcs("AGCAT", "GAC")
print(L[1])
print(L[5])''', 'L[1]은 X의 첫 글자 A만 봤을 때: Y의 A(2번째)부터 1. 마지막 행의 끝 값이 LCS 길이(GA 또는 AC → 2).'),
    ]


@algo('floyd', 'Floyd', U7)
def _():
    fl = '''INF = 999
def floyd(D, upto):
    n = len(D)
    for k in range(upto):
        for i in range(n):
            for j in range(n):
                if D[i][k] + D[k][j] < D[i][j]:
                    D[i][j] = D[i][k] + D[k][j]
    return D
'''
    return [
        cq(fl + '''
D = [[0, 4, 11],
     [6, 0, 2],
     [3, INF, 0]]
for row in floyd(D, 3):
    print(row)''', 'k = 0, 1, 2를 차례로 경유. 2 → 1은 2 → 0 → 1 = 3 + 4 = 7, 0 → 2는 0 → 1 → 2 = 4 + 2 = 6, 1 → 0은 1 → 2 → 0 = 2 + 3 = 5로 줄어듭니다.'),
        cq(fl + '''
D = [[0, 3, INF, 7],
     [8, 0, 2, INF],
     [5, INF, 0, 1],
     [2, INF, INF, 0]]
for row in floyd(D, 1):
    print(row)''', 'upto = 1 → k = 0(정점 0 경유)만 실행. D[i][0] + D[0][j] < D[i][j]인 칸만 바뀜: 1 → 3, 2 → 1, 3 → 1.'),
    ]


@algo('coindp', '거스름돈 (DP)', U7)
def _():
    return [
        cq('''INF = float('inf')
def min_coins_dp(coins, V):
    C = [0] + [INF] * V
    for v in range(1, V + 1):
        for c in coins:
            if c <= v and C[v - c] + 1 < C[v]:
                C[v] = C[v - c] + 1
    return C

print(min_coins_dp([1, 3, 4], 6))''', 'C[v] = v원을 만드는 최소 동전 수. 6원은 3 + 3 = 2개 (탐욕이면 4 + 1 + 1 = 3개).'),
        cq('''INF = float('inf')
def coin_change_dp(coins, M):
    n = len(coins)
    C = [[INF] * (M + 1) for _ in range(n + 1)]
    C[0][0] = 0
    for i in range(1, n + 1):
        d = coins[i - 1]
        for j in range(M + 1):
            C[i][j] = C[i - 1][j]
            if j >= d:
                C[i][j] = min(C[i][j - d] + 1, C[i][j])
    return C

C = coin_change_dp([1, 4, 6], 8)
print(C[2])
print(C[3][8])''', 'C[2] = 동전 1·4원만 쓸 때. 쓰기는 같은 행 왼쪽 + 1(동전 반복 가능). 8원 최소는 4 + 4 = 2개.'),
    ]


@algo('recur', '칠하기·막대 (점화식)', U7)
def _():
    return [
        cq('''def paint_dp(n):           # 파랑은 연속 불가
    f = [0] * (n + 1)
    f[1] = 2
    if n >= 2:
        f[2] = 3
    for i in range(3, n + 1):
        f[i] = f[i - 1] + f[i - 2]
    return f

print(paint_dp(6))''', 'f(n) = f(n−1) + f(n−2), f(1) = 2, f(2) = 3. 인덱스 0은 안 쓰고 0 그대로.'),
        cq('''def stick_dp(n):           # 파랑·노랑 1cm, 빨강 2cm
    f = [0] * (n + 1)
    f[1] = 2
    if n >= 2:
        f[2] = 5
    for i in range(3, n + 1):
        f[i] = 2 * f[i - 1] + f[i - 2]
    return f

print(stick_dp(5)[3:])''', 'f(n) = 2f(n−1) + f(n−2): f(3) = 2·5 + 2 = 12, f(4) = 2·12 + 5 = 29, f(5) = 2·29 + 12 = 70. [3:]은 3번 칸부터.'),
    ]


# ================================================================ 8장
@algo('coin', '거스름돈 (탐욕)', U8)
def _():
    g = '''def min_coins_greedy(coins, V):
    count = []
    for c in coins:
        cnt = V // c
        count.append(cnt)
        V -= cnt * c
    return count
'''
    return [
        cq(g + '''
c = min_coins_greedy([500, 100, 50, 10], 1260)
print(c, sum(c))''', '큰 동전부터 최대한: 500 × 2, 100 × 2, 50 × 1, 10 × 1.'),
        cq(g + '''
c = min_coins_greedy([6, 4, 1], 8)
print(c, sum(c))''', '6 × 1, 남은 2원은 1 × 2 → 3개. 하지만 4 + 4 = 2개가 최적 → 탐욕이 실패하는 반례.'),
    ]


@algo('fractional', '분수 배낭', U8)
def _():
    fr = '''def knapSack_fractional_greedy(obj, W):
    obj.sort(key=lambda o: o[2] / o[1], reverse=True)   # 무게당 가치 내림차순
    totalValue = 0
    for o in obj:
        if W <= 0:
            break
        if W - o[1] >= 0:
            W -= o[1]
            totalValue += o[2]
        else:
            fraction = W / o[1]
            totalValue += o[2] * fraction
            W = int(W - (o[1] * fraction))
    return totalValue
'''
    return [
        cq(fr + '''
obj = [("A", 10, 60), ("B", 20, 100), ("C", 30, 120)]   # (이름, 무게, 가치)
print(knapSack_fractional_greedy(obj, 50))''', '무게당 가치 A 6, B 5, C 4 → A, B 통째(무게 30, 가치 160), C는 20/30만큼 = 80. 나눗셈이 들어가 실수로 출력.'),
        cq(fr + '''
obj = [("A", 4, 20), ("B", 2, 14), ("C", 5, 15)]
knapSack_fractional_greedy(obj, 6)
print([o[0] for o in obj])''', 'sort는 리스트 자체를 바꿈. 무게당 가치 B 7, A 5, C 3 순서.'),
    ]


@algo('prim', 'Prim', U8)
def _():
    pr = GETMIN + '''
def MSTPrim(vertex, adj):
    vsize = len(vertex)
    dist = [INF] * vsize
    dist[0] = 0
    selected = [False] * vsize
    total = 0
    for i in range(vsize):
        u = getMinVertex(dist, selected)
        selected[u] = True
        total += dist[u]
        print(vertex[u], dist)
        for v in range(vsize):
            if not selected[v] and adj[u][v] is not None:
                if adj[u][v] < dist[v]:
                    dist[v] = adj[u][v]
    print(total)
'''
    return [
        cq(pr + '''
vertex = ['A', 'B', 'C', 'D']
weight = [[None, 3, 1, None],
          [3, None, 2, 4],
          [1, 2, None, 5],
          [None, 4, 5, None]]
MSTPrim(vertex, weight)''', 'dist[0] = 0이라 A부터. dist는 정점을 고른 직후(갱신 전)에 출력. 매번 아직 안 고른 정점 중 dist 최소를 고름: A → C → B → D.'),
        cq(pr + '''
vertex = ['A', 'B', 'C', 'D', 'E']
weight = [[None, 4, None, 6, None],
          [4, None, 3, None, 5],
          [None, 3, None, 7, 2],
          [6, None, 7, None, 8],
          [None, 5, 2, 8, None]]
MSTPrim(vertex, weight)''', '간선 하나의 무게만 dist에 들어감(누적 아님, Dijkstra와 차이). A → B(4) → C(3) → E(2) → D(6).'),
    ]


@algo('kruskal', 'Kruskal·Union-Find', U8)
def _():
    return [
        cq(UF + '''
parent = list(range(6))
union(1, 2)
union(3, 4)
union(2, 4)
union(5, 0)
print(parent)
print(find(4) == find(1), find(5) == find(3))''', 'union은 루트끼리 합치고 작은 번호가 루트. union(2, 4): find(2) = 1, find(4) = 3 → parent[3] = 1. parent는 find(4) 전에 출력되므로 4의 경로 압축은 아직 안 됨.'),
        cq(UF + '''
n = 5
edges = [(4, 1, 2), (1, 1, 3), (3, 2, 3), (2, 3, 4), (5, 4, 5), (6, 2, 5)]   # (비용, a, b)
parent = list(range(n + 1))
edges.sort()
total = 0
for cost, a, b in edges:
    if find(a) != find(b):
        union(a, b)
        total += cost
        print(a, b, cost)
print(total)''', '비용 오름차순으로 보면서 사이클이 안 생기면(루트가 다르면) 선택. (1, 2) 비용 4는 이미 1–3–2가 연결돼 버림.'),
    ]


@algo('dijkstra', 'Dijkstra', U8)
def _():
    dj = GETMIN + '''
def dijkstra(adj, start):
    vsize = len(adj)
    dist = list(adj[start])
    dist[start] = 0
    found = [False] * vsize
    found[start] = True
    for i in range(vsize - 1):
        u = getMinVertex(dist, found)
        found[u] = True
        print(u, end=' ')
        for w in range(vsize):
            if not found[w] and dist[u] + adj[u][w] < dist[w]:
                dist[w] = dist[u] + adj[u][w]
    print()
    return dist
'''
    return [
        cq(dj + '''
adj = [[0, 4, 1, INF],
       [4, 0, 2, 5],
       [1, 2, 0, 8],
       [INF, 5, 8, 0]]
print(dijkstra(adj, 0))''', '첫 줄은 확정 순서, 둘째 줄은 최종 거리. 0에서 1은 직접 4보다 0 → 2 → 1 = 1 + 2 = 3이 짧음. 3은 3 + 5 = 8.'),
        cq(dj + '''
adj = [[0, 2, 6, INF, INF],
       [2, 0, 3, 8, INF],
       [6, 3, 0, 2, 9],
       [INF, 8, 2, 0, 1],
       [INF, INF, 9, 1, 0]]
print(dijkstra(adj, 0))''', '누적 거리가 가장 작은 정점부터 확정: 1(2) → 2(5) → 3(7) → 4(8). Prim과 달리 dist는 출발점부터의 합.'),
    ]


@algo('huffman', '허프만', U8)
def _():
    hf = '''import heapq
def huffman_bits(freq):
    heap = list(freq.values())
    heapq.heapify(heap)
    total = 0
    while len(heap) > 1:
        a = heapq.heappop(heap)
        b = heapq.heappop(heap)
        print(a, '+', b, '=', a + b)
        total += a + b
        heapq.heappush(heap, a + b)
    return total
'''
    return [
        cq(hf + '''
print(huffman_bits({'a': 1, 'b': 2, 'c': 3, 'd': 4}))''', '최소 힙에서 가장 작은 두 개를 꺼내 합침. 합친 값의 합계 = 전체 비트 수 (빈도 × 코드 길이의 합).'),
        cq(hf + '''
print(huffman_bits({'A': 5, 'B': 9, 'C': 12, 'D': 13, 'E': 16, 'F': 45}))''', '교재 예제. 합친 값을 다시 힙에 넣으므로 매번 남은 것 중 가장 작은 두 개가 합쳐집니다.'),
    ]


# ================================================================ 9장
@algo('queen', 'N-Queen', U9)
def _():
    safe = '''def isSafe(board, x, y):
    N = len(board)
    for i in range(y):
        if board[i][x] == 1: return False
    i, j = y - 1, x - 1
    while i >= 0 and j >= 0:
        if board[i][j] == 1: return False
        i, j = i - 1, j - 1
    i, j = y - 1, x + 1
    while i >= 0 and j < N:
        if board[i][j] == 1: return False
        i, j = i - 1, j + 1
    return True
'''
    return [
        cq(safe + '''
board = [[0, 1, 0, 0],
         [0, 0, 0, 0],
         [0, 0, 0, 0],
         [0, 0, 0, 0]]
print(isSafe(board, 0, 1), isSafe(board, 1, 1), isSafe(board, 2, 1), isSafe(board, 3, 1))''', 'isSafe(board, x, y): x = 열, y = 행. 0행 1열의 퀸과 같은 열(x = 1)이거나 대각선(x = 0, 2)이면 False. x = 3만 안전.'),
        cq(safe + '''
def solve(board, y):
    N = len(board)
    if y == N:
        print([row.index(1) for row in board])
        return
    for x in range(N):
        if isSafe(board, x, y):
            board[y][x] = 1
            solve(board, y + 1)
            board[y][x] = 0

solve([[0] * 4 for _ in range(4)], 0)''', '4-Queen의 해는 2개. 각 행에서 퀸이 놓인 열 번호를 출력. 0행의 x를 0부터 시도하므로 0행이 1인 해가 먼저 나옵니다.'),
    ]


@algo('subset', '부분집합의 합', U9)
def _():
    ss = '''def DFS_sum_of_subsets(S, M, level, sol, remaining):
    if sum(sol) == M:
        print(sol)
        return
    if sum(sol) > M or (remaining + sum(sol)) < M:
        return
    for i in range(level, len(S)):
        sol.append(S[i])
        DFS_sum_of_subsets(S, M, i + 1, sol, remaining - S[i])
        sol.pop()
'''
    return [
        cq(ss + '''
S = [2, 3, 5, 6]
DFS_sum_of_subsets(S, 8, 0, [], sum(S))''', '앞에서부터 하나씩 더 골라 봄. 합이 M이면 출력, 넘치거나 남은 것을 다 더해도 모자라면 가지치기.'),
        cq(ss + '''
S = [1, 2, 4, 5]
DFS_sum_of_subsets(S, 6, 0, [], sum(S))''', '합 6을 만드는 부분집합을 고른 순서대로 출력. [1, 2]에서 4를 더하면 7 > 6이라 가지치기.'),
    ]


@algo('perm', '순열', U9)
def _():
    return [
        cq('''def DFS_permutation(data, sol, level, bUsed):
    if level == len(data):
        print(sol)
        return
    for i in range(len(data)):
        if not bUsed[i]:
            sol.append(data[i])
            bUsed[i] = True
            DFS_permutation(data, sol, level + 1, bUsed)
            sol.pop()
            bUsed[i] = False

DFS_permutation([1, 2, 3], [], 0, [False] * 3)''', '자리마다 아직 안 쓴 값을 i = 0부터 고름 → 사전 순 3! = 6줄. 맨 오른쪽 자리부터 바뀝니다.'),
        cq('''def DFS(data, sol, level):
    if level == len(data):
        print(''.join(sol), end=' ')
        return
    for i in range(len(data)):
        sol.append(data[i])
        DFS(data, sol, level + 1)
        sol.pop()

DFS(['X', 'Y'], [], 0)''', 'bUsed 검사가 없으면 같은 값을 여러 번 씀 → 중복 순열 2² = 4개.'),
    ]


@algo('maze', '미로 (DFS)', U9)
def _():
    mz = '''def isSafe(maze, x, y, mark):
    W, H = len(maze[0]), len(maze)
    if x >= 0 and x < W and y >= 0 and y < H:
        if maze[y][x] != 0 and mark[y][x] == 0:
            return True
    return False

def DFS_maze(maze, x, y, sol, mark):
    if not isSafe(maze, x, y, mark):
        return False
    mark[y][x] = 1
    sol[y][x] = 1
    if maze[y][x] == 2:
        return True
    if DFS_maze(maze, x + 1, y, sol, mark): return True   # 오른쪽
    if DFS_maze(maze, x, y + 1, sol, mark): return True   # 아래
    if DFS_maze(maze, x - 1, y, sol, mark): return True   # 왼쪽
    if DFS_maze(maze, x, y - 1, sol, mark): return True   # 위
    sol[y][x] = 0
    return False
'''
    return [
        cq(mz + '''
maze = [[1, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 1, 1, 2],
        [0, 0, 0, 0]]
sol = [[0] * 4 for _ in range(4)]
mark = [[0] * 4 for _ in range(4)]
DFS_maze(maze, 0, 0, sol, mark)
for row in sol:
    print(row)''', '(0, 0)에서 오른쪽 → 아래 → 왼쪽 → 위 순서로 시도. 막다른 길이 없어 sol이 곧 지나간 길. maze[y][x]: y가 행.'),
        cq(mz + '''
maze = [[1, 1, 1, 0],
        [1, 0, 1, 0],
        [1, 0, 0, 0],
        [1, 1, 1, 2]]
sol = [[0] * 4 for _ in range(4)]
mark = [[0] * 4 for _ in range(4)]
DFS_maze(maze, 0, 0, sol, mark)
print(sum(map(sum, mark)), sum(map(sum, sol)))''', '오른쪽이 먼저라 (1, 0) → (2, 0) → (2, 1)로 갔다가 막혀서 되돌아옴(sol만 0, mark는 1 그대로). 그래서 mark 개수 > sol 개수.'),
    ]


@algo('bnb', '0-1 배낭 (분기 한정)', U9)
def _():
    bb = '''nodes = 0
def bound(obj, W, level, weight, profit):
    if weight > W:
        return 0
    pBound = profit
    for j in range(level + 1, len(obj)):
        pBound += obj[j][1]
    return pBound

def knapSack_bnb(obj, W, level=0, weight=0, profit=0, maxProfit=0):
    global nodes
    nodes += 1
    if level == len(obj):
        return maxProfit
    w, p = weight + obj[level][0], profit + obj[level][1]
    if w <= W:
        maxProfit = max(maxProfit, p)
        if bound(obj, W, level, w, p) >= maxProfit:
            maxProfit = knapSack_bnb(obj, W, level + 1, w, p, maxProfit)
    if bound(obj, W, level, weight, profit) >= maxProfit:
        maxProfit = knapSack_bnb(obj, W, level + 1, weight, profit, maxProfit)
    return maxProfit
'''
    return [
        cq(bb + '''
obj = [(2, 40), (3, 50), (4, 60)]   # (무게, 가치)
print(bound(obj, 5, 0, 2, 40), bound(obj, 5, 1, 5, 90), bound(obj, 5, 1, 6, 100))''', 'bound = profit + (level 다음부터) 남은 물건 가치 전부. weight가 W를 넘으면 0.'),
        cq(bb + '''
obj = [(2, 40), (3, 50), (4, 60)]
print(knapSack_bnb(obj, 5), nodes)''', '넣는 가지 → 안 넣는 가지 순서. 넣으면 maxProfit을 먼저 갱신하고 bound가 maxProfit보다 작으면 내려가지 않음. 최대 가치는 물건 1 + 2 = 90.'),
    ]


# ================================================================ 출력
sets, units = [], {}
for key, name, unit, make in ALGOS:
    qs = make()
    assert len(qs) == 2, key
    view = f'fc-{key}'
    for n, it in enumerate(qs, 1):
        it['id'] = f'algo-{view}-{n}'
        it['unit'] = unit
    sets.append({'view': view, 'title': f'{name} · 코드 2문제', 'short': name, 'guide': unit,
                 'storageKey': f'justStudy.algorithm.finalcode.{key}.v1',
                 'questions': [{'id': it.pop('id'), **it} for it in qs]})
    units.setdefault(unit, []).append(view)
    print(view, [it['answer'].replace('\n', ' / ')[:70] for it in sets[-1]['questions']])

src = "import type { AlgorithmMockSet } from './algorithmMockSets'\n\n"
src += '// 기말 범위 코드 읽기 연습: 알고리즘마다 짧은 코드 2문제. 학습용이며 실제 기출이 아닙니다.\n'
src += '// 정답은 scripts/algorithm-mock/code_practice_gen.py가 코드를 실제로 실행한 출력입니다. 손으로 고치지 말고 생성기를 다시 돌리세요.\n'
src += '// 실행: python scripts/algorithm-mock/code_practice_gen.py src/features/algorithm/data/finalCodePractice.ts\n'
src += 'export const finalCodeUnits: { unit: string; views: string[] }[] = ' + json.dumps([{'unit': u, 'views': v} for u, v in units.items()], ensure_ascii=False) + '\n\n'
src += 'export const finalCodeSets: AlgorithmMockSet[] = ' + json.dumps(sets, ensure_ascii=False, indent=2) + '\n'
APP_FILE.write_text(src, encoding='utf-8')
print(len(sets), 'algorithms,', sum(len(s['questions']) for s in sets), 'questions')
