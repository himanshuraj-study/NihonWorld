import { useId } from 'react'

function Cat() {
  return <g stroke="#452946" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
    <path fill="#ffddac" d="M-50 33Q-65 0-35-29L-16-40H20Q57-18 51 34Z"/>
    <path fill="#c84554" d="M-37 3Q0 16 37 3L33 15Q0 28-34 15Z"/>
    <circle cy="20" r="8" fill="#ffce62"/>
    <path fill="#fff0d6" d="M-49-34L-46-76L-18-57Q0-63 18-57L46-76L49-35C72 27-72 27-49-34Z"/>
    <path fill="#f5a253" stroke="none" d="M-47-35L-44-72L-18-55L-3-57Q-4-23-47-20Z"/>
    <path fill="#52415a" stroke="none" d="M46-34L44-72L18-55Q14-30 46-25Z"/>
    <path d="M-40-62l13 10-14 6M40-62L27-52l14 6" fill="#f88786" stroke="none"/>
    <path d="M-29-26q7-10 14 0M15-26q7-10 14 0M-9-15q5 6 9-1 4 7 9 1" fill="none"/>
    <path d="M-3-20h6l-3 3Z"/>
    <path d="M-37-16h8M29-16h8" stroke="#ff9e94" strokeWidth="6"/>
    <path d="M-39 35q0-22 15-19 11 1 9 19M15 35q0-22 15-19 11 1 9 19" fill="#fff0d6"/>
  </g>
}

function Student({ red = false }) {
  return <g stroke="#392844" strokeWidth="3" strokeLinecap="round">
    <path fill={red ? '#733f46' : '#342945'} d="M-35-5Q-43-69 0-65Q40-68 36-9L44 26H-43Z"/>
    <path fill={red ? '#dc6373' : '#387995'} d="M-38 45Q-36 8 0 9Q36 8 38 45"/>
    <path d="M-17 14L0 34L17 14" fill="#fff6de"/>
    <path fill="#ffd1aa" d="M-30-21Q-8-29-4-46Q7-26 30-25V-6C30 23-30 23-30-6Z"/>
    <path d="M-19-12q4-6 8 0M11-12q4-6 8 0M-5-3q5 6 10 0" fill="none"/>
    <path d="M-24-5h6M18-5h6" stroke="#f58c88" strokeWidth="5"/>
    {red && <circle cx="-30" cy="-50" r="8" fill="#ffc981"/>}
  </g>
}

function Subject({ scene }: { scene: string }) {
  switch (scene) {
    case 'hello': return <>
      <g transform="translate(-46 -8)"><Student red /></g><g transform="translate(46 -8)"><Student /></g>
      <path fill="#fff3ce" d="M-16-93h32q8 0 8 8v12q0 8-8 8H0l-9 8v-8h-7q-8 0-8-8v-12q0-8 8-8"/>
      <path d="M-10-79h.1M0-79h.1M10-79h.1" stroke="#af5467" strokeWidth="5" strokeLinecap="round"/>
    </>
    case 'belongings': return <g transform="rotate(-12)" stroke="#4b2946" strokeWidth="3">
      <rect x="-58" y="-73" width="102" height="113" rx="8" fill="#f8917e"/>
      <rect x="-50" y="-70" width="96" height="105" rx="6" fill="#ffeac5"/>
      <rect x="-54" y="-81" width="102" height="109" rx="7" fill="#60b4b6"/>
      <path d="M-39-81V28"/><rect x="-23" y="-62" width="58" height="38" rx="4" fill="#fff3cd"/>
      <path d="M-13-48h38M-13-38h27" stroke="#ba8476"/>
      <g transform="rotate(38 45 20)">
        <path d="M37-71H53V13L45 31L37 13Z" fill="#ffbc58"/><path fill="#ff8f92" d="M37-70H53V-55H37Z"/><path d="M37 13H53L45 31Z" fill="#ffecce"/>
      </g>
    </g>
    case 'morning': return <g stroke="#422944" strokeWidth="5" strokeLinecap="round">
      <path d="M-42-76L37 40M42-76L-37 40"/>
      <path d="M-74-61Q-62-98-27-82L-66-44ZM74-61Q62-98 27-82L66-44Z" fill="#ffc96e"/>
      <circle cy="-20" r="55" fill="#f16a5a"/><circle cy="-20" r="44" strokeWidth="3" fill="#fff1ce"/>
      {Array.from({length:12},(_,i)=><path key={i} d="M0-57v3" strokeWidth="3" transform={'rotate('+i*30+' 0 -20)'}/>)}
      <path d="M-15-5L0-20V10" fill="none"/><circle cy="-20" r="4" fill="#ff9471" stroke="none"/>
    </g>
    case 'cafe': return <g stroke="#452943" strokeWidth="3">
      <path d="M35-54h55l-7 80H42Z" fill="#d78945"/>
      <ellipse cx="62" cy="-54" rx="28" ry="8" fill="#fed197"/>
      <path d="M63-54l7-34h19" fill="none" stroke="#fff0c7" strokeWidth="5"/>
      <ellipse cx="-14" cy="10" rx="90" ry="31" fill="#ffedcf"/>
      <ellipse cx="-14" cy="8" rx="77" ry="23" fill="#b64b33"/>
      <path fill="#fff6dd" d="M-89 7Q-80-33-53-28Q-24-38-8-6L-18 24Q-72 23-89 7Z"/>
      <path fill="#ffad52" d="M0 2l13-9 10 11-14 7ZM30 7l10-11 13 7-6 9Z"/>
      <path d="M-56-38q10-10 0-19t1-20M-34-43q10-10 0-19" stroke="#fff7df" opacity=".7" fill="none" strokeLinecap="round" strokeWidth="5"/>
    </g>
    default: return <>
      <g transform="translate(0 -14)"><Cat/></g>
      <g stroke="#452946" strokeWidth="3">
        <path d="M-82 15Q-33 5 0 21Q30 5 82 15L88 36Q35 30 0 44Q-42 31-88 36Z" fill="#a74853"/>
        <path d="M-76 5Q-31 0 0 17Q32 0 76 5L82 29Q37 23 0 38Q-37 23-82 29Z" fill="#ffebbf"/>
        <path d="M0 17V38M-63 14l42 7M63 14l-42 7" stroke="#c99270" strokeWidth="2"/>
      </g>
    </>
  }
}

