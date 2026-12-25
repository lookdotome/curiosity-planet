const paths:Record<string,string>={
  speaker:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  stop:'M6 6h12v12H6z',home:'M3 10l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  star:'M12 2l3.1 6.3 7 1-5.1 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5.1-5 7-1z',
  explore:'M21.7 12a9.7 9.7 0 1 1-19.4 0 9.7 9.7 0 1 1 19.4 0ZM16.5 7.5l-3 6-6 3 3-6z',
  arrow:'M4 12h16m-7-7 7 7-7 7',play:'M7 4v16l13-8z',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.1',
  cloud:'M6 18a5 5 0 0 1-.4-10A7 7 0 0 1 19 10a4 4 0 0 1-1 8M9 16l2.5 2.5 4.5-5'
}
export const icon=(id:string)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`
const times=(n:number,draw:(i:number)=>string)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const spark=(x:number,y:number,k:number,color='#fff8cd')=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="${color}"/>`
export const sky=`<svg viewBox="0 0 1400 960" preserveAspectRatio="xMidYMid slice">
  ${times(125,i=>`<circle cx="${i*433%1400}" cy="${(i*i*79+31*i+72)%951}" r="${(i%3+1)*.65}" fill="#defaff" opacity="${.25+(i%7)/11}"/>`)}
  ${[[218,218],[323,136],[1130,239],[95,618],[1298,310],[517,739],[940,79],[834,818],[1202,770],[799,102]].map(([x,y],i)=>spark(x,y,.66+.32*(i%2))).join('')}
  <path d="M-50 330Q530 80 1470 646M-80 745Q980 870 1530 206" fill="none" stroke="#8ae7ff" stroke-opacity=".14" stroke-dasharray="5 14" stroke-width="2"/>
  <g transform="translate(1184 144) rotate(-27)"><circle r="34" fill="#5c80c7"/><path d="M-31-14Q-13 0 34 2A34 34 0 0 0-31-14" fill="#91a5e8"/><ellipse rx="59" ry="10" fill="none" stroke="#d9bcf9" stroke-width="5"/><path d="M-31-5Q0-24 31-5" fill="none" stroke="#93a9e9" stroke-width="11"/></g>
  <g fill="#5487c4" opacity=".42"><circle cx="188" cy="700" r="21"/><circle cx="154" cy="729" r="6"/></g>
  <path d="M0 790Q68 726 153 805Q220 766 295 858Q630 800 959 874Q1023 760 1140 793Q1270 697 1400 745V960H0Z" fill="#4786be" opacity=".38"/>
  <path d="M0 864Q127 786 244 896Q325 851 481 944H910Q990 841 1103 877Q1152 795 1260 826Q1344 763 1400 805V960H0Z" fill="#7cc5d5" opacity=".25"/>
</svg>`

const grad=(id:string,a:string,b:string)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const island=(id:string,colors:string[],content:string)=>`<svg viewBox="0 0 380 322" aria-hidden="true">
  <defs>${grad(id+'soil',colors[2],colors[3])}${grad(id+'grass',colors[0],colors[1])}</defs>
  <ellipse cx="187" cy="297" rx="102" ry="9" fill="#102444" opacity=".23"/>
  <path d="M23 202Q40 268 98 268L134 293L174 284L207 304L264 277L305 268Q346 255 357 202" fill="url(#${id}soil)"/>
  <path d="M58 236L134 293L113 249L193 248L207 304L238 252L285 241L264 277L322 246" fill="#132449" opacity=".24"/>
  <ellipse cx="190" cy="209" rx="168" ry="52" fill="url(#${id}grass)"/>
  <ellipse cx="190" cy="200" rx="166" ry="48" fill="${colors[0]}"/>
  <ellipse cx="186" cy="205" rx="123" ry="27" fill="${colors[1]}" opacity=".45"/>
  ${content}
</svg>`
const tree=(x:number,y:number,k:number)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M0 0V-69" stroke="#634a49" stroke-width="9"/>
  <path d="M0-131 Q-12-122-39-48Q-44-29-16-27Q20-21 39-33Q48-49 0-131" fill="#117264"/>
  <path d="M0-131Q-22-102-32-67Q-9-54 30-68L15-103Z" fill="#38b276"/>
  <path d="M0-131L-19-90Q-8-85 18-94Z" fill="#a1df71"/>
</g>`
const flower=(x:number,y:number,k:number)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M0 20v-20M0 16L-10 8M0 15L8 9" stroke="#196649" stroke-width="3"/>
  ${times(6,i=>`<ellipse transform="rotate(${i*60})" cy="-6" rx="4" ry="6" fill="#fff5ce"/>`)}
  <circle r="5" fill="#ff9c37"/></g>`
const forest=island('f',['#a9de72','#279d70','#246a5f','#133b51'],`
  <defs>${grad('dino','#84f3af','#2ebf97')}${grad('river','#97f4ff','#47b4ea')}</defs>
  <path fill="#3aa679" d="M45 202L101 83L160 175L238 108L318 196Z"/>
  <path fill="#dcffdc" d="M80 128L101 83L130 128L108 118L99 131L94 119Z"/>
  ${tree(74,202,.93)}${tree(292,188,1.15)}${tree(330,202,.68)}
  <path d="M211 198Q168 217 193 227Q236 244 219 257L217 298L190 309L177 258Q176 241 162 231Q136 214 211 198" fill="url(#river)"/>
  <path d="M187 261v28m20-26v35" stroke="#b1faff" stroke-width="5" stroke-linecap="round"/>
  <g fill="#ffaf53"><path d="M119 136Q102 95 141 118Q128 73 161 99Q163 65 186 95L176 140Z"/></g>
  <path d="M75 177Q105 192 117 148Q129 120 162 115Q178 114 171 82C158 27 232 12 252 49C297 60 272 112 221 104Q205 116 216 140Q247 191 203 207L204 220H176L171 204L147 205L143 219H116L118 199Q72 198 62 169Z" fill="url(#dino)" stroke="#105553" stroke-width="4" stroke-linejoin="round"/>
  <path d="M218 104Q199 104 192 91Q197 115 190 142Q183 186 154 195Q198 211 215 178Q223 161 207 137Q201 117 218 104" fill="#d6f3a1"/>
  <ellipse cx="231" cy="63" rx="10" ry="13" fill="#113e47"/><circle cx="234" cy="58" r="4" fill="white"/>
  <circle cx="262" cy="69" r="2.8" fill="#11584e"/><ellipse cx="215" cy="81" rx="10" ry="5" fill="#fb9485"/>
  <path d="M241 83Q252 93 269 83M160 167Q143 189 158 207" fill="none" stroke="#155055" stroke-linecap="round" stroke-width="4"/>
  <g fill="#148e7a"><circle cx="144" cy="142" r="9"/><circle cx="165" cy="130" r="6"/><circle cx="132" cy="158" r="4"/></g>
  <g fill="#117861"><path d="M69 233Q32 203 35 185Q67 192 70 216Q61 177 85 165Q99 198 77 221Q85 201 110 202Q108 232 69 233M273 235Q245 197 260 178Q281 191 278 219Q296 171 317 185Q314 218 287 229Z"/></g>
  ${flower(97,217,1.15)}${flower(267,213,1)}${flower(299,222,.72)}
  <g class="butterfly" transform="translate(298 56) rotate(24)"><path d="M0 1C-36-40-28 8-9 3Q-20 25 0 11Q16 28 11 2C35 5 31-38 0 1" fill="#ffc350"/><path d="M0-4V12" stroke="#44314c" stroke-width="4"/></g>
  ${spark(128,58,1)}${spark(321,112,.8)}`)
