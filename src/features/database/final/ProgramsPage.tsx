import { useState } from 'react'
import { StudySection } from '../../../shared/components/StudyComponents'
import { SqlCode, SqlTable } from '../sql/components/SqlLessonParts'
import type { SqlResult } from '../sql/data/sqlLessonData'
import { ExamPoint, Exercises, StepButtons, SyntaxBox } from './FinalParts'
import type { Exercise } from './FinalParts'

const table = (columns: string[], rows: SqlResult['rows']): SqlResult => ({ columns, rows })

const oldNew = [
  ['INSERT', '없음', '삽입된 새 행'],
  ['UPDATE', '바뀌기 전 행', '바뀐 후 행'],
  ['DELETE', '삭제된 행', '없음'],
]

// 채팅을 지우면 BEFORE DELETE 트리거가 백업 테이블에 OLD 값을 넣습니다.
function ChatBackupLab() {
  const initial = [['1', '안녕하세요'], ['2', '기말 범위가 어디까지예요?'], ['3', '트리거 나온대요']]
  const [chat, setChat] = useState(initial)
  const [backup, setBackup] = useState<string[][]>([])
  const [last, setLast] = useState<string[] | null>(null)
  function remove(row: string[]) { setChat(rows => rows.filter(item => item !== row)); setBackup(rows => [...rows, row]); setLast(row) }
  return <div className="visual-block"><h3>DELETE 하나에 트리거가 따라 실행되는 모습</h3>
    <div className="sql-option-buttons">{chat.map(row => <button type="button" key={row[0]} onClick={() => remove(row)}>DELETE FROM chat WHERE id = '{row[0]}';</button>)}<button type="button" onClick={() => { setChat(initial); setBackup([]); setLast(null) }}>처음으로</button></div>
    <p className="sql-stage-summary" role="status"><strong>{last ? `OLD.id = '${last[0]}', OLD.answer = '${last[1]}'` : '지울 채팅을 고르세요'}</strong>{last ? '삭제 직전(BEFORE DELETE)에 트리거가 OLD 값으로 chatBackup에 INSERT 했습니다. 사용자는 DELETE만 실행했습니다.' : '버튼은 사용자가 실행하는 DELETE 문입니다. 백업 INSERT는 직접 실행하지 않습니다.'}</p>
    <div className="final-two-tables"><SqlTable caption="chat" data={table(['id', 'answer'], chat)} /><SqlTable caption="chatBackup" data={table(['idBackup', 'answerBackup'], backup)} /></div></div>
}

// 구매 INSERT → 물품 UPDATE → 배송 INSERT로 이어지는 중첩 트리거
function NestedTriggerLab() {
  const [step, setStep] = useState(0)
  const [broken, setBroken] = useState(false)
  const order = broken ? ['DANG', '사과', 9] : ['JOHN', '배', 5]
  const name = String(order[1]), amount = Number(order[2])
  const base = [['사과', 100], ['배', 100], ['귤', 100]] as [string, number][]
  const rolledBack = broken && step === 3
  const prod = base.map(([item, count]) => [item, step >= 2 && item === name && !rolledBack ? count - amount : count])
  const orderRows = step >= 1 && !rolledBack ? [[1, ...order]] : []
  const deliver = step === 3 && !broken ? [[1, name, amount]] : []
  const steps = ['처음 상태', '① 구매 INSERT', '② orderTrg · 수량 UPDATE', '③ prodTrg · 배송 INSERT']
  const notes = broken
    ? ['배송 테이블의 prodName을 productName으로 바꾼 상태입니다.', "INSERT INTO orderTBL VALUES (NULL, 'DANG', '사과', 9);", 'orderTrg가 사과 수량을 91로 바꾸려 하고, 이어서 prodTrg가 실행됩니다.', "prodTrg의 INSERT INTO deliverTBL(prodName, …)이 Unknown column 'prodName' 오류. 문장 전체가 실패해 구매·수량 변경까지 모두 취소됩니다."]
    : ['세 테이블과 두 트리거를 만든 상태입니다.', "INSERT INTO orderTBL VALUES (NULL, 'JOHN', '배', 5);", 'orderTBL의 AFTER INSERT 트리거가 배의 수량을 100 − NEW.orderamount = 95로 바꿉니다.', 'prodTBL의 AFTER UPDATE 트리거가 OLD.account − NEW.account = 5를 배송 테이블에 넣습니다. 사용자는 INSERT 한 번만 실행했습니다.']
  return <div className="visual-block"><h3>중첩 트리거 · 트리거가 또 다른 트리거를 작동</h3>
    <div className="sql-option-buttons"><button type="button" aria-pressed={!broken} onClick={() => { setBroken(false); setStep(0) }}>정상 작동</button><button type="button" aria-pressed={broken} onClick={() => { setBroken(true); setStep(0) }}>배송 테이블 열 이름 변경 후</button></div>
    <StepButtons steps={steps} step={step} onStep={setStep} label="중첩 트리거 단계" />
    <p className={`sql-stage-summary ${broken && step === 3 ? 'final-fail' : ''}`} role="status"><strong>{steps[step]}</strong>{notes[step]}</p>
    <div className="final-three-tables"><SqlTable caption="orderTBL · 구매" data={table(['orderNo', 'userID', 'prodName', 'orderamount'], orderRows)} /><SqlTable caption="prodTBL · 물품" data={table(['prodName', 'account'], prod)} /><SqlTable caption={`deliverTBL · 배송${broken ? ' (prodName → productName)' : ''}`} data={table(['deliverNo', broken ? 'productName' : 'prodName', 'account'], deliver)} /></div></div>
}