export function LibraryCat() {
  return <svg className="library-cat" aria-hidden="true" viewBox="0 0 240 180">
    <ellipse cx="120" cy="162" rx="105" ry="10" fill="#24142e" opacity=".6"/>
    <g transform="translate(120 113) scale(1.15)"><Subject scene="library"/></g>
    <path fill="#ffedae" d="M37 55l3 11 9 3-9 3-3 11-3-11-9-3 9-3ZM192 8l3 11 9 3-9 3-3 11-3-11-9-3 9-3ZM210 47l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z"/>
  </svg>
}

const palettes: Record<string,string[]> = {
  hello:['#9261a3','#ffb297','#ff92a9'], belongings:['#327391','#abe0c3','#61bcb0'],
  morning:['#c85872','#ffcd84','#ef745f'], cafe:['#98446c','#ffab75','#ffb059'],
  library:['#443d89','#b998de','#b980cc'],
}

export function ChapterArt({ scene }: {scene: string}) {
  const id = useId()
  const [sky,horizon,leaves] = palettes[scene]
  return <svg className="chapter-art" viewBox="0 0 360 180" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id={id} x2="0" y2="1">
      <stop stopColor={sky}/><stop offset=".76" stopColor={horizon}/>
    </linearGradient></defs>
    <rect width="360" height="180" fill={'url(#'+id+')'}/>
    <circle cx="254" cy="65" r="45" fill="#fff4c8" opacity=".18"/>
    <circle cx="254" cy="65" r="35" fill="#fff2bd"/>
    <path d="M26 61h87m-58-8h34m182 17h63m-42-8h36" stroke="#fff2d2" strokeWidth="3" opacity=".48" strokeLinecap="round"/>
    <path d="M0 109L52 86L97 91L176 44L242 98L281 84L360 115V180H0Z" fill="#585384" opacity=".66"/>
    <path d="M135 68L176 44L207 70L182 60L176 69L167 58Z" fill="#ffe7d7"/>
    <path fill="#3a3359" d="M0 88L62 109L98 102L186 129L270 111L318 92L360 105V180H0Z"/>
    {[15,66,266,311].map((x,i)=><g key={x} transform={'translate('+x+' '+(118-(i%2)*16)+')'}>
      <path fill="#492a43" d="M0 0h46v50H0z"/><path fill="#211e3c" d="M-9 4L12-10H34L55 4Z"/>
      <path stroke="#ffcf83" strokeWidth="8" d="M9 10v12m13-12v12m13-12v12"/>
    </g>)}
    <g fill="#37243c"><path d="M348 151L320 52L241 4L326 40L347 0H360L336 58L360 134ZM0 141L22 57L5 0H21L30 38L106 0L34 59L14 150Z"/></g>
    {[0,1].map(side=><g key={side} transform={side?'translate(360) scale(-1 1)':undefined}>
      {Array.from({length:17},(_,i)=><circle key={i} cx={(i*37)%116} cy={24+(i*19)%32-((i*37)%116)*.43} r={11+i%6} fill={i%3?leaves:horizon} opacity={i%2?.82:.55}/>)}
      <path d="M51 68l3 7 3-7-3-6ZM99 47l2 4 3-4-3-4Z" fill="#fff2bf"/>
    </g>)}
    <path d="M0 147H360V180H0Z" fill="#38223b"/><path d="M0 147H360V155H0Z" fill="#975261"/>
    <g transform="translate(180 114)"><Subject scene={scene}/></g>
  </svg>
}
