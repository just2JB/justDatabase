/** 기말 핵심 정리 페이지 목록 (사이드바 ‘기말고사 범위’ 묶음) */
export const finalTopics = [
  { id: 'final-cheat', title: '시험 전에 볼 것 · 코드로 알고리즘 찾기', intro: '코드의 특징 한 줄로 어떤 알고리즘인지 정하고, 출력 문제에서 자주 틀리는 곳을 확인합니다. 11~14주차 과제 코드 기준.' },
  { id: 'final-tree', title: '5장 · 트리 순회·높이·블루레이', intro: '분할 정복의 후반부. 재귀로 트리를 도는 순서와, 답을 이진 탐색으로 찾는 블루레이 문제를 정리합니다.' },
  { id: 'final-space', title: '6장 · 카운팅 정렬·호스풀', intro: '메모리(표)를 더 써서 시간을 줄이는 시간-공간 트레이드오프. 표를 만드는 과정과 출력이 자주 나옵니다.' },
  { id: 'final-dp', title: '7장 · 동적 계획법', intro: '작은 문제의 답을 표에 저장해 다시 쓰는 방법. 표의 칸이 무엇을 뜻하는지와 채우는 식을 함께 외웁니다.' },
  { id: 'final-greedy', title: '8장 · 탐욕적 기법', intro: '매 순간 가장 좋아 보이는 것을 고르는 방법. MST·최단 경로·허프만의 단계별 표와 출력이 핵심입니다.' },
  { id: 'final-backtrack', title: '9장 · 백트래킹·분기 한정', intro: '상태 공간 트리를 탐색하면서 가망 없는 가지를 잘라 내는 방법입니다.' },
  { id: 'final-np', title: '10장 · NP-완전', intro: 'P, NP, NP-완전, NP-하드의 관계와 환원의 방향을 정리합니다.' },
  { id: 'final-summary', title: '한눈에 비교 · 헷갈리는 것', intro: '기법 비교, 시간 복잡도, 시험에서 자주 헷갈리는 쌍을 한 페이지에 모았습니다.' },
] as const

export type FinalTopicId = typeof finalTopics[number]['id']
export const isFinalTopic = (id: string): id is FinalTopicId => finalTopics.some(t => t.id === id)
