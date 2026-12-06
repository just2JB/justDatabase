import type { SqlResult, SqlRow } from '../sql/data/sqlLessonData'

// 2023년 2학기 데이터베이스 기말고사 (족보). 시험지에는 정답이 없어서 모범 답안은 직접 풀어 정리한 것입니다.
export const pastExamLabel = '2023-2 기말 기출'
export type PastTable = { caption: string; data: SqlResult }
const t = (caption: string, columns: string[], rows: SqlRow[]): PastTable => ({ caption, data: { columns, rows } })

export const employeeTable = t('EMPLOYEE', ['EMPNO', 'EMPNAME', 'TITLE', 'MANAGER', 'SALARY', 'DNO'], [
  [2106, '김창섭', '대리', 1003, 2500000, 2],
  [3426, '박영권', '과장', 4377, 3000000, 1],
  [3011, '이수민', '부장', 4377, 4000000, 3],
  [1003, '조민희', '과장', 4377, 3000000, 2],
  [3427, '최종철', '사원', 3011, 1500000, 3],
  [1365, '김상원', '사원', 3426, 1500000, 1],
  [4377, '이성래', '이사', null, 5000000, 2],
])
export const departmentTable = t('DEPARTMENT', ['DEPTNO', 'DEPTNAME', 'FLOOR'], [[1, '영업', 8], [2, '기획', 10], [3, '개발', 9], [4, '총무', 7]])
export const productTable = t('상품 (상품코드 PK)', ['상품코드', '상품명', '가격', '재고수량'], [['AAAA', '새우깡', 500, 13], ['BBBB', '초코파이', 200, 10], ['CCCC', '짱구', 500, 7]])
export const stockTable = t('입고 (입고번호 PK, 상품코드 FK → 상품)', ['입고번호', '상품코드', '입고일자', '입고수량', '입고단가', '입고금액'], [
  [1, 'AAAA', '20020103', 5, 350, 1750],
  [2, 'BBBB', '20020103', 10, 150, 1500],
  [3, 'CCCC', '20020103', 7, 350, 2450],
  [4, 'AAAA', '20020105', 8, 350, 2800],
])
export const empTables = [employeeTable, departmentTable]
export const stockTables = [productTable, stockTable]

export type PastItem = {
  no: number
  points: number
  unit: string
  prompt: string
  tables?: PastTable[]
  expected?: PastTable
  answer: string
  note: string
}

