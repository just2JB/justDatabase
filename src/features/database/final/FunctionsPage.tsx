import { useState } from 'react'
import { StudySection } from '../../../shared/components/StudyComponents'
import { SqlCode, SqlTable } from '../sql/components/SqlLessonParts'
import { books, customers, orders } from '../sql/data/sqlLessonData'
import type { SqlResult } from '../sql/data/sqlLessonData'
import { ExamPoint, Exercises, SyntaxBox } from './FinalParts'
import type { Exercise } from './FinalParts'

// MySQL 함수의 동작을 마당서점 데이터로 계산합니다.
const chars = (text: string) => [...text]
const bytes = (text: string) => new TextEncoder().encode(text).length
const left = (text: string, n: number) => chars(text).slice(0, n).join('')
const right = (text: string, n: number) => chars(text).slice(-n).join('')
const substr = (text: string, start: number, length: number) => chars(text).slice(start - 1, start - 1 + length).join('')
function pad(text: string, n: number, fill: string, side: 'left' | 'right') {
  const value = chars(text)
  if (value.length >= n) return value.slice(0, n).join('')
  const filler = chars(fill.repeat(n)).slice(0, n - value.length).join('')
  return side === 'left' ? filler + text : text + filler
}
function round(value: number, digits: number) {
  if (digits < 0) { const unit = 10 ** -digits; return Math.sign(value) * Math.round(Math.abs(value) / unit) * unit }
  const scale = 10 ** digits
  return Math.sign(value) * Math.round(Math.abs(value) * scale) / scale
}
function addDays(date: string, days: number) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}
const table = (columns: string[], rows: SqlResult['rows']): SqlResult => ({ columns, rows })
const won = (value: number) => value.toLocaleString('ko-KR')