// 전화번호 테이블에 저장 프로시저를 호출합니다.
type Phone = [number, string, string]
function ProcedureCallLab() {
  const initial: Phone[] = [[1, '홍길동', '010-1111-1111'], [2, '김철수', '010-2222-2222']]
  const [rows, setRows] = useState<Phone[]>(initial)
  const [message, setMessage] = useState<{ call: string; text: string; data?: SqlResult } | null>(null)
  const calls: { call: string; run: (r: Phone[]) => { rows: Phone[]; text: string; data?: SqlResult } }[] = [
    { call: "CALL P_TEST01(3, '이영희', '010-3333-3333');", run: (r: Phone[]) => r.some(x => x[0] === 3) ? { rows: r, text: 'ID 3이 이미 있어 기본키 중복 오류가 납니다.' } : { rows: [...r, [3, '이영희', '010-3333-3333'] as Phone], text: 'INSERT INTO 전화번호 (ID, NAME, PHONE) VALUES (INID, INNAME, INPHONE); 가 실행됐습니다.' } },
    { call: "CALL P_TEST02(1, '홍길동', '010-9999-9999');", run: (r: Phone[]) => ({ rows: r.map(x => x[0] === 1 ? [1, '홍길동', '010-9999-9999'] as Phone : x), text: 'UPDATE 전화번호 SET name = inname, phone = inphone WHERE id = inid; 가 ID 1을 바꿨습니다.' }) },
    { call: 'CALL P_TEST03(2);', run: (r: Phone[]) => ({ rows: r.filter(x => x[0] !== 2), text: r.some(x => x[0] === 2) ? 'DELETE FROM 전화번호 WHERE id = inid; 로 ID 2를 삭제했습니다.' : '삭제할 ID 2가 없어 0행이 바뀌었습니다.' }) },
    { call: 'CALL P_TEST04(1);', run: (r: Phone[]) => ({ rows: r, text: 'SELECT * FROM 전화번호 WHERE id = inid; 의 결과가 반환됩니다.', data: table(['ID', 'NAME', 'PHONE'], r.filter(x => x[0] === 1)) }) },
  ]
  return <div className="visual-block"><h3>CALL로 프로시저 실행하기</h3>
    <div className="sql-option-buttons">{calls.map(item => <button type="button" key={item.call} onClick={() => { const result = item.run(rows); setRows(result.rows); setMessage({ call: item.call, text: result.text, data: result.data }) }}>{item.call}</button>)}<button type="button" onClick={() => { setRows(initial); setMessage(null) }}>처음으로</button></div>
    <p className="sql-stage-summary" role="status"><strong>{message?.call ?? '호출할 프로시저를 고르세요'}</strong>{message?.text ?? '인수는 정의할 때의 IN 매개변수 순서대로 전달됩니다.'}</p>
    {message?.data ? <SqlTable caption="P_TEST04 결과" data={message.data} /> : null}
    <SqlTable caption="전화번호" data={table(['ID', 'NAME', 'PHONE'], rows)} /></div>
}