const lab=island('a',['#bcbfff','#797fe0','#5b55b2','#2a376b'],`
  <defs>${grad('dome','#b7fff8','#6594f2')}${grad('glass','#fff','#b8cbff')}${grad('proton','#fff894','#ff8e52')}</defs>
  <g stroke="#343278" stroke-width="4" stroke-linejoin="round">
    <path fill="#8792eb" d="M65 204V119H97V204M279 204V126H307V204"/>
    <path d="M79 119V74M293 126V82" stroke="#a1e8ff"/>
    <circle cx="79" cy="74" r="9" fill="#ffcc77"/><circle cx="293" cy="82" r="9" fill="#83ffff"/>
    <path fill="url(#glass)" d="M98 144Q86 223 106 225Q188 251 273 223L279 146Z"/>
    <path fill="url(#dome)" d="M95 163C90 9 283 9 279 163Q189 190 95 163Z"/>
    <path d="M102 162Q189 187 276 161" fill="none" stroke-width="15"/>
    <path d="M158 236V207C158 172 215 172 215 207V236Z" fill="#413277"/>
    <path d="M175 233V205Q187 188 198 205V233" fill="#7cf6ff" stroke="none"/>
    <path fill="#e4edff" d="M38 204L50 162V136H78V163L91 203Q95 216 65 217Q34 216 38 204Z"/>
    <path fill="#ca7aec" stroke="none" d="M52 182H77L85 204Q61 215 43 204Z"/>
    <path fill="#e4edff" d="M280 222L299 184V149H320V184L342 222Q339 234 309 233Q282 234 280 222Z"/>
    <path fill="#1dd8d1" stroke="none" d="M299 199H321L334 221Q313 235 287 221Z"/>
  </g>
  <path d="M113 132Q119 83 158 74" stroke="#fff" stroke-opacity=".63" stroke-width="9" stroke-linecap="round" fill="none"/>
  <path d="M164 230L129 248H245L208 230Z" fill="#8cebf3"/>
  <path d="M152 237H223M139 244H237" stroke="#696bcc" stroke-width="3"/>
  <g transform="translate(187 95)">
    <g class="orbits">${[0,60,120].map((a,i)=>`<g transform="rotate(${a})"><ellipse rx="87" ry="30" fill="none" stroke="#fff8df" stroke-width="4"/><circle cx="87" r="10" fill="${['#fe7886','#5c54e1','#6affc9'][i]}" stroke="#fff" stroke-width="2"/></g>`).join('')}</g>
    <circle r="27" fill="url(#proton)" stroke="#ed8555" stroke-width="3"/>
    <path d="M-10-4V0M10-4V0M-4 7Q0 11 4 7" fill="none" stroke="#55395a" stroke-width="4" stroke-linecap="round"/>
  </g>
  ${times(4,i=>`<path d="M${i<2?117+i*21:196+i*20} 190v17" stroke="#4961b6" stroke-width="11" stroke-linecap="round"/>`)}
  ${spark(35,99,1.1)}${spark(328,62,1.5)}${spark(116,28,.86)}
  <circle cx="50" cy="112" r="7" fill="#ce92f7"/><circle cx="321" cy="122" r="9" fill="#60efe3"/>`)
const circuit=island('c',['#ffcd78','#f48d49','#ad5f47','#573853'],`
  <defs>${grad('bulb','#fffcca','#ffc032')}${grad('bot','#fffefa','#e9c59f')}${grad('board','#37bbb8','#167f87')}</defs>
  <path d="M51 195Q17 106 98 144T161 124M264 150Q341 83 330 185" stroke="#f67950" stroke-width="10" fill="none"/>
  <path d="M48 210L95 175H295L337 211L269 236H100Z" stroke="#155e69" stroke-width="4" fill="url(#board)"/>
  <path d="M70 209H125L145 227H208M284 228L250 209H173M293 201L306 215" fill="none" stroke="#f4e386" stroke-width="4"/>
  <g transform="translate(126 89)">
    <circle r="75" fill="#ffbe54" opacity=".16" class="glow"/>
    <g class="lab-rays">${times(8,i=>`<path d="M0-70V-84" transform="rotate(${i*45})" stroke="#ffe48a" stroke-width="7" stroke-linecap="round"/>`)}</g>
    <path d="M-26 63C-26 40-56 35-56-4A56 56 0 1 1 56-4C56 30 26 44 26 63Z" fill="url(#bulb)" stroke="#ea8c3f" stroke-width="4"/>
    <path d="M-34-20Q-27-36-10-39" stroke="white" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M-10 63L-21 1L-5 16L9-3L21 1L11 64" stroke="#e2832d" fill="none" stroke-width="5"/>
    <path d="M-26 59H26V92L11 108H-11L-26 92Z" fill="#5a5977" stroke="#38364c" stroke-width="4"/>
    <path d="M-26 70H26M-26 84H26" stroke="#d1e8ef" stroke-width="8" stroke-linecap="round"/>
  </g>
  <g transform="translate(242 124)" stroke="#453753" stroke-width="4">
    <path d="M-6-49L4-80" stroke-width="6"/><circle cx="4" cy="-80" r="11" fill="#ff7760"/>
    <path d="M-31 56Q-61 64-72 33M37 57Q73 63 76 32" stroke-width="12" fill="none"/>
    <circle cx="-73" cy="31" r="12" fill="#ffae3c"/><circle cx="76" cy="29" r="12" fill="#ffae3c"/>
    <path d="M-21 71V97M19 71V97" stroke-width="18"/>
    <rect x="-38" y="23" width="76" height="61" rx="17" fill="#fc9d36"/>
    <path d="M3 38L-14 59H-2L-6 75L15 51H3L9 38Z" stroke="none" fill="#fffaba"/>
    <g transform="rotate(6)">
      <rect x="-64" y="-27" width="128" height="43" rx="14" fill="#ff8752"/>
      <rect x="-54" y="-52" width="108" height="87" rx="30" fill="url(#bot)"/>
      <rect x="-42" y="-35" width="84" height="52" rx="21" fill="#173b55"/>
      <path d="M-21-15v8M20-15v8M-5-3Q0 3 6-3" stroke="#7bfff4" stroke-width="6" stroke-linecap="round" fill="none"/>
    </g>
  </g>
  ${spark(341,101,1.3)}${spark(296,56,.85)}${spark(43,145,.75)}`)
const cosmos=island('skyport',['#c8b4ff','#8876e0','#6455ab','#333161'],`
  <defs>${grad('suit','#fffffb','#b4c6fe')}${grad('visor','#2658a1','#17224f')}${grad('rings','#fff4a6','#ff9455')}</defs>
  <g transform="translate(275 91) rotate(-28)">
    <ellipse rx="93" ry="19" stroke="#ffe6ae" stroke-width="11" fill="none"/>
    <circle r="56" fill="url(#rings)"/>
    <path d="M-49-27Q-6-15 50-25M-54 14Q0 26 52 13" stroke="#ee895a" stroke-width="10" fill="none"/>
    <path d="M-93 0A93 19 0 0 0 93 0" stroke="#fff2c9" stroke-width="11" fill="none"/>
  </g>
  <g stroke="#413574" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M254 222L303 135" stroke="#473284" stroke-width="9"/>
    <path d="M301 135l40 20-35 5-24 11z" fill="#61e4e6"/>
    <g transform="translate(150 118) rotate(-9)" fill="url(#suit)">
      <g class="sky-float">
      <rect x="-70" y="8" width="106" height="74" rx="13" fill="#8064d3"/>
      <path d="M-29 48Q-57 69-81 36M24 49Q62 65 83 24" stroke-width="29" fill="none"/>
      <path d="M-29 48Q-57 69-81 36M24 49Q62 65 83 24" stroke="#ecf7ff" stroke-width="19" fill="none"/>
      <circle cx="-83" cy="32" r="15"/><circle cx="87" cy="20" r="16"/>
      <path d="M-40 27h80v78q14 5 9 15h-39l-10-32-10 32h-39q-6-13 9-17z"/>
      <rect x="-24" y="56" width="48" height="23" rx="6" fill="#7863ce"/>
      <path d="M-12 67h11" stroke="#74ffff"/><circle cx="13" cy="67" r="5" stroke="none" fill="#ffca6a"/>
      <rect x="-79" y="-40" width="158" height="56" rx="18" fill="#fe9960"/>
      <rect x="-66" y="-79" width="132" height="126" rx="56"/>
      <rect x="-54" y="-58" width="109" height="87" rx="38" fill="url(#visor)"/>
      <path d="M-36-31Q-30-43-14-44" stroke="#86ceff" stroke-width="7" fill="none"/>
      <path d="M-17-15v9m39-9v9M-5 4q9 10 18 0" fill="none" stroke="#8dfff7" stroke-width="6"/>
      </g>
    </g>
  </g>
  <g fill="#9181d8"><ellipse cx="66" cy="210" rx="19" ry="7"/><ellipse cx="293" cy="212" rx="24" ry="9"/><ellipse cx="226" cy="232" rx="12" ry="5"/></g>
  ${spark(52,96,1.6)}${spark(196,30,1.2)}${spark(334,111,.9)}`)
