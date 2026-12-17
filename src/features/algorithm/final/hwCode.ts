import { doc } from './drillCode'

/* 시각화 문제에 붙이는 9~14주차 과제 코드 (과제 파일 그대로, 줄 끝 #@태그는 강조용) */

export const coinDpCode = doc('거스름돈 DP · 12주차 과제 3', `
def coin_change_dp(coins, M):
    n = len(coins)
    C = [[INF] * (M + 1) for _ in range(n + 1)]   # 0번 행 : 동전 없음 #@init
    C[0][0] = 0 #@init
    for i in range(1, n + 1):
        d = coins[i - 1] #@row
        for j in range(M + 1):
            C[i][j] = C[i - 1][j]                  # i번째 동전을 안 쓰는 경우 #@up
            if j >= d: #@test
                C[i][j] = min(C[i][j - d] + 1, C[i][j])   # i번째 동전을 쓰는 경우 #@use
    return C #@ret`)

export const binoCode = doc('이항계수 · 11주차 과제', `
cnt = 0
def bino_coef_dc(n, k):                  # 분할 정복 #@dc
    global cnt #@dc
    cnt += 1                             # 호출될 때마다 +1 #@dc
    if k == 0 or k == n: #@dc
        return 1 #@dc
    return bino_coef_dc(n-1, k-1) + bino_coef_dc(n-1, k) #@dc

def bino_coef_dp(n, k):                  # 동적 계획법
    C = [[-1 for _ in range(k + 1)] for _ in range(n + 1)]
    for i in range(n + 1):               # 0번 행 ~ n번 행 #@loop
        for j in range(min(i, k) + 1):   # 0번 열 ~ min(i, k)번 열 #@loop
            if j == 0 or j == i: #@base
                C[i][j] = 1              # 기반 상황 #@base
            else:
                C[i][j] = C[i-1][j-1] + C[i-1][j]   # 윗줄 j-1칸 + j칸 #@gen
    return C[n][k]`)

export const fibMemoCode = doc('피보나치 메모이제이션 · 11주차 (cnt 추가)', `
cnt = 0
def fib_dp_mem(n):
    global cnt
    cnt += 1                             # 불릴 때마다 +1 #@call
    if mem[n] is None:                   # 1. n번 칸이 비었나 #@test
        if n < 2:                        # 2. 기저값 저장 #@base
            mem[n] = n #@base
        else:                            # 3. 앞 두 항을 재귀로 #@rec
            mem[n] = fib_dp_mem(n - 1) + fib_dp_mem(n - 2) #@rec
    return mem[n]                        # 4. 저장된 값 반환 #@ret

mem = [None] * (n + 1)
print(fib_dp_mem(n), cnt) #@out`)

export const paintCode = doc('아파트 칠하기 · 12주차 과제 1', `
# 맨 위층이 노랑 -> 아래 n-1층은 아무렇게나 : f(n-1)
# 맨 위층이 파랑 -> 바로 아래층은 노랑 : f(n-2)
def paint_dp(n):
    f = [0] * (n + 1)
    f[1] = 2 #@base
    if n >= 2: #@base
        f[2] = 3 #@base
    for i in range(3, n + 1):          # 상향식으로 표 채우기 #@loop
        f[i] = f[i - 1] + f[i - 2] #@loop
    return f`)

export const stickCode = doc('막대 만들기 · 12주차 과제 2', `
# 마지막 막대가 파랑/노랑(1cm) -> 2 * f(n-1)
# 마지막 막대가 빨강(2cm)      -> f(n-2)
def stick_dp(n):
    f = [0] * (n + 1)
    f[1] = 2 #@base
    if n >= 2: #@base
        f[2] = 5 #@base
    for i in range(3, n + 1):          # 상향식으로 표 채우기 #@loop
        f[i] = 2 * f[i - 1] + f[i - 2] #@loop
    return f`)

export const permCode = doc('순열 · 14주차 과제 1', `
def DFS_permutation(data, sol, level, bUsed):
    if level == len(data):           # ① 순열 하나 완성 #@done
        print(sol) #@done
        return #@done
    for i in range(len(data)): #@loop
        if not bUsed[i]: #@loop
            sol.append(data[i])      # ② 선택 #@pick
            bUsed[i] = True #@pick
            DFS_permutation(data, sol, level + 1, bUsed)   # ③ 다음 자리 #@pick
            sol.pop()                # ④ 되돌리기 #@undo
            bUsed[i] = False #@undo

all_permutations(['A', 'B', 'C'])`)

