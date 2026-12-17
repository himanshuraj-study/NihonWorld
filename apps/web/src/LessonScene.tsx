const palettes = [
  ['#a24884', '#ff9867'], ['#48528e', '#c498e8'], ['#226075', '#88dcca'],
  ['#633e7d', '#fe98bf'], ['#344880', '#70b9f4'],
]

export function LessonScene({ index }: { index: number }) {
  const [sky, horizon] = palettes[index % palettes.length]
  const sun = 158 + index % 3 * 29
  return <svg className="lesson-scene" viewBox="0 0 320 110" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={`sky-${index}`} x2="0" y2="1">
        <stop stopColor={sky} /><stop offset=".68" stopColor={horizon} />
        <stop offset="1" stopColor={sky} />
      </linearGradient>
    </defs>
    <path fill={`url(#sky-${index})`} d="M0 0H320V110H0Z" />
    <circle cx={sun} cy="42" r="27" fill="#fff6cf" opacity=".13" />
    <circle cx={sun} cy="42" r="19" fill="#fff1bc" />
    <path fill="#ffebd8" opacity=".55" d="M82 31h33l7-4h18l5 2h18l-9 2H82M187 20h28l6-3h19l8 3h24l-16 2h-59Z" />
    <path fill="#50366c" opacity=".57" d="M0 69V34l60 6 39-10 28 20 17 3 18 10 28-5 11-7 18-3 32-23 69 23v21Z" />
    <path fill="#30264e" d="M0 75V33l71 10 22 12 34 4 26 10 39-4 43-12 34 4 51-21v39Z" />
    <g transform={`translate(${sun} 0)`} fill="#ffedbc" opacity=".75">
      <path d="M-9 76h22v2h-22zM-14 81H7v1h-21zM-4 85h22v2H-4zM-18 90H6v2h-24zM-8 96h25v1h-25z" />
    </g>
    <g fill="#211931">
      <path d="M0 59l90 13 47 17-24 3 56 18H0ZM320 55l-66 20-38 16 29 1-58 18h133Z" />
      {index % 3 === 0 ? <g transform="translate(230 18)">
        <path d="M0 0q32 8 64 0l-3 7H3ZM3 15h58v4H3ZM13 6h6l-3 60H9ZM45 6h6l4 60h-7ZM30 6h4v10h-4Z" />
        <path fill="#ffc379" d="M29 10h6v8h-6z" />
      </g> : index % 3 === 1 ? <g transform="translate(252 9)">
        <path d="M-1 0h2v18h-2z" />
        {[0, 1, 2].map(n => <g key={n} transform={`translate(0 ${12+n*15})`}>
          <path d="M-15 10h30v23h-30ZM-27 11Q-10 9 0 0Q10 9 27 11L20 15h-40Z" />
          <path fill="#ffbf77" d="M-11 16h5v4h-5zM-3 16h6v4h-6zM6 16h5v4h-5z" />
        </g>)}
      </g> : <path d="M98 91Q190 29 282 91v9Q190 41 98 100ZM98 81Q190 19 282 81v3Q190 24 98 84ZM158 54h3v14h-3ZM218 54h3v14h-3ZM188 48h3v14h-3Z" />}
      {[92,112,129,286,305,317].map((x,i) => <path key={x} transform={`translate(${x} 89) scale(${.6 + ((i+index)%4)*.22})`}
        d="M0-56l-9 20 5-2-10 17 8-3-12 19h15v8h6v-8h15L6-24l8 3L4-38l5 2Z" />)}
    </g>
  </svg>
}
