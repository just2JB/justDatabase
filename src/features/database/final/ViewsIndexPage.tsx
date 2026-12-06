import { useState } from 'react'
import { StudySection } from '../../../shared/components/StudyComponents'
import { SqlCode, SqlTable } from '../sql/components/SqlLessonParts'
import { books, customers, orders } from '../sql/data/sqlLessonData'
import type { SqlResult } from '../sql/data/sqlLessonData'
import { ExamPoint, Exercises, LessonMap, PastExam, QueryPicker, StepButtons, WriteOrder } from './FinalParts'
import type { Exercise, QueryItem } from './FinalParts'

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

const mapItems = [
  { title: '뷰란', text: '테이블처럼 쓰는 저장된 SELECT 문', target: 'view-concept' },
  { title: '뷰 만들기 · 바꾸기 · 지우기', text: 'CREATE · CREATE OR REPLACE · DROP VIEW', target: 'view-create' },
  { title: '뷰로 데이터 바꾸기', text: '안 되는 뷰와 WITH CHECK OPTION', target: 'view-update' },
  { title: '디스크 저장', text: '읽는 시간 = 탐색 + 회전 지연 + 전송', target: 'index-storage' },
  { title: '인덱스와 B-tree', text: '책 뒤의 색인 · 클러스터와 보조 인덱스', target: 'index-btree' },
  { title: '인덱스 SQL', text: 'CREATE INDEX · ANALYZE TABLE · DROP INDEX … ON', target: 'index-sql' },
]

