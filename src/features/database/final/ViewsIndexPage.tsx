import { useState } from 'react'
import { StudySection } from '../../../shared/components/StudyComponents'
import { SqlCode, SqlTable } from '../sql/components/SqlLessonParts'
import { books, customers, orders } from '../sql/data/sqlLessonData'
import type { SqlResult } from '../sql/data/sqlLessonData'
import { ExamPoint, Exercises, StepButtons, SyntaxBox } from './FinalParts'
import type { Exercise } from './FinalParts'

const table = (columns: string[], rows: SqlResult['rows']): SqlResult => ({ columns, rows })
const bookRows = (rows: typeof books) => table(['bookid', 'bookname', 'publisher', 'price'], rows.map(b => [b.bookid, b.bookname, b.publisher, b.price]))

// WITH CHECK OPTION 유무에 따라 뷰를 통한 삽입이 어떻게 되는지 비교합니다.
function CheckOptionLab() {
  const [checked, setChecked] = useState(true)
  const [price, setPrice] = useState(25000)
  const passes = price >= 20000
  const outcome = passes ? '삽입 성공 · 뷰에서도 보임' : checked ? '삽입 거부 · 오류' : '삽입 성공 · 뷰에서는 안 보임'
  return <div className="visual-block"><h3>뷰를 통해 삽입하기 · WITH CHECK OPTION</h3>
    <SqlCode>{`CREATE VIEW v2\nAS SELECT *\n   FROM Book\n   WHERE price >= 20000${checked ? '\nWITH CHECK OPTION' : ''};\n\nINSERT INTO v2\nVALUES (17, '인공지능실습', '경기출판사', ${price});`}</SqlCode>
    <div className="sql-option-buttons"><button type="button" aria-pressed={checked} onClick={() => setChecked(true)}>WITH CHECK OPTION 있음</button><button type="button" aria-pressed={!checked} onClick={() => setChecked(false)}>없음</button></div>
    <div className="sql-option-buttons">{[25000, 15000].map(value => <button type="button" key={value} aria-pressed={price === value} onClick={() => setPrice(value)}>price {value.toLocaleString()}</button>)}</div>
    <p className={`sql-stage-summary ${!passes && checked ? 'final-fail' : ''}`} role="status"><strong>{outcome}</strong>{passes ? '뷰의 조건(price ≥ 20000)을 만족하므로 기본 테이블 Book에 들어가고 v2로 조회해도 보입니다.' : checked ? '뷰의 WHERE 조건을 만족하지 않는 행은 뷰를 통해 넣을 수 없습니다. MySQL은 CHECK OPTION failed 오류를 냅니다.' : 'CHECK OPTION이 없으면 행은 Book에 들어갑니다. 그러나 v2의 조건에 맞지 않아 v2로 조회하면 사라진 것처럼 보입니다.'}</p>
    <p className="visual-caption">v2의 조건 price ≥ 20000은 설명을 위한 예시입니다. 뷰에 넣은 행은 실제로 기본 테이블에 저장됩니다.</p></div>
}

