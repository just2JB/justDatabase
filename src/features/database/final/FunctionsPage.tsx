import { useState } from 'react'
import { StudySection } from '../../../shared/components/StudyComponents'
import { SqlCode, SqlTable } from '../sql/components/SqlLessonParts'
import { books, customers, orders } from '../sql/data/sqlLessonData'
import type { SqlResult } from '../sql/data/sqlLessonData'
import { ExamPoint, Exercises, FuncCards, LessonMap, PastExam, PastTables, QueryPicker } from './FinalParts'
import { empTables } from './pastExam'
import type { Exercise, FuncCard, QueryItem } from './FinalParts'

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

const numberCards: FuncCard[] = [
  { name: 'ABS(숫자)', does: '절댓값. 부호를 떼어 냅니다.', example: 'ABS(-78)', result: '78' },
  { name: 'ROUND(숫자, m)', does: '소수 m자리까지 남기고 반올림. m이 음수면 정수 쪽(-1 십의 자리, -2 백의 자리)으로 맞춥니다.', example: 'ROUND(4875.75, -2)', result: '4900' },
]
const pickCards: FuncCard[] = [
  { name: 'LEFT(s, n)', does: '왼쪽에서 n글자를 꺼냅니다.', example: "LEFT('박지성', 1)", result: "'박'" },
  { name: 'RIGHT(s, n)', does: '오른쪽에서 n글자를 꺼냅니다.', example: "RIGHT('박지성', 2)", result: "'지성'" },
  { name: 'SUBSTR(s, 시작, 개수)', does: '시작 위치(1부터 셈)부터 개수만큼 꺼냅니다.', example: "SUBSTR('박지성', 2, 1)", result: "'지'" },
]
const changeCards: FuncCard[] = [
  { name: 'REPLACE(s, 찾을, 바꿀)', does: 's 안의 찾을 문자열을 모두 바꿀 문자열로 바꿉니다. 가운데 글자 가리기에 씁니다.', example: "REPLACE('박지성', '지', '*')", result: "'박*성'" },
  { name: 'LPAD(s, 전체길이, c)', does: '전체 길이가 될 때까지 왼쪽(바깥쪽)을 c로 채웁니다.', example: "LPAD('지성', 3, '*')", result: "'*지성'" },
  { name: 'RPAD(s, 전체길이, c)', does: '전체 길이가 될 때까지 오른쪽(바깥쪽)을 c로 채웁니다.', example: "RPAD('박', 3, '*')", result: "'박**'" },
  { name: 'CONCAT(s1, s2, …)', does: '문자열을 이어 붙입니다. 하나라도 NULL이면 결과 전체가 NULL.', example: "CONCAT('마당', '서점')", result: "'마당서점'" },
]
const lengthCards: FuncCard[] = [
  { name: 'CHAR_LENGTH(s)', does: '글자 수. 한글도 한 글자는 1입니다.', example: "CHAR_LENGTH('축구의 역사')", result: '6' },
  { name: 'LENGTH(s)', does: '바이트 수. UTF-8에서 한글은 3바이트, 영문·숫자·공백은 1바이트.', example: "LENGTH('축구의 역사')", result: '16 (5×3 + 1)' },
]
const dateCards: FuncCard[] = [
  { name: 'SYSDATE()', does: '지금 날짜와 시간.', example: 'SYSDATE()', result: '2026-12-08 13:30:00' },
  { name: 'ADDDATE(날짜, INTERVAL n 단위)', does: '날짜에 기간을 더합니다. 단위는 DAY · MONTH · YEAR.', example: "ADDDATE('2014-07-01', INTERVAL 10 DAY)", result: '2014-07-11' },
  { name: 'DATEDIFF(d1, d2)', does: '두 날짜 사이의 일수(d1 − d2).', example: "DATEDIFF('2019-02-14', '2019-02-04')", result: '10' },
  { name: 'STR_TO_DATE(문자열, 형식)', does: '문자열 → 날짜로 바꿉니다.', example: "STR_TO_DATE('2014-07-07', '%Y-%m-%d')", result: '날짜 2014-07-07' },
  { name: 'DATE_FORMAT(날짜, 형식)', does: '날짜 → 원하는 모양의 문자열로 바꿉니다.', example: "DATE_FORMAT('2014-07-07', '%Y/%m/%d')", result: "'2014/07/07'" },
]
const nullCards: FuncCard[] = [
  { name: 'IS NULL / IS NOT NULL', does: 'NULL인지 확인합니다. = NULL 로는 찾을 수 없습니다.', example: 'WHERE phone IS NULL', result: '박세리' },
  { name: 'IFNULL(값, 대신할 값)', does: '값이 NULL이면 대신할 값을 돌려줍니다.', example: "IFNULL(NULL, '연락처없음')", result: "'연락처없음'" },
]
const formats = [['%Y', '연도 4자리 (2014)'], ['%m', '월 (07)'], ['%d', '일 (07)'], ['%H', '시 (24시간)'], ['%i', '분'], ['%s', '초']]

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

