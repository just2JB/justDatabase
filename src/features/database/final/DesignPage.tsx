import { useState } from 'react'
import { StudySection } from '../../../shared/components/StudyComponents'
import { SqlCode } from '../sql/components/SqlLessonParts'
import { ExamPoint, Exercises, FuncCards, LessonMap, PastExam, QueryPicker, StepButtons } from './FinalParts'
import type { Exercise, FuncCard } from './FinalParts'

const steps = [
  ['1단계', '요구 사항 분석', '데이터베이스의 용도 파악', '요구 사항 명세서'],
  ['2단계', '개념적 설계', 'DBMS에 독립적인 개념적 구조 설계', '개념적 스키마 (E-R 다이어그램)'],
  ['3단계', '논리적 설계', 'DBMS에 적합한 논리적 구조 설계', '논리적 스키마 (릴레이션 스키마)'],
  ['4단계', '물리적 설계', 'DBMS로 구현 가능한 물리적 구조 설계', '물리적 스키마'],
  ['5단계', '구현', 'SQL 문을 작성해 DBMS에서 실행', '실제 데이터베이스'],
]

type Extract = { text: string; result: string; ids: string[] }
const requirements: Extract[] = [
  { text: '한빛 마트에 회원으로 가입하려면 회원아이디, 비밀번호, 이름, 나이, 직업을 입력해야 한다.', result: '개체 회원 · 속성 회원아이디, 비밀번호, 이름, 나이, 직업. “한빛 마트”는 광범위한 명사라 제외, “입력해야 한다”는 개체 사이 관계가 아니라 제외.', ids: ['회원', '회원아이디', '비밀번호', '이름', '나이', '직업'] },
  { text: '가입한 회원에게는 등급과 적립금이 부여된다.', result: '회원의 속성 등급, 적립금. “부여된다”는 관계 아님.', ids: ['회원', '등급', '적립금'] },
  { text: '회원은 회원아이디로 식별한다.', result: '회원아이디가 키 속성(밑줄). “식별한다”는 관계 아님.', ids: ['회원아이디'] },
  { text: '상품에 대한 상품번호, 상품명, 재고량, 단가 정보를 유지해야 한다.', result: '개체 상품 · 속성 상품번호, 상품명, 재고량, 단가.', ids: ['상품', '상품번호', '상품명', '재고량', '단가'] },
  { text: '상품은 상품번호로 식별한다.', result: '상품번호가 키 속성.', ids: ['상품번호'] },
  { text: '회원은 여러 상품을 주문할 수 있고, 하나의 상품을 여러 회원이 주문할 수 있다.', result: '관계 주문 · 회원과 상품의 다대다(n:m). 둘 다 선택적 참여.', ids: ['주문', '회원', '상품'] },
  { text: '회원이 상품을 주문하면 주문에 대한 주문번호, 주문수량, 배송지, 주문일자 정보를 유지해야 한다.', result: '주문을 해야 생기는 정보라 회원·상품의 속성이 아니라 주문 관계의 속성.', ids: ['주문', '주문번호', '주문수량', '배송지', '주문일자'] },
  { text: '각 상품은 한 제조업체가 공급하고, 제조업체 하나는 여러 상품을 공급할 수 있다.', result: '관계 공급 · 제조업체 1 : 상품 n. 상품은 필수적 참여(이중선), 제조업체는 선택적 참여.', ids: ['공급', '상품', '제조업체'] },
  { text: '제조업체가 상품을 공급하면 공급일자와 공급량 정보를 유지해야 한다.', result: '공급 관계의 속성 공급일자, 공급량.', ids: ['공급', '공급일자', '공급량'] },
  { text: '제조업체에 대한 제조업체명, 전화번호, 위치, 담당자 정보를 유지해야 한다.', result: '개체 제조업체 · 속성 제조업체명, 전화번호, 위치, 담당자.', ids: ['제조업체', '제조업체명', '전화번호', '위치', '담당자'] },
  { text: '제조업체는 제조업체명으로 식별한다.', result: '제조업체명이 키 속성.', ids: ['제조업체명'] },
  { text: '회원은 게시글을 여러 개 작성할 수 있고, 게시글 하나는 한 명의 회원만 작성할 수 있다.', result: '관계 작성 · 회원 1 : 게시글 n. 회원은 선택적, 게시글은 필수적 참여.', ids: ['작성', '회원', '게시글'] },
  { text: '게시글에 대한 글번호, 글제목, 글내용, 작성일자 정보를 유지해야 한다.', result: '개체 게시글 · 속성 글번호, 글제목, 글내용, 작성일자.', ids: ['게시글', '글번호', '글제목', '글내용', '작성일자'] },
  { text: '게시글은 글번호로 식별한다.', result: '글번호가 키 속성.', ids: ['글번호'] },
]