const functionKinds = [
  ['단일행 · 숫자', 'ABS, CEIL, FLOOR, ROUND, POWER, SQRT, SIGN, MOD, TRUNCATE'],
  ['단일행 · 문자(문자 반환)', 'CONCAT, LEFT, RIGHT, LOWER, UPPER, LPAD, RPAD, REPLACE, SUBSTR, TRIM'],
  ['단일행 · 문자(숫자 반환)', 'ASCII, INSTR, LENGTH, CHAR_LENGTH'],
  ['단일행 · 날짜·시간', 'ADDDATE, CURRENT_DATE, DATE, DATEDIFF, DAYNAME, LAST_DAY, SYSDATE'],
  ['단일행 · 변환', 'CAST, CONVERT, DATE_FORMAT, STR_TO_DATE'],
  ['단일행 · NULL 관련', 'COALESCE, ISNULL, IFNULL, NULLIF'],
  ['집계 함수', 'AVG, COUNT, MAX, MIN, SUM, STD'],
  ['윈도우(분석) 함수', 'RANK, DENSE_RANK, ROW_NUMBER, LEAD, NTILE'],
]
const numberFunctions = [
  ['ABS(숫자)', '절댓값', 'ABS(-4.5) → 4.5'],
  ['CEIL(숫자)', '숫자보다 크거나 같은 최소의 정수(올림)', 'CEIL(4.1) → 5'],
  ['FLOOR(숫자)', '숫자보다 작거나 같은 최대의 정수(내림)', 'FLOOR(4.1) → 4'],
  ['ROUND(숫자, m)', 'm자리에서 반올림. m이 음수면 정수 부분', 'ROUND(5.36, 1) → 5.4'],
  ['POWER(숫자, n)', 'n제곱', 'POWER(2, 3) → 8'],
  ['SQRT(숫자)', '제곱근', 'SQRT(9.0) → 3'],
  ['SIGN(숫자)', '음수 -1 · 0 · 양수 1', 'SIGN(3.45) → 1'],
]
const stringFunctions = [
  ['CONCAT(s1, s2, …)', '문자열 연결 · 하나라도 NULL이면 결과 NULL', "CONCAT('마당', ' 서점') → '마당 서점'"],
  ['LEFT(s, n) / RIGHT(s, n)', '왼쪽 / 오른쪽에서 n글자', "LEFT('박지성', 1) → '박'"],
  ['SUBSTR(s, n, k)', 'n번째 글자부터 k글자 (1부터 셈)', "SUBSTR('ABCDEFG', 3, 4) → 'CDEF'"],
  ['REPLACE(s1, s2, s3)', 's1 안의 s2를 모두 s3으로', "REPLACE('JACK & JUE', 'J', 'BL') → 'BLACK & BLUE'"],
  ['LPAD(s, n, c)', '전체 n글자가 되도록 왼쪽을 c로 채움', "LPAD('Page 1', 10, '*') → '****Page 1'"],
  ['RPAD(s, n, c)', '전체 n글자가 되도록 오른쪽을 c로 채움', "RPAD('AbC', 5, '*') → 'AbC**'"],
  ['TRIM(c FROM s)', '양쪽 끝의 c 삭제 · 생략하면 공백', "TRIM('=' FROM '==BROWNING==') → 'BROWNING'"],
  ['LOWER(s) / UPPER(s)', '소문자 / 대문자로', "UPPER('mr. scott') → 'MR. SCOTT'"],
  ['LENGTH(s)', '바이트 수 · UTF-8 한글 3바이트', "LENGTH('CANDIDE') → 7"],
  ['CHAR_LENGTH(s)', '글자 수', "CHAR_LENGTH('데이터') → 3"],
]
const dateFunctions = [
  ['SYSDATE()', 'DATETIME', '현재 날짜와 시간'],
  ['ADDDATE(날짜, INTERVAL n 단위)', 'DATE', "ADDDATE('2019-02-14', INTERVAL 10 DAY) → 2019-02-24"],
  ['DATEDIFF(d1, d2)', 'INTEGER', "d1 − d2 일수 · DATEDIFF('2019-02-14', '2019-02-04') → 10"],
  ['DATE(날짜시간)', 'DATE', "DATE('2003-12-31 01:02:03') → 2003-12-31"],
  ['STR_TO_DATE(문자열, 형식)', 'DATE', "문자열 → 날짜 · STR_TO_DATE('2019-02-14', '%Y-%m-%d')"],
  ['DATE_FORMAT(날짜, 형식)', 'STRING', "날짜 → 문자열 · DATE_FORMAT(SYSDATE(), '%Y/%m/%d')"],
]
const formats = [['%Y', '4자리 연도'], ['%y', '연도 뒤 2자리'], ['%m', '월(01~12)'], ['%M', '월 이름(January)'], ['%d', '일(00~31)'], ['%H', '24시간'], ['%h', '12시간'], ['%i', '분'], ['%s', '초'], ['%W', '요일 이름'], ['%w', '요일 순서(일=0)'], ['%j', '1년 중 날짜']]

function RoundLab() {
  const [digits, setDigits] = useState(1)
  const value = 1234.567
  const options = [2, 1, 0, -1, -2]
  return <div className="visual-block"><h3>ROUND의 m 바꿔 보기</h3>
    <div className="sql-option-buttons">{options.map(option => <button type="button" key={option} aria-pressed={digits === option} onClick={() => setDigits(option)}>m = {option}</button>)}</div>
    <p className="sql-stage-summary" role="status"><strong>ROUND(1234.567, {digits}) = {round(value, digits)}</strong>{digits > 0 ? `소수 ${digits}자리까지 남기고 그 아래 자리에서 반올림합니다.` : digits === 0 ? '정수로 반올림합니다.' : `${digits === -1 ? '일' : '십'}의 자리에서 반올림해 ${digits === -1 ? '십' : '백'} 단위로 맞춥니다.`}</p>
    <p className="visual-caption">m이 음수면 소수점 왼쪽으로 이동합니다. 질의 4-3의 ROUND(…, -2)는 백 원 단위로 반올림합니다.</p></div>
}