export const pastItems: PastItem[] = [
  {
    no: 1, points: 3, unit: '내장 함수 · 부속질의', tables: empTables,
    prompt: '김상원과 같은 직급을 가진 사원의 이름과 직위, 부서명을 검색하는 쿼리문을 완성하시오. (성은 * 로 표기하여 출력)',
    expected: t('출력 예시', ['이름', 'title', 'deptname'], [['*상원', '사원', '영업'], ['*종철', '사원', '개발']]),
    answer: "SELECT CONCAT('*', SUBSTR(e.empname, 2)) AS 이름,\n       e.title, d.deptname\nFROM   employee e, department d\nWHERE  e.dno = d.deptno\n  AND  e.title = (SELECT title\n                  FROM   employee\n                  WHERE  empname = '김상원');",
    note: "① 부속질의로 김상원의 직급('사원')을 먼저 구합니다. ② 부서명은 DEPARTMENT에 있으니 dno = deptno로 조인합니다. ③ 성(첫 글자)만 가리려면 둘째 글자부터 꺼낸 SUBSTR(empname, 2) 앞에 '*'를 붙입니다. REPLACE(e.empname, LEFT(e.empname, 1), '*')도 같은 결과입니다. 김상원 본인도 결과에 나옵니다.",
  },
  {
    no: 2, points: 2, unit: '조인 · 셀프 조인', tables: empTables,
    prompt: '조민희 사원의 이름과 그 사원의 직속상사 이름, 직위를 검색하시오. (다음과 같이 출력해주세요)',
    expected: t('출력 예시 (시험지 그대로)', ['이름', '직속상사 이름', '직속상사 직위'], [['조민희', '김창섭', '대리']]),
    answer: "SELECT e.empname AS 이름,\n       m.empname AS '직속상사 이름',\n       m.title   AS '직속상사 직위'\nFROM   employee e, employee m\nWHERE  e.manager = m.empno\n  AND  e.empname = '조민희';",
    note: "같은 테이블을 별칭 e(사원)와 m(상사)로 두 번 쓰는 셀프 조인입니다. 핵심 조건은 '사원의 MANAGER = 상사의 EMPNO'입니다. 주의: 표대로 풀면 조민희의 MANAGER는 4377이라 결과는 '이성래 · 이사'입니다. 시험지 출력(김창섭 · 대리)은 조건을 거꾸로 쓴 e.empno = m.manager의 결과로, 김창섭은 조민희의 부하입니다. 실제 시험에서 이런 차이가 보이면 문제 뜻(직속상사)대로 쓰고 결과를 함께 적으세요.",
  },
  {
    no: 3, points: 3, unit: '부속질의 · 행번호', tables: empTables,
    prompt: '자신이 속한 부서의 사원들의 평균 급여보다 많은 급여를 받는 사원들에 대해서 이름, 부서이름, 급여를 다음과 같이 앞에 번호를 붙여 검색하시오.',
    expected: t('출력 예시', ['번호', 'empname', 'deptname', 'salary'], [[1, '이수민', '개발', 4000000], [2, '박영권', '영업', 3000000], [3, '이성래', '기획', 5000000]]),
    answer: `SET @seq := 0;\nSELECT (@seq := @seq + 1) AS 번호,\n       e.empname, d.deptname, e.salary\nFROM   employee e, department d\nWHERE  e.dno = d.deptno\n  AND  e.salary > (SELECT AVG(e2.salary)\n                   FROM   employee e2\n                   WHERE  e2.dno = e.dno);

-- 번호 순서까지 확실히 맞추려면
SELECT ROW_NUMBER() OVER (ORDER BY e.empno) AS 번호,
       e.empname, d.deptname, e.salary
FROM   employee e, department d
WHERE  e.dno = d.deptno
  AND  e.salary > (SELECT AVG(e2.salary)
                   FROM   employee e2
                   WHERE  e2.dno = e.dno)
ORDER BY e.empno;`,
    note: '"자신이 속한 부서의 평균" → 바깥 행의 dno를 안에서 쓰는 상관 부속질의입니다. 부서별 평균: 영업 2,250,000 · 기획 3,500,000 · 개발 2,750,000. 이보다 많이 받는 사원은 박영권, 이성래, 이수민입니다. 번호는 수업 문법대로 SET @seq := 0; 후 SELECT에서 1씩 더합니다. 다만 ORDER BY가 없으면 행 순서가 보장되지 않으므로, 출력 예시의 EMPNO 순서(3011 → 3426 → 4377)까지 맞추려면 아래 ROW_NUMBER() 방식이 확실합니다.',
  },
  {
    no: 4, points: 3, unit: '뷰 · 외부 조인', tables: empTables,
    prompt: '부서 테이블을 기준으로 소속된 사원이 없다 하더라도 모두 나오고, 소속된 사원이 없으면 사원이름이 null로 채워지는 뷰를 작성하고 뷰를 검색하여 다음과 같이 출력해주세요. 여기에 해당하는 관계대수를 작성하시오.',
    expected: t('출력 예시', ['부서명', '사원명'], [['총무', null]]),
    answer: "CREATE VIEW vw_dept_emp (부서명, 사원명)\nAS SELECT d.deptname, e.empname\n   FROM   department d LEFT OUTER JOIN employee e\n          ON d.deptno = e.dno;\n\nSELECT *\nFROM   vw_dept_emp\nWHERE  사원명 IS NULL;\n\n-- 관계대수: 왼쪽 외부 조인\n-- DEPARTMENT ⟕(DEPTNO = DNO) EMPLOYEE",
    note: "'부서는 모두 나오고 사원이 없으면 NULL' = 부서 쪽을 살리는 왼쪽 외부 조인(LEFT OUTER JOIN)입니다. 뷰 전체는 사원 7행 + 총무(NULL) 1행 = 8행이고, 출력 예시처럼 총무만 보이려면 WHERE 사원명 IS NULL로 검색합니다. NULL은 = 로 비교할 수 없으니 IS NULL을 씁니다. 관계대수 기호는 ⟕(왼쪽 외부 조인)이며, 열만 고르려면 π 부서명, 사원명(…)을 바깥에 씌웁니다.",
  },
  {
    no: 5, points: 1, unit: '인덱스',
    prompt: 'employee 테이블에서 empname 열을 대상으로 인덱스 ix_emp를 생성하는 SQL문과 ix_emp 인덱스를 삭제하는 SQL문을 작성하시오.',
    answer: 'CREATE INDEX ix_emp ON employee (empname);\n\nDROP INDEX ix_emp ON employee;',
    note: 'MySQL의 DROP INDEX는 ON 테이블이름을 꼭 붙입니다. DROP INDEX ix_emp; 만 쓰면 오류입니다.',
  },
  {
    no: 6, points: 1, unit: '내장 함수 · 날짜',
    prompt: '날짜 함수를 이용하여 현재 오늘의 날짜를 기준으로 한 달 후의 날짜를 출력하시오.',
    answer: 'SELECT ADDDATE(SYSDATE(), INTERVAL 1 MONTH);\n\n-- 같은 결과\nSELECT DATE_ADD(CURDATE(), INTERVAL 1 MONTH);',
    note: '날짜 더하기는 INTERVAL 숫자 단위(DAY·MONTH·YEAR)를 함께 씁니다. SYSDATE()는 날짜+시간, CURDATE()는 날짜만 돌려줍니다.',
  },
  {
    no: 7, points: 2, unit: '뷰',
    prompt: '뷰에 대해 간단하게 설명하고 갱신이 불가능한 뷰 3가지를 설명하시오.',
    answer: '뷰: 하나 이상의 테이블에서 원하는 데이터를 골라 만든 가상 테이블.\n     데이터를 따로 저장하지 않고 SELECT 문만 저장한다.\n\n갱신이 불가능한 뷰\n1. SUM·AVG 같은 집계 함수나 계산된 열이 있는 뷰\n2. GROUP BY나 DISTINCT를 쓴 뷰\n3. 여러 테이블을 조인해서 만든 뷰',
    note: '세 가지 모두 이유가 같습니다. 뷰의 한 행이 원래 테이블의 "어느 한 행"인지 정할 수 없어서 바꿀 수 없습니다. 기본 테이블의 NOT NULL 열을 빠뜨린 뷰에는 INSERT를 할 수 없다는 것도 함께 알아 두세요. (MySQL은 조인 뷰라도 한 테이블의 열만 바꾸는 UPDATE를 허용하기도 하지만, 시험은 수업 기준으로 답합니다.)',
  },
  {
    no: 8, points: 3, unit: '설계',
    prompt: '데이터베이스 설계 단계를 순서대로 작성하고 논리적 설계의 규칙 5가지를 작성하시오.',
    answer: '설계 단계\n요구 사항 분석 → 개념적 설계 → 논리적 설계 → 물리적 설계 → 구현\n\n논리적 설계(E-R → 릴레이션) 규칙\n1. 모든 개체는 릴레이션으로 변환한다.\n2. 다대다(n:m) 관계는 릴레이션으로 변환한다.\n3. 일대다(1:n) 관계는 외래키로 표현한다.\n4. 일대일(1:1) 관계는 외래키로 표현한다.\n5. 다중 값 속성은 독립 릴레이션으로 변환한다.',
    note: '단계 이름과 순서가 둘 다 점수입니다. 규칙은 번호 순서대로 "개체 → 다대다 → 일대다 → 일대일 → 다중 값"으로 외우세요.',
  },
  {
    no: 9, points: 2, unit: '트리거', tables: stockTables,
    prompt: '입고 테이블에 입고수량이 입고(INSERT)될 때 상품 테이블의 재고수량이 변경되는 트리거를 작성하시오.',
    answer: 'DELIMITER //\nCREATE TRIGGER AfterInsertStock\nAFTER INSERT ON 입고\nFOR EACH ROW\nBEGIN\n  UPDATE 상품\n  SET    재고수량 = 재고수량 + NEW.입고수량\n  WHERE  상품코드 = NEW.상품코드;\nEND //\nDELIMITER ;',
    note: "INSERT 트리거에는 새로 들어온 행 NEW만 있습니다. 예: INSERT INTO 입고 VALUES (5, 'BBBB', '20020106', 3, 150, 450); → 초코파이 재고 10 → 13. 표의 재고수량도 이미 이 규칙대로 쌓인 값입니다(새우깡 5 + 8 = 13).",
  },
  {
    no: 10, points: 3, unit: '트리거', tables: stockTables,
    prompt: '입고 테이블에서 입고수량 변경(UPDATE) 시 재고수량이 변경되는 트리거를 작성하시오.',
    answer: 'DELIMITER //\nCREATE TRIGGER AfterUpdateStock\nAFTER UPDATE ON 입고\nFOR EACH ROW\nBEGIN\n  UPDATE 상품\n  SET    재고수량 = 재고수량 - OLD.입고수량 + NEW.입고수량\n  WHERE  상품코드 = NEW.상품코드;\nEND //\nDELIMITER ;',
    note: 'UPDATE 트리거에는 바뀌기 전 OLD와 바뀐 뒤 NEW가 모두 있습니다. 예전 수량을 빼고 새 수량을 더합니다. 예: 입고번호 4의 수량 8 → 10이면 새우깡 재고 13 - 8 + 10 = 15. (상품코드까지 바뀌는 경우는 OLD.상품코드에서 빼고 NEW.상품코드에 더하는 UPDATE 두 줄로 나눠 씁니다.)',
  },
  {
    no: 11, points: 2, unit: '트리거', tables: stockTables,
    prompt: '입고 테이블에 레코드 삭제(DELETE) 시 상품 테이블의 재고수량이 변경되는 트리거를 작성하시오. (시험지에는 "입고수량"이라고 적혀 있지만 상품 테이블의 재고수량을 뜻합니다.)',
    answer: 'DELIMITER //\nCREATE TRIGGER AfterDeleteStock\nAFTER DELETE ON 입고\nFOR EACH ROW\nBEGIN\n  UPDATE 상품\n  SET    재고수량 = 재고수량 - OLD.입고수량\n  WHERE  상품코드 = OLD.상품코드;\nEND //\nDELIMITER ;',
    note: 'DELETE 트리거에는 지워진 행 OLD만 있습니다(NEW 없음). 예: 입고번호 1(AAAA 5개)을 지우면 새우깡 재고 13 → 8.',
  },
  {
    no: 12, points: 2, unit: '설계 · E-R',
    prompt: '다음 문장이 참이면 ○, 거짓이면 ×를 하시오.\n① 데이터베이스 모델링은 분석을, 데이터베이스 설계는 구현에 초점을 맞춘 것이다.\n② E-R 다이어그램을 작성하기 위한 가장 중요한 요소는 관계이다.\n③ 관계는 적어도 둘 이상의 개체를 대상으로 연관성을 갖는다.\n④ 속성은 실세계에서 종속적 존재이므로 반드시 상위 개념이 필요하다.\n⑤ E-R 다이어그램의 개체는 기본적으로 하나의 독립된 릴레이션으로 변환된다.\n⑥ 내부키 열은 DBMS에 의해 자동 생성되는 값으로 각 투플을 식별하도록 한다.\n⑦ 인덱스 생성은 물리적 설계 과정에서 성능 향상을 위해 이루어진다.',
    answer: '① ○  ② ×  ③ ×  ④ ○  ⑤ ○  ⑥ ○  ⑦ ○',
    note: '② 가장 중요한 요소는 개체입니다(관계는 개체 사이의 연관). ③ 한 개체가 자기 자신과 맺는 순환(1진) 관계도 있습니다. 1번 표의 EMPLOYEE.MANAGER처럼 사원이 사원을 관리하는 관계가 그 예입니다. ④ 속성은 혼자 존재할 수 없고 개체(상위 개념)에 속합니다. ⑤ 규칙 1. ⑥ 대리키처럼 AUTO_INCREMENT로 DBMS가 만들어 주는 식별값입니다. ⑦ 인덱스·저장 구조는 물리적 설계에서 정합니다. ①과 ⑥은 교재 표현에 따라 답이 갈릴 수 있으니 교재 문장을 한 번 확인하세요.',
  },
  {
    no: 13, points: 3, unit: '설계 · 변환',
    prompt: '다음 E-R 다이어그램을 관계형 데이터베이스 스키마로 변환하여 릴레이션 구조로 표현하시오.\n· 개체 고객: 고객번호(키), 이름, 전화번호(이중 타원 = 다중 값 속성)\n· 개체 자동차: 자동차번호(키), 모델명, 대여비\n· 관계 대여: 고객 n : m 자동차, 관계 속성 대여일',
    answer: '고객 (고객번호 PK, 이름)\n고객_전화번호 (고객번호 FK, 전화번호)          PK (고객번호, 전화번호)\n자동차 (자동차번호 PK, 모델명, 대여비)\n대여 (고객번호 FK, 자동차번호 FK, 대여일)      PK (고객번호, 자동차번호)',
    note: '규칙 1: 고객·자동차 → 릴레이션. 규칙 2: n:m 관계 대여 → 새 릴레이션, 양쪽 기본키를 외래키로 가져와 묶어서 기본키, 관계 속성 대여일도 넣습니다. 규칙 5: 다중 값 속성 전화번호 → 따로 떼어 (고객번호, 전화번호)를 기본키로 합니다. 같은 차를 여러 번 빌리는 경우까지 담으려면 대여의 기본키에 대여일을 더할 수 있습니다.',
  },
]

