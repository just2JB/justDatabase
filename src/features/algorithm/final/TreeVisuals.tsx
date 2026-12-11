import { useMemo, useState } from 'react'
import { Cells, Choice, Out, Player, TreeSvg } from './kit'
import { blurayFrames, heightFrames, quizTree, traversalFrames, type TraversalMode } from './traces'

const modeNames: Record<TraversalMode, string> = { pre: '전위 (루트→왼→오)', in: '중위 (왼→루트→오)', post: '후위 (왼→오→루트)', level: '레벨 (위층부터, 큐)' }

export function TraversalVisual() {
  const [mode, setMode] = useState<TraversalMode>('pre')
  const frames = useMemo(() => traversalFrames(quizTree, mode), [mode])
  return <>
    <Choice label="순회 방법" value={mode} onChange={setMode} options={(Object.keys(modeNames) as TraversalMode[]).map(id => ({ id, label: modeNames[id] }))} />
    <Player key={mode} title={`${modeNames[mode]} · 2차 퀴즈 특강 트리`} frames={frames}>{f => <div className="fr-split">
      <TreeSvg root={quizTree} dots={mode === 'level' ? undefined : mode} nodeCls={id => id === f.current ? 'cur' : f.printed.includes(id) ? 'done' : f.stack.includes(id) ? 'path' : undefined} />
      <div className="fr-side">
        <Out title="지금까지 출력" lines={[f.printed.join(' ')]} />
        {f.queue ? <Cells label="큐 (앞 → 뒤)" values={f.queue} index={false} /> : <p className="fr-mini">호출 스택(루트→현재): <b>{f.stack.join(' → ') || '-'}</b></p>}
        <p className="fr-mini"><span className="fr-swatch cur" /> 지금 출력 <span className="fr-swatch done" /> 출력 끝 {mode !== 'level' ? <><span className="fr-swatch path" /> 호출 중</> : null}</p>
      </div>
    </div>}</Player>
  </>
}

export function HeightVisual() {
  const frames = useMemo(() => heightFrames(quizTree), [])
  return <Player title="calc_height(root) · 자식 높이 먼저, 그다음 max + 1" frames={frames}>{f => <TreeSvg root={quizTree} note={id => f.heights[id] !== undefined ? `h=${f.heights[id]}` : undefined} nodeCls={id => id === f.current ? 'cur' : f.heights[id] !== undefined ? 'done' : undefined} />}</Player>
}

const lessons = [6, 4, 8, 3, 7, 5, 6, 4]
export function BlurayVisual() {
  const frames = useMemo(() => blurayFrames(lessons, 3), [])
  const colors = ['#cfe3ff', '#d4efdf', '#ffe7c2', '#f6d4e6', '#e2dcf7', '#d9f0f4']
  return <Player title={`블루레이 · 강의 [${lessons.join(', ')}]을 순서대로 3장 이하에`} frames={frames}>{f => <div>
    <div className="fr-range"><span>lo <b>{f.lo}</b></span>{f.mid !== undefined ? <span className="mid">mid <b>{f.mid}</b></span> : null}<span>hi <b>{f.hi}</b></span></div>
    {f.groups ? <div className="fr-discs">{f.groups.map((g, i) => <div key={i} className="fr-disc" style={{ background: colors[i % colors.length] }}><small>{i + 1}장</small><b>{g.join(' + ')}</b><span>= {g.reduce((a, b) => a + b, 0)}</span></div>)}<div className={`fr-verdict ${f.ok ? 'ok' : 'bad'}`}>{f.count}장 {f.ok ? '≤' : '>'} 3</div></div> : <p className="fr-mini">크기(mid)를 하나 정하면 “그 크기로 몇 장이 필요한가?”는 앞에서부터 채우면 바로 알 수 있습니다. 그 답이 3 이하인지로 범위를 반씩 줄입니다.</p>}
  </div>}</Player>
}
