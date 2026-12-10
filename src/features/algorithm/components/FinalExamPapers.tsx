import { finalExamKinds, finalExamSets } from '../data/finalExamSets'
import AlgorithmExamPapers from './AlgorithmExamPapers'

export default function FinalExamPapers({ activeView, onSelect, onOpenMistakes }: { activeView:string; onSelect:(view:string)=>void; onOpenMistakes:()=>void }) {
  return <AlgorithmExamPapers sets={finalExamSets} kinds={finalExamKinds} activeView={activeView} onSelect={onSelect} onOpenMistakes={onOpenMistakes} final/>
}