function StringLab() {
  const [id, setId] = useState(1)
  const customer = customers.find(item => item.custid === id) ?? customers[0]
  const name = customer.name, phone = customer.phone
  const rows: [string, string, string][] = [
    ['LEFT(name, 1)', left(name, 1), '성만 꺼냅니다.'],
    ['RIGHT(name, 2)', right(name, 2), '이름 부분 두 글자.'],
    ['SUBSTR(name, 2, 1)', substr(name, 2, 1), '가운데 글자.'],
    ['CHAR_LENGTH(name)', String(chars(name).length), '글자 수.'],
    ['LENGTH(name)', String(bytes(name)), 'UTF-8 바이트 수 · 한글 한 글자 3바이트.'],
    ["RPAD(LEFT(name, 1), 3, '*')", pad(left(name, 1), 3, '*', 'right'), '성 + **'],
    ["LPAD(RIGHT(name, 2), 3, '*')", pad(right(name, 2), 3, '*', 'left'), '성을 * 로 가리기'],
    ["REPLACE(name, SUBSTR(name, 2, 1), '*')", name.replaceAll(substr(name, 2, 1), '*'), '가운데만 가리기'],
    ["CONCAT(name, '(', phone, ')')", phone === null ? 'NULL' : `${name}(${phone})`, phone === null ? '전화번호가 NULL이라 연결 결과 전체가 NULL입니다.' : '이름(전화번호)'],
    ["REPLACE(phone, RIGHT(phone, 4), '****')", phone === null ? 'NULL' : phone.replaceAll(right(phone, 4), '****'), '전화번호 뒤 4자리 가리기'],
  ]
  return <div className="visual-block"><h3>고객 이름으로 문자 함수 실험</h3>
    <label className="relation-select">고객 선택<select value={id} onChange={event => setId(Number(event.target.value))}>{customers.map(item => <option key={item.custid} value={item.custid}>{item.name} · {item.phone ?? '전화번호 NULL'}</option>)}</select></label>
    <div key={id} className="content-enter table-wrap"><table className="sql-result-table"><caption>name = '{name}' · phone = {phone === null ? 'NULL' : `'${phone}'`}</caption><thead><tr><th scope="col">식</th><th scope="col">결과</th><th scope="col">의미</th></tr></thead><tbody>{rows.map(([expression, result, meaning]) => <tr key={expression}><td><code>{expression}</code></td><td><strong>{result}</strong></td><td>{meaning}</td></tr>)}</tbody></table></div>
    <p className="visual-caption">REPLACE는 일치하는 문자를 모두 바꿉니다. 이름 안에 가운데 글자와 같은 글자가 또 있으면 그 글자도 *가 됩니다.</p></div>
}

const mybook = [{ bookid: 1, price: 10000 }, { bookid: 2, price: 20000 }, { bookid: 3, price: null as number | null }]
function NullLab() {
  const [step, setStep] = useState(0)
  const prices = mybook.map(row => row.price).filter((price): price is number => price !== null)
  const cases: { title: string; code: string; data: SqlResult; note: string }[] = [
    { title: 'NULL + 숫자', code: 'SELECT price + 100\nFROM Mybook\nWHERE bookid = 3;', data: table(['price + 100'], [[null]]), note: 'NULL과 연산하면 결과도 NULL입니다. 0으로 취급하지 않습니다.' },
    { title: '집계와 NULL', code: 'SELECT SUM(price), AVG(price), COUNT(*), COUNT(price)\nFROM Mybook;', data: table(['SUM(price)', 'AVG(price)', 'COUNT(*)', 'COUNT(price)'], [[prices.reduce((a, b) => a + b, 0), prices.reduce((a, b) => a + b, 0) / prices.length, mybook.length, prices.length]]), note: 'NULL 행은 집계에서 빠집니다. AVG는 30000 ÷ 2 = 15000이고 3으로 나누지 않습니다. COUNT(*)만 NULL 행까지 셉니다.' },
    { title: '해당 행이 없을 때', code: 'SELECT SUM(price), AVG(price), COUNT(*)\nFROM Mybook\nWHERE bookid >= 4;', data: table(['SUM(price)', 'AVG(price)', 'COUNT(*)'], [[null, null, 0]]), note: '행이 하나도 없으면 SUM과 AVG는 NULL, COUNT는 0입니다.' },
    { title: 'IS NULL', code: 'SELECT *\nFROM Mybook\nWHERE price IS NULL;', data: table(['bookid', 'price'], [[3, null]]), note: "price = NULL이나 price = ''로는 찾을 수 없습니다. NULL은 빈 문자·공백·0과 다른 값입니다." },
  ]
  const current = cases[step]
  return <div className="visual-block"><h3>Mybook 테이블로 NULL 확인</h3>
    <SqlTable caption="Mybook" data={table(['bookid', 'price'], mybook.map(row => [row.bookid, row.price]))} />
    <div className="sql-option-buttons">{cases.map((item, index) => <button type="button" key={item.title} aria-pressed={step === index} onClick={() => setStep(index)}>{item.title}</button>)}</div>
    <div key={step} className="content-enter"><SqlCode>{current.code}</SqlCode><SqlTable caption="결과" data={current.data} /><p className="sql-explanation">{current.note}</p></div></div>
}

