import { useEffect, useMemo, useRef } from 'react'
import { Player } from './kit'
import { bnbRows, nQueenFrames, subsetSumRows, type BnbRow, type TreeRow } from './traces'

const statusText: Record<string, string> = { expand: '계속', solution: '해!', cut: '가지치기', leaf: '끝', visit: '방문', skip: '못 넣음', best: '최선' }

/** 상태 공간 트리를 들여쓰기 목록으로 한 줄씩 펼친다. */
function OutlineTree({ rows, upto }: { rows: (TreeRow | BnbRow)[]; upto: number }) {
  const list = useRef<HTMLOListElement>(null)
  // 목록 안에서만 스크롤해 지금 줄이 보이게 한다 (페이지는 움직이지 않음)
  useEffect(() => { const box = list.current, now = box?.querySelector<HTMLElement>('.now'); if (box && now) box.scrollTop = Math.max(0, now.offsetTop - box.clientHeight / 2) }, [upto])
  return <ol ref={list} className="fr-outline">{rows.slice(0, upto + 1).map((r, i) => <li key={i} className={`${r.status} ${i === upto ? 'now' : ''}`} style={{ paddingLeft: 10 + r.depth * 22 }}><span className="tag">{statusText[r.status]}</span><b>{r.label}</b><small>{r.detail}</small></li>)}</ol>
}

const nums = [3, 34, 4, 12, 5, 2]
export function SubsetSumVisual() {
  const rows = useMemo(() => subsetSumRows(nums, 9), [])
  const frames = rows.map((r, i) => ({ text: `${r.label}: ${r.detail}`, i }))
  const sols = rows.filter(r => r.status === 'solution').map(r => r.label)
  return <Player title={`부분집합의 합 · S = [${nums.join(', ')}], M = 9 · 호출 ${rows.length}번, 해 ${sols.join(' ')}`} frames={frames}>{f => <OutlineTree rows={rows} upto={f.i} />}</Player>
}

export function NQueenVisual() {
  const N = 4
  const frames = useMemo(() => nQueenFrames(N), [])
  const sols = frames.map((f, i) => f.solution ? i : -1).filter(i => i >= 0)
  return <Player title="4-Queen · 행마다 0열부터 시도, 안 되면 되돌아가기" frames={frames} jumps={[{ label: '처음', step: 0 }, ...sols.map((s, i) => ({ label: `해 #${i + 1}`, step: s })), { label: '끝', step: frames.length - 1 }]}>{f => <div className="fr-split narrow">
    <div className="fr-board" style={{ ['--n' as string]: N }}>{Array.from({ length: N * N }, (_, k) => { const y = Math.floor(k / N), x = k % N; const q = f.queens[y] === x, t = f.tryAt && f.tryAt[0] === y && f.tryAt[1] === x, att = f.attacker && f.attacker[0] === y && f.attacker[1] === x; return <span key={k} className={[(x + y) % 2 ? 'dark' : '', q ? 'queen' : '', t ? (f.ok ? 'try-ok' : 'try-bad') : '', att ? 'attacker' : '', f.solution && q ? 'win' : ''].join(' ')}>{q ? '♛' : t && !f.ok ? '✕' : ''}</span> })}</div>
    <div className="fr-side"><p className="fr-mini">찾은 해: <b>{f.solutions}</b>개 · solve 호출: <b>{f.calls}</b>번</p><p className="fr-mini">퀸 위치(행별 열): [{f.queens.join(', ')}]</p><p className="fr-mini"><span className="fr-swatch ok" /> 놓을 수 있음 <span className="fr-swatch bad" /> 충돌 <span className="fr-swatch key" /> 충돌 원인 퀸</p></div>
  </div>}</Player>
}

const bnbObj: [number, number, string][] = [[2.5, 30, 'A'], [3.2, 50, 'B'], [1.7, 70, 'C'], [5, 60, 'D'], [4.1, 40, 'E']]
export function BnbVisual() {
  const { rows, best, nodes, bestSet } = useMemo(() => bnbRows(bnbObj, 10), [])
  const frames = rows.map((r, i) => ({ text: `${r.label} · ${r.detail}`, i }))
  return <Player title={`분기 한정 0-1 배낭 · 용량 10 · 결과 ${best}, 방문 노드 ${nodes}개, 물건 ${bestSet.join(', ')}`} frames={frames}>{f => <OutlineTree rows={rows} upto={f.i} />}</Player>
}

export const bnbObjText = bnbObj.map(([w, v, n]) => `${n}(${w}, ${v})`).join(' ')