type Node = { id: string; x: number; y: number }
const entities: Node[] = [{ id: '상품', x: 230, y: 95 }, { id: '제조업체', x: 610, y: 95 }, { id: '회원', x: 230, y: 470 }, { id: '게시글', x: 610, y: 470 }]
const relations: Node[] = [{ id: '공급', x: 420, y: 95 }, { id: '주문', x: 230, y: 285 }, { id: '작성', x: 420, y: 470 }]
const attributes: (Node & { owner: string; key?: boolean })[] = [
  ...['상품번호', '상품명', '재고량', '단가'].map((id, i) => ({ id, owner: '상품', x: 70, y: 25 + i * 47, key: i === 0 })),
  ...['제조업체명', '전화번호', '위치', '담당자'].map((id, i) => ({ id, owner: '제조업체', x: 770, y: 25 + i * 47, key: i === 0 })),
  ...['회원아이디', '비밀번호', '이름', '나이', '직업', '등급', '적립금'].map((id, i) => ({ id, owner: '회원', x: 70, y: 345 + i * 40, key: i === 0 })),
  ...['글번호', '글제목', '글내용', '작성일자'].map((id, i) => ({ id, owner: '게시글', x: 770, y: 400 + i * 47, key: i === 0 })),
  ...['주문번호', '주문수량', '배송지', '주문일자'].map((id, i) => ({ id, owner: '주문', x: 410, y: 232 + i * 42 })),
  { id: '공급일자', owner: '공급', x: 345, y: 168 }, { id: '공급량', owner: '공급', x: 495, y: 168 },
]
const links: { from: string; to: string; label: string; total?: boolean }[] = [
  { from: '상품', to: '공급', label: 'n', total: true }, { from: '공급', to: '제조업체', label: '1' },
  { from: '상품', to: '주문', label: 'm' }, { from: '주문', to: '회원', label: 'n' },
  { from: '회원', to: '작성', label: '1' }, { from: '작성', to: '게시글', label: 'n', total: true },
]
const nodeOf = (id: string) => [...entities, ...relations].find(node => node.id === id)!

function ErDiagram({ active }: { active: string[] }) {
  const on = (id: string) => active.includes(id) ? ' is-active' : ''
  return <svg className="final-er" viewBox="0 0 840 620" role="img" aria-label="한빛 마트 E-R 다이어그램: 상품 n 공급 1 제조업체, 상품 m 주문 n 회원, 회원 1 작성 n 게시글">
    {attributes.map(attr => { const owner = nodeOf(attr.owner); return <line key={`l-${attr.id}`} x1={attr.x} y1={attr.y} x2={owner.x} y2={owner.y} className="final-er-line" /> })}
    {links.map(link => { const a = nodeOf(link.from), b = nodeOf(link.to), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, vertical = a.x === b.x
      return <g key={`${link.from}-${link.to}`}>{link.total ? <><line x1={a.x + (vertical ? -3 : 0)} y1={a.y + (vertical ? 0 : -3)} x2={b.x + (vertical ? -3 : 0)} y2={b.y + (vertical ? 0 : -3)} className="final-er-line strong" /><line x1={a.x + (vertical ? 3 : 0)} y1={a.y + (vertical ? 0 : 3)} x2={b.x + (vertical ? 3 : 0)} y2={b.y + (vertical ? 0 : 3)} className="final-er-line strong" /></> : <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="final-er-line strong" />}<text x={mx + (vertical ? 14 : 0)} y={my - (vertical ? 0 : 10)} className="final-er-card">{link.label}</text></g> })}
    {attributes.map(attr => <g key={attr.id} className={`final-er-attr${on(attr.id)}`}><ellipse cx={attr.x} cy={attr.y} rx="56" ry="18" /><text x={attr.x} y={attr.y + 5} textDecoration={attr.key ? 'underline' : undefined}>{attr.id}</text></g>)}
    {relations.map(rel => <g key={rel.id} className={`final-er-rel${on(rel.id)}`}><polygon points={`${rel.x},${rel.y - 28} ${rel.x + 50},${rel.y} ${rel.x},${rel.y + 28} ${rel.x - 50},${rel.y}`} /><text x={rel.x} y={rel.y + 5}>{rel.id}</text></g>)}
    {entities.map(ent => <g key={ent.id} className={`final-er-entity${on(ent.id)}`}><rect x={ent.x - 50} y={ent.y - 20} width="100" height="40" rx="4" /><text x={ent.x} y={ent.y + 5}>{ent.id}</text></g>)}
  </svg>
}

