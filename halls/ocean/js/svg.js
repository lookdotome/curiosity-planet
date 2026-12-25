// 海洋馆内联矢量插画与图标
(function () {
  const ICONS = {
    dive: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a6 4 0 0 1 6-4h5a5 4 0 0 1 0 8h-5a6 4 0 0 1-6-4Z"/><path d="M10 10V7h3v3"/><circle cx="11" cy="14" r="1.5"/><circle cx="15" cy="14" r="1.5"/><path d="M2 12l2 2-2 2"/></svg>',
    tide: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0 2 1 2 1"/><path d="M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0 2 1 2 1"/><path d="M15.5 4.5a4 4 0 1 0 4 4 3.2 3.2 0 0 1-4-4Z"/></svg>',
    reef: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-7"/><path d="M12 13c0-4-3-6-5-7"/><path d="M12 13c0-4 3-6 5-7"/><path d="M9 17c-2-1-4-3-4-5"/><path d="M15 17c2-1 4-3 4-5"/><path d="M5 20h14"/></svg>',
    quiz: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.1-2.5 3.6"/><circle cx="12" cy="17.2" r=".8" fill="currentColor"/></svg>',
    volume: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>',
    stop: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    recycle: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19H4.8a2 2 0 0 1-1.7-3l1.1-1.9"/><path d="M11 19h8.2a2 2 0 0 0 1.7-3l-1.5-2.6"/><path d="M14 5.5 12.7 3.4a2 2 0 0 0-3.4 0L7.8 6"/><path d="m14 16-3 3 3 3"/><path d="m16.5 9.5 3 1-1-3"/><path d="m5.5 11.5 1-3-3 1"/></svg>',
    refresh: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>'
  };

  function creatureSvg(id) {
    switch (id) {
      case "coral":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#d9f7fa"/><path d="M12 78 Q60 68 108 78 L108 90 L12 90 Z" fill="#f7d89c"/><path d="M34 76 C34 55 24 44 26 30 M34 60 C42 52 46 42 44 32 M34 76 C44 64 52 58 50 48" stroke="#ff789c" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M76 76 C76 52 64 40 68 24 M76 56 C86 48 94 38 90 26 M76 76 C88 64 98 58 96 46" stroke="#ff8d7a" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="56" cy="30" r="6" fill="#ffd166"/><path d="M62 30 L70 25 L70 35 Z" fill="#ffd166"/><circle cx="54" cy="29" r="1.4" fill="#0f4552"/></svg>';
      case "whale":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#c7f0fa"/><path d="M22 52 C22 30 56 22 82 36 C92 42 98 50 106 42 C104 54 96 58 88 56 C78 66 36 68 22 52 Z" fill="#2c6ea8"/><path d="M26 54 C42 62 66 62 80 54 C68 64 38 66 26 54 Z" fill="#e6f7fc"/><path d="M46 54 C40 68 54 74 62 60" fill="#1e5385"/><circle cx="38" cy="44" r="2.6" fill="#fff"/><circle cx="38" cy="44" r="1.3" fill="#091733"/><path d="M46 22 C44 12 36 12 36 18 M46 22 C48 12 56 12 56 18" stroke="#7fe6e8" stroke-width="3" stroke-linecap="round" fill="none"/></svg>';
      case "squid":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#1c5c94"/><path d="M56 16 L76 34 L62 46 L42 30 Z" fill="#ff7c6e"/><ellipse cx="52" cy="44" rx="16" ry="12" fill="#ff9080"/><circle cx="46" cy="44" r="5" fill="#fff"/><circle cx="46" cy="44" r="2.5" fill="#091733"/><path d="M40 52 C28 60 22 72 18 78 M46 54 C38 66 34 76 30 82 M54 55 C52 68 50 76 48 82 M60 54 C66 66 76 74 88 76 M64 50 C76 58 88 60 100 58" stroke="#ff7c6e" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
      case "lanternfish":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#174c82"/><ellipse cx="56" cy="45" rx="28" ry="15" fill="#70b5e8"/><path d="M82 45 L102 32 L98 45 L102 58 Z" fill="#5094cc"/><circle cx="38" cy="42" r="5.5" fill="#fff"/><circle cx="37" cy="42" r="3" fill="#091733"/><circle cx="40" cy="54" r="2.5" fill="#6df9ff"/><circle cx="50" cy="56" r="2.5" fill="#6df9ff"/><circle cx="60" cy="56" r="2.5" fill="#6df9ff"/><circle cx="70" cy="54" r="2.5" fill="#6df9ff"/><circle cx="78" cy="50" r="2" fill="#6df9ff"/></svg>';
      case "anglerfish":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#103460"/><path d="M42 36 C36 14 20 18 22 30" stroke="#9ec5e6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="22" cy="31" r="7" fill="#6df9ff" opacity=".35"/><circle cx="22" cy="31" r="3.5" fill="#d9ffff"/><ellipse cx="64" cy="50" rx="28" ry="22" fill="#3a4c78"/><path d="M90 50 L108 38 L104 50 L108 62 Z" fill="#2c3a5e"/><path d="M38 56 Q52 66 64 56" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M42 57 L44 51 L48 58 M52 60 L54 53 L58 59" stroke="#fff" stroke-width="2" fill="none"/><circle cx="48" cy="42" r="4" fill="#ffd166"/><circle cx="47" cy="42" r="1.8" fill="#091733"/></svg>';
      case "spermwhale":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#123866"/><path d="M18 32 C18 24 58 24 76 36 C88 44 96 46 106 38 C104 50 96 54 88 52 C74 60 22 58 18 50 Z" fill="#4f6c94"/><path d="M18 50 L54 52" stroke="#123866" stroke-width="2.5"/><circle cx="42" cy="44" r="2.2" fill="#fff"/><path d="M12 42 C6 36 6 48 12 42 M8 34 C0 24 0 56 8 46" stroke="#6df9ff" stroke-width="2" fill="none" opacity=".7"/></svg>';
      case "dumbo":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#0d244a"/><ellipse cx="36" cy="34" rx="14" ry="8" transform="rotate(-24 36 34)" fill="#ff9ef5"/><ellipse cx="84" cy="34" rx="14" ry="8" transform="rotate(24 84 34)" fill="#ff9ef5"/><path d="M36 48 C36 22 84 22 84 48 C84 68 74 74 68 68 C64 74 56 74 52 68 C46 74 36 68 36 48 Z" fill="#ffb8f8"/><circle cx="50" cy="46" r="3.2" fill="#091733"/><circle cx="70" cy="46" r="3.2" fill="#091733"/><path d="M56 54 Q60 58 64 54" stroke="#091733" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
      case "vent":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#0b1d3d"/><circle cx="56" cy="24" r="10" fill="#526985" opacity=".45"/><circle cx="64" cy="14" r="12" fill="#526985" opacity=".32"/><path d="M40 86 L48 44 L68 44 L78 86 Z" fill="#3a4559"/><path d="M52 44 L56 32 L62 44 Z" fill="#ff7a59"/><path d="M26 86 L28 54 M34 86 L36 60 M84 86 L82 56 M92 86 L90 62" stroke="#fff2d6" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="52" r="4" fill="#ff5a6e"/><circle cx="36" cy="58" r="4" fill="#ff5a6e"/><circle cx="82" cy="54" r="4" fill="#ff5a6e"/><circle cx="90" cy="60" r="4" fill="#ff5a6e"/></svg>';
      case "snailfish":
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#091733"/><path d="M22 46 C22 28 52 26 70 38 C82 46 94 48 104 46 C94 54 80 56 68 58 C50 66 22 64 22 46 Z" fill="#ffd9ee" opacity=".88"/><circle cx="38" cy="43" r="3" fill="#091733"/><path d="M46 46 Q56 44 64 47" stroke="#ff9ef5" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="94" cy="26" r="2" fill="#6df9ff"/><circle cx="26" cy="24" r="1.5" fill="#6df9ff"/></svg>';
      default:
        return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#08132b"/><path d="M0 24 L38 80 L82 80 L120 24 L120 90 L0 90 Z" fill="#182b4d"/><path d="M46 46 h28 a10 10 0 0 1 0 18 h-28 a10 10 0 0 1 0-18 Z" fill="#ffd166"/><circle cx="54" cy="55" r="4" fill="#6df9ff"/><path d="M78 55 L106 46 L106 64 Z" fill="#6df9ff" opacity=".32"/></svg>';
    }
  }

  function symbiosisSvg(id) {
    switch (id) {
      case "clownfish":
        return '<svg viewBox="0 0 180 110" aria-hidden="true"><rect width="180" height="110" rx="16" fill="#d9f7fa"/><path d="M22 104 C22 64 34 44 38 30 M44 104 C44 60 54 42 58 28 M68 104 C68 62 78 46 86 34 M92 104 C92 66 106 50 114 38" stroke="#ff82a9" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="38" cy="28" r="5" fill="#ffd166"/><circle cx="58" cy="26" r="5" fill="#ffd166"/><circle cx="86" cy="32" r="5" fill="#ffd166"/><circle cx="114" cy="36" r="5" fill="#ffd166"/><ellipse cx="122" cy="64" rx="26" ry="15" fill="#ff7b29"/><path d="M146 64 L164 52 L160 64 L164 76 Z" fill="#ff7b29"/><path d="M114 50 V78 M130 51 V77" stroke="#fff" stroke-width="5"/><circle cx="107" cy="60" r="3.2" fill="#0f4552"/></svg>';
      case "shrimp":
        return '<svg viewBox="0 0 180 110" aria-hidden="true"><rect width="180" height="110" rx="16" fill="#dcf6fb"/><ellipse cx="112" cy="58" rx="44" ry="26" fill="#2b8ac6"/><path d="M152 58 L172 40 L166 58 L172 76 Z" fill="#1e6ba0"/><path d="M68 58 L86 50 L86 66 Z" fill="#dcf6fb"/><circle cx="90" cy="48" r="4" fill="#fff"/><circle cx="89" cy="48" r="2" fill="#091733"/><path d="M34 62 Q48 52 60 60" stroke="#ff5e6c" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M44 58 H54" stroke="#fff" stroke-width="3"/><path d="M60 58 L72 52 M60 62 L72 66" stroke="#ff8d7a" stroke-width="2"/></svg>';
      case "hermit":
        return '<svg viewBox="0 0 180 110" aria-hidden="true"><rect width="180" height="110" rx="16" fill="#e6f8f5"/><path d="M0 88 Q90 80 180 88 L180 110 L0 110 Z" fill="#f7dca4"/><path d="M64 82 C64 46 118 42 126 76 C128 84 118 88 106 88 H64 Z" fill="#d99b66"/><path d="M84 52 C84 36 74 28 70 24 M94 48 C94 32 96 22 96 18 M104 52 C110 38 118 30 124 26" stroke="#ff789c" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="56" cy="78" r="10" fill="#ff6b4a"/><path d="M46 78 L34 72 M46 82 L34 86 M64 86 L54 94 M74 86 L68 94" stroke="#ff6b4a" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="74" r="2.2" fill="#091733"/></svg>';
      default:
        return '<svg viewBox="0 0 180 110" aria-hidden="true"><rect width="180" height="110" rx="16" fill="#d9f7fa"/><circle cx="146" cy="24" r="14" fill="#ffd166"/><path d="M36 96 C36 60 22 46 28 28 M36 70 C50 60 58 48 54 34 M90 96 C90 56 76 42 84 24 M90 66 C104 56 116 44 112 30" stroke="#ff8d7a" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="32" cy="48" r="4" fill="#38c997"/><circle cx="48" cy="52" r="4" fill="#ffd166"/><circle cx="88" cy="44" r="4" fill="#38c997"/><circle cx="104" cy="48" r="4" fill="#6df9ff"/><circle cx="88" cy="72" r="4" fill="#ffd166"/></svg>';
    }
  }

  function trashSvg(id) {
    switch (id) {
      case "bottle":
        return '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="22" y="6" width="12" height="7" rx="2" fill="#3b82c4"/><path d="M20 15 h16 l4 8 v22 a4 4 0 0 1-4 4 H20 a4 4 0 0 1-4-4 V23 z" fill="#b8e6ff" stroke="#2c6ea8" stroke-width="2.5"/><rect x="17" y="28" width="22" height="10" fill="#ff7a59" opacity=".8"/></svg>';
      case "bag":
        return '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M16 18 C16 10 22 10 22 18 M34 18 C34 10 40 10 40 18" stroke="#6d8ea6" stroke-width="3" fill="none"/><path d="M12 18 H44 L47 46 Q28 52 9 46 Z" fill="#f3f8fc" stroke="#6d8ea6" stroke-width="2.5"/></svg>';
      case "can":
        return '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="16" y="12" width="24" height="34" rx="5" fill="#ff6b6b" stroke="#9e2a2b" stroke-width="2.5"/><ellipse cx="28" cy="14" rx="11" ry="3.5" fill="#dce4eb"/><path d="M18 26 H38 M18 34 H38" stroke="#fff" stroke-width="2.5"/></svg>';
      case "net":
        return '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M10 18 Q28 10 46 20 Q44 42 28 46 Q12 42 10 18 Z" fill="#d7ccc8" opacity=".8" stroke="#6d5d53" stroke-width="2.2"/><path d="M14 24 L42 36 M14 36 L42 24 M22 16 L24 44 M34 16 L32 44" stroke="#6d5d53" stroke-width="1.8"/></svg>';
      case "foam":
        return '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="10" y="18" width="36" height="24" rx="4" fill="#fffdf7" stroke="#9aa7b2" stroke-width="2.5"/><path d="M10 28 H46" stroke="#9aa7b2" stroke-width="2"/></svg>';
      default:
        return '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M16 46 L34 14 L44 18" stroke="#ff9f1c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M16 46 L34 14 L44 18" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" fill="none"/></svg>';
    }
  }

  window.OCEAN_SVG = { ICONS, creatureSvg, symbiosisSvg, trashSvg };
})();
