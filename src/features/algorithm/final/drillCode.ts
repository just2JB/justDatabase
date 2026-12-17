/* 시각화 문제 옆에 띄우는 코드.
 * 줄 끝의 `#@태그`는 화면에 나오지 않고, 문제 단계가 그 줄을 강조할 때 쓴다. 한 줄에 태그 여러 개 가능 (#@a,b). */
export type CodeDoc = { title: string; lines: string[]; tags: Record<string, number[]> }
export function doc(title: string, src: string): CodeDoc {
  const tags: Record<string, number[]> = {}
  const lines = src.replace(/^\n/, '').split('\n').map((raw, i) => {
    const m = raw.match(/\s*#@([\w,]+)$/)
    if (!m) return raw
    m[1].split(',').forEach(t => { (tags[t] ??= []).push(i) })
    return raw.slice(0, m.index)
  })
  return { title, lines, tags }
}

export const travCode = {
  pre: doc('전위 순회 코드', `
def preorder(n):
    if n is not None: #@none
        print(n.data, end=' ')     # ① 나부터 출력 #@print
        preorder(n.left)           # ② 왼쪽 전부 #@left
        preorder(n.right)          # ③ 오른쪽 전부 #@right`),
  in: doc('중위 순회 코드', `
def inorder(n):
    if n is not None: #@none
        inorder(n.left)            # ① 왼쪽 전부 #@left
        print(n.data, end=' ')     # ② 나 출력 #@print
        inorder(n.right)           # ③ 오른쪽 전부 #@right`),
  post: doc('후위 순회 코드', `
def postorder(n):
    if n is not None: #@none
        postorder(n.left)          # ① 왼쪽 전부 #@left
        postorder(n.right)         # ② 오른쪽 전부 #@right
        print(n.data, end=' ')     # ③ 나는 맨 나중 #@print`),
  level: doc('레벨 순회 코드 (큐 사용)', `
def levelorder(root):
    queue = [root]                 # 루트부터 줄 세움 #@init
    while len(queue) > 0: #@loop
        n = queue.pop(0)           # 맨 앞을 꺼내서 #@pop
        print(n.data, end=' ')     # 바로 출력 #@print
        if n.left is not None:     # 자식은 줄 맨 뒤로 #@push
            queue.append(n.left) #@push
        if n.right is not None: #@push
            queue.append(n.right) #@push`),
}

export const blurayCode = doc('블루레이 풀이 코드 (참고)', `
def disks_needed(L, size):
    cnt, cur = 1, 0                # 장 수, 지금 장에 담긴 합 #@need
    for x in L: #@need
        if cur + x > size:         # 넘치면 #@need
            cnt, cur = cnt + 1, 0  # 새 장 시작 #@need
        cur += x #@need
    return cnt #@need

def bluray(L, M):
    lo = max(L) #@lo
    hi = sum(L) #@hi
    while lo <= hi: #@loop
        mid = (lo + hi) // 2 #@mid
        if disks_needed(L, mid) <= M: #@test
            hi = mid - 1           # 된다 → 더 작은 크기도? #@ok
        else:
            lo = mid + 1           # 안 된다 → 더 크게 #@no
    return lo #@ret`)

export const countingCode = doc('카운팅 정렬 · 과제/특강 코드', `
def counting_sort(A, MAX_VAL):
    output = [0] * len(A)
    count = [0] * MAX_VAL
    for i in A:                    # 빈도 세기 #@freq
        count[i] += 1 #@freq
    for i in range(1, MAX_VAL):    # 누적합 #@cum
        count[i] += count[i - 1] #@cum
    print("count :", count)
    for i in range(len(A)):        # 앞에서부터 배치 #@loop
        output[count[A[i]] - 1] = A[i] #@place
        count[A[i]] -= 1 #@dec
    return output`)

export const horspoolCode = doc('호스풀 · 과제/특강 코드', `
def shift_table(pat):
    m = len(pat)
    tbl = [m] * 128                # 기본값은 전부 m #@def
    for i in range(m - 1):         # 마지막 글자는 제외 #@tbl
        tbl[ord(pat[i])] = m - 1 - i #@tbl
    return tbl

def search_horspool(T, P):
    m, n = len(P), len(T)
    t = shift_table(P)
    i = m - 1                      # 패턴 끝 칸의 텍스트 위치
    while i <= n - 1: #@loop
        k = 0                      # 뒤에서부터 맞은 글자 수 #@cmp
        while k <= m - 1 and P[m-1-k] == T[i-k]: #@cmp
            k += 1 #@cmp
        if k == m:                 # 전부 맞음 #@full
            return i - m + 1 #@full
        i += t[ord(T[i])]          # 끝 칸 글자로 이동 #@move
    return -1 #@fail`)

export const knapCode = doc('0-1 배낭 · 11주차 과제 코드', `
def knapSack_dp(W, wt, val, n):
    A = [[0 for _ in range(W+1)] for _ in range(n+1)]
    for i in range(1, n + 1):          # 물건 i까지 고려 #@loop
        for w in range(1, W + 1):      # 용량 w일 때 #@loop
            weight, value = wt[i-1], val[i-1] #@item
            if weight > w:             # 너무 무거움 #@heavy
                A[i][w] = A[i-1][w] #@copy
            else:
                valWith = value + A[i-1][w-weight] #@with
                valWithout = A[i-1][w] #@without
                A[i][w] = max(valWith, valWithout) #@max
    return A[n][W] #@ret

# 역추적: 오른쪽 아래 칸에서 위로
w = W
for i in range(n, 0, -1): #@bt
    if A[i][w] != A[i-1][w]:           # 값이 달라졌다 #@bt
        print("물건", i, "넣음") #@took
        w -= wt[i-1] #@took`)

export const lcsCode = doc('LCS · 12주차 과제 코드', `
def lcs_dp(X, Y):
    m, n = len(X), len(Y)
    L = [[None] * (n+1) for _ in range(m+1)]
    for i in range(m + 1):
        for j in range(n + 1):
            if i == 0 or j == 0:
                L[i][j] = 0
            elif X[i-1] == Y[j-1]:         # 같은 글자 #@cmp
                L[i][j] = L[i-1][j-1] + 1 #@diag
            else:                          # 다른 글자 #@else
                L[i][j] = max(L[i-1][j], L[i][j-1]) #@max
    return L[m][n] #@ret`)

export const floydCode = doc('Floyd · 12주차 과제 코드', `
def shortest_path_floyd(vertex, W):
    vsize = len(vertex)
    D = copy.deepcopy(W)
    for k in range(vsize):            # 거쳐 갈 정점 #@k
        for i in range(vsize):        # 출발
            for j in range(vsize):    # 도착
                if D[i][k] + D[k][j] < D[i][j]: #@cmp
                    D[i][j] = D[i][k] + D[k][j] #@set
    printD(D)`)

export const primCode = doc('Prim · 13주차 과제 코드', `
def getMinVertex(dist, selected):
    minv, mindist = -1, INF
    for v in range(len(dist)):
        if not selected[v] and dist[v] < mindist: #@min
            mindist = dist[v] #@min
            minv = v #@min
    return minv

def MSTPrim(vertex, adj):
    vsize = len(vertex)
    dist = [INF] * vsize
    dist[0] = 0                       # 시작 정점 A #@init
    selected = [False] * vsize
    total = 0
    for i in range(vsize):
        u = getMinVertex(dist, selected) #@pick
        selected[u] = True #@pick
        total += dist[u] #@total
        print(vertex[u], ':', dist)
        for v in range(vsize):
            if not selected[v] and adj[u][v] is not None: #@upd
                if adj[u][v] < dist[v]: #@upd
                    dist[v] = adj[u][v]   # 간선 하나의 비용 #@upd
    print('MST 총 비용 =', total) #@end`)

export const kruskalCode = doc('Kruskal · 13주차 과제 코드', `
def find(x):                          # x가 속한 묶음의 대표 #@find
    if parent[x] != x: parent[x] = find(parent[x]) #@find
    return parent[x] #@find

def union(a, b):                      # 두 묶음 합치기 #@union
    a, b = find(a), find(b) #@union
    if a < b: parent[b] = a           # 작은 번호가 대표 #@union
    else: parent[a] = b #@union

edges.sort()                          # 비용 오름차순
for cost, a, b in edges: #@loop
    if find(a) != find(b):            # 다른 묶음이면 #@test
        union(a, b); result += cost #@take
    print(a, b, parent)`)

export const dijkstraCode = doc('Dijkstra · 13주차 과제 코드', `
def getMinVertex(dist, selected):
    minv, mindist = -1, INF
    for v in range(len(dist)):
        if not selected[v] and dist[v] < mindist: #@min
            mindist = dist[v] #@min
            minv = v #@min
    return minv

def shortest_path_dijkstra(vtx, adj, start):
    vsize = len(vtx)
    dist = list(adj[start])           # 시작점에서 바로 가는 거리 #@init
    dist[start] = 0
    path = [start] * vsize
    found = [False] * vsize
    found[start] = True
    for i in range(vsize - 1):
        print('Step%2d:' % (i + 1), dist)
        u = getMinVertex(dist, found) #@pick
        found[u] = True #@pick
        for w in range(vsize):
            if not found[w] and dist[u] + adj[u][w] < dist[w]: #@upd
                dist[w] = dist[u] + adj[u][w]   # 누적 거리 #@upd
                path[w] = u #@upd
    print('최종  :', dist)`)

export const huffmanCode = doc('허프만 (참고 코드 · 최소 힙 사용)', `
import heapq

def huffman(freq):                    # freq = [(빈도, 글자), ...]
    heap = [(w, c) for w, c in freq]
    heapq.heapify(heap)
    while len(heap) > 1:              # 하나 남을 때까지 #@loop
        a = heapq.heappop(heap)       # 가장 작은 것 #@pop
        b = heapq.heappop(heap)       # 그다음 작은 것 #@pop
        heapq.heappush(heap, (a[0] + b[0], (a, b)))   # 합쳐서 다시 넣기 #@push
    return heap[0]

# 코드: 루트 → 리프, 왼쪽 0 · 오른쪽 1 #@code
# 전체 비트 수 = 빈도 × 코드 길이의 합 #@bits`)

export const fracCode = doc('분수 배낭 · 13주차 과제 코드', `
def knapSack_fractional_greedy(obj, W):   # (이름, 무게, 가치)
    obj.sort(key=lambda o: o[2] / o[1], reverse=True) #@sort
    totalValue = 0
    for o in obj: #@next
        if W <= 0: #@stop
            break #@stop
        if W - o[1] >= 0:             # 통째로 들어감 #@fit
            W -= o[1] #@whole
            totalValue += o[2] #@whole
        else:                         # 넘치면 잘라서
            fraction = W / o[1] #@part
            totalValue += o[2] * fraction #@part
            W = int(W - (o[1] * fraction)) #@part
    return totalValue #@ret`)

export const coinCode = doc('거스름돈 탐욕 · 13주차 과제 코드', `
def min_coins_greedy(coins, V):       # coins는 큰 것부터
    count = []
    for i in range(len(coins)):
        cnt = V // coins[i]           # 이 동전 최대 몇 개? #@cnt
        count.append(cnt) #@cnt
        V -= cnt * coins[i]           # 남은 금액 #@sub
    return count #@ret`)

export const queenCode = doc('N-Queen · 14주차 과제 코드', `
def isSafe(board, x, y):              # y행 x열에 놓아도 되나?
    N = len(board)
    for i in range(y):                # ① 같은 열 #@col
        if board[i][x] == 1: return False #@col
    i, j = y - 1, x - 1               # ② 왼쪽 위 대각선 #@dl
    while i >= 0 and j >= 0: #@dl
        if board[i][j] == 1: return False #@dl
        i, j = i - 1, j - 1 #@dl
    i, j = y - 1, x + 1               # ③ 오른쪽 위 대각선 #@dr
    while i >= 0 and j < N: #@dr
        if board[i][j] == 1: return False #@dr
        i, j = i - 1, j + 1 #@dr
    return True #@safe

def solve_N_Queen(board, y):
    N = len(board)
    if y == N:                        # 마지막 행까지 다 놓음 #@sol
        printBoard(board); return #@sol
    for x in range(N): #@loop
        if isSafe(board, x, y): #@test
            board[y][x] = 1           # 놓고 #@put
            solve_N_Queen(board, y + 1)   # 다음 행으로 #@put
            board[y][x] = 0           # 돌아오면 치움 #@undo`)

export const subsetCode = doc('부분집합의 합 · 14주차 과제 코드', `
def DFS_sum_of_subsets(S, M, level, sol, remaining):
    if sum(sol) == M:                 # ① 딱 맞음 #@sol
        print(sol) #@sol
        return #@sol
    if sum(sol) > M or (remaining + sum(sol)) < M:   # ②③ #@cut
        return #@cutret
    for i in range(level, len(S)):    # ④ 하나씩 더 골라 봄 #@loop
        sol.append(S[i]) #@loop
        DFS_sum_of_subsets(S, M, i+1, sol, remaining-S[i]) #@loop
        sol.pop()`)

export const npCode = doc('검사는 빠르고, 찾기는 느리다 (부분집합의 합 예)', `
# 답을 받아서 맞는지 검사: O(n) → 그래서 NP #@verify
def verify(S, M, cert):               # cert = 고른 칸 번호들 #@verify
    return len(set(cert)) == len(cert) and \\
           sum(S[i] for i in cert) == M #@verify

# 답을 직접 찾기: 2^n 가지를 다 봄 #@solve
def solve(S, M):
    n = len(S)
    for bits in range(2 ** n): #@solve
        if sum(S[i] for i in range(n) if bits >> i & 1) == M: #@solve
            return True
    return False`)