// 그림 4-14: 보조 인덱스로 bookid를 찾고 클러스터 인덱스로 페이지를 찾습니다.
function IndexSearch() {
  const sorted = [...books].sort((a, b) => a.bookname < b.bookname ? -1 : 1)
  const leafPages = [sorted.slice(0, 5), sorted.slice(5)]
  const dataPages = [books.slice(0, 3), books.slice(3, 6), books.slice(6, 9), books.slice(9)]
  const [id, setId] = useState(8)
  const [step, setStep] = useState(0)
  const book = books.find(b => b.bookid === id)!
  const leaf = book.bookname < leafPages[1][0].bookname ? 0 : 1
  const page = dataPages.findIndex(rows => rows.some(row => row.bookid === id))
  const steps = ['보조 인덱스 루트', '보조 인덱스 리프', '클러스터 인덱스 루트', '데이터 페이지']
  const notes = [
    `'${book.bookname}'을 루트의 키 '${leafPages[1][0].bookname}'과 비교합니다. ${leaf === 0 ? '더 앞이므로 인덱스 페이지 1' : '같거나 뒤이므로 인덱스 페이지 2'}로 내려갑니다.`,
    `정렬된 리프에서 '${book.bookname}'을 찾으면 기본키 bookid = ${id}를 얻습니다. 보조 인덱스는 행의 위치 대신 기본키 값을 가집니다.`,
    `클러스터 인덱스 루트의 키 ${dataPages.map(rows => rows[0].bookid).join(', ')} 중 ${id}가 속한 구간을 고르면 page ${page + 1}입니다.`,
    `page ${page + 1}에서 bookid ${id}인 행을 읽습니다. 인덱스가 없으면 page 1부터 모든 페이지를 차례로 읽어야 합니다.`,
  ]
  const on = (value: boolean) => value ? 'final-hit' : ''
  return <div className="visual-block"><h3>WHERE bookname = ? · 두 인덱스를 거쳐 찾기</h3>
    <label className="relation-select">찾을 도서<select value={id} onChange={event => { setId(Number(event.target.value)); setStep(0) }}>{books.map(b => <option key={b.bookid} value={b.bookid}>{b.bookname}</option>)}</select></label>
    <StepButtons steps={steps} step={step} onStep={setStep} label="인덱스 검색 단계" />
    <p className="sql-stage-summary" role="status"><strong>{steps[step]}</strong>{notes[step]}</p>
    <div className="final-index-grid">
      <div><h4>보조 인덱스 (bookname)</h4>
        <ol className={`final-index-root ${on(step === 0)}`}>{leafPages.map((rows, i) => <li key={i} className={on(step === 0 && i === leaf)}>{rows[0].bookname} → 인덱스 p{i + 1}</li>)}</ol>
        {leafPages.map((rows, i) => <ol key={i} className="final-index-leaf"><li className="final-index-caption">인덱스 p{i + 1}</li>{rows.map(row => <li key={row.bookid} className={on(step === 1 && row.bookid === id)}>{row.bookname} <b>{row.bookid}</b></li>)}</ol>)}
      </div>
      <div><h4>클러스터 인덱스 (bookid)</h4>
        <ol className={`final-index-root ${on(step === 2)}`}>{dataPages.map((rows, i) => <li key={i} className={on(step === 2 && i === page)}>key {rows[0].bookid} → page {i + 1}</li>)}</ol>
      </div>
      <div><h4>Book 데이터 페이지</h4>
        {dataPages.map((rows, i) => <ol key={i} className={`final-index-leaf ${on(step === 3 && i === page)}`}><li className="final-index-caption">page {i + 1}</li>{rows.map(row => <li key={row.bookid} className={on(step === 3 && row.bookid === id)}>{row.bookid} · {row.bookname} · {row.price.toLocaleString()}</li>)}</ol>)}
      </div>
    </div>
    <p className="visual-caption">강의자료 그림 4-14를 따라 한 페이지에 3행씩 저장한다고 가정했습니다. 보조 인덱스 정렬은 문자 코드 순서입니다.</p></div>
}

const exercises: Exercise[] = [
  { title: '출판사별 도서 가격의 합계와 평균을 보여주는 뷰 v3를 만드시오. 열 이름은 출판사명, 합계, 평균.', answer: 'CREATE VIEW v3 (출판사명, 합계, 평균)\nAS SELECT publisher, SUM(price), AVG(price)\n   FROM Book\n   GROUP BY publisher;\n\nSELECT * FROM v3;', note: 'SUM(price)처럼 계산된 열은 이름이 없으므로 뷰 이름 뒤 괄호에 열 이름을 준다. 계산된 열이 있는 뷰는 그 열을 수정할 수 없다.' },
  { title: '누가 어떤 책을 얼마에 구입했는지 검색하는 뷰 v4를 정의하시오.', answer: 'CREATE VIEW v4\nAS SELECT c.name, b.bookname, o.saleprice\n   FROM Orders o, Customer c, Book b\n   WHERE o.custid = c.custid AND o.bookid = b.bookid;', note: '세 테이블의 조인 조건 2개를 모두 쓴다. 수업 기준으로 조인된 뷰는 삽입·삭제·갱신할 수 없다.' },
  { title: '주소에 ‘대한민국’이 들어간 고객으로 구성된 뷰 vw_Customer를 만들고 조회하시오.', answer: "CREATE VIEW vw_Customer\nAS SELECT *\n   FROM Customer\n   WHERE address LIKE '%대한민국%';\n\nSELECT * FROM vw_Customer;", note: `결과: ${customers.filter(c => c.address.includes('대한민국')).map(c => c.name).join(', ')}.` },
  { title: 'vw_Customer를 영국 주소 고객으로 바꾸고 phone 열은 빼시오. 그다음 뷰를 삭제하시오.', answer: "CREATE OR REPLACE VIEW vw_Customer (custid, name, address)\nAS SELECT custid, name, address\n   FROM Customer\n   WHERE address LIKE '%영국%';\n\nDROP VIEW vw_Customer;", note: '수정은 CREATE OR REPLACE VIEW. 슬라이드 문법의 ‘CREATE OF REPLACE’는 오타이다.' },
  { title: 'Customer 테이블의 name 열에 인덱스 ix_name을 만들고 삭제하시오.', answer: 'CREATE INDEX ix_name ON Customer (name);\n\nDROP INDEX ix_name ON Customer;', note: 'MySQL에서 DROP INDEX ix_name; 만 쓰면 오류이다. ON 테이블이름까지 써야 한다(수업 강조).' },
  { title: 'Book 테이블의 publisher, price 열에 인덱스 ix_Book2를 만들고 Book 테이블의 인덱스를 재구성하시오.', answer: 'CREATE INDEX ix_Book2 ON Book (publisher, price);\n\nANALYZE TABLE Book;', note: '두 열을 묶은 복합 인덱스. 재구성(최적화)은 ANALYZE TABLE. 슬라이드 4-26의 ALTER TABLE Book;은 오타이다.' },
  { title: '고객 테이블에서 박지성 고객의 전화번호를 010-1111-1234로 변경하시오.', answer: "UPDATE Customer\nSET    phone = '010-1111-1234'\nWHERE  name = '박지성';", note: '10주차 수업에서 인덱스 실습 전에 한 문제. 데이터가 바뀌면 인덱스도 함께 재구성된다.' },
]