const exercises: Exercise[] = [
  { title: '고객의 이름과 전화번호를 검색하되 성만 보이게(박**) 출력하시오.', answer: "SELECT RPAD(LEFT(name, 1), 3, '*') AS 이름, phone\nFROM Customer;", note: `결과: ${customers.map(c => pad(left(c.name, 1), 3, '*', 'right')).join(', ')}. LPAD·RPAD는 문자열의 바깥쪽만 채웁니다.` },
  { title: '이름의 가운데 글자와 전화번호 뒤 4자리를 *로 가리시오. (박*성, 000-5000-****)', answer: "SELECT REPLACE(name, SUBSTR(name, 2, 1), '*') AS 이름,\n       REPLACE(phone, RIGHT(phone, 4), '****') AS 전화번호\nFROM Customer;", note: '가운데처럼 안쪽 글자를 바꿀 때는 REPLACE를 씁니다. 박세리의 phone은 NULL이므로 전화번호 결과도 NULL입니다.' },
  { title: '고객별 평균 주문 금액을 성을 가리고(*지성) 소수점 둘째 자리까지 출력하시오.', answer: "SELECT LPAD(RIGHT(c.name, 2), 3, '*') AS 고객, ROUND(AVG(o.saleprice), 2) AS 평균\nFROM Customer c, Orders o\nWHERE c.custid = o.custid\nGROUP BY c.name;", note: `조인 조건을 빠뜨리면 카티션 곱이 됩니다. 결과: ${customers.filter(c => orders.some(o => o.custid === c.custid)).map(c => { const own = orders.filter(o => o.custid === c.custid); return `${pad(right(c.name, 2), 3, '*', 'left')} ${round(own.reduce((n, o) => n + o.saleprice, 0) / own.length, 2)}` }).join(' · ')}` },
  { title: '모든 고객의 이름과 주문 금액을 검색하되, 주문하지 않은 고객은 금액을 ‘주문없음’으로 표시하시오.', answer: "SELECT c.name, IFNULL(o.saleprice, '주문없음') AS 주문금액\nFROM Customer c LEFT OUTER JOIN Orders o\n  ON c.custid = o.custid;", note: '모든 고객이 나와야 하므로 Customer를 왼쪽에 둔 LEFT OUTER JOIN입니다. 주문이 없는 박세리는 saleprice가 NULL이 되고, IFNULL이 ‘주문없음’으로 바꿉니다. ON 절은 FROM 바로 뒤에 한 번만 씁니다.' },
  { title: '한 번도 팔리지 않은 도서의 이름과 가격을 1번부터 번호를 붙여 검색하시오.', answer: "SET @num := 0;\nSELECT (@num := @num + 1) AS 번호, bookname, price\nFROM Book\nWHERE bookid NOT IN (SELECT bookid FROM Orders);", note: `결과: ${books.filter(b => !orders.some(o => o.bookid === b.bookid)).map((b, i) => `${i + 1} ${b.bookname} ${won(b.price)}`).join(' · ')}. 별칭 뒤 쉼표(번호, bookname)를 빠뜨리지 않습니다.` },
  { title: '오늘 빌린 날짜와 15일 후 반납일자를 검색하시오.', answer: "SELECT SYSDATE() AS '빌린날짜',\n       ADDDATE(SYSDATE(), INTERVAL 15 DAY) AS '반납일자';", note: 'INTERVAL 뒤에 숫자와 단위(DAY, MONTH, YEAR)를 씁니다. 1년 후는 INTERVAL 1 YEAR입니다.' },
  { title: '도서 이름과 도서 이름의 글자 수, 바이트 수를 검색하시오.', answer: 'SELECT bookname, CHAR_LENGTH(bookname) AS 글자수, LENGTH(bookname) AS 바이트수\nFROM Book;', note: `예: ‘${books[0].bookname}’ → 글자 ${chars(books[0].bookname).length}, 바이트 ${bytes(books[0].bookname)} (한글 5 × 3 + 공백 1).` },
]

