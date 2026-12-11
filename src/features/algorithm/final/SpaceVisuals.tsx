import { useMemo, useState } from 'react'
import { Cells, Choice, Player } from './kit'
import { countingFrames, horspoolFrames, shiftTable } from './traces'

const countingA = [6, 2, 1, 4, 0, 6, 3, 2, 5, 1]
export function CountingVisual() {
  const frames = useMemo(() => countingFrames(countingA, 7), [])
  const firstOf = (phase: number) => frames.findIndex(f => f.phase === phase)
  return <Player title={`카운팅 정렬 · A = [${countingA.join(', ')}], MAX_VAL = 7`} frames={frames} jumps={[{ label: '① 빈도', step: firstOf(1) }, { label: '② 누적합', step: firstOf(2) }, { label: '③ 배치', step: firstOf(3) }]}>{f => <div className="fr-stack">
    <Cells label="A (입력)" values={countingA} hi={f.a !== undefined ? [f.a] : []} />
    <Cells label={f.phase === 2 ? 'count (누적합)' : f.phase === 3 ? 'count (자리 번호, 쓸 때마다 −1)' : 'count (빈도)'} values={f.count} hi={f.countHi !== undefined ? [f.countHi] : []} />
    <Cells label="output" values={f.output} ok={f.output.map((v, i) => v !== null ? i : -1).filter(i => i >= 0 && i !== f.outHi)} hi={f.outHi !== undefined ? [f.outHi] : []} />
    <p className="fr-mini">count의 칸 번호 = 값, output의 칸 번호 = 정렬 후 위치. 파랑 = 이번에 바뀐 칸.</p>
  </div>}</Player>
}

const horspoolExamples = { quiz: { T: 'DBACABCABACAD', P: 'CABACA', name: '2차 퀴즈 특강' }, banana: { T: 'APPLEMANGOBANANAGRAPE', P: 'BANANA', name: '모의고사 1회' }, miss: { T: 'HERE IS A SIMPLE EXAMPLE', P: 'EXAMPLE', name: '공백 포함' } }
type HKey = keyof typeof horspoolExamples
export function HorspoolVisual() {
  const [key, setKey] = useState<HKey>('quiz')
  const { T, P } = horspoolExamples[key]
  const frames = useMemo(() => horspoolFrames(T, P), [T, P])
  const final = shiftTable(P), m = P.length
  const show = (c: string) => c === ' ' ? '␣' : c
  return <>
    <Choice label="예제" value={key} onChange={setKey} options={(Object.keys(horspoolExamples) as HKey[]).map(id => ({ id, label: `${horspoolExamples[id].name} · ${horspoolExamples[id].P}` }))} />
    <Player key={key} title={`호스풀 · T = "${T}", P = "${P}" (m = ${m})`} frames={frames} jumps={[{ label: '시프트표 만들기', step: 0 }, { label: '탐색', step: m }]}>{f => <div className="fr-stack">
      <div className="fr-shift">{[...new Set(P.slice(0, m - 1))].map(c => <span key={c} className={f.tableI !== undefined && P[f.tableI] === c ? 'hi' : ''}><small>{show(c)}</small><b>{f.tbl[c] ?? '·'}</b></span>)}<span className="other"><small>그 외</small><b>{m}</b></span></div>
      {f.phase === 'table' ? <div className="fr-pattern-index">{[...P].map((c, i) => <span key={i} className={i === f.tableI ? 'hi' : i === m - 1 ? 'dim' : ''}><b>{show(c)}</b><small>i={i}{i < m - 1 ? ` → ${m - 1 - i}` : ' 제외'}</small></span>)}</div> : <div className="fr-align" style={{ ['--cols' as string]: T.length }}>
        <div className="row">{[...T].map((c, i) => { const s = f.s ?? -99, inWin = i >= s && i < s + m, fromEnd = s + m - 1 - i; return <span key={i} className={[inWin && fromEnd < (f.k ?? 0) ? 'ok' : '', inWin && fromEnd === f.k && !f.found ? 'bad' : '', i === s + m - 1 && !f.found ? 'key' : ''].join(' ')}><b>{show(c)}</b><small>{i}</small></span> })}</div>
        {f.s !== undefined ? <div className="row pattern">{[...T].map((_, i) => { const j = i - f.s!; return <span key={i} className={j >= 0 && j < m ? (m - 1 - j < (f.k ?? 0) ? 'ok' : m - 1 - j === f.k && !f.found ? 'bad' : 'pat') : 'blank'}><b>{j >= 0 && j < m ? show(P[j]) : ''}</b></span> })}</div> : null}
      </div>}
      <p className="fr-mini">초록 = 일치 · 빨강 = 불일치 · <span className="fr-swatch key" /> 테두리 = 이동 칸 수를 정하는 글자(패턴 끝 칸 아래 텍스트 글자). 최종 표: {Object.entries(final).map(([c, v]) => `${show(c)}=${v}`).join(', ')}, 그 외={m}</p>
    </div>}</Player>
  </>
}