function ConceptualLab() {
  const [index, setIndex] = useState(5)
  const item = requirements[index]
  return <div className="visual-block"><h3>요구 사항 문장 → E-R 다이어그램</h3>
    <div className="final-requirements">
      <ol>{requirements.map((req, i) => <li key={req.text}><button type="button" aria-pressed={index === i} onClick={() => setIndex(i)}><span>{i + 1}</span>{req.text}</button></li>)}</ol>
      <div><p className="sql-stage-summary" role="status"><strong>{index + 1}번 문장에서 뽑은 것</strong>{item.result}</p><ErDiagram active={item.ids} /></div>
    </div>
    <p className="visual-caption">사각형 개체 · 마름모 관계 · 타원 속성 · 밑줄 키 속성 · 이중선 필수적 참여. 그림 8-26을 다시 그렸습니다.</p></div>
}

type Column = { name: string; key?: boolean; fk?: string; added?: boolean }
type Schema = { name: string; columns: Column[]; added?: boolean }
const c = (name: string, extra: Partial<Column> = {}): Column => ({ name, ...extra })
const rule1: Schema[] = [
  { name: '회원', columns: [c('회원아이디', { key: true }), c('비밀번호'), c('이름'), c('나이'), c('직업'), c('등급'), c('적립금')] },
  { name: '상품', columns: [c('상품번호', { key: true }), c('상품명'), c('재고량'), c('단가')] },
  { name: '제조업체', columns: [c('제조업체명', { key: true }), c('전화번호'), c('위치'), c('담당자')] },
  { name: '게시글', columns: [c('글번호', { key: true }), c('글제목'), c('글내용'), c('작성일자')] },
]
const order: Schema = { name: '주문', added: true, columns: [c('회원아이디', { key: true, fk: '회원' }), c('상품번호', { key: true, fk: '상품' }), c('주문번호'), c('주문수량'), c('배송지'), c('주문일자')] }
const plain = (schemas: Schema[]) => schemas.map(s => ({ ...s, added: false, columns: s.columns.map(col => ({ ...col, added: false })) }))
const stages: { title: string; note: string; schemas: Schema[] }[] = [
  { title: '규칙 1 · 개체', note: '개체 4개가 각각 릴레이션이 됩니다. 개체 이름 → 릴레이션 이름, 속성 → 속성, 키 속성 → 기본키.', schemas: rule1.map(s => ({ ...s, added: true })) },
  { title: '규칙 2 · 다대다', note: '다대다 관계 주문이 릴레이션이 됩니다. 회원·상품의 기본키를 가져와 외래키로 지정하고, 두 외래키를 묶어 기본키로 합니다. 관계의 속성도 포함합니다.', schemas: [...plain(rule1), order] },
  { title: '규칙 3 · 일대다', note: '1측의 기본키를 n측 릴레이션에 외래키로 넣습니다. 공급: 제조업체명과 관계 속성(공급일자, 공급량)이 상품으로. 작성: 회원아이디가 게시글로.', schemas: plain([...rule1, order]).map(s => s.name === '상품' ? { ...s, columns: [...s.columns, c('제조업체명', { fk: '제조업체', added: true }), c('공급일자', { added: true }), c('공급량', { added: true })] } : s.name === '게시글' ? { ...s, columns: [...s.columns, c('회원아이디', { fk: '회원', added: true })] } : s) },
  { title: '규칙 4·5', note: '한빛 마트 E-R 다이어그램에는 일대일 관계와 다중 값 속성이 없습니다. 해당하지 않는 규칙은 건너뜁니다. 최종 릴레이션은 5개입니다.', schemas: [] },
]