export default function FunctionsPage() {
  const avgByCustomer = customers.filter(c => orders.some(o => o.custid === c.custid)).map(c => { const own = orders.filter(o => o.custid === c.custid); return [c.custid, round(own.reduce((n, o) => n + o.saleprice, 0) / own.length, -2)] })
  const goodSports = books.filter(b => b.publisher === '굿스포츠')
  const surnames = [...new Set(customers.map(c => left(c.name, 1)))].map(s => [s, customers.filter(c => left(c.name, 1) === s).length])
  const unsold = books.filter(b => !orders.some(o => o.bookid === b.bookid))
  return <><div className="page-heading"><h1>내장 함수 · NULL</h1><p>값을 받아 계산한 결과를 돌려주는 SQL 함수와 NULL 처리 · 기말 범위 시작</p></div>
    <StudySection id="fn-overview" number="01" title="SQL 내장 함수의 종류">
      <p className="sql-explanation">SQL 함수는 DBMS가 제공하는 <strong>내장 함수(built-in function)</strong>와 사용자가 직접 만드는 <strong>사용자 정의 함수(user-defined function)</strong>로 나뉜다. 내장 함수는 상수나 속성 이름을 입력값으로 받아 <strong>단일 값</strong>을 결과로 돌려준다.</p>
      <div className="table-wrap"><table><thead><tr><th scope="col">구분</th><th scope="col">함수</th></tr></thead><tbody>{functionKinds.map(([kind, list]) => <tr key={kind}><th scope="row">{kind}</th><td>{list}</td></tr>)}</tbody></table></div>
      <p className="dbs-mini">Oracle의 DUAL처럼 MySQL도 FROM 없이 SELECT ABS(-78); 로 계산할 수 있다. 슬라이드의 FROM Dual도 실행된다.</p>
    </StudySection>
    <StudySection id="fn-number" number="02" title="숫자 함수">
      <div className="table-wrap"><table><thead><tr><th scope="col">함수</th><th scope="col">설명</th><th scope="col">예</th></tr></thead><tbody>{numberFunctions.map(([name, text, sample]) => <tr key={name}><th scope="row"><code>{name}</code></th><td>{text}</td><td>{sample}</td></tr>)}</tbody></table></div>
      <RoundLab />
      <SqlCode>{"-- 질의 4-1  -78과 +78의 절댓값\nSELECT ABS(-78), ABS(+78);          -- 78, 78\n\n-- 질의 4-2  4.875를 소수 첫째 자리까지 반올림\nSELECT ROUND(4.875, 1);             -- 4.9\n\n-- 질의 4-3  고객별 평균 주문 금액을 백 원 단위로 반올림\nSELECT custid '고객번호', ROUND(SUM(saleprice)/COUNT(*), -2) '평균금액'\nFROM   Orders\nGROUP BY custid;"}</SqlCode>
      <SqlTable caption="질의 4-3 결과" data={table(['고객번호', '평균금액'], avgByCustomer)} />
      <p className="sql-explanation">장미란(3번)은 31000 ÷ 3 = 10333.3…이고, 백 원 단위로 반올림해 10300이 된다.</p>
    </StudySection>
    <StudySection id="fn-string" number="03" title="문자 함수">
      <div className="table-wrap"><table><thead><tr><th scope="col">함수</th><th scope="col">설명</th><th scope="col">예</th></tr></thead><tbody>{stringFunctions.map(([name, text, sample]) => <tr key={name}><th scope="row"><code>{name}</code></th><td>{text}</td><td>{sample}</td></tr>)}</tbody></table></div>
      <ExamPoint title="수업 강조">
        <p><strong>LPAD·RPAD는 문자열의 바깥쪽만 채울 수 있다.</strong> 가운데 글자만 바꾸려면 <code>REPLACE(name, SUBSTR(name, 2, 1), '*')</code>처럼 REPLACE를 쓴다.</p>
        <p>LPAD(s, n, c)의 n은 <strong>채운 뒤의 전체 길이</strong>다. 채울 개수가 아니다. 원래 문자열이 n보다 길면 n글자로 잘린다: LPAD('Page 1', 3, '*') → 'Pag'.</p>
        <p>CONCAT의 인수 중 하나라도 NULL이면 결과 전체가 NULL이다.</p>
      </ExamPoint>
      <StringLab />
      <SqlCode>{"-- 질의 4-4  '야구'를 '농구'로 바꿔 보이기 (테이블 값은 그대로)\nSELECT bookid, REPLACE(bookname, '야구', '농구') bookname, publisher, price\nFROM   Book;"}</SqlCode>
      <SqlTable caption="질의 4-4 결과 중 바뀐 행" data={table(['bookid', 'bookname', 'publisher', 'price'], books.filter(b => b.bookname.includes('야구')).map(b => [b.bookid, b.bookname.replaceAll('야구', '농구'), b.publisher, b.price]))} />
      <SqlCode>{"-- 질의 4-5  굿스포츠 도서의 제목, 글자 수, 바이트 수\nSELECT bookname '제목', CHAR_LENGTH(bookname) '문자수', LENGTH(bookname) '바이트수'\nFROM   Book\nWHERE  publisher = '굿스포츠';"}</SqlCode>
      <SqlTable caption="질의 4-5 결과" data={table(['제목', '문자수', '바이트수'], goodSports.map(b => [b.bookname, chars(b.bookname).length, bytes(b.bookname)]))} />
      <SqlCode>{"-- 질의 4-6  같은 성을 가진 고객 수\nSELECT SUBSTR(name, 1, 1) '성', COUNT(*) '인원'\nFROM   Customer\nGROUP BY SUBSTR(name, 1, 1);"}</SqlCode>
      <SqlTable caption="질의 4-6 결과" data={table(['성', '인원'], surnames)} />
    </StudySection>
    <StudySection id="fn-date" number="04" title="날짜 · 시간 함수">
      <div className="table-wrap"><table><thead><tr><th scope="col">함수</th><th scope="col">반환형</th><th scope="col">설명 · 예</th></tr></thead><tbody>{dateFunctions.map(([name, type, text]) => <tr key={name}><th scope="row"><code>{name}</code></th><td>{type}</td><td>{text}</td></tr>)}</tbody></table></div>
      <div className="table-wrap"><table><caption>format 지정자</caption><thead><tr><th scope="col">지정자</th><th scope="col">의미</th><th scope="col">지정자</th><th scope="col">의미</th></tr></thead><tbody>{formats.filter((_, i) => i % 2 === 0).map((item, i) => <tr key={item[0]}><th scope="row"><code>{item[0]}</code></th><td>{item[1]}</td><th scope="row"><code>{formats[i * 2 + 1][0]}</code></th><td>{formats[i * 2 + 1][1]}</td></tr>)}</tbody></table></div>
      <SqlCode>{"-- 질의 4-7  주문일로부터 10일 후 매출 확정일\nSELECT orderid '주문번호', orderdate '주문일',\n       ADDDATE(orderdate, INTERVAL 10 DAY) '확정'\nFROM   Orders;"}</SqlCode>
      <SqlTable caption="질의 4-7 결과" data={table(['주문번호', '주문일', '확정'], orders.map(o => [o.orderid, o.orderdate, addDays(o.orderdate, 10)]))} />
      <SqlCode>{"-- 질의 4-8  2014년 7월 7일 주문\nSELECT orderid '주문번호', STR_TO_DATE(orderdate, '%Y-%m-%d') '주문일',\n       custid '고객번호', bookid '도서번호'\nFROM   Orders\nWHERE  orderdate = DATE_FORMAT('20140707', '%Y%m%d');\n\n-- 질의 4-9  현재 날짜와 시간\nSELECT SYSDATE(), DATE_FORMAT(SYSDATE(), '%Y/%m/%d %M %h:%s') 'SYSDATE_1';"}</SqlCode>
      <SqlTable caption="질의 4-8 결과" data={table(['주문번호', '주문일', '고객번호', '도서번호'], orders.filter(o => o.orderdate === '2014-07-07').map(o => [o.orderid, o.orderdate, o.custid, o.bookid]))} />
      <ExamPoint><p>변환 방향을 헷갈리지 않는다. <strong>STR_TO_DATE: 문자열 → 날짜</strong>, <strong>DATE_FORMAT: 날짜 → 문자열</strong>. 날짜 더하기는 <code>ADDDATE(날짜, INTERVAL 숫자 DAY)</code>처럼 INTERVAL과 단위를 함께 쓴다.</p></ExamPoint>
    </StudySection>
    <StudySection id="fn-null" number="05" title="NULL 값 처리">
      <div className="dbs-pair"><article><h3>NULL이란</h3><p>아직 지정되지 않은 값. 0, ''(빈 문자), ' '(공백)과 다른 특별한 값이다. 비교 연산자로 비교할 수 없고, NULL과 연산하면 결과도 NULL이다.</p></article><article><h3>집계 함수 주의점</h3><p>NULL + 숫자 = NULL. 집계할 때 NULL인 행은 빠진다. 해당 행이 하나도 없으면 SUM·AVG는 NULL, COUNT는 0이다.</p></article></div>
      <NullLab />
      <SyntaxBox>{"IFNULL(속성, 값)   -- 속성 값이 NULL이면 '값'으로 대치\nCOALESCE(a, b, c)  -- 처음으로 NULL이 아닌 값"}</SyntaxBox>
      <SqlCode>{"-- 질의 4-10  전화번호가 없는 고객은 '연락처없음'\nSELECT name '이름', IFNULL(phone, '연락처없음') '전화번호'\nFROM   Customer;"}</SqlCode>
      <SqlTable caption="질의 4-10 결과" data={table(['이름', '전화번호'], customers.map(c => [c.name, c.phone ?? '연락처없음']))} />
    </StudySection>
    <StudySection id="fn-rownum" number="06" title="행번호 출력 · 변수">
      <p className="sql-explanation">내장 함수는 아니지만 자주 쓰는 문법이다. MySQL 변수는 이름 앞에 <strong>@</strong>를 붙이고, 값을 넣을 때 <strong>SET</strong>과 <strong>:=</strong>를 사용한다. 먼저 0으로 초기화한 뒤 행마다 1씩 더한다.</p>
      <SqlCode>{"-- 질의 4-11  고객 목록에서 앞의 두 명만\nSET @seq := 0;\nSELECT (@seq := @seq + 1) '순번', custid, name, phone\nFROM   Customer\nWHERE  @seq < 2;"}</SqlCode>
      <SqlTable caption="질의 4-11 결과" data={table(['순번', 'custid', 'name', 'phone'], customers.slice(0, 2).map((c, i) => [i + 1, c.custid, c.name, c.phone]))} />
      <SqlCode>{"-- 수업 예제  한 번도 팔지 않은 도서에 1번부터 번호 붙이기\nSET @num := 0;\nSELECT (@num := @num + 1) AS 번호, bookname, price\nFROM   Book\nWHERE  bookid NOT IN (SELECT bookid FROM Orders);"}</SqlCode>
      <SqlTable caption="수업 예제 결과" data={table(['번호', 'bookname', 'price'], unsold.map((b, i) => [i + 1, b.bookname, b.price]))} />
      <p className="dbs-mini">SET을 다시 실행하지 않고 SELECT만 반복하면 번호가 이어서 증가한다. 매번 SET @num := 0; 부터 실행한다. SELECT 안에서 변수에 대입하는 방식은 MySQL 8에서 비권장이고 WHERE와의 평가 순서가 보장되지 않는다. 실무에서는 ROW_NUMBER() OVER (ORDER BY custid)와 LIMIT을 쓰지만, 시험은 수업 문법으로 답한다.</p>
    </StudySection>
    <StudySection id="fn-exercises" number="07" title="직접 써보기 · 9주차 수업 문제"><Exercises items={exercises} /></StudySection>
  </>
}