export const mazeCode = doc('미로 · 14주차 과제 3', `
def isSafe(maze, x, y, mark):
    W, H = len(maze[0]), len(maze)
    if x >= 0 and x < W and y >= 0 and y < H: #@safe
        if maze[y][x] != 0 and mark[y][x] == 0: #@safe
            return True #@safe
    return False #@safe

def DFS_maze(maze, x, y, sol, mark):
    if not isSafe(maze, x, y, mark):
        return False
    mark[y][x] = 1          # 방문 표시 #@mark
    sol[y][x] = 1           # 일단 경로에 포함 #@mark
    if maze[y][x] == 2:     # ① 출구 #@exit
        return True #@exit
    # ② 4방향 (오른쪽 -> 아래 -> 왼쪽 -> 위)
    if DFS_maze(maze, x + 1, y, sol, mark): return True #@dir
    if DFS_maze(maze, x, y + 1, sol, mark): return True #@dir
    if DFS_maze(maze, x - 1, y, sol, mark): return True #@dir
    if DFS_maze(maze, x, y - 1, sol, mark): return True #@dir
    sol[y][x] = 0           # ③ 막다른 길: 백트래킹 #@back
    return False #@back

solve_maze(maze, 3, 0)    # 입구: x=3, y=0`)

export const bnbCode = doc('0-1 배낭 분기 한정 · 14주차 과제 5', `
def bound(obj, W, level, weight, profit):
    if weight > W: #@bound
        return 0 #@bound
    pBound = profit #@bound
    for j in range(level + 1, len(obj)): #@bound
        pBound += obj[j][1]       # 남은 물건을 전부 넣었다고 가정 #@bound
    return pBound #@bound

def knapSack_bnb(obj, W, level=0, weight=0, profit=0, maxProfit=0):
    global nodes
    nodes += 1 #@node
    if level == len(obj): #@node
        return maxProfit #@node
    # ① 넣는 경우 (용량이 남을 때만)
    w, p = weight + obj[level][0], profit + obj[level][1] #@in
    if w <= W: #@in
        maxProfit = max(maxProfit, p) #@in
        if bound(obj, W, level, w, p) >= maxProfit: #@in
            maxProfit = knapSack_bnb(obj, W, level + 1, w, p, maxProfit) #@in
    # ② 넣지 않는 경우
    if bound(obj, W, level, weight, profit) >= maxProfit: #@out
        maxProfit = knapSack_bnb(obj, W, level + 1, weight, profit, maxProfit) #@out
    return maxProfit #@ret`)

export const radixCode = doc('기수 정렬 · 10주차 과제 1', `
BUCKETS = 10
DIGITS = 3
def radix_sort(A):
    queues = [[] for _ in range(BUCKETS)]
    factor = 1                 # 현재 자리 (1, 10, 100) #@factor
    for d in range(DIGITS):    # 낮은 자리부터 #@factor
        for x in A: #@put
            queues[(x // factor) % BUCKETS].append(x) #@put
        i = 0
        for b in range(BUCKETS):          # 버킷 0~9 순서대로 #@get
            while queues[b]: #@get
                A[i] = queues[b].pop(0)   # 먼저 들어간 것부터 (FIFO) #@get
                i += 1 #@get
        factor *= BUCKETS #@factor
        print("step", d + 1, A) #@print`)

export const alphaCode = doc('알파벳 카운팅 정렬 · 10주차 과제 4', `
def key(ch):
    # 알파벳 순서가 먼저, 같은 글자면 소문자 → 대문자 (k = 52)
    return (ord(ch.lower()) - ord('a')) * 2 + (1 if ch.isupper() else 0) #@key

def counting_sort_alpha(A):
    k = 52
    output = [None] * len(A)
    count = [0] * k
    for ch in A:                          # ① 빈도 #@freq
        count[key(ch)] += 1 #@freq
    for i in range(1, k):                 # ② 누적합 #@cum
        count[i] += count[i - 1] #@cum
    for i in range(len(A) - 1, -1, -1):   # ③ 뒤에서부터 배치 #@place
        count[key(A[i])] -= 1 #@place
        output[count[key(A[i])]] = A[i] #@place
    return output #@ret`)

export const closestCode = doc('최근접 쌍 · 9주차 과제', `
def closest_pair_dist(P, n):            # P는 x좌표 순으로 정렬됨
    if n <= 3:
        return closest_pair(P)            # 억지 기법 #@brute
    mid = n // 2 #@mid
    mid_x = P[mid][0] #@mid
    dl = closest_pair_dist(P[:mid], mid) #@dl
    dr = closest_pair_dist(P[mid:], n - mid) #@dr
    d = min(dl, dr) #@d
    Pm = [p for p in P if abs(p[0] - mid_x) < d] #@strip
    return strip_closest(Pm, d) #@sc

def strip_closest(P, d):
    d_min = d
    P.sort(key=lambda p: p[1])            # y좌표 순 #@sc
    for i in range(len(P)): #@sc
        j = i + 1 #@sc
        while j < len(P) and (P[j][1] - P[i][1]) < d_min: #@sc
            d_min = min(d_min, distance(P[i], P[j])) #@sc
            j += 1 #@sc
    return d_min #@sc`)
