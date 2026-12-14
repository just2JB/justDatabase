import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../shared/components/StudyComponents'
import { ergonomicsLessons } from './lessons'

export default function ErgonomicsSidebar({ page, onNavigate }: { page: string; onNavigate: (page: string) => void }) {
  const [open, setOpen] = useState(false)
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 760px)').matches)
  const panel = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => { const media = matchMedia('(max-width: 760px)'); const resize = () => { setMobile(media.matches); if (!media.matches) setOpen(false) }; media.addEventListener('change', resize); return () => media.removeEventListener('change', resize) }, [])
  useEffect(() => {
    if (!mobile || !open) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLButtonElement>('.mobile-toc-close')?.focus()
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
      if (event.key !== 'Tab') return
      const items = Array.from(panel.current?.querySelectorAll<HTMLElement>('a[href], button') ?? []).filter(item => item.getClientRects().length)
      const first = items[0], last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', keydown)
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keydown); trigger.current?.focus() }
  }, [mobile, open])
  function navigate(id: string) { setOpen(false); onNavigate(id) }
  const link = (id: string, label: string, extra = '') => <button type="button" key={id} className={`major-topic-link ${extra} ${page === id ? 'current' : ''}`} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}><Icon /><span>{label}</span><Icon kind="arrow" /></button>
  return <>
    <button ref={trigger} className="mobile-toc-trigger" aria-controls="ergonomics-sidebar" aria-expanded={open} onClick={() => setOpen(true)}><Icon /><span>목차</span></button>
    {mobile && open ? <button className="mobile-toc-backdrop" aria-label="목차 닫기" tabIndex={-1} onClick={() => setOpen(false)} /> : null}
    <aside id="ergonomics-sidebar" ref={panel} className={`sidebar ${open ? 'mobile-open' : ''}`} role={mobile && open ? 'dialog' : 'complementary'} aria-modal={mobile && open ? true : undefined} aria-label="인간공학 학습 목차">
      <div className="sidebar-heading"><a className="brand" href="/"><img src="/justdatabase-logo.svg" alt="" /><span>justStudy</span></a><button className="mobile-toc-close" aria-label="목차 닫기" onClick={() => setOpen(false)}>×</button></div>
      <div className="sidebar-course-links"><a href="/">← 학습 홈</a><a href="?course=database">데이터베이스</a></div>
      <nav className="compact-toc" aria-label="주제별 목차">
        <p className="nav-label">시험 대비</p>
        {link('guide', '시험 안내 · 전체 지도')}
        {link('must', '이건 무조건 외운다', 'ergo-must-link')}
        {link('essay', '생체신호 서술형 5문항', 'ergo-essay-link')}
        <p className="nav-label">강의별 개념 정리</p>
        {ergonomicsLessons.map(lesson => link(`lesson-${lesson.id}`, `${lesson.no} ${lesson.title}`))}
      </nav>
      <div className="sidebar-bottom"><button className="sidebar-quiz-button" aria-current={page === 'quiz' ? 'page' : undefined} onClick={() => navigate('quiz')}><span>문제 풀기</span><Icon kind="arrow" /></button><div className="sidebar-footer">개념 → 서술형 → OX·객관식 순서로.</div></div>
    </aside>
  </>
}