function SchemaView({ schemas }: { schemas: Schema[] }) {
  return <div className="final-schemas">{schemas.map(schema => <div key={schema.name} className={schema.added ? 'is-added' : ''}><strong>{schema.name}</strong><ol>{schema.columns.map(col => <li key={col.name} className={`${col.key ? 'is-key' : ''} ${col.added ? 'is-added' : ''}`}>{col.name}{col.fk ? <small>FK → {col.fk}</small> : null}</li>)}</ol></div>)}</div>
}

function LogicalLab() {
  const [step, setStep] = useState(0)
  const stage = stages[step]
  const schemas = stage.schemas.length ? stage.schemas : plain(stages[2].schemas)
  return <div className="visual-block"><h3>한빛 마트 E-R 다이어그램을 릴레이션으로</h3>
    <StepButtons steps={stages.map(s => s.title)} step={step} onStep={setStep} label="변환 규칙 적용 단계" />
    <p className="sql-stage-summary" role="status"><strong>{stage.title}</strong>{stage.note}</p>
    <div key={step} className="content-enter"><SchemaView schemas={schemas} /></div>
    <p className="visual-caption">밑줄 기본키 · FK 외래키 · 강조 표시는 이번 단계에서 추가된 부분입니다.</p></div>
}

const exercises: Exercise[] = [
  { title: '학생은 여러 과목을 수강하고 한 과목은 여러 학생이 수강한다. 수강하면 성적을 기록한다. 학생(학번, 이름), 과목(과목번호, 과목명)일 때 릴레이션으로 변환하시오.', answer: '학생(학번, 이름)\n과목(과목번호, 과목명)\n수강(학번 FK, 과목번호 FK, 성적)\n     기본키: (학번, 과목번호)', note: '규칙 1로 개체 2개, 규칙 2로 다대다 관계 수강을 릴레이션으로. 관계 속성 성적은 수강에 들어간다.' },
  { title: '학과 하나에 여러 교수가 소속되고 교수는 한 학과에만 소속된다. 학과(학과번호, 학과명), 교수(교수번호, 이름)일 때 변환하시오.', answer: '학과(학과번호, 학과명)\n교수(교수번호, 이름, 학과번호 FK)', note: '규칙 3-1. 1측(학과)의 기본키를 n측(교수)에 외래키로 넣는다. 일대다 관계는 새 릴레이션을 만들지 않는다.' },
  { title: '비행기(비행기번호, 총좌석수, 생산년도)에 약한 개체 좌석(좌석번호, 좌석등급, 이용금액)이 일대다로 존재한다. 변환하시오.', answer: '비행기(비행기번호, 총좌석수, 생산년도)\n좌석(비행기번호 FK, 좌석번호, 좌석등급, 이용금액)\n     기본키: (비행기번호, 좌석번호)', note: '규칙 3-2. 약한 개체는 강한 개체에 따라 존재하므로 외래키를 포함해 기본키를 지정한다. 좌석번호만으로는 다른 비행기의 좌석과 구별할 수 없다.' },
  { title: '사원(사원번호, 사원명, 직위)에 다중 값 속성 부하직원이 있다. 변환하시오.', answer: '사원(사원번호, 사원명, 직위)\n사원_부하직원(사원번호 FK, 부하직원)\n     기본키: (사원번호, 부하직원)', note: '규칙 5. 한 속성에 여러 값을 넣으면 릴레이션 특성(원자값) 위반, 행을 늘리면 사원명·직위가 중복된다. 독립 릴레이션으로 분리한다.' },
  { title: '데이터베이스 설계 5단계와 각 단계의 결과물을 순서대로 쓰시오.', answer: '1. 요구 사항 분석 → 요구 사항 명세서\n2. 개념적 설계     → 개념적 스키마 (E-R 다이어그램)\n3. 논리적 설계     → 논리적 스키마 (릴레이션 스키마)\n4. 물리적 설계     → 물리적 스키마\n5. 구현           → SQL 실행으로 데이터베이스 생성', note: '개념적 설계는 DBMS에 독립적, 논리적 설계는 DBMS에 적합한 구조. 핵심 단계는 개념적 설계와 논리적 설계이다.' },
  { title: '요구 사항 명세서에서 개체와 관계를 추출하는 방법을 쓰시오.', answer: '개체: 업무와 관련이 깊은 의미 있는 명사를 찾는다.\n  - 일반적이고 광범위한 명사는 제외\n  - 같은 의미의 명사는 대표 하나만\n  - 찾은 명사를 개체와 속성으로 분류\n관계: 개체 간 연관성을 표현한 동사를 찾는다.\n  - 같은 의미의 동사는 대표 하나만\n  - 매핑 카디널리티(1:1, 1:n, n:m)와 참여 특성(필수/선택)을 결정', note: '“입력해야 한다”, “부여된다”, “식별한다”는 개체 사이의 관계가 아니므로 관계로 뽑지 않는다.' },
]

