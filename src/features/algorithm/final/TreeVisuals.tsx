import { useMemo, useState } from 'react'
import { Cells, Choice, Out, Player, TreeSvg } from './kit'
import { blurayFrames, heightFrames, linkBuild, nestedBuild, quizTree, traversalFrames, tree2, tree3, type BT, type TraversalMode } from './traces'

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

const buildTrees = { quiz: { root: quizTree, quote: false, name: '특강 트리 (7, 3, 5 …)' }, t2: { root: tree2, quote: true, name: "모의고사 2회 ('A' …)" }, t3: { root: tree3, quote: false, name: '모의고사 3회 (1, 2, 3 …)' } }
type BuildKey = keyof typeof buildTrees
function parentsOf(root: BT) { const map: Record<string, string> = {}; const go = (n: BT) => { for (const c of [n.left, n.right]) if (c) { map[c.id] = n.id; go(c) } }; go(root); return map }

/** 코드의 TNode(...)가 실행되는 순서대로 트리를 조립해 보여 준다. */
export function TreeBuildVisual() {
  const [key, setKey] = useState<BuildKey>('quiz')
  const [style, setStyle] = useState<'nested' | 'link'>('nested')
  const { root, quote } = buildTrees[key]
  const { code, frames } = useMemo(() => style === 'nested' ? nestedBuild(root, quote) : linkBuild(root, quote), [root, quote, style])
  const parent = useMemo(() => parentsOf(root), [root])
  const lines = code.split('\n')
  return <>
    <Choice label="트리" value={key} onChange={setKey} options={(Object.keys(buildTrees) as BuildKey[]).map(id => ({ id, label: buildTrees[id].name }))} />
    <Choice label="만드는 방식" value={style} onChange={setStyle} options={[{ id: 'nested', label: '중첩 TNode(…) 한 번에' }, { id: 'link', label: '노드 만들고 .left/.right 연결' }]} />
    <Player key={key + style} title={style === 'nested' ? '중첩 생성 · 안쪽 TNode부터 실행' : '변수로 만들고 연결하기'} frames={frames}>{f => <div className="fr-build">
      <pre className="fr-build-code" aria-label="트리를 만드는 코드">{style === 'nested' && f.span ? <>{code.slice(0, f.span[0])}<mark>{code.slice(f.span[0], f.span[1])}</mark>{code.slice(f.span[1])}</> : lines.map((l, i) => <span key={i} className={i === f.line ? 'hl' : f.line !== undefined && i < f.line ? 'done' : ''}>{l}{'\n'}</span>)}</pre>
      <TreeSvg root={root} gapX={52} gapY={62} nodeCls={id => !f.created.includes(id) ? 'hidden' : id === f.current ? 'cur' : 'done'} edgeVisible={id => style === 'nested' ? f.created.includes(parent[id]) : f.created.includes(`link:${id}`)} />
      <p className="fr-mini"><span className="fr-swatch cur" /> 방금 만든(연결한) 노드 <span className="fr-swatch done" /> 이미 만든 노드 · 흐린 노드 = 아직 안 만들어짐{style === 'nested' ? ' · 선은 부모가 만들어지는 순간 생깁니다' : ''}</p>
    </div>}</Player>
  </>
}
