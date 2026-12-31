import type { StudyTool } from './SenseiTutor.tsx'

export function StudyIcon({ name }: { name: StudyTool }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" className="study-icon" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="32" cy="54" rx="23" ry="4" fill="#140e28" opacity=".5" />
    {name === 'questions' && <g transform="rotate(-9 32 32)">
      <path fill="#da789a" d="M6 16Q6 9 14 9H49Q56 9 56 17V39Q56 46 48 46H30L16 56V46H14Q6 46 6 38Z"/>
      <path fill="#ffbfd4" d="M6 13Q6 6 14 6H49Q56 6 56 14V36Q56 43 48 43H30L16 53V43H14Q6 43 6 35Z"/>
      <text x="31" y="35" fontWeight="bold" textAnchor="middle" fontSize="26" fill="#762e55">あ</text>
    </g>}
    {name === 'conversation' && <>
      <path fill="#86dccf" d="M4 16Q4 9 12 9H36Q43 9 43 17V30Q43 37 36 37H21L10 45V36Q4 36 4 29Z"/>
      <path stroke="#255566" strokeWidth="3" d="M13 19H33M13 26H21"/>
      <path fill="#94b5ff" stroke="#342643" strokeWidth="2" d="M24 32Q24 25 31 25H54Q61 25 61 32V44Q61 51 54 51H53V58L42 51H31Q24 51 24 44Z"/>
      <path stroke="#323765" strokeWidth="4" d="M34 38h.1M42 38h.1M50 38h.1"/>
    </>}
    {name === 'quiz' && <>
      <rect x="9" y="11" width="33" height="42" rx="5" fill="#eb8d71" transform="rotate(-15 25 32)"/>
      <g transform="rotate(10 37 29)">
        <rect x="21" y="7" width="34" height="44" rx="5" fill="#ffda92" stroke="#9a4e45" strokeWidth="1.5"/>
        <rect x="25" y="11" width="26" height="36" rx="3" fill="#fff2cf"/>
        <path d="M30 29L36 35L46 22" fill="none" stroke="#418777" strokeWidth="5"/>
      </g>
    </>}
    {name === 'voice' && <g stroke="#e3cfff" strokeWidth="3" fill="none">
      <path d="M17 28a15 15 0 0 0 30 0M32 43V53M23 54H41"/>
      <rect fill="#b593ef" x="23" y="7" width="18" height="30" rx="9"/>
      <path stroke="#664b8b" d="M24 18h5M24 24h5M40 18h-5M40 24h-5"/>
      <path stroke="#fbb2cf" d="M6 24v4M11 19v14M53 19v14M58 24v4"/>
    </g>}
    {name === 'summary' && <g transform="rotate(-7 32 32)">
      <path fill="#579ab7" d="M12 13Q12 7 18 7H51V55H18Q12 55 12 49Z"/>
      <path stroke="#ffe9c9" strokeWidth="5" d="M18 50H50"/>
      <path fill="#93d6ec" d="M18 7H52V46H18Z"/>
      <path fill="#e16c8c" d="M39 7V23L44 19L49 23V7Z"/>
      <path stroke="#325383" strokeWidth="4" d="M26 36V31M33 36V25M40 36V28"/>
    </g>}
    <path fill="#ffe5aa" d="M54 2l2.5 6.5L63 11l-6.5 2.5L54 20l-2.5-6.5L45 11l6.5-2.5Z" />
  </svg>
}
