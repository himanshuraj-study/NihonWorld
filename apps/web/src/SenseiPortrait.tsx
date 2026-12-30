export function SenseiPortrait() {
  return <svg aria-hidden="true" viewBox="0 0 150 148" className="sensei-portrait">
    <circle cx="75" cy="77" r="65" fill="#ffcf99" opacity=".84"/>
    <g stroke="#321e40" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#397086" d="M18 151Q20 111 73 103Q125 107 132 151"/>
      <path fill="#fff0dd" d="M47 111L75 140L105 111L87 104H60Z"/>
      <path fill="#254762" d="M39 115L50 109L90 150H73ZM110 115L99 109L59 150H76Z"/>
      <g className="sensei-nod">
        <ellipse cx="75" cy="20" rx="23" ry="16" fill="#aaa5c6"/>
        <path stroke="#f5978b" strokeWidth="7" d="M57 29H93"/>
        <path fill="#ffe8db" d="M25 71Q17 25 70 24Q131 21 125 72L119 90H29Z"/>
        <path fill="#ffcbac" d="M33 70C10 57 16 94 33 90Q40 113 75 113Q109 113 117 90C136 94 139 58 117 70Q91 66 74 43Q61 63 33 70Z"/>
        <path fill="#fff4e4" d="M34 86Q48 101 75 94Q102 101 116 86Q114 122 75 126Q37 122 34 86Z"/>
        <path stroke="#d98885" strokeWidth="5" d="M38 89h8m58 0h8"/>
        <path fill="none" d="M47 65q6-6 14-4m28 0q8-2 14 4M69 104q6 5 12 0"/>
        <g className="sensei-blink" strokeWidth="5"><path d="M54 77v5m42-5v5"/></g>
        <g fill="none" stroke="#674358" strokeWidth="2">
          <circle cx="54" cy="80" r="14"/><circle cx="96" cy="80" r="14"/>
          <path d="M68 79q7-5 14 0"/>
        </g>
      </g>
      <path fill="#f7c181" d="M80 149L78 130L106 121L108 149"/>
      <path fill="#fff4de" d="M80 146L79 129Q95 126 101 118L102 138Z"/>
    </g>
  </svg>
}