// 있으면 수정, 없으면 삽입하는 프로시저의 분기
function UpsertLab() {
  const people = [[1, '홍길동'], [2, '김철수']]
  const [id, setId] = useState(1)
  const count = people.filter(p => p[0] === id).length
  return <div className="visual-block"><h3>아이디가 있으면 변경, 없으면 삽입</h3>
    <div className="sql-option-buttons">{[1, 2, 7].map(value => <button type="button" key={value} aria-pressed={id === value} onClick={() => setId(value)}>CALL p_test06({value}, …)</button>)}</div>
    <div className="sql-clause-flow"><span>SELECT COUNT(*) INTO num … WHERE id = {id}</span><span>num = {count}</span><span>{count === 0 ? 'IF 참 → INSERT' : 'ELSE → UPDATE'}</span></div>
    <p className="visual-caption">person 테이블에 ID 1, 2가 있다고 가정했습니다. COUNT(*)는 행이 없으면 NULL이 아니라 0입니다.</p></div>
}

const exercises: Exercise[] = [
  { title: 'triaa의 투플을 삭제하면 tribb에서 id_1이 같은 투플도 삭제되는 트리거를 만드시오.', answer: 'DELIMITER //\nCREATE TRIGGER tri_del\nAFTER DELETE ON triaa\nFOR EACH ROW\nBEGIN\n  DELETE FROM tribb\n  WHERE id_1 = OLD.id;\nEND //\nDELIMITER ;\n\nDELETE FROM triaa WHERE id = 1;', note: '삭제된 행의 값은 OLD로 읽는다. DELETE 트리거에는 NEW가 없다. 12주차 수업 예제.' },
  { title: 'product의 수량(account)이 바뀌면 바뀐 개수를 deliver 테이블에 넣는 트리거를 만드시오.', answer: 'DELIMITER //\nCREATE TRIGGER proup\nAFTER UPDATE ON product\nFOR EACH ROW\nBEGIN\n  INSERT INTO deliver (prono, dcount)\n  VALUES (NEW.prono, OLD.account - NEW.account);\nEND //\nDELIMITER ;', note: 'UPDATE 트리거는 OLD(변경 전)와 NEW(변경 후)를 모두 쓸 수 있다. 줄어든 개수 = OLD − NEW. 12주차 수업 예제. VALUES의 S를 빠뜨리지 않는다.' },
  { title: '학생이 삽입되면 성별에 따라 남녀학생총수 테이블의 인원수를 1 늘리는 트리거를 만드시오.', answer: "DELIMITER //\nCREATE TRIGGER AfterInsertStu\nAFTER INSERT ON 학생\nFOR EACH ROW\nBEGIN\n  IF (NEW.성별 = '남') THEN\n    UPDATE 남녀학생총수 SET 인원수 = 인원수 + 1 WHERE 성별 = '남';\n  ELSEIF (NEW.성별 = '여') THEN\n    UPDATE 남녀학생총수 SET 인원수 = 인원수 + 1 WHERE 성별 = '여';\n  END IF;\nEND //\nDELIMITER ;", note: 'IF … THEN / ELSEIF … THEN / END IF; 형태. ELSEIF는 붙여 쓴다.' },
  { title: '전화번호(ID, NAME, PHONE) 테이블에 데이터를 입력하는 프로시저 P_TEST01을 만들고 호출하시오.', answer: "DELIMITER //\nCREATE PROCEDURE P_TEST01 (\n  IN INID    INT,\n  IN INNAME  CHAR(10),\n  IN INPHONE CHAR(14)\n)\nBEGIN\n  INSERT INTO 전화번호 (ID, NAME, PHONE)\n  VALUES (INID, INNAME, INPHONE);\nEND //\nDELIMITER ;\n\nCALL P_TEST01(1, '홍길동', '010-1111-1111');", note: '매개변수는 소괄호 ( )로 감싼다. 중괄호 { }가 아니다. 매개변수 자료형은 테이블 열과 맞춘다.' },
  { title: 'ID를 받아 이름과 전화번호를 변경하는 프로시저와 ID로 삭제하는 프로시저를 만드시오.', answer: 'DELIMITER //\nCREATE PROCEDURE P_TEST02 (IN INID INT, IN INNAME CHAR(10), IN INPHONE CHAR(14))\nBEGIN\n  UPDATE 전화번호\n  SET    NAME = INNAME, PHONE = INPHONE\n  WHERE  ID = INID;\nEND //\n\nCREATE PROCEDURE P_TEST03 (IN INID INT)\nBEGIN\n  DELETE FROM 전화번호\n  WHERE ID = INID;\nEND //\nDELIMITER ;\n\nCALL P_TEST03(1);', note: 'UPDATE·DELETE에서 WHERE를 빠뜨리면 모든 행이 바뀐다. DELIMITER //를 한 번 바꿔 두면 여러 프로시저를 이어서 만들 수 있다.' },
  { title: '아이디가 있으면 변경하고, 없으면 삽입하는 프로시저 p_test06을 만드시오. (person: id, name, phone)', answer: 'DELIMITER //\nCREATE PROCEDURE p_test06 (\n  IN inid    INT,\n  IN inname  CHAR(20),\n  IN inphone CHAR(14)\n)\nBEGIN\n  DECLARE num INT;\n  SELECT COUNT(*) INTO num FROM person\n  WHERE id = inid;\n  IF (num = 0) THEN\n    INSERT INTO person (id, name, phone)\n    VALUES (inid, inname, inphone);\n  ELSE\n    UPDATE person SET name = inname, phone = inphone\n    WHERE id = inid;\n  END IF;\nEND //\nDELIMITER ;', note: '14주차 수업 예제를 바로잡은 답안. DECLARE는 BEGIN 바로 뒤, 조회 결과는 SELECT … INTO 변수, IF 문은 END IF; 로 닫는다.' },
  { title: '과목 테이블의 시수 합계를 OUT 매개변수로 돌려주는 프로시저를 만들고 결과를 확인하시오.', answer: 'DELIMITER //\nCREATE PROCEDURE sumcredit (OUT creditsum INT)\nBEGIN\n  SELECT SUM(시수) INTO creditsum\n  FROM 과목\n  WHERE 시수 IS NOT NULL;\nEND //\nDELIMITER ;\n\nCALL sumcredit(@myvalue);\nSELECT @myvalue;', note: 'OUT 매개변수에는 @변수를 넘겨 받는다. 호출 뒤 SELECT @myvalue;로 값을 확인한다.' },
]