const physics=island('phys',['#ffb8b2','#e87b86','#9a4e68','#4b2748'],`
  <defs>
    ${grad('pmN','#ff9b91','#e25764')}
    ${grad('pmS','#9bd3ff','#4386d2')}
    ${grad('pmApple','#ff8d7a','#df4051')}
    ${grad('pmPrism','#ffffff','#c8ebff')}
    ${grad('pmPad','#fff7f0','#ffd9d3')}
    <clipPath id="pmBody"><path d="M-96-82
             C-96-116 -40-128 -34-94
             L-34 4
             C-34 30 -18 42 0 42
             C18 42 34 30 34 4
             L34-94
             C40-128 96-116 96-82
             L96 8
             C96 70 54 98 0 98
             C-54 98 -96 70 -96 8
             Z"/></clipPath>
  </defs>
  <ellipse cx="188" cy="209" rx="120" ry="27" fill="url(#pmPad)"/>
  <ellipse cx="188" cy="208" rx="120" ry="26" fill="none" stroke="#fffaf6" stroke-width="3.5" opacity=".8"/>
  <ellipse cx="188" cy="211" rx="92" ry="16" fill="none" stroke="#ef9d98" stroke-width="2.2" stroke-dasharray="2 8" opacity=".8"/>
  <g fill="#e4898c" opacity=".5"><ellipse cx="70" cy="214" rx="14" ry="5"/><ellipse cx="310" cy="216" rx="16" ry="5.5"/></g>
  <circle cx="56" cy="198" r="4.6" fill="#fff3e6"/><circle cx="324" cy="197" r="4" fill="#ffe8cc"/>

  <ellipse cx="190" cy="222" rx="78" ry="11" fill="#6a3148" opacity=".2"/>
  <ellipse cx="286" cy="220" rx="40" ry="8" fill="#6a3148" opacity=".16"/>

  <path d="M66 104Q112 34 184 50" fill="none" stroke="#fff6d8" stroke-width="4.5" stroke-dasharray="5 8" stroke-linecap="round" opacity=".9"/>


  <g transform="translate(190 132) rotate(-5) scale(1.02)" stroke="#453753" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-96-82
             C-96-116 -40-128 -34-94
             L-34 4
             C-34 30 -18 42 0 42
             C18 42 34 30 34 4
             L34-94
             C40-128 96-116 96-82
             L96 8
             C96 70 54 98 0 98
             C-54 98 -96 70 -96 8
             Z" fill="url(#pmN)"/>
    <rect x="0" y="-140" width="110" height="250" fill="url(#pmS)" stroke="none" clip-path="url(#pmBody)"/>
    <path d="M-96-82
             C-96-116 -40-128 -34-94
             L-34 4
             C-34 30 -18 42 0 42
             C18 42 34 30 34 4
             L34-94
             C40-128 96-116 96-82
             L96 8
             C96 70 54 98 0 98
             C-54 98 -96 70 -96 8
             Z" fill="none"/>
    <path d="M-78-80C-84-98 -62-108 -52-92" fill="none" stroke="#ffd8d2" stroke-width="8" opacity=".78"/>
    <path d="M70-84C78-100 86-94 84-80" fill="none" stroke="#e3f4ff" stroke-width="8" opacity=".72"/>

    <g clip-path="url(#pmBody)" stroke="none">
      <rect x="-104" y="-140" width="80" height="58" fill="#f8fbff"/>
      <rect x="24" y="-140" width="80" height="58" fill="#f8fbff"/>
    </g>
    <g clip-path="url(#pmBody)">
      <path d="M-104-82H-26" fill="none"/>
      <path d="M26-82H104" fill="none"/>
    </g>
    <path d="M-34-2H34" stroke="#453753" stroke-width="3" opacity=".0"/>

    <path d="M-92-36Q-118-50-124-74" fill="none" stroke="#453753" stroke-width="20"/>
    <path d="M-92-36Q-118-50-124-74" fill="none" stroke="#ff8d86" stroke-width="11"/>
    <circle cx="-126" cy="-80" r="15" fill="#ffd2aa"/>

    <path d="M92 12Q126 0 132-28" fill="none" stroke="#453753" stroke-width="20"/>
    <path d="M92 12Q126 0 132-28" fill="none" stroke="#7ebcf4" stroke-width="11"/>
    <circle cx="134" cy="-32" r="15" fill="#ffe1b8"/>

    <g transform="translate(0 62)">
      <ellipse cx="-20" cy="0" rx="9" ry="11.5" fill="#2a2438" stroke="none"/>
      <ellipse cx="20" cy="0" rx="9" ry="11.5" fill="#2a2438" stroke="none"/>
      <circle cx="-16.6" cy="-4" r="3.4" fill="#fff" stroke="none"/>
      <circle cx="23.4" cy="-4" r="3.4" fill="#fff" stroke="none"/>
      <path d="M-11 16Q0 28 12 16" fill="none" stroke="#3a2438" stroke-width="4.2"/>
      <ellipse cx="-40" cy="12" rx="11" ry="6" fill="#ff9aa4" stroke="none" opacity=".92"/>
      <ellipse cx="40" cy="12" rx="11" ry="6" fill="#ffb8ae" stroke="none" opacity=".92"/>
    </g>
  </g>

  <ellipse cx="68" cy="219" rx="30" ry="7" fill="#6a3148" opacity=".16"/>
  <g transform="translate(70 180) rotate(-10) scale(0.86)" stroke="#453753" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <g class="phys-bob">
    <path d="M-2-36Q6-54 20-56" fill="none" stroke="#6b4634" stroke-width="5"/>
    <path d="M12-46Q32-58 38-42Q22-36 12-46Z" fill="#7dcc78" stroke="#2f6d4a" stroke-width="3"/>
    <path d="M0-30C-32-36-50-12-46 14C-42 40-16 52 0 50C16 52 42 40 46 14C50-12 32-36 0-30Z" fill="url(#pmApple)"/>
    <ellipse cx="-17" cy="-4" rx="8" ry="13" fill="#ffd6d0" opacity=".75" stroke="none"/>
    <ellipse cx="-14" cy="10" rx="4.6" ry="5.6" fill="#2a2438" stroke="none"/>
    <ellipse cx="14" cy="10" rx="4.6" ry="5.6" fill="#2a2438" stroke="none"/>
    <circle cx="-12.4" cy="8" r="1.8" fill="#fff" stroke="none"/>
    <circle cx="15.6" cy="8" r="1.8" fill="#fff" stroke="none"/>
    <path d="M-7 22Q0 29 8 22" fill="none" stroke="#5a2434" stroke-width="3.2"/>
    <ellipse cx="-24" cy="20" rx="7" ry="3.8" fill="#ffb0a4" stroke="none"/>
    <ellipse cx="24" cy="20" rx="7" ry="3.8" fill="#ffb0a4" stroke="none"/>
    </g>
  </g>

  <g transform="translate(284 166) scale(0.98)">
    <path d="M24-18L92-44" stroke="#ff8f8c" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <path d="M26-6L96-20" stroke="#ffd27a" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <path d="M27 6L98 6" stroke="#8ee0a6" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <path d="M26 18L94 28" stroke="#86c8ff" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <path d="M22 28L84 46" stroke="#c7a8ff" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <path d="M-56 2L-8-6" stroke="#fff8e4" stroke-width="7" stroke-linecap="round"/>
    <path d="M6-64L-44 36Q-48 50 -32 52H44Q60 50 54 36Z" fill="url(#pmPrism)" fill-opacity=".94" stroke="#453753" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M4-44L-24 28" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
    <path d="M14-28L26 26" stroke="#eaf8ff" stroke-width="4" stroke-linecap="round" opacity=".85"/>
  </g>
  ${spark(40,112,1.3)}${spark(178,28,1.05)}${spark(336,84,.9)}
`)
const earth=island('earth',['#bfe08a','#6fb35e','#b5714a','#6e3f2c'],`
  <defs>${grad('eVolc','#c9825a','#8d4c36')}${grad('ePeak','#8fb0c4','#5f7f99')}${grad('eFall','#d8f6ff','#4fb0ea')}${grad('eRiver','#8fdcff','#3d97dc')}<clipPath id="eMeadow"><ellipse cx="190" cy="203" rx="164" ry="47"/></clipPath></defs>
  <g clip-path="url(#eMeadow)">
    <path d="M262 196C250 206 226 204 214 214C202 224 172 218 160 230C150 240 132 238 118 250" stroke="#3f8fcf" stroke-width="17" fill="none" stroke-linecap="round" opacity=".35"/>
    <path d="M262 196C250 206 226 204 214 214C202 224 172 218 160 230C150 240 132 238 118 250" stroke="url(#eRiver)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M236 203C228 207 222 206 216 211" stroke="#eafaff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  </g>
  <g stroke="#4d3a33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M214 204L262 72Q270 58 282 58L292 58Q304 58 312 72L356 204Q286 222 214 204Z" fill="url(#ePeak)"/>
    <path d="M262 72Q270 58 282 58L292 58Q304 58 312 72L323 104L311 97L302 110L292 96L281 111L271 98L253 103Z" fill="#fbfdff" stroke="#d7e6f0" stroke-width="2.5"/>
    <path d="M300 112L311 160" stroke="#cfe3f1" stroke-width="4" opacity=".75"/>
    <path d="M214 204C236 208 334 208 356 204L360 214Q286 232 210 214Z" fill="#5e9a52" stroke-width="3"/>
  </g>
  <path d="M286 104C284 150 276 176 262 204L300 208C292 176 296 140 299 104Z" fill="url(#eFall)"/>
  <path d="M290 112C289 150 284 176 274 202" stroke="#ffffff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>
  <ellipse cx="281" cy="206" rx="26" ry="7" fill="#bfeeff" opacity=".9"/>
  <g fill="#f4fbff" opacity=".9"><circle cx="262" cy="200" r="4.5"/><circle cx="300" cy="203" r="4"/><circle cx="272" cy="210" r="3.4"/></g>
  <g stroke="#4a2f2a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M30 208Q60 196 78 146Q86 122 98 122L112 122Q124 122 132 146Q150 196 182 208Q106 226 30 208Z" fill="url(#eVolc)"/>
    <path d="M84 146Q94 160 100 146Q106 160 114 148Q120 160 127 146" fill="#e8743f" stroke="none"/>
    <ellipse cx="105" cy="124" rx="19" ry="6.5" fill="#5a2d26"/>
    <ellipse cx="105" cy="123" rx="12" ry="4" fill="#ff9a3c" stroke="none"/>
    <path d="M105 130C94 156 112 172 104 206" stroke="#ff8a33" stroke-width="9" fill="none"/>
    <path d="M105 132C98 156 110 174 105 202" stroke="#ffd36a" stroke-width="3.5" fill="none"/>
    <path d="M64 176L70 170M146 184L140 176" stroke="#7a4436" stroke-width="3"/>
  </g>
  <g class="earth-smoke">
  <g fill="#f3f1ee" stroke="#c9c3bf" stroke-width="2">
    <circle cx="106" cy="100" r="13"/>
    <circle cx="124" cy="80" r="17"/>
    <circle cx="110" cy="56" r="14"/>
    <circle cx="132" cy="38" r="18"/>
  </g>
  <g fill="#d9d4d0" opacity=".8"><circle cx="127" cy="86" r="7"/><circle cx="136" cy="44" r="7"/></g>
  </g>
  <g stroke="#4d3a33" stroke-width="3" stroke-linejoin="round">
    <path d="M190 214V184" stroke="#6b4a34" stroke-width="6"/>
    <circle cx="190" cy="174" r="19" fill="#4f9a4a"/>
    <circle cx="178" cy="182" r="12" fill="#62ad55"/>
    <circle cx="202" cy="182" r="12" fill="#3f8742"/>
  </g>
  <g stroke="#3f7a3a" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M44 214q3-10 6 0M54 216q3-9 6 0M330 214q3-10 6 0M340 212q3-9 6 0"/>
  </g>
  <circle cx="160" cy="222" r="4" fill="#ffd36a"/><circle cx="222" cy="228" r="3.6" fill="#fff4cf"/>
  ${spark(44,112,1.2)}${spark(190,40,1)}${spark(340,120,.85)}
`)
const body=island('body',['#ffd2c6','#f28b7b','#c76158','#7d3438'],`
  <defs>${grad('bDome','#fff4ee','#ffd4c8')}${grad('bHeart','#ff6b78','#d93648')}${grad('bTube','#7ec8f2','#4594cc')}</defs>
  <!-- 暖珊瑚医学科普穹顶 -->
  <g stroke="#5e2d31" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M106 206V138C106 86 274 86 274 138V206Q190 222 106 206Z" fill="url(#bDome)"/>
    <path d="M106 146H274" stroke="#f09a8d" stroke-width="5"/>
    <rect x="164" y="160" width="52" height="50" rx="22" fill="#ffe6db" stroke="#c96b61" stroke-width="3.5"/>
    <circle cx="190" cy="184" r="14" fill="#fffaf6" stroke="#d9545f" stroke-width="2.5"/>
  </g>
  <!-- 穹顶上的发光爱心引擎 -->
  <g transform="translate(190 96)">
    <g class="body-beat">
      <g transform="translate(-190 -96)" stroke="#6b202b" stroke-width="3.8" stroke-linejoin="round">
        <path d="M190 128C158 106 154 76 172 64C182 58 188 66 190 74C192 66 198 58 208 64C226 76 222 106 190 128Z" fill="url(#bHeart)"/>
        <path d="M174 82Q178 74 184 78" stroke="#ffd2d8" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      </g>
    </g>
  </g>
  <!-- 左侧听诊器装饰 -->
  <g fill="none" stroke="#45698f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M74 198C62 170 68 134 94 128C108 125 114 140 108 158"/>
    <circle cx="76" cy="202" r="12" fill="#fff6e8" stroke="#45698f" stroke-width="4"/>
    <circle cx="76" cy="202" r="5" fill="#e05a4f" stroke="none"/>
  </g>
  <!-- 右侧漂浮的可爱红细胞与免疫细胞泡泡 -->
  <g stroke="#6b202b" stroke-width="3">
    <ellipse cx="304" cy="158" rx="22" ry="18" fill="#e64758"/>
    <ellipse cx="304" cy="158" rx="10" ry="7" fill="#bf2c3d" stroke="none"/>
    <circle cx="294" cy="112" r="15" fill="#f7fbff" stroke="#4d8ad6"/>
    <circle cx="290" cy="110" r="2.2" fill="#2a4d78" stroke="none"/><circle cx="298" cy="110" r="2.2" fill="#2a4d78" stroke="none"/>
    <circle cx="324" cy="196" r="13" fill="#ffb8d9" stroke="#b83b74"/>
    <circle cx="320" cy="194" r="2" fill="#6b1d42" stroke="none"/><circle cx="328" cy="194" r="2" fill="#6b1d42" stroke="none"/>
  </g>
  <!-- 心电波纹点缀 -->
  <path d="M126 176H144L150 162L158 190L164 176H172" fill="none" stroke="#e04f5f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  ${spark(56,110,1.1)}${spark(190,34,1.05)}${spark(336,120,.9)}
`)
const animals=island('ani',['#f7dc8c','#d7a348','#b5773c','#6a4024'],`
  <defs>
    ${grad('anDino','#7de096','#2f9e6c')}
    ${grad('anDinoBelly','#eef8be','#cce88c')}
    ${grad('anMesa','#e8a567','#b8693b')}
    ${grad('anPond','#8be6ff','#3b9fd8')}
    ${grad('anCanopy','#84d464','#3c8f48')}
    ${grad('anShell','#ffd88a','#cf8f3c')}
    <clipPath id="anMeadow"><ellipse cx="190" cy="203" rx="164" ry="47"/></clipPath>
  </defs>
  <!-- 草地上的清澈绿洲水洼与暖色土坡 -->
  <g clip-path="url(#anMeadow)">
    <path d="M28 210Q95 166 168 198Q230 174 352 212V256H28Z" fill="#e6b65c" opacity=".55"/>
    <ellipse cx="268" cy="222" rx="68" ry="20" fill="#3a92c9" opacity=".35"/>
    <ellipse cx="268" cy="220" rx="58" ry="15" fill="url(#anPond)"/>
    <path d="M236 216Q256 211 278 216M252 224Q274 221 294 225" stroke="#eefcff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
  </g>
  <!-- 远景赤岩小山丘 -->
  <g stroke="#593524" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 202Q58 134 96 124L132 124Q158 138 176 202Q106 216 36 202Z" fill="url(#anMesa)"/>
    <path d="M68 158Q94 148 128 158M80 178Q108 170 144 178" stroke="#f6c78e" stroke-width="3" fill="none" opacity=".7"/>
  </g>
  <!-- 左侧层叠金合欢树 -->
  <g stroke="#4f3323" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M74 208Q68 168 78 130M76 154L54 134M76 146L102 128" fill="none" stroke="#7d4c2d" stroke-width="8"/>
    <path d="M74 208Q68 168 78 130M76 154L54 134M76 146L102 128" fill="none" stroke="#a86d42" stroke-width="3.5"/>
    <ellipse cx="48" cy="126" rx="28" ry="13" fill="#46994c"/>
    <ellipse cx="104" cy="120" rx="30" ry="13" fill="#5ab258"/>
    <ellipse cx="76" cy="112" rx="44" ry="17" fill="url(#anCanopy)"/>
    <path d="M46 108Q76 96 108 106" stroke="#c8f28d" stroke-width="4" fill="none" opacity=".75"/>
  </g>
  <!-- 右上方展翅翱翔的小翼龙 -->
  <g transform="translate(26 -14) scale(.86)" stroke="#5e2e2a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <g class="ani-fly">
    <path d="M286 74Q258 48 234 62Q258 72 276 82Z" fill="#ff9e68"/>
    <path d="M296 74Q326 42 354 58Q332 72 306 82Z" fill="#ff8552"/>
    <path d="M278 76Q292 68 306 76Q296 88 282 86Z" fill="#ffb87a"/>
    <path d="M278 76L262 68L274 80Z" fill="#e86442"/>
    <circle cx="285" cy="76" r="2.2" fill="#3a1c1a" stroke="none"/>
    </g>
  </g>
  <!-- 中央主角：立体绘本风友好长颈恐龙 -->
  <g stroke="#1b5442" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="162" cy="212" rx="64" ry="13" fill="#6b441f" opacity=".24" stroke="none"/>
    <path d="M126 190V212Q126 218 138 218H146V190Z" fill="#3a9b6c"/>
    <path d="M174 190V212Q174 218 186 218H194V190Z" fill="#3a9b6c"/>
    <path d="M116 178Q74 184 56 154Q82 162 110 156Q114 130 144 124Q170 118 188 132Q198 104 202 74Q205 52 226 52Q248 52 252 68Q254 84 236 90L222 93Q224 128 216 164Q212 196 182 200H130Q114 200 116 178Z" fill="url(#anDino)"/>
    <path d="M214 96Q204 136 204 166Q204 190 182 194H142Q178 184 190 156Q198 128 206 96Z" fill="url(#anDinoBelly)" stroke="none"/>
    <g fill="#2b875c" stroke="none" opacity=".55">
      <circle cx="136" cy="150" r="8"/><circle cx="158" cy="142" r="6"/><circle cx="148" cy="166" r="5"/><circle cx="208" cy="112" r="4.5"/>
    </g>
    <path d="M126 130L132 118L142 126L150 113L160 124L170 114L178 126M196 98L186 92L198 84L190 76L202 68" fill="#ffb657"/>
    <path d="M112 190V214Q112 220 126 220H136V190Z" fill="#67cf8a"/>
    <path d="M164 190V214Q164 220 178 220H188V190Z" fill="#67cf8a"/>
    <path d="M116 218H134M168 218H186" stroke="#eef8be" stroke-width="3.2"/>
    <ellipse cx="230" cy="68" rx="6.2" ry="7.8" fill="#163b33" stroke="none"/>
    <circle cx="232.5" cy="65" r="2.6" fill="#ffffff" stroke="none"/>
    <circle cx="228.5" cy="71" r="1.2" fill="#9cf2de" stroke="none"/>
    <ellipse cx="221" cy="79" rx="6.5" ry="3.6" fill="#ff9682" stroke="none" opacity=".9"/>
    <path d="M230 81Q239 86 247 79" fill="none" stroke="#1b5442" stroke-width="3"/>
    <circle cx="245" cy="71" r="1.9" fill="#1b5442" stroke="none"/>
  </g>
  <!-- 右前：可爱小熊猫与竹叶 -->
  <g stroke="#2a2d34" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="288" cy="204" rx="22" ry="8" fill="#5e3e1e" opacity=".22" stroke="none"/>
    <ellipse cx="288" cy="186" rx="22" ry="18" fill="#fffdf9"/>
    <path d="M268 178Q288 188 308 178Q308 190 298 192H278Q268 190 268 178Z" fill="#323640"/>
    <ellipse cx="274" cy="200" rx="8" ry="6" fill="#323640"/><ellipse cx="302" cy="200" rx="8" ry="6" fill="#323640"/>
    <circle cx="271" cy="144" r="8.5" fill="#323640"/><circle cx="305" cy="144" r="8.5" fill="#323640"/>
    <circle cx="288" cy="160" r="20" fill="#fffdf9"/>
    <ellipse cx="279" cy="158" rx="6.5" ry="5.2" transform="rotate(-18 279 158)" fill="#2a2d34" stroke="none"/>
    <ellipse cx="297" cy="158" rx="6.5" ry="5.2" transform="rotate(18 297 158)" fill="#2a2d34" stroke="none"/>
    <circle cx="280" cy="157" r="2" fill="#fff" stroke="none"/><circle cx="296" cy="157" r="2" fill="#fff" stroke="none"/>
    <ellipse cx="288" cy="164" rx="3.4" ry="2.2" fill="#2a2d34" stroke="none"/>
    <path d="M284 168Q288 172 292 168" fill="none" stroke-width="2.4"/>
    <ellipse cx="273" cy="165" rx="4" ry="2.2" fill="#ff9e9e" stroke="none" opacity=".8"/>
    <ellipse cx="303" cy="165" rx="4" ry="2.2" fill="#ff9e9e" stroke="none" opacity=".8"/>
    <path d="M308 184L328 154" stroke="#3c8a47" stroke-width="3.6"/>
    <path d="M320 166Q336 160 340 148Q324 152 320 166Z" fill="#6fd16b" stroke="#245c34" stroke-width="2.4"/>
    <path d="M324 160Q314 148 318 138Q328 148 324 160Z" fill="#8ee07b" stroke="#245c34" stroke-width="2.4"/>
  </g>
  <!-- 左前小菊石化石 + 草丛脚印点缀 -->
  <g transform="translate(86 218)" stroke="#6b441e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <circle r="15" fill="url(#anShell)"/>
    <path d="M0-10A10 10 0 1 1-9 4A6 6 0 1 1 3 3A3 3 0 1 1-1-1" fill="none" stroke="#855320" stroke-width="2.6"/>
  </g>
  <g fill="#7d4f25" opacity=".72" transform="translate(216 226) rotate(-14)">
    <ellipse cx="0" cy="4" rx="6.5" ry="7.2"/><ellipse cx="-7.5" cy="-5" rx="2.8" ry="3.8"/><ellipse cx="0" cy="-8" rx="2.8" ry="4"/><ellipse cx="7.5" cy="-5" rx="2.8" ry="3.8"/>
  </g>
  <g stroke="#4c8c3f" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M46 212q3-10 6 0M56 214q3-9 6 0M326 214q3-10 6 0M336 212q3-9 6 0"/>
  </g>
  ${spark(152,50,1.25)}${spark(42,96,1.05)}${spark(342,102,.9)}
`)
const plants=island('pla',['#a8e68c','#3fae6a','#3d7d59','#1c4738'],`
  <defs>
    ${grad('plGlass','#eafff6','#9fe2cf')}
    ${grad('plRoof','#fffdf6','#d7efe5')}
    ${grad('plSun','#ffe46b','#f5a623')}
    ${grad('plCap','#ff7761','#d63e38')}
    ${grad('plStem','#fff7e2','#edd7ae')}
    ${grad('plLeaf','#86de72','#2f9454')}
    <clipPath id="plMeadow"><ellipse cx="190" cy="203" rx="164" ry="47"/></clipPath>
  </defs>
  <!-- 岛面小径与碎石 -->
  <g clip-path="url(#plMeadow)">
    <path d="M188 198Q174 218 148 232Q132 240 116 250" stroke="#e9e2c4" stroke-width="22" fill="none" stroke-linecap="round" opacity=".68"/>
    <ellipse cx="164" cy="222" rx="11" ry="5" fill="#fff7dd" opacity=".8"/>
    <ellipse cx="144" cy="234" rx="13" ry="5.5" fill="#fff7dd" opacity=".8"/>
  </g>
  <!-- 中央主景：水晶玻璃植物温室穹顶 -->
  <g stroke="#215442" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">
    <path d="M104 202V138C104 72 276 72 276 138V202Q190 220 104 202Z" fill="url(#plGlass)" fill-opacity=".92"/>
    <g stroke="none">
      <path d="M138 202Q124 162 152 132Q172 152 162 202Z" fill="#4cb56a" opacity=".78"/>
      <path d="M174 204Q170 144 192 114Q216 144 208 204Z" fill="#2e9658" opacity=".85"/>
      <path d="M214 202Q208 158 236 134Q254 160 238 202Z" fill="#5ec472" opacity=".78"/>
      <circle cx="166" cy="146" r="8" fill="#ffb7cf" opacity=".9"/>
      <circle cx="218" cy="152" r="7" fill="#ffe173" opacity=".9"/>
    </g>
    <path d="M190 78V208M146 92Q136 144 140 206M234 92Q244 144 240 206M104 144H276" fill="none" stroke="#f7fffb" stroke-width="4.2"/>
    <path d="M190 78V208M146 92Q136 144 140 206M234 92Q244 144 240 206M104 144H276" fill="none" stroke="#2a6852" stroke-width="2.2"/>
    <path d="M126 118Q144 90 174 86" fill="none" stroke="#ffffff" stroke-width="6" opacity=".85"/>
    <path d="M180 78Q190 62 200 78Z" fill="url(#plRoof)"/>
    <circle cx="190" cy="60" r="6" fill="#ffd966"/>
    <path d="M168 208V166A22 22 0 0 1 212 166V208Q190 214 168 208Z" fill="#fff7e6" stroke="#3c7356" stroke-width="3.6"/>
    <path d="M190 144V210" stroke="#3c7356" stroke-width="2.8"/>
    <circle cx="184" cy="182" r="2.2" fill="#d99330" stroke="none"/><circle cx="196" cy="182" r="2.2" fill="#d99330" stroke="none"/>
  </g>
  <!-- 左侧：盛开的高大向日葵与叶片 -->
  <g stroke="#4a3118" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M78 210Q70 166 80 124" fill="none" stroke="#2d8746" stroke-width="7.5"/>
    <path d="M74 182Q40 176 34 148Q66 150 74 182Z" fill="url(#plLeaf)"/>
    <path d="M77 166Q108 160 116 136Q86 138 77 166Z" fill="#7be074"/>
    <path d="M50 156L70 176M102 146L82 162" stroke="#236b3a" stroke-width="2.2"/>
    ${times(12,i=>`<ellipse transform="translate(80 108) rotate(${i*30})" cy="-25" rx="8.5" ry="17" fill="url(#plSun)"/>`)}
    <circle cx="80" cy="108" r="18" fill="#6b3f24"/>
    <circle cx="80" cy="108" r="13" fill="#875231" stroke="none"/>
    <g fill="#f2c46d" stroke="none"><circle cx="75" cy="103" r="2"/><circle cx="85" cy="103" r="2"/><circle cx="80" cy="108" r="2.2"/><circle cx="74" cy="113" r="2"/><circle cx="86" cy="113" r="2"/></g>
  </g>
  <!-- 左前嫩绿小蕨菜卷芽 -->
  <g stroke="#1d5c37" stroke-width="3.2" stroke-linecap="round" fill="none">
    <path d="M114 214Q112 192 122 184A8 8 0 1 1 116 196" stroke="#39a359" stroke-width="5"/>
    <path d="M114 214Q112 192 122 184A8 8 0 1 1 116 196" stroke="#a6f086" stroke-width="2"/>
  </g>
  <!-- 右侧：绘本风森林红伞蘑菇家族 -->
  <g stroke="#592626" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="294" cy="212" rx="44" ry="10" fill="#1b4d33" opacity=".24" stroke="none"/>
    <path d="M276 210Q270 180 280 164H306Q314 180 308 210Q292 218 276 210Z" fill="url(#plStem)"/>
    <ellipse cx="293" cy="166" rx="38" ry="11" fill="#f7e2bc" stroke="#8a5e3c" stroke-width="2.6"/>
    <path d="M250 166Q254 118 293 116Q332 118 336 166Q293 178 250 166Z" fill="url(#plCap)"/>
    <g fill="#fff8eb" stroke="none">
      <ellipse cx="274" cy="144" rx="7" ry="6"/><ellipse cx="304" cy="134" rx="8" ry="6.5"/><ellipse cx="322" cy="154" rx="5.5" ry="4.5"/><ellipse cx="292" cy="156" rx="5" ry="4"/>
    </g>
    <path d="M266 134Q282 122 300 124" fill="none" stroke="#ffbfb3" stroke-width="4" opacity=".75"/>
    <path d="M324 214Q322 198 326 190H340Q344 198 340 214Q332 218 324 214Z" fill="#fff2d6"/>
    <path d="M312 192Q316 170 333 169Q350 170 354 192Q333 198 312 192Z" fill="#f5a242"/>
    <circle cx="328" cy="180" r="3.6" fill="#fff6e0" stroke="none"/><circle cx="342" cy="184" r="2.8" fill="#fff6e0" stroke="none"/>
    <path d="M252 216V204H262V216Z" fill="#fff6e3"/>
    <path d="M244 206Q248 192 257 192Q266 192 270 206Z" fill="#ffd978"/>
  </g>
  <!-- 右上方翩翩起舞的彩翼蝴蝶 -->
  <g transform="translate(278 86) rotate(-14)" stroke="#5c2d4a" stroke-width="2.8" stroke-linejoin="round">
    <g class="pla-wing pla-wing-l">
      <ellipse cx="-12" cy="-7" rx="13" ry="9" fill="#ff94be"/>
      <ellipse cx="-9" cy="6" rx="9" ry="7" fill="#ffd86b"/>
      <circle cx="-13" cy="-8" r="3.5" fill="#fff4c4" stroke="none"/>
      <path d="M-2-10Q-8-18-12-16" fill="none" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <g class="pla-wing pla-wing-r">
      <ellipse cx="12" cy="-7" rx="13" ry="9" fill="#ff94be"/>
      <ellipse cx="9" cy="6" rx="9" ry="7" fill="#ffd86b"/>
      <circle cx="13" cy="-8" r="3.5" fill="#fff4c4" stroke="none"/>
      <path d="M2-10Q8-18 12-16" fill="none" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <ellipse cx="0" cy="0" rx="3" ry="10" fill="#4f2940"/>
  </g>
  ${flower(136,216,.58)}${flower(226,220,.56)}
  <g stroke="#287a44" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M44 214q3-10 6 0M54 216q3-9 6 0M210 226q3-9 6 0"/>
  </g>
  ${spark(144,46,1.25)}${spark(46,90,1.05)}${spark(342,96,.95)}
`)
const ocean=`<svg viewBox="0 0 380 322" aria-hidden="true">
  <defs>
    <linearGradient id="ocsoil" x2="0" y2="1"><stop stop-color="#1b6b84"/><stop offset="1" stop-color="#103a59"/></linearGradient>
    <linearGradient id="ocgrass" x2="0" y2="1"><stop stop-color="#7fe6e8"/><stop offset="1" stop-color="#20a4b4"/></linearGradient>
  </defs>
  <ellipse cx="187" cy="297" rx="102" ry="9" fill="#102444" opacity=".23"/>
  <path d="M23 202Q40 268 98 268L134 293L174 284L207 304L264 277L305 268Q346 255 357 202" fill="url(#ocsoil)"/>
  <path d="M58 236L134 293L113 249L193 248L207 304L238 252L285 241L264 277L322 246" fill="#132449" opacity=".24"/>
  <ellipse cx="190" cy="209" rx="168" ry="52" fill="url(#ocgrass)"/>
  <ellipse cx="190" cy="200" rx="166" ry="48" fill="#7fe6e8"/>
  <ellipse cx="186" cy="205" rx="123" ry="27" fill="#20a4b4" opacity=".45"/>
  
  <defs>
    <linearGradient id="oc_water" x2="0" y2="1"><stop stop-color="#8ff7ff"/><stop offset="1" stop-color="#259fd1"/></linearGradient>
    <linearGradient id="oc_sub" x2="0" y2="1"><stop stop-color="#ffe77a"/><stop offset="1" stop-color="#ff9e3b"/></linearGradient>
    <linearGradient id="oc_whale" x2="0" y2="1"><stop stop-color="#5ed2ff"/><stop offset="1" stop-color="#1e79c4"/></linearGradient>
    <linearGradient id="oc_glass" x2="0" y2="1"><stop stop-color="#e4ffff"/><stop offset="1" stop-color="#7ee3ff"/></linearGradient>
  </defs>
  <!-- Water pool & gentle waves on island top -->
  <ellipse cx="190" cy="201" rx="134" ry="33" fill="url(#oc_water)" opacity=".92"/>
  <path d="M84 205Q112 195 140 205T196 205T252 205T296 203" fill="none" stroke="#e4ffff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
  <!-- Coral reef left & right -->
  <g stroke="#114d63" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M62 204Q48 174 58 156Q67 166 71 182Q77 158 90 154Q96 172 86 196Z" fill="#ff8d7a"/>
    <path d="M294 206Q288 174 302 154Q312 168 308 186Q321 164 333 172Q331 192 315 207Z" fill="#ff789c"/>
    <path d="M104 214Q98 188 110 176Q118 190 116 212Z" fill="#ffd166"/>
  </g>
  <!-- Cute breaching baby whale (left-center) -->
  <g transform="translate(126 132)" stroke="#124a6e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-44 48C-54 8-22-32 22-24C56-18 68 18 46 46C28 66-20 68-44 48Z" fill="url(#oc_whale)"/>
    <!-- Whale belly -->
    <path d="M-24 54C-10 38 22 36 42 48C22 65-10 66-24 54Z" fill="#dff8ff" stroke="none"/>
    <!-- Tail fin -->
    <path d="M-44 38C-68 34-80 14-66 4C-56 12-48 22-40 24C-56 6-48-10-34-4C-34 10-34 22-36 32Z" fill="#3298db"/>
    <!-- Side flipper -->
    <path d="M6 34C18 46 34 48 36 38C28 32 18 28 6 34Z" fill="#2c8fd4"/>
    <!-- Cute eye & blush & smile -->
    <circle cx="24" cy="6" r="5.5" fill="#103654" stroke="none"/>
    <circle cx="26" cy="4" r="2" fill="#fff" stroke="none"/>
    <ellipse cx="14" cy="17" rx="7" ry="4" fill="#ff9ea8" stroke="none" opacity=".85"/>
    <path d="M24 19Q34 25 44 18" fill="none" stroke="#124a6e" stroke-width="3.5"/>
    <!-- Water spout -->
    <g transform="translate(10 -26)">
      <g class="oc-spout">
        <g transform="translate(-10 26)">
          <path d="M8-26Q4-48-10-50M12-26Q18-48 32-50" fill="none" stroke="#b9fbff" stroke-width="5"/>
        </g>
      </g>
    </g>
  </g>
  <!-- Cute yellow research submarine (right-center) -->
  <g transform="translate(244 148)" stroke="#3e3952" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <!-- Conning tower + periscope -->
    <path d="M-12-32V-52H8" fill="none" stroke="#4c5c75" stroke-width="6"/>
    <circle cx="10" cy="-52" r="5" fill="#7ff6ff"/>
    <rect x="-24" y="-34" width="38" height="22" rx="9" fill="#ffbe4f"/>
    <!-- Propeller -->
    <path d="M46 0H60" stroke="#4c5c75" stroke-width="6"/>
    <ellipse cx="62" cy="-10" rx="5" ry="10" fill="#ff7860"/>
    <ellipse cx="62" cy="10" rx="5" ry="10" fill="#ff7860"/>
    <!-- Main hull -->
    <rect x="-54" y="-18" width="102" height="50" rx="25" fill="url(#oc_sub)"/>
    <path d="M-40 16H36" stroke="#e67e22" stroke-width="5" opacity=".55"/>
    <!-- Big porthole -->
    <circle cx="-16" cy="5" r="15" fill="url(#oc_glass)"/>
    <path d="M-24 0Q-19-7-11-7" fill="none" stroke="#fff" stroke-width="4"/>
    <circle cx="16" cy="5" r="10" fill="url(#oc_glass)"/>
    <!-- Headlight glow -->
    <path d="M-54 6L-82-8V22Z" fill="#fff7a8" opacity=".42" stroke="none"/>
  </g>
  <!-- Bubbles & sparks -->
  <g class="oc-bubbles" fill="#d4fcff" stroke="#52c8e8" stroke-width="2">
    <circle cx="192" cy="96" r="7"/><circle cx="204" cy="78" r="4.5"/><circle cx="72" cy="112" r="5"/>
  </g>
  <path transform="translate(56 78) scale(1.0)" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff8cd"/><path transform="translate(326 84) scale(1.15)" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff8cd"/><path transform="translate(208 46) scale(0.85)" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff8cd"/>

</svg>`
const machine=`<svg viewBox="0 0 380 322" aria-hidden="true">
  <defs>
    <linearGradient id="mcsoil" x2="0" y2="1"><stop stop-color="#9b4836"/><stop offset="1" stop-color="#4b2b3d"/></linearGradient>
    <linearGradient id="mcgrass" x2="0" y2="1"><stop stop-color="#ffb47d"/><stop offset="1" stop-color="#e87843"/></linearGradient>
  </defs>
  <ellipse cx="187" cy="297" rx="102" ry="9" fill="#102444" opacity=".23"/>
  <path d="M23 202Q40 268 98 268L134 293L174 284L207 304L264 277L305 268Q346 255 357 202" fill="url(#mcsoil)"/>
  <path d="M58 236L134 293L113 249L193 248L207 304L238 252L285 241L264 277L322 246" fill="#132449" opacity=".24"/>
  <ellipse cx="190" cy="209" rx="168" ry="52" fill="url(#mcgrass)"/>
  <ellipse cx="190" cy="200" rx="166" ry="48" fill="#ffb47d"/>
  <ellipse cx="186" cy="205" rx="123" ry="27" fill="#e87843" opacity=".45"/>
  
  <defs>
    <linearGradient id="mc_gear1" x2="0" y2="1"><stop stop-color="#ffe67a"/><stop offset="1" stop-color="#f59d31"/></linearGradient>
    <linearGradient id="mc_gear2" x2="0" y2="1"><stop stop-color="#8fd3ff"/><stop offset="1" stop-color="#3b82c4"/></linearGradient>
    <linearGradient id="mc_gear3" x2="0" y2="1"><stop stop-color="#9ef0d2"/><stop offset="1" stop-color="#34a88e"/></linearGradient>
    <linearGradient id="mc_crane" x2="0" y2="1"><stop stop-color="#ffca4b"/><stop offset="1" stop-color="#e88424"/></linearGradient>
  </defs>
  <!-- Workshop platform pad -->
  <ellipse cx="190" cy="202" rx="128" ry="30" fill="#e87a42" opacity=".32"/>
  <path d="M74 208H306L290 225H90Z" fill="#3a5d82" stroke="#1f3854" stroke-width="4" stroke-linejoin="round"/>
  <!-- Mini truss bridge / crane tower on right -->
  <g stroke="#2c3e59" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M266 208V82H292V208Z" fill="url(#mc_crane)"/>
    <path d="M266 112L292 138M292 112L266 138M266 154L292 180M292 154L266 180" fill="none" stroke="#8a4414" stroke-width="3.5"/>
    <!-- Crane boom -->
    <path d="M236 86H340L328 66H246Z" fill="#ffd966"/>
    <!-- Counterweight -->
    <rect x="228" y="72" width="22" height="18" rx="4" fill="#5e7694"/>
    <!-- Cable & hook -->
    <path d="M324 86V138" fill="none" stroke="#2c3e59" stroke-width="4"/>
    <circle cx="324" cy="142" r="7" fill="#ff7d5c"/>
    <path d="M324 149Q324 162 314 160Q308 158 312 152" fill="none" stroke="#2c3e59" stroke-width="4.5"/>
  </g>
  <!-- Three meshing gears (left-center) -->
  <g stroke="#2a3954" stroke-width="4" stroke-linejoin="round">
    <g transform="translate(132 134)"><g class="gear-spin">
    <g transform="translate(-132 -134)">
    <path d="M174.0 134.0L173.6 139.8L184.8 145.4L181.4 155.8L169.1 153.8L166.0 158.7L162.3 163.1L168.0 174.3L159.2 180.7L150.4 171.8L145.0 173.9L139.4 175.4L137.4 187.7L126.6 187.7L124.6 175.4L119.0 173.9L113.6 171.8L104.8 180.7L96.0 174.3L101.7 163.1L98.0 158.7L94.9 153.8L82.6 155.8L79.2 145.4L90.4 139.8L90.0 134.0L90.4 128.2L79.2 122.6L82.6 112.2L94.9 114.2L98.0 109.3L101.7 104.9L96.0 93.7L104.8 87.3L113.6 96.2L119.0 94.1L124.6 92.6L126.6 80.3L137.4 80.3L139.4 92.6L145.0 94.1L150.4 96.2L159.2 87.3L168.0 93.7L162.3 104.9L166.0 109.3L169.1 114.2L181.4 112.2L184.8 122.6L173.6 128.2Z" fill="url(#mc_gear1)"/>
    <circle cx="132" cy="134" r="19" fill="#fff7dc"/>
    <circle cx="132" cy="134" r="8" fill="#4f6787"/>
    </g></g></g>
    <g transform="translate(216 162)"><g class="gear-spin gear-rev">
    <g transform="translate(-216 -162)">
    <path d="M245.0 162.0L244.6 167.0L252.7 172.0L249.0 180.8L239.7 178.7L236.5 182.5L232.7 185.7L234.8 195.0L226.0 198.7L221.0 190.6L216.0 191.0L211.0 190.6L206.0 198.7L197.2 195.0L199.3 185.7L195.5 182.5L192.3 178.7L183.0 180.8L179.3 172.0L187.4 167.0L187.0 162.0L187.4 157.0L179.3 152.0L183.0 143.2L192.3 145.3L195.5 141.5L199.3 138.3L197.2 129.0L206.0 125.3L211.0 133.4L216.0 133.0L221.0 133.4L226.0 125.3L234.8 129.0L232.7 138.3L236.5 141.5L239.7 145.3L249.0 143.2L252.7 152.0L244.6 157.0Z" fill="url(#mc_gear2)"/>
    <circle cx="216" cy="162" r="13" fill="#ebf7ff"/>
    <circle cx="216" cy="162" r="5.5" fill="#2a4c73"/>
    </g></g></g>
    <g transform="translate(206 94)"><g class="gear-spin">
    <g transform="translate(-206 -94)">
    <path d="M227.0 94.0L226.6 98.1L232.7 102.4L229.2 109.6L222.1 107.5L219.1 110.4L215.6 112.7L216.1 120.1L208.3 121.9L205.4 115.0L201.3 114.5L197.4 113.2L191.9 118.2L185.6 113.2L189.2 106.6L187.1 103.1L185.7 99.2L178.3 98.0L178.3 90.0L185.7 88.8L187.1 84.9L189.2 81.4L185.6 74.8L191.9 69.8L197.4 74.8L201.3 73.5L205.4 73.0L208.3 66.1L216.1 67.9L215.6 75.3L219.1 77.6L222.1 80.5L229.2 78.4L232.7 85.6L226.6 89.9Z" fill="url(#mc_gear3)"/>
    <circle cx="206" cy="94" r="9.5" fill="#eafff7"/>
    <circle cx="206" cy="94" r="4" fill="#1e6b5c"/>
    </g></g></g>
  </g>
  <!-- Cute lever seesaw in foreground -->
  <g stroke="#2a3954" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M118 214L134 188L150 214Z" fill="#ff7e5f"/>
    <path d="M68 198L192 178" stroke="#ffe8a3" stroke-width="9"/>
    <path d="M68 198L192 178" stroke="#2a3954" stroke-width="3.5"/>
    <rect x="62" y="176" width="24" height="22" rx="5" fill="#7ec8ff"/>
    <circle cx="182" cy="165" r="13" fill="#ff9e64"/>
  </g>
  <path transform="translate(58 92) scale(1.1)" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff8cd"/><path transform="translate(336 48) scale(1.15)" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff8cd"/><path transform="translate(156 56) scale(0.85)" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff8cd"/>

</svg>`
export const art=[animals,plants,lab,circuit,cosmos,physics,earth,body,ocean,machine]
