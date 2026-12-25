// 人体馆 v3 博物馆级矢量插画库：380×560 百科解剖透视图 + 10 种立体微距细胞 + 6 组科普比一比
window.BODY_ART = (function () {
  // 22 个器官在 380×560 解剖坐标系中的精确热点位置
  const ORGAN_PINS = {
    skull: { x: 190, y: 50 },
    brain: { x: 190, y: 60 },
    eyes: { x: 175, y: 76 },
    ears: { x: 147, y: 80 },
    mouth: { x: 190, y: 100 },
    trachea: { x: 190, y: 134 },
    immune_nodes: { x: 208, y: 152 },
    spinal_cord: { x: 190, y: 174 },
    lungs: { x: 160, y: 186 },
    heart: { x: 202, y: 196 },
    ribs: { x: 148, y: 202 },
    biceps: { x: 108, y: 204 },
    spine: { x: 190, y: 214 },
    skin: { x: 278, y: 222 },
    diaphragm: { x: 190, y: 229 },
    liver: { x: 166, y: 245 },
    stomach: { x: 209, y: 251 },
    abs: { x: 190, y: 268 },
    vessels: { x: 148, y: 286 },
    large_intestine: { x: 222, y: 288 },
    small_intestine: { x: 190, y: 298 },
    femur: { x: 161, y: 382 }
  };

  function bodyDefs() {
    return `<defs>
      <radialGradient id="b-halo" cx="50%" cy="44%" r="52%">
        <stop offset="0%" stop-color="#fff8ee" stop-opacity="0.95"/>
        <stop offset="68%" stop-color="#f5e7d6" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#efe0cc" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="b-skin" x1="18%" y1="4%" x2="84%" y2="96%">
        <stop offset="0%" stop-color="#ffebd8"/>
        <stop offset="45%" stop-color="#f9d5b8"/>
        <stop offset="85%" stop-color="#ebb895"/>
        <stop offset="100%" stop-color="#dfa47e"/>
      </linearGradient>
      <linearGradient id="b-skin-shade" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#c9855d" stop-opacity="0.30"/>
        <stop offset="22%" stop-color="#ffffff" stop-opacity="0.18"/>
        <stop offset="78%" stop-color="#ffffff" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#b5714c" stop-opacity="0.28"/>
      </linearGradient>
      <linearGradient id="b-hair" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#5d4235"/>
        <stop offset="55%" stop-color="#3c2921"/>
        <stop offset="100%" stop-color="#271a15"/>
      </linearGradient>
      <linearGradient id="b-bone" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fffdf8"/>
        <stop offset="58%" stop-color="#f3ead9"/>
        <stop offset="100%" stop-color="#d9cbb3"/>
      </linearGradient>
      <linearGradient id="b-muscle" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e86f5e"/>
        <stop offset="55%" stop-color="#c9473d"/>
        <stop offset="100%" stop-color="#962b26"/>
      </linearGradient>
      <radialGradient id="b-heart" cx="36%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#ff7a7a"/>
        <stop offset="48%" stop-color="#dc3545"/>
        <stop offset="100%" stop-color="#8c1824"/>
      </radialGradient>
      <linearGradient id="b-lung-r" x1="15%" y1="5%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#ffd5dc"/>
        <stop offset="52%" stop-color="#f299ab"/>
        <stop offset="100%" stop-color="#d36a82"/>
      </linearGradient>
      <linearGradient id="b-lung-l" x1="85%" y1="5%" x2="15%" y2="95%">
        <stop offset="0%" stop-color="#ffd5dc"/>
        <stop offset="52%" stop-color="#f299ab"/>
        <stop offset="100%" stop-color="#d36a82"/>
      </linearGradient>
      <linearGradient id="b-liver" x1="10%" y1="10%" x2="90%" y2="90%">
        <stop offset="0%" stop-color="#b85442"/>
        <stop offset="55%" stop-color="#8d3328"/>
        <stop offset="100%" stop-color="#611e18"/>
      </linearGradient>
      <linearGradient id="b-stomach" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="#ffd28a"/>
        <stop offset="55%" stop-color="#e89a48"/>
        <stop offset="100%" stop-color="#c16e24"/>
      </linearGradient>
      <linearGradient id="b-brain" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#f3d8ff"/>
        <stop offset="55%" stop-color="#cb94e8"/>
        <stop offset="100%" stop-color="#9656be"/>
      </linearGradient>
      <linearGradient id="b-immune" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#7fe3b6"/>
        <stop offset="100%" stop-color="#22996d"/>
      </linearGradient>
      <filter id="b-soft-shadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="3.2" flood-color="#5c3624" flood-opacity="0.18"/>
      </filter>
      <filter id="b-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.8" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>`;
  }

  // 自然比例儿童百科人体轮廓（含五指手、锁骨弧线、自然腰臀腿与温柔面容）
  function bodySilhouette(xrayMode) {
    const op = xrayMode ? '0.58' : '0.94';
    return `
      <!-- 柔光底环与地面投影 -->
      <ellipse cx="190" cy="272" rx="158" ry="236" fill="url(#b-halo)"/>
      <ellipse cx="190" cy="536" rx="76" ry="11" fill="#cbb49b" opacity="0.45"/>

      <g opacity="${op}">
        <!-- 主体自然轮廓：颈、肩、双臂、五指手、胸腰臀、双腿与双脚 -->
        <path d="
          M 176 112
          C 175 123 171 131 160 135
          C 141 140 124 143 115 154
          C 106 166 101 196 94 228
          C 89 253 84 282 78 304
          C 73 306 67 313 66 320 C 66 324 70 325 73 321 L 76 316
          C 73 326 69 338 72 342 C 75 344 78 338 80 329
          C 79 339 78 349 82 350 C 85 351 87 342 87 332
          C 88 341 89 348 92 348 C 95 347 95 338 94 328
          C 96 335 98 340 100 338 C 102 336 101 325 99 314
          C 98 309 98 305 100 300
          C 108 274 114 244 121 215
          C 125 198 129 188 134 184
          C 134 210 138 238 143 258
          C 145 268 141 282 137 302
          C 133 323 136 355 141 392
          C 145 422 146 452 148 486
          C 149 498 149 508 145 516
          C 140 523 139 531 146 534
          C 155 537 169 536 174 529
          C 178 523 175 513 174 502
          C 175 470 180 436 182 406
          C 184 378 186 348 190 334
          C 194 348 196 378 198 406
          C 200 436 205 470 206 502
          C 205 513 202 523 206 529
          C 211 536 225 537 234 534
          C 241 531 240 523 235 516
          C 231 508 231 498 232 486
          C 234 452 235 422 239 392
          C 244 355 247 323 243 302
          C 239 282 235 268 237 258
          C 242 238 246 210 246 184
          C 251 188 255 198 259 215
          C 266 244 272 274 280 300
          C 282 305 282 309 281 314
          C 279 325 278 336 280 338 C 282 340 284 335 286 328
          C 285 338 285 347 288 348 C 291 348 292 341 293 332
          C 293 342 295 351 298 350 C 302 349 301 339 300 329
          C 302 338 305 344 308 342 C 311 338 307 326 304 316 L 307 321
          C 310 325 314 324 314 320 C 313 313 307 306 302 304
          C 296 282 291 253 286 228
          C 279 196 274 166 265 154
          C 256 143 239 140 220 135
          C 209 131 205 123 204 112 Z"
          fill="url(#b-skin)" stroke="#cf9876" stroke-width="1.5" stroke-linejoin="round"/>

        <!-- 立体侧光阴影层 -->
        <path d="M 176 112 C 175 123 171 131 160 135 C 141 140 124 143 115 154 C 106 166 101 196 94 228 L 121 215 C 125 198 129 188 134 184 C 134 210 138 238 143 258 C 145 268 141 282 137 302 L 190 334 L 243 302 C 239 282 235 268 237 258 C 242 238 246 210 246 184 C 251 188 255 198 259 215 L 286 228 C 279 196 274 166 265 154 C 256 143 239 140 220 135 C 209 131 205 123 204 112 Z"
          fill="url(#b-skin-shade)" opacity="0.65"/>

        <!-- 锁骨凹窝、膝盖柔和线条 -->
        <path d="M 164 145 Q 190 153 216 145" fill="none" stroke="#c88d6b" stroke-width="1.3" opacity="0.55" stroke-linecap="round"/>
        <path d="M 152 418 Q 161 422 170 417 M 210 417 Q 219 422 228 418" fill="none" stroke="#c88d6b" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/>

        <!-- 双耳 -->
        <path d="M 153 72 C 144 71 143 89 153 90" fill="url(#b-skin)" stroke="#cf9876" stroke-width="1.4"/>
        <path d="M 150 77 C 147 78 147 84 150 85" fill="none" stroke="#c98e6d" stroke-width="1.1"/>
        <path d="M 227 72 C 236 71 237 89 227 90" fill="url(#b-skin)" stroke="#cf9876" stroke-width="1.4"/>
        <path d="M 230 77 C 233 78 233 84 230 85" fill="none" stroke="#c98e6d" stroke-width="1.1"/>

        <!-- 头部脸廓 -->
        <path d="M 154 68 C 154 41 170 30 190 30 C 210 30 226 41 226 68 C 226 93 212 114 190 114 C 168 114 154 93 154 68 Z"
          fill="url(#b-skin)" stroke="#cf9876" stroke-width="1.5"/>

        <!-- 柔和蓬松童趣发型与发丝高光 -->
        <path d="M 152 67 C 148 41 167 24 191 24 C 215 24 232 41 228 67 C 223 55 214 48 205 46 C 199 52 187 53 177 48 C 167 51 158 57 152 67 Z"
          fill="url(#b-hair)"/>
        <path d="M 166 37 Q 186 29 208 37" fill="none" stroke="#856352" stroke-width="2" stroke-linecap="round" opacity="0.5"/>

        <!-- 温柔五官（透视模式淡化，不喧宾夺主） -->
        <g opacity="${xrayMode ? '0.45' : '0.9'}">
          <path d="M 169 69 Q 175 66 181 69 M 199 69 Q 205 66 211 69" fill="none" stroke="#6a493b" stroke-width="1.5" stroke-linecap="round"/>
          <ellipse cx="175" cy="76" rx="3.4" ry="3.8" fill="#3a2822"/>
          <circle cx="176.2" cy="74.8" r="1.2" fill="#fff"/>
          <ellipse cx="205" cy="76" rx="3.4" ry="3.8" fill="#3a2822"/>
          <circle cx="206.2" cy="74.8" r="1.2" fill="#fff"/>
          <ellipse cx="166" cy="85" rx="5.5" ry="2.8" fill="#f19588" opacity="0.34"/>
          <ellipse cx="214" cy="85" rx="5.5" ry="2.8" fill="#f19588" opacity="0.34"/>
          <path d="M 189 82 Q 190 87 192 88" fill="none" stroke="#c88c6c" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M 182 96 Q 190 102 198 96" fill="none" stroke="#ba6d59" stroke-width="1.7" stroke-linecap="round"/>
        </g>

        <!-- 透视窗口柔和内衬（让内部器官层次如百科插画般清晰浮现） -->
        ${xrayMode ? '<path d="M 148 148 C 145 190 148 258 152 308 C 166 322 214 322 228 308 C 232 258 235 190 232 148 C 216 140 164 140 148 148 Z" fill="#fff8f2" opacity="0.42"/>' : ''}
      </g>
    `;
  }

  // ==================== 八大系统高精解剖图层 ====================
  function layerSkeletal() {
    let ribs = '';
    const ribYs = [154, 165, 176, 187, 198, 209, 219];
    const ribWs = [34, 42, 46, 48, 46, 41, 33];
    ribYs.forEach((y, i) => {
      const w = ribWs[i];
      const drop = i > 4 ? 10 : 7;
      ribs += `
        <path d="M 185 ${y} C ${185 - w * 0.65} ${y - 3} ${190 - w} ${y + 5} ${190 - w + 4} ${y + drop + 4} C ${190 - w * 0.55} ${y + drop + 6} ${184} ${y + drop - 1} 186 ${y + drop - 1}"
          fill="none" stroke="url(#b-bone)" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M 195 ${y} C ${195 + w * 0.65} ${y - 3} ${190 + w} ${y + 5} ${190 + w - 4} ${y + drop + 4} C ${190 + w * 0.55} ${y + drop + 6} ${196} ${y + drop - 1} 194 ${y + drop - 1}"
          fill="none" stroke="url(#b-bone)" stroke-width="4.2" stroke-linecap="round"/>
      `;
    });
    let verts = '';
    for (let i = 0; i < 15; i++) {
      const y = 122 + i * 11.2;
      verts += `<rect x="184" y="${y}" width="12" height="8" rx="3.2" fill="url(#b-bone)" stroke="#bfa98b" stroke-width="0.9"/>`;
    }
    return `<g class="sys-layer" data-layer="skeletal" filter="url(#b-soft-shadow)">
      <!-- 颅骨与下颌 -->
      <path d="M 162 66 C 162 42 174 34 190 34 C 206 34 218 42 218 66 C 218 82 212 91 206 96 L 203 107 C 198 111 182 111 177 107 L 174 96 C 168 91 162 82 162 66 Z"
        fill="url(#b-bone)" stroke="#bca587" stroke-width="1.4"/>
      <ellipse cx="177" cy="74" rx="7.5" ry="6.2" fill="#7c6c5a" opacity="0.52"/>
      <ellipse cx="203" cy="74" rx="7.5" ry="6.2" fill="#7c6c5a" opacity="0.52"/>
      <path d="M 188 86 L 190 80 L 192 86 Z" fill="#7c6c5a" opacity="0.55"/>
      <path d="M 179 98 Q 190 101 201 98 M 183 96 L 183 101 M 188 97 L 188 102 M 192 97 L 192 102 M 197 96 L 197 101"
        stroke="#9a856b" stroke-width="1.1" fill="none"/>

      <!-- 脊柱 -->
      ${verts}

      <!-- 锁骨（优雅 S 弧） -->
      <path d="M 186 146 C 168 140 144 143 126 151 M 194 146 C 212 140 236 143 254 151"
        fill="none" stroke="url(#b-bone)" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M 186 146 C 168 140 144 143 126 151 M 194 146 C 212 140 236 143 254 151"
        fill="none" stroke="#bca587" stroke-width="0.9" stroke-linecap="round"/>

      <!-- 肋骨笼与胸骨 -->
      <g stroke="#bfa88a" stroke-width="0.8">${ribs}</g>
      <path d="M 185 147 L 195 147 L 194 198 L 190 208 L 186 198 Z" fill="url(#b-bone)" stroke="#bfa88a" stroke-width="1.1"/>

      <!-- 蝴蝶形骨盆（髂骨 + 骶骨 + 闭孔） -->
      <path d="M 150 286 C 142 296 144 318 158 328 C 170 335 182 332 190 326 C 198 332 210 335 222 328 C 236 318 238 296 230 286 C 218 282 204 289 190 289 C 176 289 162 282 150 286 Z"
        fill="url(#b-bone)" stroke="#bca587" stroke-width="1.4"/>
      <ellipse cx="171" cy="316" rx="8.5" ry="6.2" fill="#efe2d0" stroke="#bfa88a" stroke-width="1"/>
      <ellipse cx="209" cy="316" rx="8.5" ry="6.2" fill="#efe2d0" stroke="#bfa88a" stroke-width="1"/>

      <!-- 双臂：肱骨、尺骨、桡骨 -->
      <g stroke="url(#b-bone)" stroke-linecap="round">
        <path d="M 124 155 L 106 230" stroke-width="7.5"/>
        <path d="M 103 236 L 87 302" stroke-width="4.2"/>
        <path d="M 109 237 L 94 302" stroke-width="3.6"/>
        <path d="M 256 155 L 274 230" stroke-width="7.5"/>
        <path d="M 277 236 L 293 302" stroke-width="4.2"/>
        <path d="M 271 237 L 286 302" stroke-width="3.6"/>
      </g>
      <circle cx="124" cy="155" r="5.5" fill="url(#b-bone)" stroke="#bca587" stroke-width="1"/>
      <circle cx="256" cy="155" r="5.5" fill="url(#b-bone)" stroke="#bca587" stroke-width="1"/>

      <!-- 双腿：股骨（带股骨颈）、髌骨、胫骨与腓骨 -->
      <g stroke="url(#b-bone)" stroke-linecap="round">
        <path d="M 164 316 L 156 326 L 160 412" stroke-width="9.5"/>
        <path d="M 216 316 L 224 326 L 220 412" stroke-width="9.5"/>
        <path d="M 159 426 L 160 506" stroke-width="6.8"/>
        <path d="M 151 430 L 153 503" stroke-width="3.2"/>
        <path d="M 221 426 L 220 506" stroke-width="6.8"/>
        <path d="M 229 430 L 227 503" stroke-width="3.2"/>
      </g>
      <ellipse cx="160" cy="419" rx="6.5" ry="5.5" fill="url(#b-bone)" stroke="#bca587" stroke-width="1.2"/>
      <ellipse cx="220" cy="419" rx="6.5" ry="5.5" fill="url(#b-bone)" stroke="#bca587" stroke-width="1.2"/>
    </g>`;
  }

  function layerMuscular() {
    return `<g class="sys-layer" data-layer="muscular" filter="url(#b-soft-shadow)">
      <!-- 胸大肌（带扇形肌纤维纹理） -->
      <path d="M 188 153 C 170 151 147 155 138 172 C 136 188 148 197 166 198 C 178 198 186 193 188 185 Z" fill="url(#b-muscle)" opacity="0.9"/>
      <path d="M 192 153 C 210 151 233 155 242 172 C 244 188 232 197 214 198 C 202 198 194 193 192 185 Z" fill="url(#b-muscle)" opacity="0.9"/>
      <path d="M 185 162 Q 162 164 144 174 M 185 172 Q 163 175 144 183 M 185 182 Q 166 186 150 191
               M 195 162 Q 218 164 236 174 M 195 172 Q 217 175 236 183 M 195 182 Q 214 186 230 191"
        stroke="#ffd6ce" stroke-width="1" opacity="0.45" fill="none"/>

      <!-- 三角肌与肱二头肌 -->
      <path d="M 134 150 C 118 152 108 166 112 185 C 122 187 132 178 136 165 Z" fill="url(#b-muscle)"/>
      <path d="M 246 150 C 262 152 272 166 268 185 C 258 187 248 178 244 165 Z" fill="url(#b-muscle)"/>
      <path d="M 114 184 C 103 194 98 214 103 230 C 112 230 120 216 123 198 Z" fill="url(#b-muscle)" opacity="0.92"/>
      <path d="M 266 184 C 277 194 282 214 277 230 C 268 230 260 216 257 198 Z" fill="url(#b-muscle)" opacity="0.92"/>

      <!-- 腹直肌（六块肌节 + 白线）与腹外斜肌 -->
      <g fill="url(#b-muscle)" opacity="0.88" stroke="#f8c8be" stroke-width="0.9">
        <rect x="171" y="206" width="16" height="22" rx="6"/>
        <rect x="193" y="206" width="16" height="22" rx="6"/>
        <rect x="171" y="232" width="16" height="23" rx="6"/>
        <rect x="193" y="232" width="16" height="23" rx="6"/>
        <rect x="173" y="259" width="14" height="26" rx="6"/>
        <rect x="193" y="259" width="14" height="26" rx="6"/>
      </g>
      <path d="M 146 212 C 154 228 158 256 164 282 L 169 278 C 166 254 165 230 165 212 Z" fill="url(#b-muscle)" opacity="0.72"/>
      <path d="M 234 212 C 226 228 222 256 216 282 L 211 278 C 214 254 215 230 215 212 Z" fill="url(#b-muscle)" opacity="0.72"/>

      <!-- 股四头肌与小腿肌 -->
      <path d="M 146 322 C 140 352 145 390 158 412 C 171 394 178 358 176 326 Z" fill="url(#b-muscle)" opacity="0.86"/>
      <path d="M 234 322 C 240 352 235 390 222 412 C 209 394 202 358 204 326 Z" fill="url(#b-muscle)" opacity="0.86"/>
      <path d="M 150 434 C 145 456 149 480 158 496 C 167 480 171 456 166 434 Z" fill="url(#b-muscle)" opacity="0.76"/>
      <path d="M 230 434 C 235 456 231 480 222 496 C 213 480 209 456 214 434 Z" fill="url(#b-muscle)" opacity="0.76"/>
      <!-- 肌纤维高光 -->
      <path d="M 156 336 Q 154 368 159 402 M 224 336 Q 226 368 221 402" stroke="#ffd8d0" stroke-width="1.2" opacity="0.48" fill="none"/>
    </g>`;
  }

  function layerCirculatory() {
    return `<g class="sys-layer" data-layer="circulatory">
      <!-- 静脉分支树（蓝紫） -->
      <g fill="none" stroke="#3c7be0" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
        <path d="M 183 180 L 183 128 C 183 108 178 90 174 74" stroke-width="3.2"/>
        <path d="M 183 144 C 156 144 134 152 122 174 C 110 200 100 248 89 298" stroke-width="2.7"/>
        <path d="M 183 144 C 218 144 246 154 259 178 C 272 206 282 252 292 298" stroke-width="2.5"/>
        <path d="M 183 212 L 183 292 C 172 316 160 356 157 412 L 156 502" stroke-width="3.4"/>
        <path d="M 183 292 C 198 318 214 358 217 412 L 218 502" stroke-width="3.2"/>
        <!-- 细小毛细分支 -->
        <path d="M 164 352 L 148 378 M 214 352 L 230 378 M 114 212 L 101 228 M 266 212 L 279 228" stroke-width="1.3" opacity="0.7"/>
      </g>

      <!-- 动脉分支树（鲜红） -->
      <g fill="none" stroke="#e03a44" stroke-linecap="round" stroke-linejoin="round" opacity="0.92">
        <path d="M 196 174 C 196 156 205 152 205 168 L 194 294" stroke-width="4.2"/>
        <path d="M 196 162 L 196 124 C 196 106 202 88 206 72" stroke-width="3.2"/>
        <path d="M 192 152 C 162 150 136 158 124 182 C 113 208 103 252 93 300" stroke-width="2.8"/>
        <path d="M 204 152 C 232 152 252 162 263 186 C 274 212 283 254 295 300" stroke-width="2.8"/>
        <path d="M 194 294 C 180 318 166 356 163 414 L 162 504" stroke-width="3.5"/>
        <path d="M 194 294 C 208 318 221 356 224 414 L 225 504" stroke-width="3.5"/>
      </g>

      <!-- 动脉流光脉冲 -->
      <g fill="none" stroke="#ffd2a8" stroke-width="1.8" stroke-linecap="round" opacity="0.82">
        <path class="vessel-pulse" d="M 196 174 L 194 294 C 180 318 166 356 163 414 L 162 496"/>
        <path class="vessel-pulse" d="M 194 294 C 208 318 221 356 224 414 L 225 496"/>
        <path class="vessel-pulse" d="M 192 152 C 162 150 136 158 124 182 C 113 208 103 252 93 296"/>
      </g>

      <!-- 立体解剖心脏（含主动脉弓三分支、肺动脉、上腔静脉与冠状血管） -->
      <g class="anim-heart" filter="url(#b-soft-shadow)">
        <!-- 上腔静脉与肺动脉 -->
        <path d="M 183 170 L 183 188" stroke="#3b7ae0" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M 192 174 C 194 162 204 159 211 167" fill="none" stroke="#e03a44" stroke-width="6.2" stroke-linecap="round"/>
        <path d="M 196 163 L 195 155 M 201 161 L 201 153 M 206 162 L 208 155" stroke="#e03a44" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M 188 182 C 194 176 206 176 213 182" fill="none" stroke="#538be8" stroke-width="4.5" stroke-linecap="round"/>
        <!-- 心室主体（向左下方微倾） -->
        <path d="M 186 184 C 179 194 182 211 196 220 C 205 225 213 224 217 217 C 224 205 223 186 212 180 C 203 176 193 179 186 184 Z"
          fill="url(#b-heart)" stroke="#7a1520" stroke-width="1.3"/>
        <!-- 心肌高光与冠状动脉 -->
        <ellipse cx="195" cy="193" rx="5.5" ry="9" transform="rotate(-18 195 193)" fill="#ff9ea4" opacity="0.38"/>
        <path d="M 196 186 C 198 196 204 206 209 215 M 199 197 L 191 206 M 203 203 L 213 206"
          fill="none" stroke="#ffbec4" stroke-width="1.3" opacity="0.82" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  function layerRespiratory() {
    let rings = '';
    for (let i = 0; i < 8; i++) {
      const y = 124 + i * 5.2;
      rings += `<path d="M 184.5 ${y} Q 190 ${y + 1.8} 195.5 ${y}" fill="none" stroke="#e9f4fb" stroke-width="2" stroke-linecap="round"/>`;
    }
    return `<g class="sys-layer" data-layer="respiratory" filter="url(#b-soft-shadow)">
      <!-- 鼻咽通道与带软骨环的气管 -->
      <path d="M 190 84 Q 195 96 190 118" fill="none" stroke="#8ec8e8" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
      <rect x="184" y="118" width="12" height="48" rx="5" fill="#72b7de" stroke="#478cb5" stroke-width="1.2"/>
      ${rings}

      <!-- 呼吸起伏双肺（右肺三叶、左肺二叶带心切迹） -->
      <g class="anim-lung">
        <!-- 右肺（画面左侧，三叶） -->
        <path d="M 181 158 C 166 154 148 168 144 192 C 141 212 146 226 160 227 C 173 227 183 220 184 206 L 184 166 Z"
          fill="url(#b-lung-r)" stroke="#b8526a" stroke-width="1.3"/>
        <!-- 右肺叶裂 -->
        <path d="M 146 191 Q 165 190 183 195 M 151 212 Q 168 205 182 197" fill="none" stroke="#b8526a" stroke-width="1" opacity="0.48"/>
        <!-- 左肺（画面右侧，二叶 + 真实心切迹） -->
        <path d="M 199 158 C 214 154 232 168 236 192 C 239 212 234 226 220 227 C 211 227 205 223 203 215 C 211 208 212 194 202 186 C 197 182 196 172 196 166 Z"
          fill="url(#b-lung-l)" stroke="#b8526a" stroke-width="1.3"/>
        <path d="M 234 196 Q 218 198 204 208" fill="none" stroke="#b8526a" stroke-width="1" opacity="0.48"/>

        <!-- 肺内多级支气管树 -->
        <g fill="none" stroke="#fff4f6" stroke-linecap="round" opacity="0.82">
          <path d="M 190 162 L 172 174 L 158 184 M 172 174 L 166 198 L 154 212 M 166 198 L 174 214 M 158 184 L 152 174" stroke-width="2.1"/>
          <path d="M 190 162 L 208 174 L 222 184 M 208 174 L 218 198 L 228 212 M 218 198 L 212 214 M 222 184 L 228 174" stroke-width="2.1"/>
        </g>
      </g>

      <!-- 穹顶肌肉膈肌 -->
      <path d="M 143 231 C 158 219 175 219 190 225 C 205 219 222 219 237 231 C 224 238 208 232 190 235 C 172 232 156 238 143 231 Z"
        fill="#d8685c" stroke="#9e3b33" stroke-width="1.2"/>
    </g>`;
  }

  function layerDigestive() {
    return `<g class="sys-layer" data-layer="digestive" filter="url(#b-soft-shadow)">
      <!-- 口腔与弯曲食道 -->
      <ellipse cx="190" cy="99" rx="10" ry="5.5" fill="#e87a7a" stroke="#b34a4a" stroke-width="1.1"/>
      <path d="M 190 104 C 190 132 191 174 196 226" fill="none" stroke="#e4947a" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M 190 104 C 190 132 191 174 196 226" fill="none" stroke="#ffd2c2" stroke-width="2" stroke-linecap="round" opacity="0.55"/>

      <!-- 肝脏（红褐色两叶）+ 翠绿胆囊 -->
      <path d="M 149 232 C 156 222 182 224 197 234 C 194 244 182 251 168 256 C 155 260 146 250 149 232 Z"
        fill="url(#b-liver)" stroke="#5c1e18" stroke-width="1.2"/>
      <ellipse cx="174" cy="254" rx="5.5" ry="3.8" transform="rotate(-18 174 254)" fill="#38b87c" stroke="#1e754d" stroke-width="1"/>

      <!-- J 形胃（带柔和胃黏膜皱襞） -->
      <path d="M 196 226 C 206 224 222 232 224 248 C 226 264 212 274 196 269 C 188 266 186 258 192 252 C 198 247 195 236 196 226 Z"
        fill="url(#b-stomach)" stroke="#a85c1a" stroke-width="1.3"/>
      <path d="M 203 236 Q 214 244 213 256 M 198 248 Q 207 255 204 263" fill="none" stroke="#fff2d6" stroke-width="1.3" opacity="0.6" stroke-linecap="round"/>

      <!-- 大肠外框（升/横/降/乙状结肠 + 真实结肠袋节段） -->
      <path d="M 157 316 C 152 302 153 282 158 272 C 170 266 210 266 222 272 C 228 282 227 302 220 315 C 213 324 196 322 192 332"
        fill="none" stroke="#c98055" stroke-width="13.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 157 316 C 152 302 153 282 158 272 C 170 266 210 266 222 272 C 228 282 227 302 220 315 C 213 324 196 322 192 332"
        fill="none" stroke="#e9a97f" stroke-width="8.5" stroke-dasharray="6 4" stroke-linecap="round"/>

      <!-- 盘曲小肠 -->
      <path d="M 192 270 C 174 274 168 284 186 286 C 206 288 212 296 188 298 C 168 300 170 309 190 310 C 208 311 206 319 188 319"
        fill="none" stroke="#e89a74" stroke-width="7.8" stroke-linecap="round"/>
      <path d="M 192 270 C 174 274 168 284 186 286 C 206 288 212 296 188 298 C 168 300 170 309 190 310 C 208 311 206 319 188 319"
        fill="none" stroke="#ffd8c4" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
    </g>`;
  }

  function layerNervous() {
    return `<g class="sys-layer" data-layer="nervous">
      <!-- 折叠大脑半球（含沟回）与小脑 -->
      <g filter="url(#b-soft-shadow)">
        <path d="M 164 62 C 164 43 176 36 190 38 C 204 36 216 43 216 62 C 216 74 207 80 198 79 C 194 79 191 77 190 74 C 189 77 186 79 182 79 C 173 80 164 74 164 62 Z"
          fill="url(#b-brain)" stroke="#73399b" stroke-width="1.3"/>
        <!-- 大脑沟回纹理 -->
        <path d="M 190 39 L 190 73
                 M 171 54 C 176 49 184 52 186 58 M 169 65 C 176 62 183 66 186 71
                 M 209 54 C 204 49 196 52 194 58 M 211 65 C 204 62 197 66 194 71
                 M 176 45 Q 182 47 185 44 M 204 45 Q 198 47 195 44"
          fill="none" stroke="#6c3096" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
        <!-- 小脑与脑干 -->
        <ellipse cx="182" cy="81" rx="7" ry="4.5" fill="#b479d6" stroke="#73399b" stroke-width="1"/>
        <ellipse cx="198" cy="81" rx="7" ry="4.5" fill="#b479d6" stroke="#73399b" stroke-width="1"/>
      </g>

      <!-- 脊髓与放射状神经树（臂丛、肋间、坐骨神经） -->
      <path d="M 190 83 L 190 278" stroke="#8e4bc4" stroke-width="5" stroke-linecap="round"/>
      <g fill="none" stroke="#a664db" stroke-width="2.1" stroke-linecap="round" opacity="0.9">
        <path d="M 190 144 C 160 148 134 156 120 184 C 108 214 98 258 88 304"/>
        <path d="M 190 144 C 220 148 246 156 260 184 C 272 214 282 258 292 304"/>
        <path d="M 190 174 L 154 186 M 190 174 L 226 186 M 190 202 L 152 214 M 190 202 L 228 214 M 190 232 L 156 244 M 190 232 L 224 244"/>
        <path d="M 190 274 C 174 304 164 352 161 416 L 160 500"/>
        <path d="M 190 274 C 206 304 216 352 219 416 L 220 500"/>
      </g>
      <!-- 神经电信号流光 -->
      <g fill="none" stroke="#fff3a8" stroke-width="2" stroke-linecap="round" filter="url(#b-glow)">
        <path class="nerve-pulse" d="M 190 84 L 190 274 C 174 304 164 352 161 416 L 160 492"/>
        <path class="nerve-pulse" d="M 190 144 C 220 148 246 156 260 184 C 272 214 282 258 290 298"/>
      </g>
    </g>`;
  }

  function layerSensory() {
    return `<g class="sys-layer" data-layer="sensory">
      <!-- 温暖触觉皮肤保护光晕 -->
      <path d="M 115 154 C 101 196 92 252 78 304 M 265 154 C 279 196 288 252 302 304 M 137 302 C 141 372 146 446 148 498 M 243 302 C 239 372 234 446 232 498"
        fill="none" stroke="#f09b43" stroke-width="4" stroke-dasharray="6 6" opacity="0.6" stroke-linecap="round"/>

      <!-- 立体眼睛特写标记 -->
      <g filter="url(#b-glow)">
        <ellipse cx="175" cy="76" rx="8.5" ry="5.5" fill="#fff" stroke="#d97b29" stroke-width="1.5"/>
        <circle cx="175" cy="76" r="3.8" fill="#4f8cc9"/>
        <circle cx="175" cy="76" r="2" fill="#1e2430"/>
        <circle cx="176.5" cy="74.5" r="1.1" fill="#fff"/>
        <ellipse cx="205" cy="76" rx="8.5" ry="5.5" fill="#fff" stroke="#d97b29" stroke-width="1.5"/>
        <circle cx="205" cy="76" r="3.8" fill="#4f8cc9"/>
        <circle cx="205" cy="76" r="2" fill="#1e2430"/>
        <circle cx="206.5" cy="74.5" r="1.1" fill="#fff"/>
      </g>

      <!-- 外耳与耳蜗螺旋 -->
      <circle cx="147" cy="80" r="8.5" fill="#fff4e3" stroke="#d97b29" stroke-width="1.5" opacity="0.95"/>
      <path d="M 149 77 C 144 76 143 83 147 84 C 150 84 150 80 147 80" fill="none" stroke="#c76418" stroke-width="1.6" stroke-linecap="round"/>

      <!-- 舌头味蕾区与皮肤触觉感受器光点 -->
      <ellipse cx="190" cy="99" rx="7.5" ry="4" fill="#ff7b89" stroke="#c44150" stroke-width="1.1"/>
      <g fill="#ffae42" stroke="#fff" stroke-width="1">
        <circle cx="278" cy="212" r="4"/>
        <circle cx="283" cy="232" r="3.5"/>
        <circle cx="274" cy="250" r="3.5"/>
      </g>
    </g>`;
  }

  function layerImmune() {
    const nodes = [
      [176, 122], [204, 122], [174, 136], [206, 136],
      [142, 166], [136, 180], [238, 166], [244, 180],
      [190, 224], [190, 256], [168, 304], [212, 304]
    ];
    return `<g class="sys-layer" data-layer="immune">
      <!-- 翠绿淋巴管网 -->
      <g fill="none" stroke="#31b580" stroke-width="2.1" stroke-linecap="round" opacity="0.82">
        <path d="M 176 122 L 174 138 L 190 156 L 206 138 L 204 122"/>
        <path d="M 190 156 L 190 278 L 168 304 L 162 372 M 190 278 L 212 304 L 218 372"/>
        <path d="M 190 156 L 142 166 L 116 218 M 190 156 L 238 166 L 264 218"/>
      </g>
      <!-- 扁桃体与双叶胸腺 -->
      <circle cx="182" cy="106" r="3.8" fill="url(#b-immune)" stroke="#176e4b" stroke-width="0.9"/>
      <circle cx="198" cy="106" r="3.8" fill="url(#b-immune)" stroke="#176e4b" stroke-width="0.9"/>
      <path d="M 183 148 C 180 156 184 166 190 163 C 196 166 200 156 197 148 C 194 145 186 145 183 148 Z"
        fill="url(#b-immune)" stroke="#176e4b" stroke-width="1.2"/>
      <!-- 紫红色脾脏（胃左后方） -->
      <ellipse cx="222" cy="244" rx="8.5" ry="12.5" transform="rotate(16 222 244)" fill="#9c4276" stroke="#632248" stroke-width="1.2"/>
      <!-- 股骨红骨髓光柱 -->
      <path d="M 160 340 L 161 398" stroke="#f06277" stroke-width="5.5" stroke-linecap="round" opacity="0.78" filter="url(#b-glow)"/>
      <!-- 发光淋巴结集群 -->
      ${nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#63e0ab" stroke="#187851" stroke-width="1.2"/>`).join('')}
    </g>`;
  }

  const LAYERS = {
    skeletal: layerSkeletal,
    muscular: layerMuscular,
    circulatory: layerCirculatory,
    respiratory: layerRespiratory,
    digestive: layerDigestive,
    nervous: layerNervous,
    sensory: layerSensory,
    immune: layerImmune
  };

  // v4 儿童科普绘本解剖底图（已生成的 .webp 立即启用，其余 7 张补充后自动生效）
  const PLATE_FILES = {
    skeletal: './images/anatomy/sys-skeleton.webp',
    muscular: './images/anatomy/sys-muscle.webp',
    circulatory: './images/anatomy/sys-circulation.webp',
    respiratory: './images/anatomy/sys-respiratory.webp',
    digestive: './images/anatomy/sys-digestive.webp',
    nervous: './images/anatomy/sys-nervous.webp',
    sensory: './images/anatomy/sys-sensory.webp',
    immune: './images/anatomy/sys-immune.webp'
  };
  // 目前已就绪的绘本解剖底图集合
  const READY_PLATES = new Set(['skeletal', 'muscular', 'circulatory', 'respiratory', 'digestive', 'nervous', 'sensory', 'immune']);

  // 针对 3:4 绘本底图（380×506 坐标系）校准的器官热点坐标
  const PLATE_PINS = {
    skull: { x: 190, y: 34 },
    brain: { x: 190, y: 48 },
    eyes: { x: 175, y: 80 },
    ears: { x: 156, y: 86 },
    mouth: { x: 190, y: 108 },
    trachea: { x: 190, y: 110 },
    immune_nodes: { x: 204, y: 126 },
    spinal_cord: { x: 190, y: 152 },
    lungs: { x: 164, y: 156 },
    heart: { x: 200, y: 164 },
    ribs: { x: 168, y: 164 },
    biceps: { x: 128, y: 178 },
    spine: { x: 190, y: 194 },
    skin: { x: 258, y: 196 },
    diaphragm: { x: 190, y: 198 },
    liver: { x: 172, y: 214 },
    stomach: { x: 206, y: 218 },
    abs: { x: 190, y: 234 },
    vessels: { x: 156, y: 252 },
    large_intestine: { x: 216, y: 254 },
    small_intestine: { x: 190, y: 262 },
    femur: { x: 168, y: 328 }
  };

  function renderBodySVG(activeSystems, selectedOrganId, organs) {
    const order = ['skeletal', 'muscular', 'digestive', 'respiratory', 'circulatory', 'nervous', 'immune', 'sensory'];
    const activeList = order.filter(id => activeSystems.has(id));
    const allHavePlates = activeList.length > 0 && activeList.every(id => READY_PLATES.has(id));
    const visibleOrgans = organs.filter(o => activeSystems.has(o.system));

    if (allHavePlates) {
      const platesHtml = activeList.map((id, idx) =>
        `<img class="body-plate-img ${idx > 0 ? 'plate-blend' : ''}" src="${PLATE_FILES[id]}" alt="${id}" decoding="async">`
      ).join('');

      const pinsHtml = visibleOrgans.map(o => {
        const p = PLATE_PINS[o.id] || { x: 190, y: 200 };
        const sel = o.id === selectedOrganId;
        return `
          <g class="organ-pin ${sel ? 'sel' : ''}" data-organ="${o.id}" tabindex="0" role="button" aria-label="${o.name}">
            ${sel ? `<circle cx="${p.x}" cy="${p.y}" r="16" fill="#d94f3d" opacity="0.26"/>` : ''}
            <circle cx="${p.x}" cy="${p.y}" r="${sel ? 8.5 : 6.2}" fill="${sel ? '#d94f3d' : '#fffdf9'}" stroke="${sel ? '#fff' : '#d94f3d'}" stroke-width="${sel ? 2.6 : 2.2}"/>
            ${sel ? `<circle cx="${p.x}" cy="${p.y}" r="2.8" fill="#fff"/>` : ''}
          </g>
        `;
      }).join('');

      const cur = visibleOrgans.find(o => o.id === selectedOrganId);
      let callout = '';
      if (cur) {
        const p = PLATE_PINS[cur.id] || { x: 190, y: 200 };
        const goRight = p.x < 195;
        const bx = goRight ? Math.min(258, p.x + 26) : Math.max(12, p.x - 134);
        const by = Math.max(16, Math.min(468, p.y - 16));
        const bw = Math.min(114, Math.max(76, cur.name.length * 13 + 22));
        const lineX = goRight ? bx : bx + bw;
        callout = `
          <g class="organ-callout" pointer-events="none">
            <line x1="${p.x}" y1="${p.y}" x2="${lineX}" y2="${by + 14}" stroke="#d94f3d" stroke-width="1.8" stroke-dasharray="3 2"/>
            <rect x="${bx}" y="${by}" width="${bw}" height="28" rx="14" fill="#2c1d18" stroke="#fff7ee" stroke-width="1.5"/>
            <text x="${bx + bw / 2}" y="${by + 18}" text-anchor="middle" fill="#fff8f0" font-size="12" font-weight="700">${cur.name}</text>
          </g>
        `;
      }

      return `<div class="body-plate-wrap">
        ${platesHtml}
        <svg class="body-plate-overlay" viewBox="0 0 380 506" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="人体解剖透视交互层">
          ${pinsHtml}
          ${callout}
        </svg>
      </div>`;
    }

    const layersHtml = activeList.map(id => LAYERS[id]()).join('');

    const pinsHtml = visibleOrgans.map(o => {
      const p = ORGAN_PINS[o.id] || { x: 190, y: 200 };
      const sel = o.id === selectedOrganId;
      return `
        <g class="organ-pin ${sel ? 'sel' : ''}" data-organ="${o.id}" tabindex="0" role="button" aria-label="${o.name}">
          ${sel ? `<circle cx="${p.x}" cy="${p.y}" r="14.5" fill="#d94f3d" opacity="0.22"/>` : ''}
          <circle cx="${p.x}" cy="${p.y}" r="${sel ? 8.2 : 5.8}" fill="${sel ? '#d94f3d' : '#fffdf9'}" stroke="${sel ? '#fff' : '#d94f3d'}" stroke-width="${sel ? 2.6 : 2.1}"/>
          ${sel ? `<circle cx="${p.x}" cy="${p.y}" r="2.8" fill="#fff"/>` : ''}
        </g>
      `;
    }).join('');

    // 选中器官悬浮标注气泡（带引线，防越界）
    const cur = visibleOrgans.find(o => o.id === selectedOrganId);
    let callout = '';
    if (cur) {
      const p = ORGAN_PINS[cur.id] || { x: 190, y: 200 };
      const onLeft = p.x > 200;
      const bx = onLeft ? Math.max(12, p.x - 118) : Math.min(266, p.x + 26);
      const by = Math.max(14, Math.min(510, p.y - 16));
      const lx = onLeft ? bx + 98 : bx;
      callout = `
        <g pointer-events="none">
          <line x1="${p.x}" y1="${p.y}" x2="${lx}" y2="${by + 14}" stroke="#d94f3d" stroke-width="1.6" stroke-dasharray="3 2.5"/>
          <rect x="${bx}" y="${by}" width="98" height="28" rx="14" fill="#2b201b" opacity="0.93"/>
          <text x="${bx + 49}" y="${by + 18.5}" text-anchor="middle" fill="#fffdf9" font-size="12.5" font-weight="700">${cur.name}</text>
        </g>
      `;
    }

    return `<svg class="body-svg" viewBox="0 0 380 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="人体八大系统解剖透视图">
      ${bodyDefs()}
      ${bodySilhouette(true)}
      ${layersHtml}
      ${pinsHtml}
      ${callout}
    </svg>`;
  }

  function renderDoctorSVG(organs, pickedId, correctId, answered) {
    const pins = organs.map(o => {
      const p = ORGAN_PINS[o.id] || { x: 190, y: 200 };
      let fill = '#fffdf9', stroke = '#c95c48', r = 6.8;
      if (answered) {
        if (o.id === correctId) { fill = '#279e65'; stroke = '#fff'; r = 10; }
        else if (o.id === pickedId) { fill = '#d94444'; stroke = '#fff'; r = 9; }
      }
      return `<g class="organ-pin" data-doc-organ="${o.id}" tabindex="0" role="button" aria-label="${o.name}">
        <circle cx="${p.x}" cy="${p.y}" r="${r + 5}" fill="transparent"/>
        <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        ${answered && o.id === correctId ? `<rect x="${Math.min(266, Math.max(12, p.x - 42))}" y="${p.y - 34}" width="84" height="22" rx="11" fill="#186a42"/><text x="${Math.min(308, Math.max(54, p.x))}" y="${p.y - 19}" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">${o.name}</text>` : ''}
      </g>`;
    }).join('');

    return `<svg class="doc-svg" viewBox="0 0 380 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小小医生找器官人体图">
      ${bodyDefs()}
      ${bodySilhouette(true)}
      <g opacity="0.32">${layerRespiratory()}${layerCirculatory()}${layerDigestive()}${layerNervous()}</g>
      ${pins}
    </svg>`;
  }

  // ==================== 10 种微距立体生物细胞矢量插画（零几何圆贴纸！） ====================
  const CELL_FILES = {
    rbc: './images/cells/cell-rbc.webp',
    platelet: './images/cells/cell-platelet.webp',
    neuron: './images/cells/cell-neuron.webp',
    neutrophil: './images/cells/cell-neutrophil.webp',
    macrophage: './images/cells/cell-macrophage.webp',
    helper_t: './images/cells/cell-helper-t.webp',
    killer_t: './images/cells/cell-killer-t.webp',
    b_cell: './images/cells/cell-bcell.webp',
    memory_cell: './images/cells/cell-memory.webp',
    eosinophil: './images/cells/cell-eosinophil.webp'
  };

  function renderCellSVG(cellId) {
    if (CELL_FILES[cellId]) {
      return `<img class="cell-portrait-img" src="${CELL_FILES[cellId]}" alt="${cellId}" decoding="async">`;
    }
    const uid = cellId + '_' + Math.floor(Math.random() * 1e5);
    const wrap = (inner) => `<svg class="cell-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

    switch (cellId) {
      case 'rbc':
        // 3D 倾斜双凹圆盘红细胞 + 发光氧气泡
        return wrap(`<defs>
          <radialGradient id="rbc1_${uid}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ff8a8a"/><stop offset="52%" stop-color="#dc2838"/><stop offset="100%" stop-color="#7c0c19"/>
          </radialGradient>
          <radialGradient id="rbc2_${uid}" cx="55%" cy="55%" r="55%">
            <stop offset="0%" stop-color="#700916"/><stop offset="70%" stop-color="#b51c2c"/><stop offset="100%" stop-color="#ea4d59"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="100" rx="34" ry="7" fill="#7c1622" opacity="0.16"/>
        <g transform="rotate(-14 60 60)">
          <ellipse cx="60" cy="60" rx="44" ry="33" fill="url(#rbc1_${uid})" stroke="#8e1220" stroke-width="1.5"/>
          <ellipse cx="60" cy="61" rx="23" ry="15" fill="url(#rbc2_${uid})"/>
          <path d="M 28 45 C 38 33 62 30 82 37" fill="none" stroke="#ffd2d6" stroke-width="4.5" stroke-linecap="round" opacity="0.58"/>
          <path d="M 42 78 C 56 85 76 83 89 72" fill="none" stroke="#ff9aa2" stroke-width="2.2" stroke-linecap="round" opacity="0.4"/>
        </g>
        <circle cx="94" cy="28" r="10.5" fill="#46c9f5" stroke="#fff" stroke-width="2"/>
        <text x="94" y="31.5" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="900">O₂</text>`);

      case 'platelet':
        // 激活态星芒血小板 + 粘性纤维蛋白丝
        return wrap(`<defs>
          <radialGradient id="plt_${uid}" cx="38%" cy="34%" r="68%">
            <stop offset="0%" stop-color="#fff4b8"/><stop offset="52%" stop-color="#f5b83d"/><stop offset="100%" stop-color="#b86c0e"/>
          </radialGradient>
        </defs>
        <g stroke="#e8a832" stroke-width="1.5" stroke-dasharray="3 2.5" opacity="0.7">
          <path d="M 14 26 Q 60 44 106 24"/><path d="M 16 94 Q 60 76 104 96"/>
        </g>
        <path d="M 60 16 C 65 34 74 36 92 26 C 81 44 83 52 104 58 C 84 65 82 74 96 90 C 76 80 68 83 62 104 C 55 84 46 82 26 94 C 38 75 36 66 16 60 C 36 53 38 44 26 26 C 45 38 54 36 60 16 Z"
          fill="url(#plt_${uid})" stroke="#9c590a" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="54" cy="54" r="5" fill="#fff8d6" opacity="0.85"/>
        <circle cx="67" cy="63" r="4" fill="#d97b0c" opacity="0.65"/>
        <circle cx="63" cy="49" r="3" fill="#fff8d6" opacity="0.75"/>`);

      case 'neuron':
        // 发光紫罗兰胞体 + 树突 + 金色髓鞘轴突 + 突触电弧
        return wrap(`<defs>
          <radialGradient id="neu_${uid}" cx="40%" cy="38%" r="65%">
            <stop offset="0%" stop-color="#f0d6ff"/><stop offset="52%" stop-color="#9e58d8"/><stop offset="100%" stop-color="#4e2080"/>
          </radialGradient>
        </defs>
        <!-- 树突 -->
        <g fill="none" stroke="#8f4dc9" stroke-width="2.6" stroke-linecap="round">
          <path d="M 38 44 C 26 36 22 26 14 18 M 24 30 L 14 34"/>
          <path d="M 34 56 C 22 56 16 62 10 70 M 20 58 L 12 52"/>
          <path d="M 44 38 C 40 24 44 16 52 10"/>
          <path d="M 44 68 C 36 80 34 90 26 98"/>
        </g>
        <!-- 轴突与髓鞘节段 -->
        <path d="M 56 58 C 72 64 84 74 96 86" fill="none" stroke="#7d3eb8" stroke-width="3.2" stroke-linecap="round"/>
        <g stroke="#d4891a" stroke-width="1.2">
          <rect x="61" y="57" width="12" height="8" rx="4" transform="rotate(24 67 61)" fill="#ffd86b"/>
          <rect x="76" y="66" width="12" height="8" rx="4" transform="rotate(34 82 70)" fill="#ffd86b"/>
        </g>
        <!-- 突触末梢与电火花 -->
        <path d="M 94 84 L 106 80 M 94 84 L 104 94 M 94 84 L 92 98" stroke="#9e58d8" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="107" cy="80" r="3.5" fill="#46e6ff"/><circle cx="105" cy="95" r="3.5" fill="#46e6ff"/><circle cx="92" cy="99" r="3" fill="#46e6ff"/>
        <!-- 胞体与细胞核 -->
        <path d="M 45 34 C 57 32 64 42 62 56 C 60 68 48 73 38 68 C 28 62 29 45 36 38 C 39 35 42 34 45 34 Z"
          fill="url(#neu_${uid})" stroke="#4c1f7d" stroke-width="1.5"/>
        <circle cx="46" cy="52" r="8.5" fill="#3a1663" opacity="0.68"/>
        <circle cx="43.5" cy="49.5" r="2.8" fill="#fff" opacity="0.72"/>`);

      case 'neutrophil':
        // 皱褶半透明浅蓝白细胞 + 标志性四叶紫色细胞核
        return wrap(`<defs>
          <radialGradient id="ntr_${uid}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#cfeaff"/><stop offset="100%" stop-color="#7eb7e8"/>
          </radialGradient>
        </defs>
        <path d="M 58 14 C 74 12 88 20 96 34 C 106 46 106 64 98 78 C 92 94 76 105 58 104 C 40 105 24 94 18 78 C 12 62 15 42 26 28 C 34 18 46 15 58 14 Z"
          fill="url(#ntr_${uid})" stroke="#4e8bc4" stroke-width="2"/>
        <!-- 四叶核 + 染色质细丝 -->
        <path d="M 42 46 Q 58 40 72 46 M 72 46 Q 76 62 66 74 M 66 74 Q 50 78 40 68" fill="none" stroke="#4f3396" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="42" cy="46" rx="11" ry="9" transform="rotate(-18 42 46)" fill="#5c3ca8"/>
        <ellipse cx="73" cy="46" rx="11" ry="8.5" transform="rotate(20 73 46)" fill="#5c3ca8"/>
        <ellipse cx="67" cy="74" rx="10.5" ry="8.5" transform="rotate(-14 67 74)" fill="#5c3ca8"/>
        <ellipse cx="41" cy="69" rx="10" ry="8" transform="rotate(15 41 69)" fill="#5c3ca8"/>
        <!-- 细颗粒与膜高光 -->
        <g fill="#7e66c2" opacity="0.6"><circle cx="58" cy="58" r="2.4"/><circle cx="30" cy="58" r="2"/><circle cx="88" cy="60" r="2.2"/><circle cx="56" cy="88" r="2.2"/><circle cx="58" cy="30" r="2"/></g>
        <path d="M 32 32 Q 48 22 68 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="0.72"/>`);

      case 'macrophage':
        // 伸展伪足的翡翠大巨噬细胞 + 肾形核 + 吞噬泡
        return wrap(`<defs>
          <radialGradient id="mac_${uid}" cx="36%" cy="32%" r="70%">
            <stop offset="0%" stop-color="#c4ffe4"/><stop offset="52%" stop-color="#48c78e"/><stop offset="100%" stop-color="#17734c"/>
          </radialGradient>
        </defs>
        <path d="M 48 22 C 62 10 80 18 82 32 C 94 28 108 38 102 52 C 98 62 90 66 98 80 C 106 94 86 106 72 96 C 60 90 52 106 36 100 C 20 94 24 78 30 68 C 14 64 10 44 24 36 C 34 30 38 30 48 22 Z"
          fill="url(#mac_${uid})" stroke="#136642" stroke-width="1.8"/>
        <!-- 肾形细胞核 -->
        <path d="M 46 42 C 60 36 74 48 68 66 C 63 78 44 76 42 64 C 41 56 50 56 49 50 C 48 46 42 44 46 42 Z"
          fill="#115c3c" opacity="0.78"/>
        <!-- 吞噬泡与高光 -->
        <circle cx="80" cy="48" r="6" fill="#d6ffec" stroke="#1b7d53" stroke-width="1.2"/>
        <circle cx="78" cy="78" r="5" fill="#d6ffec" stroke="#1b7d53" stroke-width="1.2"/>
        <circle cx="32" cy="52" r="4.5" fill="#d6ffec" opacity="0.8"/>
        <path d="M 52 25 Q 66 20 75 28" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.65"/>`);

      case 'helper_t':
        // 辅助 T 细胞：翡翠金色指挥官 + TCR 受体天线 + 细胞因子光环
        return wrap(`<defs>
          <radialGradient id="ht_${uid}" cx="36%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#e3ffe9"/><stop offset="54%" stop-color="#36c284"/><stop offset="100%" stop-color="#147049"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="48" fill="none" stroke="#f5be3b" stroke-width="2" stroke-dasharray="5 5" opacity="0.75"/>
        <!-- 表面 TCR 受体 -->
        <g stroke="#e39d1b" stroke-width="2.4" stroke-linecap="round" fill="none">
          <path d="M 60 22 L 60 12 M 56 10 L 60 14 L 64 10"/>
          <path d="M 96 60 L 106 60 M 108 56 L 104 60 L 108 64"/>
          <path d="M 24 60 L 14 60 M 12 56 L 16 60 L 12 64"/>
          <path d="M 60 98 L 60 108 M 56 110 L 60 106 L 64 110"/>
        </g>
        <path d="M 60 22 C 81 21 98 37 98 60 C 99 82 82 98 60 98 C 38 99 22 82 22 60 C 21 38 39 23 60 22 Z"
          fill="url(#ht_${uid})" stroke="#126642" stroke-width="1.8"/>
        <circle cx="60" cy="62" r="23" fill="#135c3e" opacity="0.72"/>
        <circle cx="54" cy="55" r="7" fill="#6ae8ad" opacity="0.38"/>
        <path d="M 38 38 Q 52 28 70 31" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity="0.65"/>`);

      case 'killer_t':
        // 杀手 T 细胞：深钴蓝特种兵 + 发光青色穿孔素颗粒
        return wrap(`<defs>
          <radialGradient id="kt_${uid}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#c9e4ff"/><stop offset="52%" stop-color="#3572db"/><stop offset="100%" stop-color="#17357a"/>
          </radialGradient>
        </defs>
        <path d="M 58 18 C 79 17 98 30 101 52 C 104 74 90 98 64 101 C 40 104 20 88 18 64 C 16 40 34 19 58 18 Z"
          fill="url(#kt_${uid})" stroke="#142e6b" stroke-width="2"/>
        <!-- 偏心大核 -->
        <path d="M 48 36 C 64 34 76 46 74 64 C 72 78 56 84 44 76 C 34 68 34 40 48 36 Z" fill="#102559" opacity="0.78"/>
        <!-- 穿孔素/颗粒酶武器囊泡 -->
        <g fill="#5ef2ff" stroke="#fff" stroke-width="1">
          <circle cx="84" cy="46" r="5.5"/>
          <circle cx="88" cy="64" r="4.8"/>
          <circle cx="78" cy="78" r="5"/>
        </g>
        <path d="M 34 36 Q 48 24 68 26" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity="0.65"/>`);

      case 'b_cell':
        // B 细胞/浆细胞：暖金琥珀色 + 同心内质网 + 发射 3D Y 形抗体
        return wrap(`<defs>
          <radialGradient id="bc_${uid}" cx="36%" cy="32%" r="70%">
            <stop offset="0%" stop-color="#fff0c4"/><stop offset="54%" stop-color="#f0a235"/><stop offset="100%" stop-color="#a8560c"/>
          </radialGradient>
        </defs>
        <path d="M 56 22 C 78 22 96 38 95 60 C 94 82 76 98 54 96 C 32 94 18 78 20 56 C 22 34 38 22 56 22 Z"
          fill="url(#bc_${uid})" stroke="#8c4609" stroke-width="1.8"/>
        <!-- 同心内质网纹路 -->
        <path d="M 36 44 C 48 32 72 34 80 50 M 32 58 C 44 42 74 44 82 64 M 38 74 C 52 86 72 82 80 70"
          fill="none" stroke="#fff6db" stroke-width="2" opacity="0.62" stroke-linecap="round"/>
        <!-- 偏心细胞核 -->
        <circle cx="46" cy="58" r="16" fill="#7d3b07" opacity="0.76"/>
        <!-- 发射的 Y 形抗体 -->
        <g stroke="#d9532f" stroke-width="3" stroke-linecap="round" fill="none">
          <path d="M 96 30 L 104 22 M 104 22 L 102 13 M 104 22 L 113 24"/>
          <path d="M 98 84 L 106 90 M 106 90 L 114 86 M 106 90 L 105 99"/>
        </g>`);

      case 'memory_cell':
        // 记忆细胞：深靛紫 + 晶莹记忆星核与守护光环
        return wrap(`<defs>
          <radialGradient id="mc_${uid}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#e5dcff"/><stop offset="52%" stop-color="#6b5ce7"/><stop offset="100%" stop-color="#2e2082"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="60" rx="50" ry="26" transform="rotate(-24 60 60)" fill="none" stroke="#a79bff" stroke-width="1.8" opacity="0.7"/>
        <circle cx="60" cy="60" r="36" fill="url(#mc_${uid})" stroke="#281c70" stroke-width="2"/>
        <circle cx="60" cy="60" r="22" fill="#221763" opacity="0.72"/>
        <!-- 记忆星核 -->
        <path d="M 60 44 L 64.5 55.5 L 76 60 L 64.5 64.5 L 60 76 L 55.5 64.5 L 44 60 L 55.5 55.5 Z"
          fill="#fff3a3" stroke="#ffcf40" stroke-width="1.2"/>
        <path d="M 38 38 Q 52 28 70 31" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.65"/>`);

      case 'eosinophil':
      default:
        // 嗜酸性粒细胞：玫红立体膜 + 标志性双叶紫核 + 闪耀粉红细胞毒颗粒
        return wrap(`<defs>
          <radialGradient id="eo_${uid}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ffe0f0"/><stop offset="52%" stop-color="#ec5b9c"/><stop offset="100%" stop-color="#9c1e58"/>
          </radialGradient>
        </defs>
        <path d="M 58 16 C 78 15 96 28 100 48 C 105 70 92 94 70 100 C 46 106 24 94 18 72 C 12 48 30 18 58 16 Z"
          fill="url(#eo_${uid})" stroke="#8a184d" stroke-width="2"/>
        <!-- 标志性双叶紫核（细桥相连） -->
        <path d="M 46 56 Q 60 50 74 56" fill="none" stroke="#4c1b70" stroke-width="3.6" stroke-linecap="round"/>
        <ellipse cx="44" cy="58" rx="13" ry="15" transform="rotate(-14 44 58)" fill="#581d80"/>
        <ellipse cx="76" cy="58" rx="13" ry="15" transform="rotate(14 76 58)" fill="#581d80"/>
        <!-- 闪耀玫红嗜酸性颗粒 -->
        <g fill="#ff9ed0" stroke="#fff" stroke-width="0.9">
          <circle cx="38" cy="34" r="4.2"/><circle cx="58" cy="30" r="4.5"/><circle cx="80" cy="35" r="4"/>
          <circle cx="32" cy="78" r="4.2"/><circle cx="58" cy="86" r="4.6"/><circle cx="84" cy="80" r="4.2"/>
          <circle cx="60" cy="68" r="3.4"/><circle cx="90" cy="58" r="3.6"/>
        </g>
        <path d="M 35 32 Q 50 22 70 25" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity="0.65"/>`);
    }
  }

  // ==================== 人体比一比 6 组矢量信息图 ====================
  function renderComparisonSVG(cmpId) {
    const wrap = (inner) => `<svg class="cmp-svg" viewBox="0 0 260 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
    switch (cmpId) {
      case 'cmp_intestine':
        return wrap(`
          <rect x="24" y="16" width="54" height="66" rx="4" fill="#f0d9be" stroke="#b58d63" stroke-width="1.6"/>
          <rect x="34" y="26" width="12" height="14" rx="2" fill="#89c4e1"/><rect x="56" y="26" width="12" height="14" rx="2" fill="#89c4e1"/>
          <rect x="34" y="48" width="12" height="14" rx="2" fill="#89c4e1"/><rect x="56" y="48" width="12" height="14" rx="2" fill="#89c4e1"/>
          <text x="51" y="92" text-anchor="middle" font-size="10" fill="#705e54" font-weight="700">两层楼高 ≈ 6米</text>
          <path d="M 118 22 C 154 22 154 34 128 34 C 102 34 102 46 146 46 C 190 46 190 58 134 58 C 104 58 104 70 176 70 C 218 70 226 52 226 30"
            fill="none" stroke="#e28764" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M 118 22 C 154 22 154 34 128 34 C 102 34 102 46 146 46 C 190 46 190 58 134 58 C 104 58 104 70 176 70 C 218 70 226 52 226 30"
            fill="none" stroke="#ffd5c2" stroke-width="2" stroke-linecap="round"/>
          <text x="176" y="92" text-anchor="middle" font-size="10" fill="#d94f3d" font-weight="800">拉直的小肠 ≈ 6米</text>`);
      case 'cmp_bones':
        return wrap(`
          <rect x="24" y="20" width="90" height="52" rx="14" fill="#fff3e2" stroke="#e2be8a" stroke-width="1.5"/>
          <text x="69" y="48" text-anchor="middle" font-size="22" font-weight="900" fill="#d97a2b">300 块</text>
          <text x="69" y="64" text-anchor="middle" font-size="10.5" fill="#7c5b34" font-weight="700">新生小宝宝</text>
          <path d="M 122 46 L 138 46 M 133 41 L 139 46 L 133 51" stroke="#c96b4b" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <rect x="146" y="20" width="90" height="52" rx="14" fill="#eef6fb" stroke="#9ac5e0" stroke-width="1.5"/>
          <text x="191" y="48" text-anchor="middle" font-size="22" font-weight="900" fill="#2b7cb3">206 块</text>
          <text x="191" y="64" text-anchor="middle" font-size="10.5" fill="#3a5e78" font-weight="700">长合后的大人</text>`);
      case 'cmp_vessels':
        return wrap(`
          <circle cx="130" cy="48" r="28" fill="#46a3db" stroke="#246e9e" stroke-width="1.6"/>
          <path d="M 114 34 Q 124 28 134 38 Q 140 46 128 54 Q 118 52 114 34 Z M 138 50 Q 148 52 150 62 Q 142 68 136 60 Z" fill="#63c77a"/>
          <ellipse cx="130" cy="48" rx="64" ry="18" transform="rotate(-14 130 48)" fill="none" stroke="#e03a44" stroke-width="3"/>
          <ellipse cx="130" cy="48" rx="76" ry="24" transform="rotate(11 130 48)" fill="none" stroke="#3c7be0" stroke-width="2.2" stroke-dasharray="6 4"/>
          <text x="130" y="90" text-anchor="middle" font-size="10.5" fill="#d94f3d" font-weight="800">全身血管连起来 ≈ 绕地球 2.5 圈</text>`);
      case 'cmp_heart':
        return wrap(`
          <path d="M 78 68 C 78 68 48 50 48 33 C 48 23 56 17 65 17 C 71 17 76 21 78 26 C 80 21 85 17 91 17 C 100 17 108 23 108 33 C 108 50 78 68 78 68 Z" fill="#e03a44"/>
          <path d="M 122 46 L 138 46 L 146 28 L 156 64 L 166 36 L 174 46 L 222 46" fill="none" stroke="#d94f3d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="172" y="84" text-anchor="middle" font-size="11" fill="#705e54" font-weight="800">每天跳动约 100,000 次</text>`);
      case 'cmp_skin':
        return wrap(`
          <rect x="44" y="18" width="172" height="54" rx="14" fill="#ffe1c7" stroke="#d99a6c" stroke-width="1.8" stroke-dasharray="6 4"/>
          <path d="M 60 36 H 200 M 60 54 H 200" stroke="#e2a67a" stroke-width="1.2" opacity="0.6"/>
          <text x="130" y="51" text-anchor="middle" font-size="16" font-weight="900" fill="#a85622">约 1.5 ~ 2 平方米</text>
          <text x="130" y="88" text-anchor="middle" font-size="10.5" fill="#705e54" font-weight="700">身体面积最大的天然保护衣</text>`);
      default:
        return wrap(`
          <ellipse cx="86" cy="46" rx="34" ry="18" fill="#fff" stroke="#3c7be0" stroke-width="2.2"/>
          <circle cx="86" cy="46" r="11" fill="#4694db"/><circle cx="86" cy="46" r="5" fill="#1e2430"/><circle cx="90" cy="42" r="2.8" fill="#fff"/>
          <text x="184" y="44" text-anchor="middle" font-size="18" font-weight="900" fill="#2b7cb3">约 15,000 次</text>
          <text x="184" y="62" text-anchor="middle" font-size="11" fill="#705e54" font-weight="700">每天自动雨刷清洁眼球</text>`);
    }
  }

  return { renderBodySVG, renderDoctorSVG, renderCellSVG, renderComparisonSVG };
})();
