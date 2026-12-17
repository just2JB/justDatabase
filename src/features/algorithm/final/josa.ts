import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'

/* “7을(를)” → “7을”. 앞 글자(숫자·영문은 읽는 소리)의 받침에 맞는 조사를 고른다. 값이 <b>나 {x}로 끊겨 있어도 앞 글자를 이어서 본다. */
const pairs: Record<string, [string, string]> = { '을(를)': ['을', '를'], '은(는)': ['은', '는'], '이(가)': ['이', '가'], '(으)로': ['으로', '로'], '(이)라': ['이라', '라'], '와(과)': ['과', '와'], '(이)에요': ['이에요', '예요'] }
const DIGIT = '영일이삼사오육칠팔구'
/** 받침: 0 없음, 1 있음, 2 ㄹ */
function batchim(ch: string): 0 | 1 | 2 {
  if (/\d/.test(ch)) ch = DIGIT[Number(ch)]
  else if (/[a-z]/i.test(ch)) return /[lr]/i.test(ch) ? 2 : /[mn]/i.test(ch) ? 1 : 0
  const code = ch.charCodeAt(0) - 0xac00
  return code < 0 || code > 11171 || code % 28 === 0 ? 0 : code % 28 === 8 ? 2 : 1
}
export function josa(node: ReactNode): ReactNode {
  let before = ''
  const walk = (n: ReactNode): ReactNode => {
    if (typeof n === 'string' || typeof n === 'number') {
      const out = String(n).replace(/을\(를\)|은\(는\)|이\(가\)|\(으\)로|\(이\)라|와\(과\)|\(이\)에요/g, (m, at: number, s: string) => {
        const prev = (before + s.slice(0, at)).replace(/[^0-9a-z가-힣]+$/i, '').slice(-1), b = batchim(prev)
        return pairs[m][m === '(으)로' ? (b === 1 ? 0 : 1) : b ? 0 : 1]
      })
      before = (before + out).slice(-12); return out
    }
    if (Array.isArray(n)) return Children.map(n, walk)
    if (isValidElement(n)) { const el = n as ReactElement<{ children?: ReactNode }>; return el.props.children === undefined ? el : cloneElement(el, undefined, Children.map(el.props.children, walk)) }
    return n
  }
  return walk(node)
}