export const pastItem = (no: number) => pastItems.find(item => item.no === no)!

// 12번 O/X를 모의고사에서 한 문장씩 채점하기 위한 데이터 [문장, 정답이 참인가, 해설]
export const pastOx: [string, boolean, string][] = [
  ['데이터베이스 모델링은 분석을, 데이터베이스 설계는 구현에 초점을 맞춘 것이다.', true, '모델링은 현실 세계를 분석해 표현하는 일, 설계는 그것을 DBMS에 구현할 수 있게 만드는 일입니다. (교재 표현에 따라 갈릴 수 있습니다.)'],
  ['E-R 다이어그램을 작성하기 위한 가장 중요한 요소는 관계이다.', false, '가장 중요한 요소는 개체입니다. 관계는 개체와 개체 사이의 연관입니다.'],
  ['관계는 적어도 둘 이상의 개체를 대상으로 연관성을 갖는다.', false, '한 개체가 자기 자신과 맺는 순환(1진) 관계도 있습니다. EMPLOYEE.MANAGER처럼 사원이 사원을 관리하는 관계가 예입니다.'],
  ['속성은 실세계에서 종속적 존재이므로 반드시 상위 개념이 필요하다.', true, '속성은 혼자 존재할 수 없고 개체(상위 개념)의 성질로만 존재합니다.'],
  ['E-R 다이어그램의 개체는 기본적으로 하나의 독립된 릴레이션으로 변환된다.', true, '논리적 설계 규칙 1: 모든 개체는 릴레이션으로 변환합니다.'],
  ['내부키 열은 DBMS에 의해 자동 생성되는 값으로 각 투플을 식별하도록 한다.', true, '대리키처럼 AUTO_INCREMENT 등으로 DBMS가 만들어 주는 식별값입니다. (교재 표현에 따라 갈릴 수 있습니다.)'],
  ['인덱스 생성은 물리적 설계 과정에서 성능 향상을 위해 이루어진다.', true, '인덱스와 저장 구조는 물리적 설계 단계에서 정합니다.'],
]
