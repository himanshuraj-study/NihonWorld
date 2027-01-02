const motifs = {
  breakfast: <><path d="M67 44q49-8 12 27H65" fill="none" stroke="#ffe7d1" strokeWidth="9"/><path fill="#ffd9b6" d="M14 39h61l-9 43H24z"/><ellipse cx="44" cy="40" rx="30" ry="6" fill="#774147"/><path d="M34 30q-11-9 0-19m17 19q-11-9 0-19" fill="none" stroke="#fff3da" strokeWidth="4"/></>,
  umbrella: <><path d="M52 22v54q-2 18-15 6" fill="none" stroke="#ffd293" strokeWidth="5"/><path d="M6 49Q47-21 97 49Q81 41 67 50Q52 40 34 50Q20 42 6 49" fill="#fc7e98"/><path d="M34 50Q39 21 51 17Q63 21 67 50Q52 40 34 50" fill="#ffccd4"/></>,
  picnic: <>{[0,72,144,216,288].map(angle=><ellipse key={angle} transform={'rotate('+angle+' 50 50)'} cx="50" cy="28" rx="16" ry="25" fill="#ffacc6"/>)}<circle cx="50" cy="50" r="12" fill="#ffd88c"/></>,
  bakery: <><path d="M6 65Q6 19 48 21T94 65Q50 83 6 65" fill="#f7ae60"/><path d="M32 29l-8 19m30-24L44 47m30-17-9 20" stroke="#ffdf96" strokeWidth="8"/></>,
  library: <><path d="M5 22L50 31L95 22V77L50 86L5 77Z" fill="#cd625d"/><path d="M9 17Q30 13 50 25Q68 13 91 17V68Q70 63 50 76Q32 64 9 68Z" fill="#ffebc3"/><path d="M50 26V75M19 32l20 5m-20 9 20 5m22-14 19-5m-19 19 19-5" stroke="#bd8981" strokeWidth="3"/></>,
  train: <><rect x="15" y="9" width="70" height="78" rx="16" fill="#f9e4bb"/><rect x="21" y="23" width="58" height="30" rx="5" fill="#3f4765"/><path d="M15 61h70" stroke="#ea7364" strokeWidth="9"/><path d="M29 76h10m22 0h10" stroke="#492942" strokeWidth="6"/></>,
  parcel: <><path d="M9 27L50 8L91 27V73L50 91L9 73Z" fill="#e39252"/><path d="M9 27L50 8L91 27L50 45Z" fill="#ffd696"/><path d="M50 45L91 27V73L50 91Z" fill="#bf6846"/><path d="M31 18L71 36V57M28 36V80" stroke="#fff2b7" strokeWidth="9" fill="none"/></>,
  garden: <><path d="M23 55H77L70 87H30Z" fill="#dc7755"/><path d="M50 58V17M50 41L23 30M50 36L78 23" stroke="#91ca88" strokeWidth="6"/><circle cx="24" cy="34" r="14" fill="#ff8161"/><circle cx="75" cy="29" r="17" fill="#f55151"/><path d="M48 19Q15 25 20 5Q43 1 48 19" fill="#ace09a"/></>,
  cinema: <><path d="M8 31H92V78H8Z" fill="#ffdb84"/><path d="M30 32V78M70 32V78" stroke="#ab5a5e" strokeDasharray="5 4" strokeWidth="3"/><path fill="#bc455f" d="M43 42L61 55L43 67Z"/></>,
  bike: <><g stroke="#ffedca" strokeWidth="4" fill="none"><circle cx="21" cy="65" r="18"/><circle cx="79" cy="65" r="18"/></g><path d="M21 65L37 38H68L48 65H21M48 65L33 28H23M79 65L63 21H77" fill="none" stroke="#f08187" strokeWidth="5"/></>,
  festival: <><path stroke="#ffe7aa" strokeWidth="4" d="M50 0V98"/><rect x="29" y="9" width="42" height="79" fill="#43253f"/><rect x="18" y="16" width="64" height="65" rx="23" fill="#ff695c"/><path stroke="#ffbd76" strokeWidth="4" d="M21 32H79M18 46H82M19 60H81M26 74H74"/></>,
  letter: <><path d="M6 22H94V80H6Z" fill="#ffe7c1"/><path d="M6 22L50 56L94 22M6 80L39 49M94 80L61 49" fill="none" stroke="#cf8b72" strokeWidth="4"/><circle cx="50" cy="54" r="9" fill="#cd4768"/></>,
}
export function ReadingArt({id}: {id:string}) {
  return <svg aria-hidden="true" viewBox="0 0 160 100" className="reading-art">
    <circle cx="80" cy="50" r="49" fill="#ffba8730"/>
    <path d="M5 39H41M13 45H26M120 64H155M132 70H144" stroke="#ffc398" opacity=".6" strokeWidth="3"/>
    <g transform="translate(30 0)">{motifs[id as keyof typeof motifs]}</g>
  </svg>
}
