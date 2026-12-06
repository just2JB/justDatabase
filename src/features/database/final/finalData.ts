import type { PageId, SearchEntry } from '../data/content'

// 기말 범위(내장 함수 ~ 데이터베이스 설계) 단원의 목차와 검색 항목입니다.
type Group = { section: string; title: string; keywords: { title: string; target: string }[] }
const group = (section: string, title: string, ...keywords: string[]): Group => ({ section, title, keywords: keywords.map(keyword => ({ title: keyword, target: section })) })

export const functionGroups: Group[] = [
  group('fn-overview', '내장 함수의 종류', '단일행 · 집계 · 윈도우 함수'),
  group('fn-number', '숫자 함수', 'ABS · ROUND · CEIL · FLOOR'),
  group('fn-string', '문자 함수', 'CONCAT · SUBSTR · REPLACE · LPAD · RPAD · LENGTH'),
  group('fn-date', '날짜 · 시간 함수', 'SYSDATE · ADDDATE · DATEDIFF · DATE_FORMAT'),
  group('fn-null', 'NULL 값 처리', 'IS NULL · IFNULL · 집계와 NULL'),
  group('fn-rownum', '행번호 출력', '@변수 · SET · :='),
  group('fn-past', '기출 2023 기말 1~3번', '사원 · 부서 · 셀프 조인 · 상관 부속질의'),
  group('fn-exercises', '직접 써보기', '마스킹 · 외부 조인 · 번호 붙이기'),
]
export const viewGroups: Group[] = [
  group('view-concept', '뷰의 개념', '가상 테이블 · 장점 · 특징'),
  group('view-create', '뷰 생성 · 수정 · 삭제', 'CREATE VIEW · CREATE OR REPLACE · DROP VIEW'),
  group('view-update', '뷰를 통한 변경', '갱신 제약 · WITH CHECK OPTION'),
  group('index-storage', '물리적 저장', '액세스 시간 · 데이터 파일'),
  group('index-btree', '인덱스와 B-tree', '클러스터 인덱스 · 보조 인덱스'),
  group('index-sql', '인덱스 SQL', 'CREATE INDEX · ANALYZE · DROP INDEX'),
  group('view-exercises', '직접 써보기', '뷰 · 인덱스 작성'),
]
export const programGroups: Group[] = [
  group('prog-delimiter', 'DELIMITER', '본문 안의 세미콜론'),
  group('trigger-concept', '트리거의 개념', 'BEFORE · AFTER · 행 트리거'),
  group('trigger-oldnew', 'OLD와 NEW', '삭제 전 · 변경 후 데이터'),
  group('trigger-backup', '트리거 예제', '채팅 백업 · 연쇄 삭제 · 인원 집계 · 기출 입고 → 재고'),
  group('trigger-nested', '중첩 트리거', '구매 → 물품 → 배송 · FOLLOWS · DROP TRIGGER'),
  group('proc-concept', '저장 프로시저', 'CREATE PROCEDURE · IN · OUT · CALL'),
  group('proc-crud', '입력 · 수정 · 삭제 · 검색', 'P_TEST01 ~ P_TEST04'),
  group('proc-control', '변수와 조건문', 'DECLARE · SELECT INTO · IF ELSE'),
  group('prog-exercises', '직접 써보기', '트리거 · 프로시저 작성'),
]
export const designGroups: Group[] = [
  group('design-steps', '설계 5단계', '요구 사항 분석 → 구현'),
  group('design-requirements', '요구 사항 분석', '요구 사항 명세서'),
  group('design-conceptual', '개념적 설계', '개체 · 속성 · 관계 · E-R 다이어그램'),
  group('design-logical', '논리적 설계', '릴레이션 변환 규칙 1~5 · 기출 8번 · 13번'),
  group('design-result', '한빛 마트 변환 결과', '릴레이션 스키마 · 외래키'),
  group('design-physical', '물리적 설계와 구현', '테이블 명세서 · CREATE TABLE'),
  group('design-exercises', '직접 써보기', 'E-R → 릴레이션'),
]

const toEntries = (groups: Group[], page: PageId, label: string, words: string): SearchEntry[] => groups.map(item => ({ title: `${label} · ${item.title}`, text: `${item.keywords.map(k => k.title).join(' ')} ${words}`, section: item.section, page }))
export const finalSearchEntries: SearchEntry[] = [
  ...toEntries(functionGroups, 'functions', '내장 함수', '기말 기출 족보 내장함수 built-in function CONCAT LPAD RPAD SUBSTR LEFT RIGHT REPLACE CHAR_LENGTH LENGTH ROUND ABS SYSDATE ADDDATE INTERVAL STR_TO_DATE DATE_FORMAT IFNULL NULL 행번호 변수'),
  ...toEntries(viewGroups, 'views', '뷰 · 인덱스', '기말 기출 족보 view 가상 테이블 CREATE VIEW WITH CHECK OPTION index B-tree 클러스터 보조 인덱스 CREATE INDEX DROP INDEX ANALYZE TABLE'),
  ...toEntries(programGroups, 'programs', '트리거 · 프로시저', '기말 기출 족보 trigger procedure DELIMITER OLD NEW BEFORE AFTER FOR EACH ROW CALL DECLARE IN OUT IF THEN ELSE 저장 프로시저'),
  ...toEntries(designGroups, 'design', '데이터베이스 설계', '기말 기출 족보 E-R 모델 ER 다이어그램 개체 속성 관계 매핑 카디널리티 참여 특성 릴레이션 변환 규칙 요구 사항 명세서 한빛 마트 약한 개체 다중 값 속성'),
]