export default function ViewsIndexPage() {
  const publishers = [...new Set(books.map(b => b.publisher))]
  const kimOrders = orders.filter(o => o.custid === 2).map(o => [o.orderid, books.find(b => b.bookid === o.bookid)!.bookname, o.saleprice])
  return <><div className="page-heading"><h1>뷰 · 인덱스</h1><p>저장하지 않고 정의만 해 두는 가상 테이블, 빠르게 찾기 위한 색인</p></div>
    <StudySection id="view-concept" number="01" title="뷰 · 하나 이상의 테이블로 만든 가상 테이블">
      <div className="definition"><p><strong>뷰(view)</strong>는 하나 이상의 테이블을 합하여 만든 <strong>가상의 테이블</strong>이다. 데이터를 따로 저장하지 않고 SELECT 문을 저장해 두었다가 조회할 때마다 기본 테이블에서 가져온다.</p></div>
      <div className="table-wrap"><table><thead><tr><th scope="col">장점</th><th scope="col">내용</th></tr></thead><tbody>
        <tr><th scope="row">편리성 · 재사용성</th><td>자주 쓰는 복잡한 질의를 뷰로 미리 정의해 간단히 작성한다.</td></tr>
        <tr><th scope="row">보안성</th><td>사용자별로 필요한 데이터만 보여 준다. 주민번호·급여·건강 같은 민감한 정보를 뺀 테이블을 만들어 쓴다.</td></tr>
        <tr><th scope="row">독립성</th><td>원본 테이블의 구조가 바뀌어도 응용에 영향을 주지 않는 <strong>논리적 독립성</strong>을 제공한다.</td></tr>
      </tbody></table></div>
      <div className="final-chip-row" aria-label="뷰의 특징"><span>원본 데이터 값에 따라 같이 변함</span><span>독립적인 인덱스 생성이 어려움</span><span>삽입·삭제·갱신 연산에 제약이 많음</span></div>
    </StudySection>
    <StudySection id="view-create" number="02" title="뷰 생성 · 수정 · 삭제">
      <SyntaxBox>{'CREATE VIEW 뷰이름 [(열이름 [, ...n])]\nAS SELECT 문;\n\nCREATE OR REPLACE VIEW 뷰이름 [(열이름 [, ...n])]   -- 수정\nAS SELECT 문;\n\nDROP VIEW 뷰이름 [, ...n];                          -- 삭제'}</SyntaxBox>
      <SqlCode>{"CREATE VIEW vw_Book\nAS SELECT *\n   FROM Book\n   WHERE bookname LIKE '%축구%';"}</SqlCode>
      <SqlTable caption="SELECT * FROM vw_Book;" data={bookRows(books.filter(b => b.bookname.includes('축구')))} />
      <SqlCode>{"-- 질의 4-21  주문에 고객 이름과 도서 이름을 붙인 뷰\nCREATE VIEW vw_Orders (orderid, custid, name, bookid, bookname, saleprice, orderdate)\nAS SELECT od.orderid, od.custid, cs.name,\n          od.bookid, bk.bookname, od.saleprice, od.orderdate\n   FROM   Orders od, Customer cs, Book bk\n   WHERE  od.custid = cs.custid AND od.bookid = bk.bookid;\n\nSELECT orderid, bookname, saleprice\nFROM   vw_Orders\nWHERE  name = '김연아';"}</SqlCode>
      <SqlTable caption="질의 4-21 결과" data={table(['orderid', 'bookname', 'saleprice'], kimOrders)} />
      <SqlCode>{"-- 질의 4-22  대한민국 → 영국 고객으로 수정, phone 제외\nCREATE OR REPLACE VIEW vw_Customer (custid, name, address)\nAS SELECT custid, name, address\n   FROM   Customer\n   WHERE  address LIKE '%영국%';\n\n-- 질의 4-23  삭제 후 조회하면 오류\nDROP VIEW vw_Customer;"}</SqlCode>
      <SqlTable caption="질의 4-22 수정 후 SELECT * FROM vw_Customer;" data={table(['custid', 'name', 'address'], customers.filter(c => c.address.includes('영국')).map(c => [c.custid, c.name, c.address]))} />
    </StudySection>
    <StudySection id="view-update" number="03" title="뷰를 통한 변경과 제약 · 10주차">
      <p className="sql-explanation">뷰에 INSERT·UPDATE·DELETE를 하면 실제로는 <strong>기본 테이블</strong>이 바뀐다. 그래서 기본 테이블의 한 행으로 되돌릴 수 없는 뷰는 바꿀 수 없다.</p>
      <div className="table-wrap"><table><thead><tr><th scope="col">수업에서 다룬 제약</th><th scope="col">이유</th></tr></thead><tbody>
        <tr><th scope="row">계산된 열(합계·평균)</th><td>SUM(price)는 여러 행으로 계산한 값이라 어느 행을 바꿀지 정할 수 없다. 이런 열에는 뷰 이름 뒤에 열 이름을 반드시 준다.</td></tr>
        <tr><th scope="row">GROUP BY · DISTINCT</th><td>뷰의 한 행이 기본 테이블의 여러 행을 묶은 결과이다.</td></tr>
        <tr><th scope="row">조인된 뷰</th><td>여러 테이블에 걸친 행이라 어느 테이블에 넣을지 모호하다.</td></tr>
        <tr><th scope="row">조건에 맞지 않는 행</th><td>WITH CHECK OPTION이 있으면 뷰의 WHERE 조건을 벗어나는 삽입·수정을 거부한다.</td></tr>
      </tbody></table></div>
      <SqlCode>{'CREATE VIEW v3 (출판사명, 합계, 평균)\nAS SELECT publisher, SUM(price), AVG(price)\n   FROM Book\n   GROUP BY publisher;'}</SqlCode>
      <SqlTable caption="SELECT * FROM v3;" data={table(['출판사명', '합계', '평균'], publishers.map(p => { const rows = books.filter(b => b.publisher === p), total = rows.reduce((n, b) => n + b.price, 0); return [p, total, total / rows.length] }))} />
      <CheckOptionLab />
      <p className="dbs-mini">MySQL은 조인 뷰라도 한 기본 테이블의 열만 바꾸는 UPDATE를 허용하기도 한다. 시험은 수업 기준(조인 뷰는 갱신 불가)으로 답한다.</p>
    </StudySection>
    <StudySection id="index-storage" number="04" title="데이터베이스의 물리적 저장">
      <p className="sql-explanation">실제 데이터는 하드디스크·SSD 같은 <strong>보조기억장치</strong>에 저장된다. 하드디스크의 플레이트는 트랙으로, 트랙은 섹터로 나뉘고, 액세스 암과 헤더가 원하는 섹터에서 데이터를 읽는다.</p>
      <div className="final-formula"><strong>액세스 시간</strong> = <span>탐색 시간<small>헤드를 트랙으로 이동</small></span> + <span>회전 지연 시간<small>섹터가 헤드에 오기까지</small></span> + <span>데이터 전송 시간<small>주기억장치로 읽어 옴</small></span></div>
      <div className="dbs-pair"><article><h3>데이터 파일 (*.ibd)</h3><p>사용자 데이터와 개체를 저장. 테이블과 인덱스로 구성된다. (MySQL InnoDB)</p></article><article><h3>폼 파일 (frm)</h3><p>테이블 정보, 필드, 데이터 타입 정보를 저장. 구조가 바뀌면 자동으로 갱신된다.</p></article></div>
    </StudySection>
    <StudySection id="index-btree" number="05" title="인덱스와 B-tree">
      <p className="sql-explanation"><strong>인덱스(index, 색인)</strong>는 도서의 색인이나 사전처럼 데이터를 쉽고 빠르게 찾도록 만든 데이터 구조이다.</p>
      <ul className="final-list"><li>테이블의 한 개 이상의 속성으로 생성한다.</li><li>빠른 검색과 효율적인 레코드 접근이 가능하다.</li><li>정렬된 속성과 데이터의 위치만 가지므로 테이블보다 작은 공간을 차지한다.</li><li>저장된 값들은 테이블의 부분집합이다.</li><li>일반적으로 <strong>B-tree</strong> 구조이다.</li><li>데이터가 수정·삭제되면 인덱스를 재구성해야 한다.</li></ul>
      <div className="table-wrap"><table><thead><tr><th scope="col">MySQL 인덱스</th><th scope="col">설명</th></tr></thead><tbody>
        <tr><th scope="row">클러스터 인덱스</th><td>테이블을 만들 때 기본키를 지정하면 기본키로 생성된다. 기본키가 없으면 먼저 나오는 UNIQUE 속성, 그것도 없으면 MySQL이 만든 행번호(Row ID)로 생성한다. 테이블당 하나.</td></tr>
        <tr><th scope="row">보조 인덱스</th><td>클러스터 인덱스가 아닌 모든 인덱스. 각 레코드는 보조 인덱스 속성과 <strong>기본키 값</strong>(기본키가 없으면 클러스터 인덱스의 키)을 가진다. 보조 인덱스로 기본키를 찾은 다음 클러스터 인덱스로 가서 레코드를 찾는다.</td></tr>
      </tbody></table></div>
      <IndexSearch />
    </StudySection>
    <StudySection id="index-sql" number="06" title="인덱스 생성 · 재구성 · 삭제">
      <div className="dbs-pair"><article><h3>인덱스를 만들면 좋은 속성</h3><ul className="final-list"><li>WHERE 절에 자주 사용되는 속성</li><li>조인에 자주 사용되는 속성</li><li>값이 대부분 다른 속성(선택도가 낮을 때 유리)</li></ul></article><article><h3>피해야 할 경우</h3><ul className="final-list"><li>한 테이블에 인덱스가 너무 많음 (4~5개 권장)</li><li>속성이 가공되어 사용됨 · 예: WHERE ROUND(price) = …</li><li>변경이 매우 잦은 테이블</li></ul></article></div>
      <SyntaxBox>{'CREATE [UNIQUE] INDEX 인덱스이름\nON 테이블이름 (열이름 [ASC | DESC] [, ...]);\n\nANALYZE TABLE 테이블이름;              -- 재구성(최적화)\nDROP INDEX 인덱스이름 ON 테이블이름;   -- 삭제'}</SyntaxBox>
      <SqlCode>{"-- 질의 4-24  bookname에 비클러스터(보조) 인덱스\nCREATE INDEX ix_Book ON Book (bookname);\n\n-- 질의 4-25  publisher, price 두 열에 인덱스\nCREATE INDEX ix_Book2 ON Book (publisher, price);\n\n-- 실행 계획으로 인덱스 사용 확인\nEXPLAIN SELECT * FROM Book\nWHERE publisher = '대한미디어' AND price >= 30000;\n\n-- 질의 4-26  재구성\nANALYZE TABLE Book;\n\n-- 질의 4-27  삭제\nDROP INDEX ix_Book ON Book;"}</SqlCode>
      <ExamPoint title="수업 강조"><p><code>DROP INDEX ix_name;</code>은 MySQL에서 오류다. <strong>DROP INDEX 인덱스이름 ON 테이블이름</strong>처럼 테이블까지 써야 한다. 인덱스는 ALTER로 수정하지 않고 삭제 후 다시 만든다.</p></ExamPoint>
    </StudySection>
    <StudySection id="view-exercises" number="07" title="직접 써보기 · 뷰와 인덱스"><Exercises items={exercises} /></StudySection>
  </>
}