const mapItems = [
  { title: '설계 5단계', text: '분석 → 개념 → 논리 → 물리 → 구현', target: 'design-steps' },
  { title: '요구 사항 분석', text: '무엇을 저장할지 조사해 명세서로', target: 'design-requirements' },
  { title: '개념적 설계', text: '명사는 개체·속성, 동사는 관계 → E-R 다이어그램', target: 'design-conceptual' },
  { title: '논리적 설계', text: 'E-R 다이어그램 → 릴레이션 (변환 규칙 1~5)', target: 'design-logical' },
  { title: '한빛 마트 결과', text: '규칙을 하나씩 적용해 릴레이션 5개 완성', target: 'design-result' },
  { title: '물리적 설계 · 구현', text: '저장 구조 정하고 CREATE TABLE', target: 'design-physical' },
]
const ruleCards: FuncCard[] = [
  { name: '규칙 1 · 모든 개체', does: '개체 하나 → 릴레이션 하나. 키 속성이 기본키. 복합 속성은 단순 속성만 넣습니다.', example: '학생(학번, 이름)', result: '학생(학번 PK, 이름)' },
  { name: '규칙 2 · 다대다(n:m)', does: '관계를 새 릴레이션으로. 양쪽 기본키를 외래키로 가져와 묶어서 기본키. 관계 속성도 넣습니다.', example: '학생 n:m 과목, 관계 수강(성적)', result: '수강(학번 FK, 과목번호 FK, 성적) · PK (학번, 과목번호)' },
  { name: '규칙 3-1 · 일대다(1:n)', does: '새 릴레이션 없음. 1쪽의 기본키를 n쪽에 외래키로 넣습니다. 관계 속성도 n쪽에.', example: '학과 1 : 교수 n', result: '교수(교수번호, 이름, 학과번호 FK)' },
  { name: '규칙 3-2 · 약한 개체', does: '3-1처럼 외래키를 받고, 그 외래키 + 자기 부분키를 묶어 기본키로 합니다.', example: '비행기 1 : 좌석 n (좌석은 약한 개체)', result: '좌석(비행기번호 FK, 좌석번호, 등급) · PK (비행기번호, 좌석번호)' },
  { name: '규칙 4 · 일대일(1:1)', does: '4-1 일반: 서로의 기본키를 외래키로 주고받음. 4-2 한쪽만 필수 참여: 필수 쪽만 외래키. 4-3 둘 다 필수: 하나로 합침.', example: '남자 1:1 여자 (결혼, 4-1 일반)', result: '남자(남자번호, …, 여자번호 FK) · 여자(여자번호, …, 남자번호 FK)' },
  { name: '규칙 5 · 다중 값 속성', does: '값이 여러 개인 속성은 따로 떼어 새 릴레이션. 원래 기본키(FK) + 그 속성을 묶어 기본키.', example: '사원의 부하직원(여러 명)', result: '사원_부하직원(사원번호 FK, 부하직원) · PK 둘 다' },
]

