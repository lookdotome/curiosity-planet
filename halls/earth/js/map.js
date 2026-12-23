/* 中国与世界地貌探索地图（真实地理数据：DataV GeoAtlas 中国省级界线 + Natural Earth 50m 世界国家）
   图钉位置由经纬度 [lon, lat] 经与底图完全相同的投影函数换算得到。 */
(function () {
  const FONT = 'PingFang SC,Microsoft YaHei,Noto Sans CJK SC,sans-serif';

  // 增量解码：'M dx dy dx dy …Z' —— 坐标以 0.1 为单位相对累加
  function decodePath(str) {
    let px = 0, py = 0, out = '', nums = [];
    const re = /M|Z|-?\d+/g;
    const flush = () => {
      for (let i = 0; i < nums.length; i += 2) {
        px += nums[i]; py += nums[i + 1];
        out += (i ? 'L' : '') + (px / 10) + ' ' + (py / 10);
      }
      nums = [];
    };
    let t;
    while ((t = re.exec(str))) {
      if (t[0] === 'M') { flush(); out += 'M'; }
      else if (t[0] === 'Z') { flush(); out += 'Z'; }
      else nums.push(+t[0]);
    }
    flush();
    return out;
  }
  const cache = new Map();
  function dec(s) { if (!cache.has(s)) cache.set(s, decodePath(s)); return cache.get(s); }

  // ---------- 投影（与生成底图路径时使用的公式一致） ----------
  const D2R = Math.PI / 180;
  function albersFactory(lon0, lat0, p1, p2) {
    const l0 = lon0 * D2R, a1 = p1 * D2R, a2 = p2 * D2R;
    const n = (Math.sin(a1) + Math.sin(a2)) / 2;
    const C = Math.cos(a1) * Math.cos(a1) + 2 * n * Math.sin(a1);
    const rho0 = Math.sqrt(C - 2 * n * Math.sin(lat0 * D2R)) / n;
    return function (lon, lat) {
      const rho = Math.sqrt(Math.max(C - 2 * n * Math.sin(lat * D2R), 0)) / n;
      const th = n * (lon * D2R - l0);
      return [rho * Math.sin(th), rho0 - rho * Math.cos(th)];
    };
  }
  function naturalEarth(lon, lat) {
    const l = lon * D2R, p = lat * D2R;
    const p2 = p * p, p4 = p2 * p2;
    return [
      l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
      p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    ];
  }
  function fitFn(proj, fit) {
    const s = fit[0], tx = fit[1], ty = fit[2];
    return function (lon, lat) {
      const q = proj(lon, lat);
      return [s * q[0] + tx, -s * q[1] + ty];
    };
  }

  // ---------- 图钉经纬度与标签方位 ----------
  // label: [方位, 沿线偏移px]  方位 r/l/t/b/tr/tl/br/bl；far: 需要引线时的距离
  const PINS = {
    china: {
      'cn-westlake':    { ll: [120.15, 30.25], label: ['bl', 0] },
      'cn-qiantang':    { ll: [120.95, 30.32], label: ['tr', 0] },
      'cn-guilin':      { ll: [110.29, 25.27], label: ['b', 0] },
      'cn-zhangjiajie': { ll: [110.48, 29.32], label: ['r', 0] },
      'cn-huangguoshu': { ll: [105.67, 25.99], label: ['l', 0] },
      'cn-zhangye':     { ll: [100.08, 38.97], label: ['r', 0] },
      'cn-mingsha':     { ll: [94.67, 40.09],  label: ['l', 0] },
      'cn-yardang':     { ll: [85.70, 46.08],  label: ['r', 0] },
      'cn-chaka':       { ll: [99.08, 36.75],  label: ['b', 0] },
      'cn-loess':       { ll: [109.49, 36.59], label: ['r', 0] },
      'cn-tianchi':     { ll: [128.05, 42.00], label: ['r', 0] },
      'cn-everest':     { ll: [86.92, 27.99],  label: ['r', 0] }
    },
    world: {
      'wd-matterhorn':  { ll: [7.66, 45.98],    label: ['r', 0] },
      'wd-fjord':       { ll: [6.95, 62.10],    label: ['t', 0] },
      'wd-grandcanyon': { ll: [-112.11, 36.10], label: ['l', 0] },
      'wd-yellowstone': { ll: [-110.83, 44.46], label: ['t', 0] },
      'wd-niagara':     { ll: [-79.07, 43.08],  label: ['r', 0] },
      'wd-meteor':      { ll: [-111.02, 35.03], label: ['br', 0] },
      'wd-hawaii':      { ll: [-155.28, 19.41], label: ['b', 0] },
      'wd-rift':        { ll: [36.07, -0.30],   label: ['b', 0] },
      'wd-maldives':    { ll: [73.51, 4.18],    label: ['r', 0] },
      'wd-apostles':    { ll: [143.10, -38.66], label: ['t', 0] }
    }
  };

  function graticule(project, lons, lats, lonRange, latRange) {
    const ds = [];
    const steps = 48;
    lons.forEach(lo => {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const la = latRange[0] + (latRange[1] - latRange[0]) * i / steps;
        const q = project(lo, la);
        pts.push(q[0].toFixed(1) + ' ' + q[1].toFixed(1));
      }
      ds.push('M' + pts.join('L'));
    });
    lats.forEach(la => {
      const pts = [];
      for (let i = 0; i <= steps * 2; i++) {
        const lo = lonRange[0] + (lonRange[1] - lonRange[0]) * i / (steps * 2);
        const q = project(lo, la);
        pts.push(q[0].toFixed(1) + ' ' + q[1].toFixed(1));
      }
      ds.push('M' + pts.join('L'));
    });
    return ds.join('');
  }

  function seaText(x, y, text, size, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="map-sea-label" font-size="' + size + '" font-family="' + FONT + '"' + (extra || '') + '>' + text + '</text>';
  }
  function riverText(x, y, text, rot) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="map-river-label" font-size="13" font-family="' + FONT + '"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '>' + text + '</text>';
  }

  function compass(x, y, r) {
    return '<g transform="translate(' + x + ' ' + y + ')" opacity=".8">' +
      '<circle r="' + r + '" fill="#fffaf0" stroke="#b8a582" stroke-width="1.6"/>' +
      '<polygon points="0,' + (-r + 7) + ' 4.5,-4 0,-7.5 -4.5,-4" fill="#c65838"/>' +
      '<polygon points="0,' + (r - 7) + ' 4.5,4 0,7.5 -4.5,4" fill="#8b7d65"/>' +
      '<text y="' + (-r - 4) + '" text-anchor="middle" fill="#6b5c48" font-size="10.5" font-weight="800">N</text>' +
      '</g>';
  }

  let chinaSvgCache = null, worldSvgCache = null;
  let chinaProject = null, worldProject = null;

  function buildChina() {
    const G = window.EARTH_MAP_GEO.china;
    const P = G.proj;
    chinaProject = fitFn(albersFactory(P.lon0, P.lat0, P.p1, P.p2), G.fit);
    const insetProject = fitFn(albersFactory(P.lon0, P.lat0, P.p1, P.p2), G.insetFit);
    const ib = G.insetBox;
    const s = [];
    s.push('<svg class="map-svg" viewBox="0 0 ' + G.w + ' ' + G.h + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>' +
      '<radialGradient id="cnOcean" cx="50%" cy="45%" r="75%"><stop offset="0%" stop-color="#dcecf0"/><stop offset="100%" stop-color="#c2dae2"/></radialGradient>' +
      '<linearGradient id="cnLand" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f2e7ca"/><stop offset="55%" stop-color="#ebdebe"/><stop offset="100%" stop-color="#e1d2ac"/></linearGradient>' +
      '<linearGradient id="cnNeigh" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#e4e3d4"/><stop offset="100%" stop-color="#d9dacb"/></linearGradient>' +
      '<filter id="cnShadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2.5" stdDeviation="3" flood-color="#4f727c" flood-opacity=".26"/></filter>' +
      '<clipPath id="cnInsetClip"><rect x="' + (ib[0] + 2) + '" y="' + (ib[1] + 2) + '" width="' + (ib[2] - 4) + '" height="' + (ib[3] - 4) + '" rx="8"/></clipPath>' +
      '</defs>');
    s.push('<rect width="' + G.w + '" height="' + G.h + '" fill="url(#cnOcean)"/>');
    s.push('<path d="' + graticule(chinaProject, [70, 80, 90, 100, 110, 120, 130, 140], [20, 30, 40, 50], [55, 150], [12, 58]) + '" fill="none" stroke="#8fb0ba" stroke-opacity=".38" stroke-width=".8" stroke-dasharray="3 5"/>');
    // 周边国家（淡灰米色）
    s.push('<g filter="url(#cnShadow)">');
    G.neigh.forEach(d => s.push('<path d="' + dec(d) + '" fill="url(#cnNeigh)" stroke="#b4b3a0" stroke-width=".6" fill-rule="evenodd"/>'));
    // 中国省级行政区
    s.push('<g>');
    G.prov.forEach(d => s.push('<path d="' + dec(d) + '" fill="url(#cnLand)" stroke="none" fill-rule="evenodd"/>'));
    s.push('</g></g>');
    // 省界（细线）
    s.push('<g fill="none" stroke="#b39f76" stroke-width=".7" stroke-opacity=".8" stroke-linejoin="round">');
    G.prov.forEach(d => s.push('<path d="' + dec(d) + '"/>'));
    s.push('</g>');
    // 长江、黄河
    s.push('<path d="' + dec(G.yangtze) + '" fill="none" stroke="#6aa3c0" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>');
    s.push('<path d="' + dec(G.yellow) + '" fill="none" stroke="#6aa3c0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>');
    const yz = chinaProject(116.3, 29.55), hh = chinaProject(106.3, 38.6);
    s.push(riverText(yz[0], yz[1] + 15, '长 江', 0));
    s.push(riverText(hh[0] - 6, hh[1] - 8, '黄 河', 0));
    // 海域标注
    const sea = [['渤 海', 119.9, 38.7], ['黄 海', 123.6, 35.2], ['东 海', 125.6, 28.0]];
    sea.forEach(a => { const q = chinaProject(a[1], a[2]); s.push(seaText(q[0].toFixed(1), q[1].toFixed(1), a[0], 15)); });
    const nh = chinaProject(117.0, 18.9);
    s.push(seaText(nh[0].toFixed(1), nh[1].toFixed(1), '南 海', 15));
    // 南海诸岛附图
    s.push('<rect x="' + ib[0] + '" y="' + ib[1] + '" width="' + ib[2] + '" height="' + ib[3] + '" rx="9" fill="url(#cnOcean)" stroke="#9fb9bf" stroke-width="1.2"/>');
    s.push('<g clip-path="url(#cnInsetClip)">');
    G.insetNeigh.forEach(d => s.push('<path d="' + dec(d) + '" fill="url(#cnNeigh)" stroke="#b4b3a0" stroke-width=".5" fill-rule="evenodd"/>'));
    s.push('<path d="' + dec(G.insetCn) + '" fill="url(#cnLand)" stroke="#a8926a" stroke-width=".7" fill-rule="evenodd"/>');
    G.insetJd.forEach(d => s.push('<path d="' + dec(d) + '" fill="#8c7a5a"/>'));
    G.insetDots.forEach(p => s.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#dcc99e" stroke="#9c875c" stroke-width=".5"/>'));
    const is = insetProject(114.2, 12.8);
    s.push(seaText(is[0].toFixed(1), (is[1] + 4).toFixed(1), '南 海', 12));
    s.push('</g>');
    s.push('<text x="' + (ib[0] + ib[2] / 2) + '" y="' + (ib[1] + ib[3] - 8) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#6f7f78" font-family="' + FONT + '">南海诸岛</text>');
    s.push(compass(52, 600, 26));
    s.push('</svg>');
    chinaSvgCache = s.join('');
  }

  const CONTINENT_FILL = {
    'Asia': '#f0e3c0', 'Europe': '#e7e4c6', 'Africa': '#f1e0b8', 'North America': '#ecdeba',
    'South America': '#eadcb5', 'Oceania': '#edddb4', 'Antarctica': '#f4f2ec'
  };

  function buildWorld() {
    const G = window.EARTH_MAP_GEO.world;
    worldProject = fitFn(naturalEarth, G.fit);
    const s = [];
    s.push('<svg class="map-svg" viewBox="0 0 ' + G.w + ' ' + G.h + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>' +
      '<radialGradient id="wdOcean" cx="50%" cy="45%" r="75%"><stop offset="0%" stop-color="#dcecf0"/><stop offset="100%" stop-color="#c2dae2"/></radialGradient>' +
      '<filter id="wdShadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#4f727c" flood-opacity=".26"/></filter>' +
      '</defs>');
    s.push('<rect width="' + G.w + '" height="' + G.h + '" fill="url(#wdOcean)"/>');
    // 投影外轮廓
    const left = [], right = [];
    for (let la = -90; la <= 90; la += 2) { const q = worldProject(-180, la); left.push(q[0].toFixed(1) + ' ' + q[1].toFixed(1)); }
    for (let la = 90; la >= -90; la -= 2) { const q = worldProject(180, la); right.push(q[0].toFixed(1) + ' ' + q[1].toFixed(1)); }
    s.push('<path d="M' + left.concat(right).join('L') + 'Z" fill="#d5e7ec" stroke="#9fbec7" stroke-width="1"/>');
    const lons = [], lats = [];
    for (let lo = -150; lo <= 150; lo += 30) lons.push(lo);
    for (let la = -60; la <= 60; la += 30) lats.push(la);
    s.push('<path d="' + graticule(worldProject, lons, lats, [-180, 180], [-90, 90]) + '" fill="none" stroke="#8fb0ba" stroke-opacity=".42" stroke-width=".8" stroke-dasharray="3 5"/>');
    s.push('<g filter="url(#wdShadow)">');
    G.countries.forEach(c => s.push('<path d="' + dec(c[1]) + '" fill="' + (CONTINENT_FILL[c[0]] || '#eadcb6') + '" fill-rule="evenodd"/>'));
    s.push('</g>');
    s.push('<g fill="none" stroke="#a8926a" stroke-width=".55" stroke-opacity=".85" stroke-linejoin="round">');
    G.countries.forEach(c => s.push('<path d="' + dec(c[1]) + '"/>'));
    s.push('</g>');
    [['太 平 洋', -150, -22], ['太 平 洋', 168, -18], ['大 西 洋', -29, 8], ['印 度 洋', 80, -31], ['北 冰 洋', 10, 83]].forEach(a => {
      const q = worldProject(a[1], a[2]);
      s.push(seaText(q[0].toFixed(1), q[1].toFixed(1), a[0], 14, ' letter-spacing="2"'));
    });
    s.push(compass(40, 500, 22));
    s.push('</svg>');
    worldSvgCache = s.join('');
  }

  window.createEarthMap = function (opts) {
    const stageEl = opts.stage;
    const pinsEl = opts.pinsLayer;
    let region = 'china';
    let selectedId = null;

    function forceColor(forceId) {
      const cat = (window.EARTH_DATA.categories || []).find(c => c.id === forceId);
      return cat ? cat.color : '#c65838';
    }

    // SVG viewBox -> pinsLayer 像素（考虑 preserveAspectRatio="meet" 留白）
    function mapper() {
      const svg = stageEl.querySelector('svg');
      const pr = pinsEl.getBoundingClientRect();
      if (!svg || !pr.width) return null;
      const sr = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      const k = Math.min(sr.width / vb.width, sr.height / vb.height);
      const ox = sr.left - pr.left + (sr.width - vb.width * k) / 2;
      const oy = sr.top - pr.top + (sr.height - vb.height * k) / 2;
      return { k, ox, oy, W: pr.width, H: pr.height };
    }

    function placeLabels(items, m) {
      // items: {el, tag, x, y, dir, shift}
      const placed = [];
      const dots = items.map(it => ({ x: it.x, y: it.y, id: it.id }));
      const gap = 12;
      items.forEach(it => {
        const tw = it.tag.offsetWidth, th = it.tag.offsetHeight;
        const cands = [it.dir, 'r', 'l', 't', 'b', 'tr', 'tl', 'br', 'bl'];
        let best = null;
        for (let ci = 0; ci < cands.length && !best; ci++) {
          const d = cands[ci];
          const far = ci === 0 ? 0 : 0;
          let cx, cy;
          const hx = tw / 2, hy = th / 2;
          if (d === 'r') { cx = it.x + gap + hx; cy = it.y; }
          else if (d === 'l') { cx = it.x - gap - hx; cy = it.y; }
          else if (d === 't') { cx = it.x; cy = it.y - gap - hy; }
          else if (d === 'b') { cx = it.x; cy = it.y + gap + hy; }
          else if (d === 'tr') { cx = it.x + gap * 0.7 + hx; cy = it.y - gap * 0.7 - hy; }
          else if (d === 'tl') { cx = it.x - gap * 0.7 - hx; cy = it.y - gap * 0.7 - hy; }
          else if (d === 'br') { cx = it.x + gap * 0.7 + hx; cy = it.y + gap * 0.7 + hy; }
          else { cx = it.x - gap * 0.7 - hx; cy = it.y + gap * 0.7 + hy; }
          if (it.shift && ci === 0) { cx += it.shift[0]; cy += it.shift[1]; }
          const box = { l: cx - hx, t: cy - hy, r: cx + hx, b: cy + hy };
          let ok = box.l >= 2 && box.t >= 2 && box.r <= m.W - 2 && box.b <= m.H - 2;
          if (ok) {
            for (const p of placed) {
              if (box.l < p.r + 3 && box.r > p.l - 3 && box.t < p.b + 3 && box.b > p.t - 3) { ok = false; break; }
            }
          }
          if (ok) {
            for (const q of dots) {
              if (q.id === it.id) continue;
              if (q.x > box.l - 9 && q.x < box.r + 9 && q.y > box.t - 9 && q.y < box.b + 9) { ok = false; break; }
            }
          }
          if (ok) best = { box, cx, cy, d };
        }
        if (!best) {
          const hx = tw / 2, hy = th / 2;
          best = { box: { l: it.x + gap, t: it.y - hy, r: it.x + gap + tw, b: it.y + hy }, cx: it.x + gap + hx, cy: it.y, d: 'r' };
        }
        placed.push(best.box);
        it.box = best.box;
        it.tag.style.left = best.box.l + 'px';
        it.tag.style.top = best.box.t + 'px';
      });
    }

    function leaderPath(it) {
      const b = it.box;
      if (!b) return '';
      // 从圆心到标签矩形最近点
      const nx = Math.max(b.l, Math.min(it.x, b.r));
      const ny = Math.max(b.t, Math.min(it.y, b.b));
      const dist = Math.hypot(nx - it.x, ny - it.y);
      if (dist < 13) return '';
      const ux = (nx - it.x) / dist, uy = (ny - it.y) / dist;
      return '<line x1="' + (it.x + ux * 8).toFixed(1) + '" y1="' + (it.y + uy * 8).toFixed(1) + '" x2="' + nx.toFixed(1) + '" y2="' + ny.toFixed(1) + '"/>';
    }

    function render() {
      if (region === 'china') { if (!chinaSvgCache) buildChina(); stageEl.innerHTML = chinaSvgCache; }
      else { if (!worldSvgCache) buildWorld(); stageEl.innerHTML = worldSvgCache; }
      const project = region === 'china' ? chinaProject : worldProject;
      const list = (window.EARTH_DATA.mapPins && window.EARTH_DATA.mapPins[region]) || [];
      const collected = opts.getCollected ? opts.getCollected() : [];
      if (!selectedId || !list.some(p => p.id === selectedId)) {
        selectedId = list[0] ? list[0].id : null;
      }
      pinsEl.innerHTML = '';
      const m = mapper();
      const leaders = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      leaders.setAttribute('class', 'map-leaders');
      pinsEl.appendChild(leaders);
      const items = [];
      list.forEach(pin => {
        const cfg = PINS[region][pin.id];
        const ll = cfg ? cfg.ll : null;
        let x, y;
        if (ll && m) {
          const q = project(ll[0], ll[1]);
          x = m.ox + q[0] * m.k; y = m.oy + q[1] * m.k;
        } else {
          x = pin.x / 100 * (m ? m.W : 1); y = pin.y / 100 * (m ? m.H : 1);
        }
        const unlocked = collected.includes(pin.pcId);
        const isSel = pin.id === selectedId;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'map-pin geo-pin' + (isSel ? ' active' : '') + (unlocked ? ' unlocked' : '');
        b.style.left = x + 'px';
        b.style.top = y + 'px';
        b.style.setProperty('--pc', forceColor(pin.force));
        b.setAttribute('data-pin', pin.id);
        b.setAttribute('aria-label', pin.name);
        b.innerHTML = '<span class="pin-dot"></span>';
        b.onclick = () => selectPin(pin.id, true);

        const tag = document.createElement('button');
        tag.type = 'button';
        tag.className = 'pin-tag geo-tag' + (isSel ? ' active' : '') + (unlocked ? ' unlocked' : '');
        tag.style.setProperty('--pc', forceColor(pin.force));
        tag.setAttribute('data-pin-label', pin.id);
        tag.textContent = pin.name + (unlocked ? ' ★' : '');
        tag.onclick = () => selectPin(pin.id, true);
        tag.tabIndex = -1;

        pinsEl.appendChild(b);
        pinsEl.appendChild(tag);
        const lab = cfg ? cfg.label : ['r', 0];
        items.push({ id: pin.id, el: b, tag, x, y, dir: lab[0], shift: cfg && cfg.shift });
      });
      if (m) placeLabels(items, m);
      leaders.innerHTML = items.map(leaderPath).join('');
      // 选中的图钉与标签置于最上层
      items.forEach(it => {
        if (it.id === selectedId) { pinsEl.appendChild(it.el); pinsEl.appendChild(it.tag); }
      });
      if (selectedId && opts.onSelect) {
        const p = list.find(x => x.id === selectedId);
        if (p) opts.onSelect(p, false);
      }
    }

    function selectPin(id, userTriggered) {
      selectedId = id;
      const list = (window.EARTH_DATA.mapPins && window.EARTH_DATA.mapPins[region]) || [];
      const p = list.find(x => x.id === id);
      if (!p) return;
      if (opts.onSelect) opts.onSelect(p, !!userTriggered);
      render();
    }

    function setRegion(r) {
      region = r === 'world' ? 'world' : 'china';
      selectedId = null;
      render();
    }

    let raf = 0;
    function relayout() {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!stageEl.querySelector('svg')) return;
        const cb = opts.onSelect; opts.onSelect = null;
        try { render(); } finally { opts.onSelect = cb; }
      });
    }
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(relayout);
      ro.observe(pinsEl);
    } else {
      window.addEventListener('resize', relayout);
    }

    return {
      render,
      setRegion,
      selectPin,
      getRegion: () => region,
      getSelected: () => {
        const list = (window.EARTH_DATA.mapPins && window.EARTH_DATA.mapPins[region]) || [];
        return list.find(x => x.id === selectedId) || null;
      },
      project: (lon, lat, r) => ((r || region) === 'china' ? (chinaProject || (buildChina(), chinaProject)) : (worldProject || (buildWorld(), worldProject)))(lon, lat)
    };
  };
})();