const mapItems = [
  { title: '내장 함수란', text: '값을 넣으면 계산한 값 하나를 돌려주는 SQL 함수', target: 'fn-overview' },
  { title: '숫자 함수', text: 'ROUND로 원하는 자리에서 반올림', target: 'fn-number' },
  { title: '문자 함수', text: '꺼내기 · 바꾸기 · 채우기 · 길이 재기', target: 'fn-string' },
  { title: '날짜 함수', text: '날짜 더하기, 문자열 ↔ 날짜 바꾸기', target: 'fn-date' },
  { title: 'NULL 처리', text: 'IS NULL로 찾고 IFNULL로 바꾸기', target: 'fn-null' },
  { title: '행번호', text: '@변수로 1, 2, 3… 번호 붙이기', target: 'fn-rownum' },
  { title: '기출 1~3번', text: '2023 기말 · 함수 + 조인 · 부속질의', target: 'fn-past' },
]

export default function FunctionsPage() {
  const avgByCustomer = customers.filter(c => orders.some(o => o.custid === c.custid)).map(c => { const own = orders.filter(o => o.custid === c.custid); return [c.custid, round(own.reduce((n, o) => n + o.saleprice, 0) / own.length, -2)] })
  const goodSports = books.filter(b => b.publisher === '굿스포츠')
  const surnames = [...new Set(customers.map(c => left(c.name, 1)))].map(s => [s, customers.filter(c => left(c.name, 1) === s).length])
  const unsold = books.filter(b => !orders.some(o => o.bookid === b.bookid))
  const numberQueries: QueryItem[] = [
    { label: '4-1 · 절댓값', question: '-78과 +78의 절댓값을 구하시오.', sql: 'SELECT ABS(-78), ABS(+78);', result: table(['ABS(-78)', 'ABS(+78)'], [[78, 78]]), note: 'FROM 없이도 계산만 하는 SELECT를 쓸 수 있습니다.' },
    { label: '4-2 · 반올림', question: '4.875를 소수 첫째 자리까지 반올림하시오.', sql: 'SELECT ROUND(4.875, 1);', result: table(['ROUND(4.875, 1)'], [[4.9]]), note: 'm = 1이므로 소수 첫째 자리까지 남기고 둘째 자리(7)에서 반올림합니다.' },
    { label: '4-3 · 백 원 단위', question: '고객별 평균 주문 금액을 백 원 단위로 반올림하시오.', sql: "SELECT custid '고객번호', ROUND(SUM(saleprice)/COUNT(*), -2) '평균금액'\nFROM   Orders\nGROUP BY custid;", result: table(['고객번호', '평균금액'], avgByCustomer), note: '장미란(3번)은 31000 ÷ 3 = 10333.3…이고, m = -2라서 백 원 단위로 맞춰 10300이 됩니다.' },
  ]
  const stringQueries: QueryItem[] = [
    { label: '4-4 · REPLACE', question: "도서 제목의 '야구'를 '농구'로 바꿔서 보여 주시오. (테이블 값은 그대로)", sql: "SELECT bookid, REPLACE(bookname, '야구', '농구') bookname, publisher, price\nFROM   Book;", result: table(['bookid', 'bookname', 'publisher', 'price'], books.filter(b => b.bookname.includes('야구')).map(b => [b.bookid, b.bookname.replaceAll('야구', '농구'), b.publisher, b.price])), resultCaption: '결과 중 바뀐 행', note: 'SELECT에서 함수를 쓰면 보여 주는 값만 바뀝니다. 실제 Book 테이블은 UPDATE를 해야 바뀝니다.' },
    { label: '4-5 · 길이', question: '굿스포츠 도서의 제목, 글자 수, 바이트 수를 구하시오.', sql: "SELECT bookname '제목', CHAR_LENGTH(bookname) '문자수', LENGTH(bookname) '바이트수'\nFROM   Book\nWHERE  publisher = '굿스포츠';", result: table(['제목', '문자수', '바이트수'], goodSports.map(b => [b.bookname, chars(b.bookname).length, bytes(b.bookname)])), note: '한글 한 글자는 3바이트, 공백은 1바이트입니다.' },
    { label: '4-6 · SUBSTR', question: '성(첫 글자)이 같은 고객이 몇 명인지 구하시오.', sql: "SELECT SUBSTR(name, 1, 1) '성', COUNT(*) '인원'\nFROM   Customer\nGROUP BY SUBSTR(name, 1, 1);", result: table(['성', '인원'], surnames), note: 'SUBSTR(name, 1, 1)로 첫 글자를 꺼낸 뒤 그 값으로 묶습니다.' },
  ]
  const dateQueries: QueryItem[] = [
    { label: '4-7 · ADDDATE', question: '주문일로부터 10일 후 매출을 확정한다. 각 주문의 확정 일자를 구하시오.', sql: "SELECT orderid '주문번호', orderdate '주문일',\n       ADDDATE(orderdate, INTERVAL 10 DAY) '확정'\nFROM   Orders;", result: table(['주문번호', '주문일', '확정'], orders.map(o => [o.orderid, o.orderdate, addDays(o.orderdate, 10)])), note: 'INTERVAL 뒤에 숫자와 단위를 씁니다. 월이 넘어가도 알아서 계산합니다.' },
    { label: '4-8 · 형식', question: '2014년 7월 7일에 주문받은 주문을 보이시오.', sql: "SELECT orderid '주문번호', STR_TO_DATE(orderdate, '%Y-%m-%d') '주문일',\n       custid '고객번호', bookid '도서번호'\nFROM   Orders\nWHERE  orderdate = DATE_FORMAT('20140707', '%Y%m%d');", result: table(['주문번호', '주문일', '고객번호', '도서번호'], orders.filter(o => o.orderdate === '2014-07-07').map(o => [o.orderid, o.orderdate, o.custid, o.bookid])), note: '형식 문자 %Y·%m·%d는 연·월·일입니다. 변환 방향만 정확히 기억하면 됩니다.' },
    { label: '4-9 · SYSDATE', question: 'DBMS 서버의 현재 날짜와 시간을 확인하시오.', sql: "SELECT SYSDATE(),\n       DATE_FORMAT(SYSDATE(), '%Y/%m/%d %M %h:%s') 'SYSDATE_1';", note: '실행하는 순간의 시각이 나오므로 결과는 매번 다릅니다.' },
  ]
  const rowQueries: QueryItem[] = [
    { label: '4-11 · 앞의 두 명', question: '고객 목록에서 고객번호, 이름, 전화번호를 앞의 두 명만 보이시오.', sql: "SET @seq := 0;\nSELECT (@seq := @seq + 1) '순번', custid, name, phone\nFROM   Customer\nWHERE  @seq < 2;", result: table(['순번', 'custid', 'name', 'phone'], customers.slice(0, 2).map((c, i) => [i + 1, c.custid, c.name, c.phone])), note: '@seq를 0으로 시작해 행마다 1씩 늘립니다. @seq가 2가 되면 WHERE 조건이 거짓이라 멈춥니다.' },
    { label: '수업 예제 · 안 팔린 책', question: '한 번도 팔리지 않은 도서에 1번부터 번호를 붙여 보이시오.', sql: 'SET @num := 0;\nSELECT (@num := @num + 1) AS 번호, bookname, price\nFROM   Book\nWHERE  bookid NOT IN (SELECT bookid FROM Orders);', result: table(['번호', 'bookname', 'price'], unsold.map((b, i) => [i + 1, b.bookname, b.price])), note: '부속질의로 팔린 책을 빼고, 남은 행마다 번호를 붙입니다. SET을 다시 실행하지 않으면 번호가 이어서 커집니다.' },
  ]
  return <><div className="page-heading"><h1>내장 함수 · NULL</h1><p>값을 넣으면 계산한 결과 하나를 돌려주는 SQL 함수와 NULL 처리</p></div>
    <LessonMap items={mapItems} exam="함수의 결과값을 맞히는 문제(ROUND 자리수, 글자 수·바이트 수, LPAD·RPAD), 이름·전화번호를 *로 가리는 SELECT, IFNULL과 IS NULL이 자주 나옵니다." />
    <StudySection id="fn-overview" number="01" title="내장 함수란">
      <p className="sql-explanation">함수는 <strong>값을 넣으면 계산한 값 하나를 돌려주는</strong> 도구입니다. DBMS에 처음부터 들어 있는 것을 <strong>내장 함수</strong>, 사용자가 직접 만드는 것을 사용자 정의 함수라고 합니다. SELECT 절, WHERE 절 어디든 값 자리에 쓸 수 있습니다.</p>
      <div className="dbs-pair">{[['숫자 함수', 'ABS · ROUND'], ['문자 함수', 'LEFT · RIGHT · SUBSTR · REPLACE · LPAD · RPAD · CONCAT · LENGTH · CHAR_LENGTH'], ['날짜 함수', 'SYSDATE · ADDDATE · DATEDIFF · STR_TO_DATE · DATE_FORMAT'], ['NULL 함수', 'IFNULL']].map(([title, list]) => <article key={title}><h3>{title}</h3><p>{list}</p></article>)}</div>
      <p className="dbs-mini">수업 슬라이드에는 더 많은 함수가 나오지만 이 단원은 수업 질의와 시험에 쓰는 함수만 정리했습니다. MySQL은 FROM 없이 SELECT ABS(-78); 처럼 계산만 할 수 있습니다.</p>
    </StudySection>
    <StudySection id="fn-number" number="02" title="숫자 함수 · ROUND로 자리 맞추기">
      <FuncCards items={numberCards} />
      <RoundLab />
      <QueryPicker title="수업 질의로 확인하기" items={numberQueries} />
    </StudySection>
    <StudySection id="fn-string" number="03" title="문자 함수 · 꺼내기 · 바꾸기 · 채우기 · 길이">
      <h3 className="subheading">① 일부만 꺼내기</h3>
      <FuncCards items={pickCards} />
      <h3 className="subheading">② 바꾸기 · 채우기 · 잇기</h3>
      <FuncCards items={changeCards} />
      <ExamPoint title="수업 강조">
        <p><strong>LPAD·RPAD는 바깥쪽만 채웁니다.</strong> 가운데 글자를 가리려면 <code>REPLACE(name, SUBSTR(name, 2, 1), '*')</code>처럼 REPLACE를 씁니다.</p>
        <p>LPAD의 두 번째 값은 <strong>채운 뒤의 전체 길이</strong>입니다. 원래 문자열이 더 길면 잘립니다: <code>RPAD('database', 4, '*')</code> → 'data'.</p>
        <p><b>기출 1번</b>은 성(첫 글자)을 가렸습니다: <code>CONCAT('*', SUBSTR(empname, 2))</code> → '*상원'.</p>
      </ExamPoint>
      <h3 className="subheading">③ 길이 재기</h3>
      <FuncCards items={lengthCards} />
      <StringLab />
      <QueryPicker title="수업 질의로 확인하기" items={stringQueries} />
    </StudySection>
    <StudySection id="fn-date" number="04" title="날짜 함수 · 더하기와 바꾸기">
      <FuncCards items={dateCards} />
      <ExamPoint><p>방향을 헷갈리지 않기: <strong>STR_TO_DATE는 문자열 → 날짜</strong>, <strong>DATE_FORMAT은 날짜 → 문자열</strong>. 날짜 더하기는 <code>ADDDATE(날짜, INTERVAL 10 DAY)</code>처럼 INTERVAL과 단위를 함께 씁니다.</p></ExamPoint>
      <div className="final-chip-row" aria-label="자주 쓰는 형식 문자">{formats.map(([code, meaning]) => <span key={code}><b>{code}</b> {meaning}</span>)}</div>
      <QueryPicker title="수업 질의로 확인하기" items={dateQueries} />
      <PastExam no={6} />
    </StudySection>
    <StudySection id="fn-null" number="05" title="NULL 처리 · 찾기와 바꾸기">
      <div className="dbs-pair"><article><h3>NULL은 ‘아직 모르는 값’</h3><p>0도, 빈 문자 ''도, 공백 ' '도 아닙니다. 그래서 = 로 비교할 수 없고, NULL과 계산하면 결과도 NULL입니다.</p></article><article><h3>집계할 때는 빠진다</h3><p>SUM·AVG·COUNT(열)은 NULL 행을 빼고 계산합니다. COUNT(*)만 NULL 행까지 셉니다. 행이 하나도 없으면 SUM·AVG는 NULL, COUNT는 0입니다.</p></article></div>
      <FuncCards items={nullCards} />
      <NullLab />
      <QueryPicker title="수업 질의로 확인하기" items={[{ label: '4-10', question: "전화번호가 없는 고객은 '연락처없음'으로 보이시오.", sql: "SELECT name '이름', IFNULL(phone, '연락처없음') '전화번호'\nFROM   Customer;", result: table(['이름', '전화번호'], customers.map(c => [c.name, c.phone ?? '연락처없음'])), note: '박세리의 phone이 NULL이라 IFNULL이 연락처없음으로 바꿨습니다. 나머지 고객은 원래 값 그대로입니다.' }]} />
    </StudySection>
    <StudySection id="fn-rownum" number="06" title="행번호 붙이기 · @변수">
      <p className="sql-explanation">함수는 아니지만 같이 배운 문법입니다. 변수 이름 앞에 <strong>@</strong>를 붙이고, <strong>SET @변수 := 0;</strong>으로 먼저 0을 넣은 뒤 SELECT에서 행마다 1씩 더합니다.</p>
      <div className="sql-clause-flow"><span>SET @seq := 0;</span><span>첫 행: @seq = 1</span><span>둘째 행: @seq = 2</span><span>…</span></div>
      <QueryPicker title="번호 붙이는 질의" items={rowQueries} />
      <p className="dbs-mini">SELECT 안에서 변수에 값을 넣는 방식은 MySQL 8에서 권장하지 않고, 실무에서는 ROW_NUMBER() OVER (...)를 씁니다. 시험은 수업 문법으로 답하면 됩니다.</p>
    </StudySection>
    <StudySection id="fn-past" number="07" title="기출 · 2023 기말 1~3번 · 함수 + 조인 · 부속질의">
      <p className="sql-explanation">지난 기말고사 첫 페이지는 아래 두 표로 1~4번을 냈습니다. 마당서점이 아니라 <strong>사원 · 부서 표</strong>이니 표를 먼저 읽어 두세요. MANAGER는 상사의 EMPNO이고, 이성래(이사)는 상사가 없어 NULL입니다.</p>
      <PastTables tables={empTables} />
      <PastExam no={1} hideTables />
      <PastExam no={2} hideTables />
      <PastExam no={3} hideTables />
      <p className="dbs-mini">4번(외부 조인 뷰)은 뷰 · 인덱스 단원, 6번(날짜 함수)은 이 단원의 날짜 함수 절에 있습니다.</p>
    </StudySection>
    <StudySection id="fn-exercises" number="08" title="직접 써보기 · 9주차 수업 문제"><Exercises items={exercises} /></StudySection>
  </>
}
