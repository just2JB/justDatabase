import type { ReactNode } from 'react'

/* ‘알고리즘 한눈에 보기’ 카드의 그림. AlgoAbout.tsx 예시와 같은 값을 그린다.
 * Prim·Kruskal·Dijkstra는 같은 그래프를 써서 결과를 비교할 수 있게 했다. */
const K = '#334155', M = '#94a3b8', G = '#059669', GF = '#d1fae5', R = '#dc2626', RF = '#fee2e2', B = '#2563eb', BF = '#dbeafe', Y = '#fef3c7', O = '#ea580c', V = '#ede9fe'
type P = { x: number; y: number }
const mono = 'Consolas, D2Coding, monospace'

function Nd({ x, y, t, f = '#fff', s = K, r = 11, fs = 10.5 }: P & { t: ReactNode; f?: string; s?: string; r?: number; fs?: number }) {
  return <g><circle cx={x} cy={y} r={r} fill={f} stroke={s} strokeWidth={1.5} /><text x={x} y={y + fs * .36} fontSize={fs} fontWeight={700} fill={s} textAnchor="middle">{t}</text></g>
}
function Tx({ x, y, children, fs = 10, c = K, a = 'start', w = 500, m }: P & { children: ReactNode; fs?: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: number; m?: boolean }) {
  return <text x={x} y={y} fontSize={fs} fill={c} textAnchor={a} fontWeight={w} fontFamily={m ? mono : undefined}>{children}</text>
}
function Ln({ a, b, c = M, w = 1.5, dash }: { a: P; b: P; c?: string; w?: number; dash?: boolean }) {
  return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={w} strokeDasharray={dash ? '4 3' : undefined} />
}
/** 화살표. cut만큼 양 끝을 줄여 원 테두리에서 멈춘다 */
function Ar({ a, b, c = M, w = 1.5, cut = 0, dash }: { a: P; b: P; c?: string; w?: number; cut?: number; dash?: boolean }) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, h = 6
  const s = { x: a.x + ux * cut, y: a.y + uy * cut }, e = { x: b.x - ux * cut, y: b.y - uy * cut }
  const pts = `${e.x},${e.y} ${e.x - ux * h - uy * h * .5},${e.y - uy * h + ux * h * .5} ${e.x - ux * h + uy * h * .5},${e.y - uy * h - ux * h * .5}`
  return <g><Ln a={s} b={{ x: e.x - ux * h * .7, y: e.y - uy * h * .7 }} c={c} w={w} dash={dash} /><polygon points={pts} fill={c} /></g>
}
function Cells({ x, y, v, w = 20, h = 16, hi = [], f = GF, fs = 10, dim }: P & { v: (string | number)[]; w?: number; h?: number; hi?: number[]; f?: string; fs?: number; dim?: boolean }) {
  return <g opacity={dim ? .4 : 1}>{v.map((t, i) => <g key={i}><rect x={x + i * w} y={y} width={w} height={h} fill={hi.includes(i) ? f : '#fff'} stroke={M} /><text x={x + i * w + w / 2} y={y + h / 2 + fs * .36} fontSize={fs} fontWeight={600} fill={K} textAnchor="middle">{t}</text></g>)}</g>
}
function Tag({ x, y, t, c = K, bg = '#fff' }: P & { t: ReactNode; c?: string; bg?: string }) {
  return <g><rect x={x - 12} y={y - 7} width={24} height={14} rx={4} fill={bg} /><text x={x} y={y + 3.6} fontSize={10} fontWeight={700} fill={c} textAnchor="middle">{t}</text></g>
}

