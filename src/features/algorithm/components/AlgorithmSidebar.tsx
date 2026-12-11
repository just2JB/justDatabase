import StudySidebar from '../../../shared/components/StudySidebar'
import { algorithmLessons } from '../data/algorithmLessons'
import { finalTopics } from '../final/finalTopics'

export default function AlgorithmSidebar({page,onNavigate}:{page:string;onNavigate:(page:string,target?:string)=>void}) {
  return <StudySidebar course="컴퓨터 알고리즘" page={page} lessons={algorithmLessons} otherCourse={{href:'?course=database',title:'데이터베이스'}} onNavigate={onNavigate} groups={[{label:'기말고사 범위 · 핵심 정리',lessons:finalTopics},{label:'중간고사 범위 · 개념 정리',lessons:algorithmLessons}]}/>
}