export default function ViewsIndexPage() {
  const publishers = [...new Set(books.map(b => b.publisher))]
  const kimOrders = orders.filter(o => o.custid === 2).map(o => [o.orderid, books.find(b => b.bookid === o.bookid)!.bookname, o.saleprice])
  const viewQueries: QueryItem[] = [
    { label: '만들기 · vw_Book', question: "제목에 '축구'가 들어간 도서만 보여 주는 뷰를 만드시오.", sql: "CREATE VIEW vw_Book\nAS SELECT *\n   FROM Book\n   WHERE bookname LIKE '%축구%';\n\nSELECT * FROM vw_Book;", result: bookRows(books.filter(b => b.bookname.includes('축구'))), note: '뷰를 만든 뒤에는 테이블처럼 SELECT * FROM 뷰이름; 으로 조회합니다.' },
    { label: '4-21 · 조인 뷰', question: '주문에 고객 이름과 도서 이름을 붙인 뷰 vw_Orders를 만들고, 김연아의 주문을 조회하시오.', sql: "CREATE VIEW vw_Orders (orderid, custid, name, bookid, bookname, saleprice, orderdate)\nAS SELECT od.orderid, od.custid, cs.name,\n          od.bookid, bk.bookname, od.saleprice, od.orderdate\n   FROM   Orders od, Customer cs, Book bk\n   WHERE  od.custid = cs.custid AND od.bookid = bk.bookid;\n\nSELECT orderid, bookname, saleprice\nFROM   vw_Orders\nWHERE  name = '김연아';", result: table(['orderid', 'bookname', 'saleprice'], kimOrders), note: '복잡한 3개 테이블 조인을 뷰에 한 번 저장해 두면, 다음부터는 짧은 SELECT로 조회할 수 있습니다. 이것이 뷰의 편리성입니다.' },
    { label: '4-22 · 수정', question: '대한민국 고객을 보여 주던 vw_Customer를 영국 고객으로 바꾸고 phone 열은 빼시오.', sql: "CREATE OR REPLACE VIEW vw_Customer (custid, name, address)\nAS SELECT custid, name, address\n   FROM   Customer\n   WHERE  address LIKE '%영국%';", result: table(['custid', 'name', 'address'], customers.filter(c => c.address.includes('영국')).map(c => [c.custid, c.name, c.address])), resultCaption: 'SELECT * FROM vw_Customer;', note: '뷰를 고칠 때는 ALTER가 아니라 CREATE OR REPLACE VIEW로 새 정의를 덮어씁니다. 슬라이드의 “CREATE OF REPLACE”는 오타입니다.' },
    { label: '4-23 · 삭제', question: '뷰 vw_Customer를 삭제하시오.', sql: 'DROP VIEW vw_Customer;', note: '뷰 정의만 지워집니다. Customer 테이블의 데이터는 그대로 남습니다. 삭제 후 SELECT * FROM vw_Customer; 를 실행하면 오류가 납니다.' },
  ]
  const indexQueries: QueryItem[] = [
    { label: '4-24 · 한 열', question: 'Book 테이블의 bookname 열에 인덱스 ix_Book을 만드시오.', sql: 'CREATE INDEX ix_Book ON Book (bookname);', note: 'CREATE INDEX로 만드는 인덱스는 보조(비클러스터) 인덱스입니다.' },
    { label: '4-25 · 두 열', question: 'Book 테이블의 publisher, price 열에 인덱스 ix_Book2를 만드시오.', sql: "CREATE INDEX ix_Book2 ON Book (publisher, price);\n\n-- 인덱스를 쓰는지 실행 계획으로 확인\nEXPLAIN SELECT * FROM Book\nWHERE publisher = '대한미디어' AND price >= 30000;", note: '두 열은 괄호 안에 쉼표로 나열합니다. EXPLAIN을 앞에 붙이면 DBMS가 어떤 인덱스를 쓰는지 볼 수 있습니다.' },
    { label: '4-26 · 재구성', question: 'Book 테이블의 인덱스를 최적화(재구성)하시오.', sql: 'ANALYZE TABLE Book;', note: '데이터가 많이 바뀐 뒤 인덱스 통계를 새로 만듭니다. 슬라이드의 “ALTER TABLE Book”은 오타입니다.' },
    { label: '4-27 · 삭제', question: '인덱스 ix_Book을 삭제하시오.', sql: 'DROP INDEX ix_Book ON Book;', note: 'MySQL은 어느 테이블의 인덱스인지 ON 테이블이름까지 써야 합니다. DROP INDEX ix_Book; 만 쓰면 오류입니다.' },
  ]
  return <><div className="page-heading"><h1>뷰 · 인덱스</h1><p>SELECT를 저장해 테이블처럼 쓰는 뷰, 빠르게 찾기 위한 색인 인덱스</p></div>
    <LessonMap items={mapItems} exam="뷰를 만드는 SQL 쓰기, 바꿀 수 없는 뷰 고르기, WITH CHECK OPTION으로 막히는 삽입, 클러스터·보조 인덱스 구분, DROP INDEX … ON 테이블 문법이 나옵니다." />
    <StudySection id="view-concept" number="01" title="뷰란 · 저장된 SELECT 문">
      <div className="definition"><p><strong>뷰(view)</strong>는 하나 이상의 테이블로 만든 <strong>가상 테이블</strong>입니다. 데이터를 따로 저장하지 않고 <strong>SELECT 문만 저장</strong>해 두었다가, 조회할 때마다 원래 테이블에서 결과를 만듭니다.</p></div>
      <div className="sql-clause-flow"><span>CREATE VIEW로 SELECT 저장</span><span>SELECT * FROM 뷰</span><span>원래 테이블에서 그때그때 결과 생성</span></div>
      <div className="dbs-pair">{[['편리성 · 재사용성', '자주 쓰는 복잡한 질의를 뷰로 저장해 두고 짧게 조회합니다.'], ['보안성', '필요한 열만 보여 줍니다. 주민번호·급여 같은 민감한 열은 빼고 공개합니다.'], ['독립성', '원래 테이블 구조가 바뀌어도 뷰를 쓰는 프로그램은 영향을 덜 받습니다(논리적 독립성).']].map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
      <div className="final-chip-row" aria-label="뷰의 특징"><span>원래 테이블이 바뀌면 뷰 결과도 바뀜</span><span>뷰만의 인덱스를 따로 만들기 어려움</span><span>삽입·삭제·갱신에 제약이 많음</span></div>
    </StudySection>
    <StudySection id="view-create" number="02" title="뷰 만들기 · 바꾸기 · 지우기">
      <WriteOrder title="뷰 SQL 쓰는 순서" lines={[
        ['CREATE VIEW 뷰이름 (열1, 열2, …)', '뷰 이름. 괄호 속 열 이름은 계산된 열(SUM 등)이 있을 때 꼭 씁니다.'],
        ['AS SELECT …', 'AS 뒤에 보여 줄 SELECT 문을 그대로 씁니다.'],
        ['   FROM … WHERE …;', '어느 테이블의 어떤 행인지. 평소 SELECT와 같습니다.'],
        ['CREATE OR REPLACE VIEW 뷰이름 …', '이미 있는 뷰의 정의를 바꿀 때.'],
        ['DROP VIEW 뷰이름;', '뷰를 지울 때. 원래 테이블 데이터는 남습니다.'],
      ]} />
      <QueryPicker title="수업 질의로 확인하기" items={viewQueries} />
      <PastExam no={4} />
    </StudySection>
    <StudySection id="view-update" number="03" title="뷰로 데이터 바꾸기 · 되는 것과 안 되는 것">
      <p className="sql-explanation">뷰에 INSERT·UPDATE·DELETE를 하면 실제로는 <strong>원래 테이블</strong>이 바뀝니다. 그래서 뷰의 한 행이 원래 테이블의 <strong>어느 한 행인지 정할 수 없는 뷰</strong>는 바꿀 수 없습니다.</p>
      <div className="dbs-pair"><article><h3>바꿀 수 있는 뷰</h3><p>테이블 하나에서 열과 행만 고른 뷰.<br/>예: SELECT * FROM Book WHERE price &gt;= 20000</p></article><article><h3>바꿀 수 없는 뷰</h3><p>SUM·AVG 같은 계산된 열, GROUP BY·DISTINCT, 여러 테이블을 조인한 뷰(수업 기준).</p></article></div>
      <QueryPicker title="바꿀 수 없는 뷰의 예" items={[{ label: 'v3', question: '출판사별 가격 합계와 평균을 보여 주는 뷰 v3를 만드시오.', sql: 'CREATE VIEW v3 (출판사명, 합계, 평균)\nAS SELECT publisher, SUM(price), AVG(price)\n   FROM Book\n   GROUP BY publisher;', result: table(['출판사명', '합계', '평균'], publishers.map(p => { const rows = books.filter(b => b.publisher === p), total = rows.reduce((n, b) => n + b.price, 0); return [p, total, total / rows.length] })), resultCaption: 'SELECT * FROM v3;', note: '합계 21000은 Book의 세 행으로 계산한 값이라 “어느 행을 고칠지” 정할 수 없습니다. 그래서 v3로는 INSERT·UPDATE를 할 수 없습니다. 계산된 열이 있으니 뷰 이름 뒤에 열 이름을 꼭 줍니다.' }]} />
      <CheckOptionLab />
      <p className="dbs-mini">MySQL은 조인 뷰라도 한 테이블의 열만 바꾸는 UPDATE를 허용하기도 합니다. 시험은 수업 기준(조인 뷰는 갱신 불가)으로 답합니다.</p>
      <PastExam no={7} />
    </StudySection>
    <StudySection id="index-storage" number="04" title="데이터는 디스크에 저장된다">
      <p className="sql-explanation">테이블 데이터는 하드디스크·SSD 같은 <strong>보조기억장치</strong>에 있습니다. 디스크에서 데이터를 한 번 읽는 데 걸리는 시간은 세 가지를 더한 값입니다. 인덱스는 <strong>읽어야 하는 횟수를 줄여서</strong> 이 시간을 아낍니다.</p>
      <div className="final-formula"><strong>액세스 시간</strong> = <span>탐색 시간<small>헤드를 트랙으로 이동</small></span> + <span>회전 지연 시간<small>섹터가 헤드 아래로 오기까지</small></span> + <span>데이터 전송 시간<small>주기억장치로 읽어 옴</small></span></div>
      <div className="dbs-pair"><article><h3>데이터 파일 (*.ibd)</h3><p>실제 데이터와 인덱스를 저장합니다. (MySQL InnoDB)</p></article><article><h3>폼 파일 (frm)</h3><p>테이블 이름·필드·자료형 같은 구조 정보를 저장합니다.</p></article></div>
    </StudySection>
    <StudySection id="index-btree" number="05" title="인덱스 · 책 뒤의 색인">
      <p className="sql-explanation"><strong>인덱스(index)</strong>는 책 뒤의 색인처럼 <strong>값을 정렬해 두고 그 값이 있는 위치를 적어 둔 구조</strong>입니다. 처음부터 끝까지 다 읽지 않고 바로 찾아갑니다. 보통 <strong>B-tree</strong> 구조로 만듭니다.</p>
      <div className="sql-clause-flow"><span>루트 노드</span><span>중간 노드</span><span>리프 노드</span><span>데이터 행</span></div>
      <div className="dbs-pair"><article><h3>클러스터 인덱스</h3><p>기본키로 자동 생성. 데이터 행 자체가 기본키 순서로 저장됩니다. <strong>테이블당 하나</strong>. (기본키가 없으면 UNIQUE 열, 그것도 없으면 MySQL이 만든 행 ID)</p></article><article><h3>보조 인덱스</h3><p>CREATE INDEX로 만드는 나머지 인덱스. 리프에 인덱스 값과 <strong>기본키 값</strong>이 있습니다. 기본키를 얻은 뒤 클러스터 인덱스로 한 번 더 찾아갑니다.</p></article></div>
      <IndexSearch />
      <ul className="final-list"><li>인덱스는 정렬된 값과 위치만 가지므로 테이블보다 작습니다.</li><li>데이터가 바뀌면 인덱스도 같이 고쳐야 해서 삽입·수정·삭제는 느려집니다.</li></ul>
    </StudySection>
    <StudySection id="index-sql" number="06" title="인덱스 만들기 · 재구성 · 지우기">
      <div className="dbs-pair"><article><h3>인덱스를 만들면 좋은 열</h3><ul className="final-list"><li>WHERE 조건에 자주 쓰는 열</li><li>조인에 자주 쓰는 열</li><li>값이 대부분 서로 다른 열</li></ul></article><article><h3>피하는 경우</h3><ul className="final-list"><li>인덱스가 너무 많음 (4~5개 권장)</li><li>열을 가공해서 비교 · 예: WHERE ROUND(price) = …</li><li>데이터가 매우 자주 바뀌는 테이블</li></ul></article></div>
      <WriteOrder title="인덱스 SQL" lines={[
        ['CREATE INDEX 인덱스이름', '만들 인덱스 이름.'],
        ['ON 테이블이름 (열1, 열2);', '어느 테이블의 어느 열인지. 여러 열은 쉼표로.'],
        ['ANALYZE TABLE 테이블이름;', '인덱스 재구성(통계 갱신).'],
        ['DROP INDEX 인덱스이름 ON 테이블이름;', '삭제. ON 테이블까지 써야 합니다.'],
      ]} />
      <QueryPicker title="수업 질의로 확인하기" items={indexQueries} />
      <ExamPoint title="수업 강조"><p><code>DROP INDEX ix_name;</code>은 MySQL에서 오류입니다. <strong>DROP INDEX 인덱스이름 ON 테이블이름</strong>으로 씁니다. 인덱스는 ALTER로 고치지 않고 지운 뒤 다시 만듭니다.</p></ExamPoint>
      <PastExam no={5} />
    </StudySection>
    <StudySection id="view-exercises" number="07" title="직접 써보기 · 뷰와 인덱스"><Exercises items={exercises} /></StudySection>
  </>
}