/* ── 그래프 (Prim · Kruskal · Dijkstra 공용) ── */
const gv: Record<string, P> = { A: { x: 25, y: 35 }, B: { x: 105, y: 20 }, C: { x: 200, y: 25 }, D: { x: 55, y: 100 }, E: { x: 170, y: 95 } }
const ge: [string, string, number][] = [['A', 'B', 4], ['A', 'D', 6], ['B', 'C', 3], ['B', 'D', 8], ['B', 'E', 5], ['C', 'E', 2], ['D', 'E', 9]]
type Mark = { c: string; label: string; dash?: boolean; thin?: boolean; ink?: string }
function Graph({ mark, extra, fill = '#fff' }: { mark: Record<string, Mark>; extra?: (n: string, p: P) => ReactNode; fill?: string }) {
  return <g>
    {ge.map(([u, v, w]) => { const m = mark[u + v], a = gv[u], b = gv[v]; return <Ln key={u + v} a={a} b={b} c={m ? m.c : '#cbd5e1'} w={m && !m.thin ? 3.2 : 1.3} dash={m?.dash} /> })}
    {ge.map(([u, v, w]) => { const m = mark[u + v], a = gv[u], b = gv[v]; return <Tag key={u + v} x={(a.x + b.x) / 2} y={(a.y + b.y) / 2} t={m ? m.label : w} c={m ? m.ink ?? m.c : M} /> })}
    {Object.entries(gv).map(([n, p]) => <g key={n}><Nd x={p.x} y={p.y} t={n} f={fill} />{extra?.(n, p)}</g>)}
  </g>
}