export default function ProgramsPage() {
  return <><div className="page-heading"><h1>트리거 · 프로시저</h1><p>자동으로 따라 실행되는 트리거, 이름을 불러 실행하는 저장 프로시저 · 12·14주차</p></div>
    <ExamPoint title="수업 공지"><p>트리거는 “나온다”고 여러 번 강조하셨고, <strong>프로시저는 1문제 출제 · 배점이 높다</strong>고 하셨다. 둘 다 처음부터 끝까지 손으로 쓸 수 있어야 한다.</p></ExamPoint>
    <StudySection id="prog-delimiter" number="01" title="DELIMITER · 본문 안의 세미콜론">
      <p className="sql-explanation">트리거와 프로시저의 BEGIN … END 안에는 <strong>;로 끝나는 SQL이 여러 개</strong> 들어간다. 구분자가 ;이면 MySQL이 본문 중간의 ;에서 CREATE 문이 끝났다고 판단한다. 그래서 잠시 구분자를 //로 바꾸고, 끝나면 다시 ;로 되돌린다.</p>
      <SyntaxBox>{'DELIMITER //          -- 구분자를 //로 변경\nCREATE TRIGGER … 또는 CREATE PROCEDURE …\nBEGIN\n  SQL 명령문;         -- 본문 안의 ;는 문장 끝이 아님\n  SQL 명령문;\nEND //                -- 여기서 CREATE 문이 끝남\nDELIMITER ;           -- 구분자를 ;로 복구 (DELIMITER와 ; 사이 띄어쓰기)'}</SyntaxBox>
    </StudySection>
    <StudySection id="trigger-concept" number="02" title="트리거 · 데이터 변경에 따라 자동 실행">
      <div className="definition"><p><strong>트리거(trigger)</strong>는 데이터 변경(INSERT, DELETE, UPDATE) 등 명세된 이벤트가 발생하면 <strong>자동으로 실행</strong>되는 사용자 정의 프로시저이다. 프로시저나 함수와 달리 한 번 설정하면 동작을 항상 감시하다가 조건에 해당하는 순간 실행된다. 보통 <strong>무결성 제약 조건 유지</strong>나 업무 규칙 적용에 쓴다.</p></div>
      <SyntaxBox>{'CREATE TRIGGER 트리거이름\n{BEFORE | AFTER} {INSERT | UPDATE | DELETE}\nON 테이블이름 FOR EACH ROW\nBEGIN\n  SQL 명령문;\nEND\n\nDROP TRIGGER 트리거이름;'}</SyntaxBox>
      <div className="table-wrap"><table><thead><tr><th scope="col">구분</th><th scope="col">값</th><th scope="col">의미</th></tr></thead><tbody>
        <tr><th scope="row" rowSpan={2}>작동 시점</th><td>BEFORE</td><td>이벤트(변경 명령문) 실행 전에 트리거 실행</td></tr>
        <tr><td>AFTER</td><td>이벤트 실행 후에 트리거 실행</td></tr>
        <tr><th scope="row">이벤트</th><td>INSERT · UPDATE · DELETE</td><td>삽입 · 변경 · 삭제했을 때 실행</td></tr>
        <tr><th scope="row" rowSpan={2}>종류</th><td>행 트리거</td><td>변경되는 행마다 각각 실행 · FOR EACH ROW</td></tr>
        <tr><td>문장 트리거</td><td>INSERT·UPDATE·DELETE 문 하나에 한 번만 실행</td></tr>
      </tbody></table></div>
      <p className="dbs-mini">MySQL은 FOR EACH ROW 행 트리거만 지원한다. 그래서 CREATE TRIGGER에 FOR EACH ROW를 반드시 쓴다.</p>
    </StudySection>
    <StudySection id="trigger-oldnew" number="03" title="OLD와 NEW">
      <div className="dbs-pair"><article><h3>OLD · 예전 데이터</h3><p>DELETE로 삭제된 데이터, UPDATE로 바뀌기 전의 데이터</p></article><article><h3>NEW · 새로운 데이터</h3><p>INSERT로 삽입된 데이터, UPDATE로 바뀐 후의 데이터</p></article></div>
      <div className="table-wrap"><table><thead><tr><th scope="col">이벤트</th><th scope="col">OLD.열</th><th scope="col">NEW.열</th></tr></thead><tbody>{oldNew.map(([event, before, after]) => <tr key={event}><th scope="row">{event}</th><td className={before === '없음' ? 'final-muted' : ''}>{before}</td><td className={after === '없음' ? 'final-muted' : ''}>{after}</td></tr>)}</tbody></table></div>
    </StudySection>
    <StudySection id="trigger-backup" number="04" title="트리거 예제">
      <h3 className="subheading">채팅을 지우면 자동으로 백업</h3>
      <SqlCode>{'CREATE TABLE chat (\n  id     VARCHAR(32),\n  answer VARCHAR(32) NOT NULL\n);\nCREATE TABLE chatBackup (\n  idBackup     VARCHAR(32),\n  answerBackup VARCHAR(32) NOT NULL\n);\n\nDELIMITER //\nCREATE TRIGGER autoBackup\nBEFORE DELETE ON chat FOR EACH ROW\nBEGIN\n  INSERT INTO chatBackup VALUES (OLD.id, OLD.answer);\nEND //\nDELIMITER ;'}</SqlCode>
      <ChatBackupLab />
      <h3 className="subheading">조건에 따라 다른 테이블 갱신 · IF</h3>
      <SqlCode>{"DELIMITER //\nCREATE TRIGGER AfterInsertStu\nAFTER INSERT ON 학생 FOR EACH ROW\nBEGIN\n  IF (NEW.성별 = '남') THEN\n    UPDATE 남녀학생총수 SET 인원수 = 인원수 + 1 WHERE 성별 = '남';\n  ELSEIF (NEW.성별 = '여') THEN\n    UPDATE 남녀학생총수 SET 인원수 = 인원수 + 1 WHERE 성별 = '여';\n  END IF;\nEND //\nDELIMITER ;"}</SqlCode>
    </StudySection>
    <StudySection id="trigger-nested" number="05" title="다중 트리거와 중첩 트리거">
      <div className="dbs-pair"><article><h3>다중 트리거</h3><p>하나의 테이블에 같은 이벤트·시점의 트리거가 여러 개 부착된 것. 순서는 <code>FOLLOWS 트리거이름</code>(그 트리거 다음에 작동), <code>PRECEDES 트리거이름</code>(그 트리거보다 먼저 작동)으로 정한다.</p></article><article><h3>중첩 트리거</h3><p>트리거가 또 다른 트리거를 작동시키는 것. 구매 INSERT → 물품 수량 UPDATE → 배송 INSERT처럼 이어진다.</p></article></div>
      <SqlCode>{'DELIMITER //\nCREATE TRIGGER orderTrg          -- 구매하면 물품 수량 감소\nAFTER INSERT ON orderTBL FOR EACH ROW\nBEGIN\n  UPDATE prodTBL SET account = account - NEW.orderamount\n  WHERE prodName = NEW.prodName;\nEND //\n\nCREATE TRIGGER prodTrg           -- 수량이 바뀌면 배송 등록\nAFTER UPDATE ON prodTBL FOR EACH ROW\nBEGIN\n  DECLARE orderAmount INT;\n  SET orderAmount = OLD.account - NEW.account;\n  INSERT INTO deliverTBL (prodName, account)\n  VALUES (NEW.prodName, orderAmount);\nEND //\nDELIMITER ;'}</SqlCode>
      <NestedTriggerLab />
    </StudySection>
    <StudySection id="proc-concept" number="06" title="저장 프로시저">
      <div className="definition"><p><strong>저장 프로시저(stored procedure)</strong>는 미리 작성하여 데이터베이스 안에 저장한 SQL 문장들의 묶음이다. 독립된 프로그램으로 데이터베이스 안에 하나의 객체로 저장된다.</p></div>
      <div className="final-chip-row" aria-label="저장 프로시저의 장점"><span>최적화된 SQL문을 미리 작성해 둠</span><span>복잡한 SQL문을 전달할 필요가 없어 네트워크 부하 감소</span><span>여러 응용 프로그램 간 공유</span></div>
      <SyntaxBox>{'DELIMITER //\nCREATE PROCEDURE 프로시저이름 (\n  IN  매개변수 자료형,     -- 호출할 때 값을 받음\n  OUT 매개변수 자료형      -- 결과를 돌려줌\n)\nBEGIN\n  DECLARE 변수 자료형;     -- 지역 변수 (BEGIN 바로 뒤)\n  SQL 명령문;\nEND //\nDELIMITER ;\n\nCALL 프로시저이름(값, …);\nDROP PROCEDURE 프로시저이름;'}</SyntaxBox>
      <div className="table-wrap"><table><thead><tr><th scope="col"></th><th scope="col">트리거</th><th scope="col">저장 프로시저</th></tr></thead><tbody>
        <tr><th scope="row">실행</th><td>INSERT·UPDATE·DELETE가 일어나면 자동</td><td>CALL로 직접 호출</td></tr>
        <tr><th scope="row">매개변수</th><td>없음 · OLD/NEW 사용</td><td>IN · OUT · INOUT</td></tr>
        <tr><th scope="row">부착 대상</th><td>특정 테이블 (ON 테이블)</td><td>데이터베이스의 독립 객체</td></tr>
      </tbody></table></div>
    </StudySection>
    <StudySection id="proc-crud" number="07" title="입력 · 수정 · 삭제 · 검색 프로시저">
      <SqlCode>{'CREATE TABLE 전화번호 (\n  ID    INT PRIMARY KEY,\n  NAME  CHAR(10) NOT NULL,\n  PHONE CHAR(14)\n);'}</SqlCode>
      <div className="final-code-grid">
        <SqlCode>{'-- 1. 입력\nDELIMITER //\nCREATE PROCEDURE P_TEST01 (\n  IN INID    INT,\n  IN INNAME  CHAR(10),\n  IN INPHONE CHAR(14)\n)\nBEGIN\n  INSERT INTO 전화번호 (ID, NAME, PHONE)\n  VALUES (INID, INNAME, INPHONE);\nEND //\nDELIMITER ;'}</SqlCode>
        <SqlCode>{'-- 2. 수정\nDELIMITER //\nCREATE PROCEDURE P_TEST02 (\n  IN INID    INT,\n  IN INNAME  CHAR(10),\n  IN INPHONE CHAR(14)\n)\nBEGIN\n  UPDATE 전화번호\n  SET    NAME = INNAME, PHONE = INPHONE\n  WHERE  ID = INID;\nEND //\nDELIMITER ;'}</SqlCode>
        <SqlCode>{'-- 3. 삭제\nDELIMITER //\nCREATE PROCEDURE P_TEST03 (\n  IN INID INT\n)\nBEGIN\n  DELETE FROM 전화번호\n  WHERE ID = INID;\nEND //\nDELIMITER ;'}</SqlCode>
        <SqlCode>{'-- 4. 검색\nDELIMITER //\nCREATE PROCEDURE P_TEST04 (\n  IN INID INT\n)\nBEGIN\n  SELECT * FROM 전화번호\n  WHERE ID = INID;\nEND //\nDELIMITER ;'}</SqlCode>
      </div>
      <ProcedureCallLab />
    </StudySection>
    <StudySection id="proc-control" number="08" title="변수와 조건문 · DECLARE · SELECT INTO · IF">
      <SqlCode>{'-- 예제 7-1  과목이 있으면 수정, 없으면 입력\nDELIMITER //\nCREATE PROCEDURE InsertOrUpdateCourse (\n  IN CourseNo     VARCHAR(4),\n  IN CourseName   VARCHAR(20),\n  IN CourseRoom   CHAR(3),\n  IN CourseDept   VARCHAR(20),\n  IN CourseCredit INT\n)\nBEGIN\n  DECLARE Count INT;\n  SELECT COUNT(*) INTO Count FROM 과목 WHERE 과목번호 = CourseNo;\n  IF (Count = 0) THEN\n    INSERT INTO 과목 (과목번호, 이름, 강의실, 개설학과, 시수)\n    VALUES (CourseNo, CourseName, CourseRoom, CourseDept, CourseCredit);\n  ELSE\n    UPDATE 과목\n    SET 이름 = CourseName, 강의실 = CourseRoom, 개설학과 = CourseDept, 시수 = CourseCredit\n    WHERE 과목번호 = CourseNo;\n  END IF;\nEND //\nDELIMITER ;'}</SqlCode>
      <UpsertLab />
      <div className="final-code-grid">
        <SqlCode>{'-- 결과를 반환하는 프로시저 · OUT\nDELIMITER //\nCREATE PROCEDURE sumcredit (\n  OUT creditsum INT\n)\nBEGIN\n  SELECT SUM(시수) INTO creditsum\n  FROM 과목 WHERE 시수 IS NOT NULL;\nEND //\nDELIMITER ;\n\nCALL sumcredit(@myvalue);\nSELECT @myvalue;'}</SqlCode>
        <SqlCode>{"-- SQL 프로그래밍 · IF ELSE\nDELIMITER //\nCREATE PROCEDURE ifelsepro (\n  IN deptname VARCHAR(20)\n)\nBEGIN\n  DECLARE credit1 INT;\n  SELECT 시수 INTO credit1 FROM 과목\n  WHERE 이름 = deptname;\n  IF (credit1 >= 3) THEN\n    SELECT '전공 과목입니다';\n  ELSE\n    SELECT '교양 과목입니다';\n  END IF;\nEND //\nDELIMITER ;"}</SqlCode>
      </div>
      <ExamPoint title="수업 필기에서 자주 틀린 부분">
        <ul className="final-list">
          <li>매개변수는 <strong>소괄호 ( )</strong>. 필기의 {'{ }'}는 오류다.</li>
          <li>UPDATE의 조건은 <code>WHERE id = inid</code>. <code>end id = inid</code>처럼 쓰지 않는다.</li>
          <li><code>COUNT(*)</code>를 <code>count(8)</code>로, <code>num = 0</code>을 <code>num = b</code>로 잘못 옮기지 않는다.</li>
          <li><code>SELECT … INTO 변수</code>로 조회 결과를 변수에 넣는다. <code>DECLARE</code>는 BEGIN 바로 다음.</li>
          <li><code>IF (조건) THEN … ELSE … END IF;</code> 끝의 <strong>END IF;</strong>를 빼먹지 않는다.</li>
          <li><code>END //</code> 다음 <code>DELIMITER ;</code>로 되돌린다.</li>
        </ul>
      </ExamPoint>
    </StudySection>
    <StudySection id="prog-exercises" number="09" title="직접 써보기 · 트리거와 프로시저"><Exercises items={exercises} /></StudySection>
  </>
}
