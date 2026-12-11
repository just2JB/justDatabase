import { useState } from 'react'

export function NpVenn() {
  return <svg className="fr-venn" viewBox="0 0 580 300" role="img" aria-label="P는 NP 안에 있고, NP-완전은 NP와 NP-하드가 겹치는 부분이다. NP-하드는 NP 밖으로도 뻗어 있다 (P ≠ NP라고 가정).">
    <rect x="300" y="14" width="268" height="272" rx="22" className="hard" />
    <text x="500" y="44" textAnchor="middle" className="t hard">NP-하드</text>
    <text x="510" y="64" textAnchor="middle" className="s">NP 이상으로 어려운 문제</text>
    <text x="512" y="250" textAnchor="middle" className="s">예: TSP 최적화형,</text><text x="512" y="267" textAnchor="middle" className="s">정지 문제 (NP 밖)</text>
    <ellipse cx="250" cy="150" rx="200" ry="122" className="np" />
    <text x="215" y="56" textAnchor="middle" className="t np">NP</text>
    <text x="215" y="76" textAnchor="middle" className="s">증거를 주면 다항 시간에 검증</text>
    <ellipse cx="170" cy="168" rx="98" ry="70" className="p" />
    <text x="170" y="162" textAnchor="middle" className="t p">P</text>
    <text x="170" y="184" textAnchor="middle" className="s">다항 시간에 풀림</text>
    <text x="170" y="202" textAnchor="middle" className="s">정렬 · 최단 경로 · MST</text>
    <path d="M300 32 A200 122 0 0 1 300 268 Z" className="npc" />
    <text x="360" y="140" textAnchor="middle" className="t npc">NP-완전</text>
    <text x="360" y="160" textAnchor="middle" className="s">NP ∩ NP-하드</text>
    <text x="360" y="178" textAnchor="middle" className="s">SAT · 부분집합 합</text>
  </svg>
}

export function ReductionVisual() {
  return <div className="fr-reduce">
    <div className="box known"><small>이미 NP-완전인 문제</small><b>Y (예: SAT)</b></div>
    <div className="arrow"><span>Y ≤p X</span><small>Y의 입력을 X의 입력으로 다항 시간에 바꿀 수 있다</small></div>
    <div className="box new"><small>증명하려는 새 문제</small><b>X</b></div>
    <p>“X를 풀 수 있으면 Y도 풀린다” → X는 <b>Y보다 어렵거나 같다</b>. 그래서 X도 NP-하드. 여기에 <b>X ∈ NP</b>(검증이 다항 시간)를 보이면 X는 NP-완전입니다.</p>
    <p className="warn">방향이 반대(X ≤p Y)면 “X가 Y보다 쉽거나 같다”는 뜻이라 X가 어렵다는 증명이 되지 않습니다.</p>
  </div>
}

export type Ox = [string, boolean, string]
export function OxCards({ items }: { items: Ox[] }) {
  const [open, setOpen] = useState<Record<number, 'O' | 'X'>>({})
  const score = Object.entries(open).filter(([i, v]) => (v === 'O') === items[Number(i)][1]).length
  return <div className="fr-ox">
    <p className="fr-mini">눌러서 답을 고르면 바로 해설이 나옵니다. 맞힌 수: <b>{score}</b> / {Object.keys(open).length}</p>
    {items.map(([q, ans, why], i) => <article key={i} className={open[i] ? ((open[i] === 'O') === ans ? 'right' : 'wrong') : ''}>
      <p><b>{i + 1}.</b> {q}</p>
      <div className="btns">{(['O', 'X'] as const).map(v => <button key={v} type="button" aria-pressed={open[i] === v} onClick={() => setOpen(o => ({ ...o, [i]: v }))}>{v}</button>)}</div>
      {open[i] ? <p className="why"><strong>{ans ? 'O' : 'X'}</strong> {why}</p> : null}
    </article>)}
  </div>
}