const pics: Record<string, () => ReactNode> = {
  traversal: () => { const seq = (y: number, name: string, s: string) => <text x={110} y={y} fontSize={11} fill={K}><tspan fontWeight={700} fill={M}>{name}</tspan>{s.split(' ').map((ch, i) => <tspan key={i} dx={i ? 4 : 8} fill={ch === 'A' ? G : K} fontWeight={ch === 'A' ? 800 : 600}>{(i ? '→ ' : '') + ch}</tspan>)}</text>
    return <>
      <Ln a={{ x: 50, y: 30 }} b={{ x: 22, y: 75 }} /><Ln a={{ x: 50, y: 30 }} b={{ x: 78, y: 75 }} />
      <Nd x={50} y={30} t="A" f={GF} s={G} /><Nd x={22} y={75} t="B" /><Nd x={78} y={75} t="C" />
      <Tx x={50} y={108} a="middle" fs={9} c={M}>초록 A = 루트(“나”)</Tx>
      {seq(28, '전위', 'A B C')}{seq(54, '중위', 'B A C')}{seq(80, '후위', 'B C A')}{seq(106, '레벨', 'A B C')}
    </> },
  build: () => <>
    <Tx x={4} y={36} m fs={10}>TNode(<tspan fill={G} fontWeight={800}>'A'</tspan>,</Tx>
    <Tx x={16} y={54} m fs={10}>TNode(<tspan fill={B} fontWeight={800}>'B'</tspan>, None, None),</Tx>
    <Tx x={16} y={72} m fs={10}><tspan fill={R} fontWeight={800}>None</tspan>)</Tx>
    <Tx x={4} y={100} fs={9} c={M}>(값, 왼쪽, 오른쪽) 순서</Tx>
    <Ar a={{ x: 150, y: 55 }} b={{ x: 172, y: 55 }} />
    <Ln a={{ x: 215, y: 30 }} b={{ x: 190, y: 82 }} /><Ln a={{ x: 215, y: 30 }} b={{ x: 240, y: 82 }} dash />
    <Nd x={215} y={30} t="A" f={GF} s={G} /><Nd x={190} y={82} t="B" f={BF} s={B} />
    <circle cx={240} cy={82} r={11} fill="#fff" stroke={R} strokeDasharray="3 2" /><Tx x={240} y={85} a="middle" fs={7.5} c={R} w={700}>None</Tx>
    <Tx x={190} y={108} a="middle" fs={9} c={M}>왼쪽</Tx><Tx x={240} y={108} a="middle" fs={9} c={M}>오른쪽</Tx><Tx x={240} y={120} a="middle" fs={8.5} c={R}>빈 자리</Tx>
  </>,
  bluray: () => { const groups = [[1, 2, 3, 4, 5], [6, 7], [8, 9]], fills = [BF, V, GF]; let x = 8
    return <>
      <Tx x={8} y={18} fs={10.5} w={700}>크기 17로 앞에서부터 담기 → <tspan fill={G}>3장</tspan> (16이면 4장)</Tx>
      {groups.map((g, gi) => { const x0 = x, segs = g.map(len => { const r = <g key={len}><rect x={x} y={34} width={len * 5} height={22} fill={fills[gi]} stroke="#fff" strokeWidth={1.5} />{len > 1 && <Tx x={x + len * 2.5} y={49} a="middle" fs={9} w={700}>{len}</Tx>}</g>; x += len * 5; return r })
        const sum = g.reduce((a, b) => a + b, 0), x1 = x; x += 8
        return <g key={gi}>{segs}<path d={`M${x0} 62 v5 H${x1} v-5`} fill="none" stroke={M} /><Tx x={(x0 + x1) / 2} y={80} a="middle" fs={9.5} w={700}>{gi + 1}장 · {sum}</Tx></g> })}
      <Tx x={8} y={104} fs={9.5} c={M}>lo = 9 (가장 긴 강의) ~ hi = 45 (전체 합)을 이진 탐색</Tx>
    </> },
  counting: () => <>
    <Tx x={4} y={17} fs={10} w={700}>A</Tx><Cells x={56} y={5} v={[2, 0, 2, 1]} />
    {[0, 1, 2].map(i => <Tx key={i} x={66 + i * 20} y={39} a="middle" fs={8} c={M}>{i}</Tx>)}
    <Tx x={4} y={54} fs={10} w={700}>빈도</Tx><Cells x={56} y={42} v={[1, 1, 2]} />
    <Tx x={4} y={80} fs={10} w={700}>누적합</Tx><Cells x={56} y={68} v={[1, 2, 4]} hi={[0, 1, 2]} f={Y} />
    <Tx x={124} y={80} fs={9} c={M}>= 그 값 이하의 개수</Tx>
    <Tx x={4} y={110} fs={10} w={700}>output</Tx><Cells x={56} y={98} v={[0, 1, 2, 2]} hi={[0, 1, 2, 3]} />
    <Tx x={144} y={110} fs={9} c={M}>x를 count[x]−1 칸에</Tx>
    <Ar a={{ x: 100, y: 86 }} b={{ x: 100, y: 97 }} />
  </>,
  horspool: () => { const T = 'HELLO WORLD'.split(''), w = 19, x0 = 22
    const pat = (s: number, y: number, ok?: boolean) => <Cells x={x0 + s * w} y={y} v={'WORLD'.split('')} w={w} h={17} hi={ok ? [0, 1, 2, 3, 4] : [4]} f={ok ? GF : RF} dim={!ok} />
    return <>
      {T.map((_, i) => <Tx key={i} x={x0 + i * w + w / 2} y={9} a="middle" fs={7.5} c={M}>{i}</Tx>)}
      <Cells x={x0} y={12} v={T.map(c => c === ' ' ? '␣' : c)} w={w} h={18} hi={[4, 7]} f={Y} />
      {pat(0, 40)}<Tx x={x0 + 5 * w + 6} y={52} fs={9} c={O} w={700}>끝 칸 O → +3</Tx>
      {pat(3, 64)}<Tx x={x0 + 8 * w + 6} y={76} fs={9} c={O} w={700}>O → +3</Tx>
      {pat(6, 88, true)}<Tx x={x0} y={101} fs={9.5} c={G} w={700}>전부 일치 → 반환 6</Tx>
      <Tx x={x0} y={122} fs={9} c={M}>시프트표: W 4 · O 3 · R 2 · L 1 · 나머지 5</Tx>
    </> },
  knapsack: () => { const rows = [[0, 0, 0, 0, 0, 0], [0, 0, 3, 3, 3, 3], [0, 0, 3, 4, 4, 7], [0, 0, 3, 4, 5, 7]], lab = ['없음', '① (2, 3)', '② (3, 4)', '③ (4, 5)'], x0 = 70, w = 24, h = 16
    const cx = (j: number) => x0 + j * w + w / 2, cy = (i: number) => 18 + i * h + h / 2
    return <>
      {[0, 1, 2, 3, 4, 5].map(j => <Tx key={j} x={cx(j)} y={13} a="middle" fs={8.5} c={M}>w={j}</Tx>)}
      {rows.map((r, i) => <g key={i}><Tx x={4} y={cy(i) + 3.5} fs={9} w={600}>{lab[i]}</Tx><Cells x={x0} y={18 + i * h} v={r} w={w} h={h} hi={i === 3 ? [5] : i === 1 ? [2] : i === 2 ? [5] : []} f={i === 3 ? GF : i === 1 ? Y : BF} /></g>)}
      <Tx x={x0 + 6 * w + 5} y={cy(2) + 3.5} fs={9.5} c={B} w={800}>= 3 + 4</Tx>
      <Tx x={4} y={104} fs={9.5} c={M}>칸 = max(위 칸, 위 행의 w−무게 칸 + 가치)</Tx>
      <Tx x={4} y={120} fs={10} w={700}>답 = 오른쪽 아래 <tspan fill={G}>7</tspan> (물건 ①+②)</Tx>
    </> },
  lcs: () => { const X = 'ABCBDAB'.split(''), Yy = 'BDCABA'.split(''), xi = (i: number) => 34 + i * 30, yi = (j: number) => 46 + j * 32, mx = [1, 2, 3, 5], my = [0, 2, 4, 5]
    return <>
      <Tx x={6} y={32} fs={11} w={800} c={M}>X</Tx><Tx x={6} y={92} fs={11} w={800} c={M}>Y</Tx>
      {mx.map((i, k) => <Ln key={k} a={{ x: xi(i), y: 38 }} b={{ x: yi(my[k]), y: 78 }} c={G} w={2} />)}
      {X.map((c, i) => <g key={i}><rect x={xi(i) - 10} y={18} width={20} height={20} rx={4} fill={mx.includes(i) ? GF : '#fff'} stroke={mx.includes(i) ? G : M} /><Tx x={xi(i)} y={32} a="middle" fs={11} w={700}>{c}</Tx></g>)}
      {Yy.map((c, j) => <g key={j}><rect x={yi(j) - 10} y={78} width={20} height={20} rx={4} fill={my.includes(j) ? GF : '#fff'} stroke={my.includes(j) ? G : M} /><Tx x={yi(j)} y={92} a="middle" fs={11} w={700}>{c}</Tx></g>)}
      <Tx x={6} y={120} fs={10} w={700}>LCS = <tspan fill={G}>BCBA</tspan> (길이 4) · 선이 교차하지 않게, 띄엄띄엄 OK</Tx>
    </> },
  floyd: () => { const A = { x: 32, y: 82 }, Bp = { x: 130, y: 24 }, C = { x: 228, y: 82 }
    return <>
      <Ar a={A} b={C} cut={12} dash /><Tag x={130} y={82} t="9" c={M} />
      <Ar a={A} b={Bp} cut={12} c={B} w={2.6} /><Tag x={81} y={53} t="5" c={B} />
      <Ar a={Bp} b={C} cut={12} c={B} w={2.6} /><Tag x={179} y={53} t="2" c={B} />
      <Nd x={A.x} y={A.y} t="A" /><Nd x={Bp.x} y={Bp.y} t="B" f={BF} s={B} /><Nd x={C.x} y={C.y} t="C" />
      <Tx x={130} y={112} a="middle" fs={10.5} w={700}>D[A][C] = min(9, 5 + 2) = <tspan fill={G}>7</tspan></Tx>
      <Tx x={130} y={126} a="middle" fs={9} c={M}>k = B를 거쳐도 되는 단계에서 갱신</Tx>
    </> },
  coin: () => { const coin = (x: number, y: number, t: number, r: number, f: string, s: string) => <Nd key={`${x}-${y}`} x={x} y={y} t={t} r={r} f={f} s={s} fs={r > 12 ? 9 : 8.5} />
    return <>
      <Tx x={4} y={14} fs={10} w={700}>760원 → 큰 동전부터</Tx>
      {coin(20, 36, 500, 15, Y, O)}{coin(52, 36, 100, 13, '#fff', K)}{coin(80, 36, 100, 13, '#fff', K)}{coin(106, 36, 50, 11, '#fff', K)}{coin(128, 36, 10, 10, '#fff', K)}
      <Tx x={146} y={40} fs={10.5} w={700}>= 5개 <tspan fill={G}>✓ 최적</tspan></Tx>
      <Ln a={{ x: 4, y: 60 }} b={{ x: 256, y: 60 }} c="#e2e8f0" />
      <Tx x={4} y={76} fs={10} w={700}>반례: 동전 1 · 4 · 6, 8원</Tx>
      <Tx x={4} y={104} fs={9.5} c={R} w={700}>탐욕</Tx>{coin(44, 100, 6, 11, RF, R)}{coin(68, 100, 1, 9, RF, R)}{coin(88, 100, 1, 9, RF, R)}<Tx x={102} y={104} fs={10} c={R} w={700}>3개</Tx>
      <Tx x={150} y={104} fs={9.5} c={G} w={700}>최적</Tx>{coin(190, 100, 4, 11, GF, G)}{coin(214, 100, 4, 11, GF, G)}<Tx x={230} y={104} fs={10} c={G} w={700}>2개</Tx>
    </> },
  fractional: () => <>
    <Tx x={8} y={14} fs={10} w={700}>용량 50 · 1kg당 가치 큰 순서로 채우기</Tx>
    <Tx x={28} y={34} a="middle" fs={9} c={M}>6/kg</Tx><Tx x={88} y={34} a="middle" fs={9} c={M}>5/kg</Tx><Tx x={168} y={34} a="middle" fs={9} c={M}>4/kg</Tx>
    <rect x={8} y={40} width={40} height={26} fill={BF} stroke="#fff" strokeWidth={1.5} /><Tx x={28} y={57} a="middle" fs={9} w={700}>① 60</Tx>
    <rect x={48} y={40} width={80} height={26} fill={V} stroke="#fff" strokeWidth={1.5} /><Tx x={88} y={57} a="middle" fs={9.5} w={700}>② 100</Tx>
    <rect x={128} y={40} width={80} height={26} fill={GF} stroke="#fff" strokeWidth={1.5} /><Tx x={168} y={57} a="middle" fs={9.5} w={700}>③ 20/30 → 80</Tx>
    <rect x={212} y={40} width={40} height={26} fill="#fff" stroke={M} strokeDasharray="3 2" /><Tx x={232} y={57} a="middle" fs={9} c={M}>남김</Tx>
    <path d="M8 40 V36 M208 40 V36" stroke={K} /><path d="M8 72 v5 H208 v-5" fill="none" stroke={K} /><Tx x={108} y={90} a="middle" fs={9.5} w={700}>배낭 50kg</Tx>
    <Tx x={8} y={112} fs={10.5} w={700}>60 + 100 + 80 = <tspan fill={G}>240</tspan> · 마지막 하나만 자른다</Tx>
  </>,
  prim: () => <>
    <Graph mark={{ AB: { c: O, label: '①4' }, BC: { c: O, label: '②3' }, CE: { c: O, label: '③2' }, AD: { c: O, label: '④6' } }} extra={n => n === 'A' ? <Tx x={25} y={16} a="middle" fs={9} c={O} w={800}>시작</Tx> : null} />
    <Tx x={4} y={126} fs={9.5} w={700}>트리에 붙인 순서 B → C → E → D · 합 <tspan fill={G}>15</tspan></Tx>
  </>,
  kruskal: () => <>
    <Graph mark={{ CE: { c: O, label: '①2' }, BC: { c: O, label: '②3' }, AB: { c: O, label: '③4' }, BE: { c: R, label: '✗5', dash: true, thin: true }, AD: { c: O, label: '④6' } }} />
    <Tx x={4} y={126} fs={9.5} w={700}>싼 간선부터 · 5는 사이클이라 버림 · 합 <tspan fill={G}>15</tspan></Tx>
  </>,
  dijkstra: () => <>
    <Graph mark={{ AB: { c: B, label: '4', ink: K }, BC: { c: B, label: '3', ink: K }, BE: { c: B, label: '5', ink: K }, AD: { c: B, label: '6', ink: K } }} extra={n => { const at = ({ A: [25, 14], B: [129, 9], C: [224, 13], D: [28, 100], E: [194, 108] } as Record<string, number[]>)[n]; return <Tag x={at[0]} y={at[1]} t={({ A: 0, B: 4, C: 7, D: 6, E: 9 } as Record<string, number>)[n]} c="#fff" bg={B} /> }} />
    <Tx x={4} y={126} fs={9.5} w={700}>파란 칸 = A부터 누적 거리 · 확정 A B D C E</Tx>
  </>,
  huffman: () => { const In = Y
    return <>
      <Ln a={{ x: 130, y: 16 }} b={{ x: 72, y: 50 }} /><Ln a={{ x: 130, y: 16 }} b={{ x: 178, y: 50 }} />
      <Ln a={{ x: 178, y: 50 }} b={{ x: 145, y: 84 }} /><Ln a={{ x: 178, y: 50 }} b={{ x: 212, y: 84 }} />
      <Ln a={{ x: 212, y: 84 }} b={{ x: 188, y: 114 }} /><Ln a={{ x: 212, y: 84 }} b={{ x: 236, y: 114 }} />
      {[[98, 30, '0'], [157, 30, '1'], [156, 64, '0'], [198, 64, '1'], [196, 98, '0'], [228, 98, '1']].map(([x, y, t]) => <Tx key={`${x}${y}`} x={+x} y={+y} fs={9} c={O} w={800} a="middle">{t}</Tx>)}
      <Nd x={130} y={16} t="9" f={In} s={O} /><Nd x={178} y={50} t="4" f={In} s={O} /><Nd x={212} y={84} t="2" f={In} s={O} />
      <Nd x={72} y={50} t="a5" r={12} fs={9.5} /><Nd x={145} y={84} t="b2" r={12} fs={9.5} /><Nd x={188} y={114} t="c1" r={12} fs={9.5} /><Nd x={236} y={114} t="d1" r={12} fs={9.5} />
      <Tx x={4} y={14} fs={9.5} w={700}>작은 둘부터 합침</Tx>
      <Tx x={4} y={92} fs={9.5} m>a = 0</Tx><Tx x={4} y={104} fs={9.5} m>b = 10</Tx><Tx x={4} y={116} fs={9.5} m>c = 110, d = 111</Tx>
      <Tx x={4} y={128} fs={9.5} w={700}>합친 노드 2+4+9 = <tspan fill={G}>15비트</tspan></Tx>
    </> },
  queen: () => { const q = [1, 3, 0, 2], s = 24, x0 = 10, y0 = 10
    return <>
      {[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => <rect key={`${r}${c}`} x={x0 + c * s} y={y0 + r * s} width={s} height={s} fill={(r + c) % 2 ? '#e2e8f0' : '#fff'} stroke="#cbd5e1" />))}
      {q.map((c, r) => <text key={r} x={x0 + c * s + s / 2} y={y0 + r * s + s / 2 + 6} fontSize={17} textAnchor="middle" fill={O}>♛</text>)}
      <Ln a={{ x: x0 + s * 1.5, y: y0 + s * .5 }} b={{ x: x0 + s * 3.5, y: y0 + s * 2.5 }} c={R} dash />{[[1, 2], [2, 3]].map(([r, c]) => <Tx key={`${r}${c}`} x={x0 + c * s + s / 2} y={y0 + r * s + s / 2 + 4} a="middle" fs={11} c={R} w={800}>✗</Tx>)}
      <Tx x={118} y={24} fs={10} w={700}>한 행에 퀸 하나씩, 위에서부터</Tx>
      <Tx x={118} y={44} fs={9.5}>같은 열 ✗</Tx>
      <Tx x={118} y={62} fs={9.5}>대각선 ✗ (행 차이 = 열 차이)</Tx>
      <Tx x={118} y={80} fs={9.5}>놓을 곳 없으면 → 윗행으로 되돌아감</Tx>
      <Tx x={118} y={104} fs={10} w={700}>N = 4 → 해 <tspan fill={G}>2개</tspan> (그림은 그중 하나)</Tx>
    </> },
  subset: () => { type S = 'ok' | 'cut' | 'go' | 'end'
    const nodes: [string, number, number, string, S, string?][] = [
      ['r', 130, 12, '∅', 'go'],
      ['1', 45, 42, '1', 'go', 'r'], ['2', 125, 42, '2', 'go', 'r'], ['3', 185, 42, '3', 'go', 'r'], ['4', 235, 42, '4', 'end', 'r'],
      ['12', 15, 76, '2', 'go', '1'], ['13', 45, 76, '3', 'go', '1'], ['14', 75, 76, '4', 'ok', '1'], ['23', 110, 76, '3', 'ok', '2'], ['24', 140, 76, '4', 'cut', '2'], ['34', 185, 76, '4', 'cut', '3'],
      ['123', 8, 110, '3', 'cut', '12'], ['124', 32, 110, '4', 'cut', '12'], ['134', 56, 110, '4', 'cut', '13'],
    ]
    const at = Object.fromEntries(nodes.map(([id, x, y]) => [id, { x, y }]))
    const col: Record<S, [string, string]> = { ok: [GF, G], cut: [RF, R], go: ['#fff', K], end: ['#f1f5f9', M] }
    return <>
      {nodes.map(([id, , , , , p]) => p ? <Ln key={id} a={at[p]} b={at[id]} c="#cbd5e1" /> : null)}
      {nodes.map(([id, x, y, t, s]) => <Nd key={id} x={x} y={y} t={t} r={10} f={col[s][0]} s={col[s][1]} fs={9.5} />)}
      <Tx x={88} y={96} fs={9} c={G} w={800}>[1,4] [2,3] 합 5</Tx>
      <Tx x={150} y={110} fs={9} c={R} w={700}>빨강: 합 &gt; 5 → 가지치기</Tx>
      <Tx x={150} y={124} fs={9} c={M}>S = [1,2,3,4], M = 5</Tx>
    </> },
  np: () => <>
    <ellipse cx={196} cy={62} rx={62} ry={52} fill={RF} opacity={.85} stroke={R} />
    <ellipse cx={96} cy={62} rx={84} ry={48} fill={BF} opacity={.75} stroke={B} />
    <circle cx={60} cy={64} r={30} fill={GF} stroke={G} />
    <Tx x={60} y={58} a="middle" fs={11} c={G} w={800}>P</Tx><Tx x={60} y={74} a="middle" fs={9}>정렬, MST</Tx>
    <Tx x={112} y={26} a="middle" fs={11} c={B} w={800}>NP</Tx>
    <Tx x={156} y={56} a="middle" fs={9} c={K} w={800}>NP-완전</Tx><Tx x={156} y={70} a="middle" fs={8.5}>부분집합 합</Tx><Tx x={156} y={82} a="middle" fs={8.5}>SAT</Tx>
    <Tx x={220} y={30} a="middle" fs={10} c={R} w={800}>NP-하드</Tx><Tx x={226} y={92} a="middle" fs={8.5}>정지 문제</Tx>
    <Tx x={4} y={126} fs={9.5} w={700}>NP-완전 = NP 이면서 NP-하드인 겹친 부분</Tx>
  </>,
}

export const hasPic = (id: string) => id in pics

/** 알고리즘 그림. 없는 id면 아무것도 그리지 않는다 */
export function AlgoPic({ id, label }: { id: string; label: string }) {
  const draw = pics[id]
  if (!draw) return null
  return <svg className="fr-pic" viewBox="0 0 260 130" role="img" aria-label={`${label} 그림`} fontFamily="inherit">{draw()}</svg>
}