export default function DesignPage() {
  return <><div className="page-heading"><h1>데이터베이스 설계</h1><p>요구 사항을 E-R 다이어그램으로, E-R 다이어그램을 릴레이션으로</p></div>
    <LessonMap items={mapItems} exam="설계 5단계 순서와 각 단계의 결과물, 요구 사항 문장을 릴레이션으로 바꾸는 서술형(기본키·외래키 표시), 일대다·다대다·약한 개체·다중 값 속성 변환이 나옵니다." />
    <StudySection id="design-steps" number="01" title="데이터베이스 설계 5단계">
      <p className="sql-explanation"><strong>데이터베이스 설계</strong>는 사용자의 다양한 요구 사항을 고려하여 데이터베이스를 생성하는 과정이다. 관계 데이터베이스는 대표적으로 <strong>E-R 모델과 릴레이션 변환 규칙</strong>을 이용해 설계한다. 오류를 발견하면 이전 단계로 돌아가 바꿀 수 있다.</p>
      <div className="table-wrap"><table><thead><tr><th scope="col">단계</th><th scope="col">이름</th><th scope="col">주요 작업</th><th scope="col">결과물</th></tr></thead><tbody>{steps.map(([no, name, work, output]) => <tr key={no} className={no === '2단계' || no === '3단계' ? 'final-core-row' : ''}><td>{no}</td><th scope="row">{name}</th><td>{work}</td><td>{output}</td></tr>)}</tbody></table></div>
      <div className="sql-clause-flow"><span>요구 사항 명세서</span><span>E-R 다이어그램</span><span>릴레이션 스키마</span><span>물리적 스키마</span><span>실제 DB</span></div>
      <p className="dbs-mini">2단계 개념적 설계와 3단계 논리적 설계가 핵심이다. 각 단계의 결과물이 다음 단계의 입력이 된다.</p>
    </StudySection>
    <StudySection id="design-requirements" number="02" title="1단계 · 요구 사항 분석">
      <div className="dbs-pair"><article><h3>목적</h3><p>사용자의 요구 사항을 수집·분석해 개발할 데이터베이스의 용도를 파악한다. 업무에 필요한 데이터와 그 데이터에 필요한 처리를 고려한다.</p></article><article><h3>주요 작업 · 결과물</h3><p>주요 사용자의 범위 결정 → 업무 분석 → 면담·설문 조사·업무 문서 분석으로 요구 사항 수집 → <strong>요구 사항 명세서</strong> 작성.</p></article></div>
    </StudySection>
    <StudySection id="design-conceptual" number="03" title="2단계 · 개념적 설계">
      <p className="sql-explanation">요구 사항 분석 결과를 개념적 데이터 모델(주로 <strong>E-R 모델</strong>)로 표현한다. 결과물은 개념적 스키마인 <strong>E-R 다이어그램</strong>이다.</p>
      <div className="final-chip-row final-steps" aria-label="개념적 설계 작업 과정"><span>STEP 1 · 개체와 속성 추출 (명사)</span><span>STEP 2 · 관계 추출 (동사)</span><span>STEP 3 · E-R 다이어그램 작성</span></div>
      <div className="dbs-pair"><article><h3>개체 추출 · 명사</h3><p>업무와 관련이 깊은 의미 있는 명사를 찾는다. 일반적이고 광범위한 명사는 빼고, 같은 의미의 명사는 대표 하나만 고른 뒤 개체와 속성으로 분류한다.</p></article><article><h3>관계 추출 · 동사</h3><p>개체 간 연관성을 표현한 동사를 찾는다. 그리고 <strong>매핑 카디널리티</strong>(1:1, 1:n, n:m)와 <strong>참여 특성</strong>(필수적 · 선택적)을 정한다. 필수적 참여는 이중선으로 그린다.</p></article></div>
      <ConceptualLab />
      <PastExam no={12} />
    </StudySection>
    <StudySection id="design-logical" number="04" title="3단계 · 논리적 설계 · 릴레이션 변환 규칙">
      <p className="sql-explanation">개념적 스키마(E-R 다이어그램)를 DBMS에 적합한 <strong>릴레이션 스키마</strong>로 바꾼다. 이후 속성의 데이터 타입, 길이, 널 허용 여부, 기본값, 제약조건을 정하고 <strong>테이블 명세서</strong>로 문서화한다. 규칙은 순서대로 적용하고 해당하지 않는 규칙은 건너뛴다.</p>
      <FuncCards items={ruleCards} />
      <ExamPoint><p>일대다는 <strong>새 릴레이션을 만들지 않는다</strong>. 외래키는 항상 <strong>n쪽</strong>에 들어간다. 다대다만 관계가 릴레이션이 된다.</p></ExamPoint>
      <PastExam no={8} />
      <PastExam no={13} />
    </StudySection>
    <StudySection id="design-result" number="05" title="한빛 마트 변환 결과">
      <LogicalLab />
      <SqlCode>{'회원     (회원아이디, 비밀번호, 이름, 나이, 직업, 등급, 적립금)\n상품     (상품번호, 상품명, 재고량, 단가, 제조업체명 FK, 공급일자, 공급량)\n제조업체 (제조업체명, 전화번호, 위치, 담당자)\n게시글   (글번호, 글제목, 글내용, 작성일자, 회원아이디 FK)\n주문     (회원아이디 FK, 상품번호 FK, 주문번호, 주문수량, 배송지, 주문일자)\n          기본키 (회원아이디, 상품번호)'}</SqlCode>
      <p className="dbs-mini">교재 그림 8-45 기준 답이다. 이 기본키로는 같은 회원이 같은 상품을 두 번 주문할 수 없다. 재주문을 허용하려면 주문번호를 기본키로 두는 설계도 가능하지만, 시험에서는 규칙 2(외래키 조합 = 기본키)로 답한다.</p>
    </StudySection>
    <StudySection id="design-physical" number="06" title="4·5단계 · 물리적 설계와 구현">
      <div className="dbs-pair"><article><h3>4단계 물리적 설계</h3><p>하드웨어나 운영체제의 특성을 고려해 인덱스 구조, 내부 저장 구조 등 물리적인 구조를 설계한다.</p></article><article><h3>5단계 구현</h3><p>테이블 명세서에 따라 작성한 SQL 문을 DBMS에서 실행해 데이터베이스를 실제로 생성한다.</p></article></div>
      <QueryPicker title="릴레이션을 CREATE TABLE로 구현" items={[
        { label: '회원 · 그림 8-50', question: '회원 릴레이션을 테이블로 만드시오. 등급 기본값은 silver, 적립금 기본값은 0이다.', sql: "CREATE TABLE 회원 (\n  회원아이디 VARCHAR(20) NOT NULL,\n  비밀번호   VARCHAR(20) NOT NULL,\n  이름       VARCHAR(10) NOT NULL,\n  나이       INT,\n  직업       VARCHAR(20),\n  등급       VARCHAR(10) NOT NULL DEFAULT 'silver',\n  적립금     INT         NOT NULL DEFAULT 0,\n  PRIMARY KEY (회원아이디),\n  CHECK (나이 >= 0),\n  CHECK (등급 IN ('silver', 'gold', 'vip'))\n);", note: '테이블 명세서의 자료형·NULL 허용·기본값·제약조건을 그대로 옮깁니다.' },
        { label: '주문 · 복합 기본키', question: '다대다 관계에서 나온 주문 릴레이션을 테이블로 만드시오.', sql: 'CREATE TABLE 주문 (\n  회원아이디 VARCHAR(20) NOT NULL,\n  상품번호   CHAR(3)     NOT NULL,\n  주문번호   CHAR(3)     NOT NULL,\n  주문수량   INT,\n  배송지     VARCHAR(30),\n  주문일자   DATE,\n  PRIMARY KEY (회원아이디, 상품번호),\n  FOREIGN KEY (회원아이디) REFERENCES 회원(회원아이디),\n  FOREIGN KEY (상품번호) REFERENCES 상품(상품번호)\n);', note: '규칙 2대로 외래키 두 개를 묶어 기본키로 합니다. 자료형은 설명을 위한 예시입니다.' },
      ]} />
      <p className="dbs-mini">테이블 만들기·제약조건은 SQL 기초 단원에서 다시 볼 수 있다.</p>
    </StudySection>
    <StudySection id="design-exercises" number="07" title="직접 써보기 · 설계"><Exercises items={exercises} /></StudySection>
  </>
}
