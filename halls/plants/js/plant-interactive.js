/* 植物馆：全新绘本交互实验室（种子成长日记、花朵解剖传粉、奇妙植物园、餐桌上的植物） */
(function(){
  "use strict";

  function playClip(id, fallbackText){
    if(window.PLANTS_AUDIO) window.PLANTS_AUDIO.playId(id, fallbackText);
  }

  /* =========================================================
     1. 一粒种子的成长日记 (Tab 2 Mode 3)
     ========================================================= */
  function initSeedDiary(root){
    if(!root || root.dataset.init) return;
    root.dataset.init = "1";

    const STAGES = [
      { id:0, name:"1. 沉睡种子", tip:"种子正安静地躺在暖暖的泥土里，外面的种皮像小棉被一样保护着里面的小胚芽。" },
      { id:1, name:"2. 吸水发芽", tip:"喝饱水分后，种子胖了一圈！嫩白色的「胚根」最先钻出来，拼命往泥土深处找水和站稳脚跟。" },
      { id:2, name:"3. 破土嫩苗", tip:"小芽弯着腰顶开泥土，展开两片翠绿的小子叶，开始晒太阳自己制造营养啦！" },
      { id:3, name:"4. 抽枝开花", tip:"主茎越来越粗壮，长出茂盛的真叶，枝头绽放出亮黄色的五角星小花，等着小蜜蜂来做客。" },
      { id:4, name:"5. 结出红果", tip:"传粉成功后，花瓣悄悄落下，子房慢慢鼓起来，变成一颗圆滚滚、红彤彤的大果实，里面藏着新一代种子！" }
    ];

    root.innerHTML = `
      <div class="card p1-card">
        <div class="p1-card-head">
          <div>
            <h2 class="section-title">一粒种子的成长日记</h2>
            <p class="section-sub">调节浇水、阳光和温度，拖动或点击下方 5 个成长阶段，看看泥土上下同时发生什么奇妙变化！</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="p1-speak-btn" id="diary-speak">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14"/></svg>
              <span>听成长讲解</span>
            </button>
            <button type="button" class="p1-btn primary" id="diary-auto">自动演示成长</button>
          </div>
        </div>
        <div class="diary-layout">
          <div>
            <div class="diary-stage-wrap">
              <canvas id="diary-canvas" width="1120" height="630"></canvas>
            </div>
            <div class="stage-pills" id="diary-stage-pills">
              ${STAGES.map((s,i) => `<button type="button" class="stage-pill ${i===2?'on':''}" data-stage="${i}">${s.name}</button>`).join("")}
            </div>
          </div>
          <div class="photo-controls">
            <div class="slider-box">
              <div class="sl-head"><span>成长进度</span><span id="diary-stage-val">阶段 3 / 5</span></div>
              <input type="range" id="diary-prog" min="0" max="100" value="50">
            </div>
            <div class="slider-box">
              <div class="sl-head"><span>浇水（土壤水分）</span><span id="diary-water-val">70%</span></div>
              <input type="range" id="diary-water" min="0" max="100" value="70">
            </div>
            <div class="slider-box">
              <div class="sl-head"><span>晒太阳（光照强度）</span><span id="diary-sun-val">80%</span></div>
              <input type="range" id="diary-sun" min="0" max="100" value="80">
            </div>
            <div class="slider-box">
              <div class="sl-head"><span>土壤与空气温度</span><span id="diary-temp-val">24 °C</span></div>
              <input type="range" id="diary-temp" min="0" max="40" value="24">
            </div>
            <div class="diary-tip" id="diary-tip">${STAGES[2].tip}</div>
          </div>
        </div>
      </div>
    `;

    const canvas = root.querySelector("#diary-canvas");
    const ctx = canvas.getContext("2d");
    const bgImg = new Image();
    bgImg.src = "./images/art/plant-seed-garden-bg.webp";
    const stageSpecs = [
      { src: "./images/art/diary-stage-1-seed.webp",     h: 92,  soilFrac: -0.15, swayMul: 0.0 },
      { src: "./images/art/diary-stage-2-sprout.webp",   h: 265, soilFrac: 0.54,  swayMul: 0.55 },
      { src: "./images/art/diary-stage-3-seedling.webp", h: 425, soilFrac: 0.64,  swayMul: 0.85 },
      { src: "./images/art/diary-stage-4-bloom.webp",    h: 500, soilFrac: 0.64,  swayMul: 1.0 },
      { src: "./images/art/diary-stage-5-fruit.webp",    h: 530, soilFrac: 0.63,  swayMul: 1.0 }
    ];
    const stageImgs = stageSpecs.map(spec => {
      const im = new Image();
      im.src = spec.src;
      return im;
    });

    const progEl = root.querySelector("#diary-prog");
    const waterEl = root.querySelector("#diary-water");
    const sunEl = root.querySelector("#diary-sun");
    const tempEl = root.querySelector("#diary-temp");
    const tipEl = root.querySelector("#diary-tip");
    const pills = [...root.querySelectorAll(".stage-pill")];
    const autoBtn = root.querySelector("#diary-auto");

    let autoPlaying = false;
    let t = 0;

    function updateText(){
      const p = Number(progEl.value) / 100;
      const w = Number(waterEl.value);
      const s = Number(sunEl.value);
      const temp = Number(tempEl.value);
      const idx = Math.min(4, Math.floor(p * 4.99));

      root.querySelector("#diary-stage-val").textContent = "阶段 " + (idx + 1) + " / 5";
      root.querySelector("#diary-water-val").textContent = w + "%";
      root.querySelector("#diary-sun-val").textContent = s + "%";
      root.querySelector("#diary-temp-val").textContent = temp + " °C";
      pills.forEach((b, i) => b.classList.toggle("on", i === idx));

      if(w < 22){
        tipEl.className = "diary-tip warn";
        tipEl.textContent = "土壤太干啦！小苗的叶片有些打蔫，快拖动「浇水」滑块给它喝点水吧。";
      } else if(temp < 7){
        tipEl.className = "diary-tip warn";
        tipEl.textContent = "天气太冷啦（低于 7°C），种子和嫩苗会进入休眠慢生长，调暖到 20–28°C 最舒服！";
      } else if(temp > 36){
        tipEl.className = "diary-tip warn";
        tipEl.textContent = "温度太高啦！烈日暴晒会让小苗失水打蔫，把温度调回 24°C 左右试试。";
      } else if(s < 20 && idx >= 2){
        tipEl.className = "diary-tip warn";
        tipEl.textContent = "阳光太少啦！长出绿叶后，植物需要晒太阳进行光合作用才能开花结果哦。";
      } else {
        tipEl.className = "diary-tip";
        tipEl.textContent = STAGES[idx].tip;
      }
    }

    pills.forEach(btn => {
      btn.onclick = () => {
        autoPlaying = false;
        autoBtn.textContent = "自动演示成长";
        const st = Number(btn.dataset.stage);
        progEl.value = String(st * 25);
        updateText();
      };
    });
    [progEl, waterEl, sunEl, tempEl].forEach(el => el.addEventListener("input", updateText));
    autoBtn.onclick = () => {
      autoPlaying = !autoPlaying;
      if(autoPlaying && Number(progEl.value) >= 98) progEl.value = "0";
      autoBtn.textContent = autoPlaying ? "暂停演示" : "自动演示成长";
    };
    root.querySelector("#diary-speak").onclick = () => playClip("seed-diary", "一粒种子的成长日记");

    function drawStageSprite(idx, alpha, cx, soilY, swayRad, droopRad, scaleBoost){
      if(alpha <= 0.01) return;
      const im = stageImgs[idx];
      if(!im || !im.complete || !im.naturalWidth) return;
      const spec = stageSpecs[idx];
      const dh = spec.h * scaleBoost;
      const dw = dh * (im.naturalWidth / im.naturalHeight);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(cx, soilY);
      ctx.rotate((swayRad + droopRad) * spec.swayMul);
      const drawY = spec.soilFrac < 0 ? (-spec.soilFrac * dh) : (-spec.soilFrac * dh);
      ctx.drawImage(im, -dw * 0.5, drawY, dw, dh);
      ctx.restore();
    }

    function draw(){
      t += 0.03;
      if(autoPlaying){
        let v = Number(progEl.value) + 0.32;
        if(v >= 100){ v = 100; autoPlaying = false; autoBtn.textContent = "再看一遍成长"; }
        progEl.value = String(v);
        updateText();
      }

      const W = canvas.width, H = canvas.height;
      const soilY = H * 0.61;
      const cx = W * 0.5;
      const p = Number(progEl.value) / 100;
      const water = Number(waterEl.value) / 100;
      const sun = Number(sunEl.value) / 100;
      const temp = Number(tempEl.value);
      const stress = (water < 0.22 || temp < 7 || temp > 36) ? 1 : 0;
      const droopRad = stress ? 0.14 : 0;
      const swayRad = Math.sin(t * 1.35) * (stress ? 0.012 : 0.026);

      ctx.clearRect(0, 0, W, H);
      if(bgImg.complete && bgImg.naturalWidth > 0){
        ctx.drawImage(bgImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = "#dcebd9"; ctx.fillRect(0, 0, W, soilY);
        ctx.fillStyle = "#6e4b2c"; ctx.fillRect(0, soilY, W, H - soilY);
      }

      // Sky dim when sun is low, warm golden rays when sun is bright
      if(sun < 0.5){
        ctx.fillStyle = "rgba(38, 56, 74," + ((0.5 - sun) * 0.38) + ")";
        ctx.fillRect(0, 0, W, soilY + 8);
      }
      if(sun > 0.15){
        const sunGrad = ctx.createRadialGradient(W * 0.18, H * 0.14, 15, W * 0.18, H * 0.14, 380);
        sunGrad.addColorStop(0, "rgba(255, 238, 158," + (0.55 * sun) + ")");
        sunGrad.addColorStop(1, "rgba(255, 238, 158, 0)");
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, W, soilY + 24);
      }

      // Temperature atmosphere tint (cold frost / hot sun)
      if(temp < 7){
        ctx.fillStyle = "rgba(155, 208, 240," + ((7 - temp) / 7 * 0.22) + ")";
        ctx.fillRect(0, 0, W, H);
      } else if(temp > 36){
        ctx.fillStyle = "rgba(235, 130, 52," + ((temp - 36) / 6 * 0.20) + ")";
        ctx.fillRect(0, 0, W, H);
      }

      // Soil moisture / drought tint
      if(water > 0.45){
        ctx.fillStyle = "rgba(20, 48, 72," + ((water - 0.45) * 0.24) + ")";
        ctx.fillRect(0, soilY, W, H - soilY);
      } else if(water < 0.22){
        ctx.fillStyle = "rgba(218, 178, 118," + ((0.22 - water) * 0.65) + ")";
        ctx.fillRect(0, soilY, W, H - soilY);
      }

      // Gentle falling water droplets when water > 60%
      if(water > 0.6){
        ctx.fillStyle = "rgba(105, 195, 245, 0.72)";
        for(let i = 0; i < 10; i++){
          const rx = cx - 150 + i * 33 + Math.sin(t + i) * 6;
          const ry = ((t * 90 + i * 57) % (soilY - 30)) + 20;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 2.5, 6, 0.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Smooth crossfade between the 5 storybook growth-stage sprites anchored at the soil line
      const fStage = p * 4;
      const s0 = Math.min(4, Math.floor(fStage));
      const s1 = Math.min(4, s0 + 1);
      const rawBlend = fStage - s0;
      const blend = rawBlend * rawBlend * (3 - 2 * rawBlend); // smoothstep

      const growScale0 = s0 === 0 ? (0.94 + rawBlend * 0.14) : (0.96 + rawBlend * 0.06);
      const growScale1 = 0.90 + blend * 0.10;

      if(s0 === s1){
        drawStageSprite(s0, 1, cx, soilY, swayRad, droopRad, 1.0);
      } else {
        drawStageSprite(s0, 1 - blend, cx, soilY, swayRad, droopRad, growScale0);
        drawStageSprite(s1, blend, cx, soilY, swayRad, droopRad, growScale1);
      }

      requestAnimationFrame(draw);
    }

    updateText();
    requestAnimationFrame(draw);
  }

  /* =========================================================
     2. 花朵解剖与传粉小剧场 (Tab 2 Mode 4)
     ========================================================= */
  function initFlowerTheater(root){
    if(!root || root.dataset.init) return;
    root.dataset.init = "1";

    const PARTS = [
      { id:"petal", name:"花瓣", x:22, y:42, desc:"鲜艳柔和的花瓣像花朵的「招牌广告」，远远就能把蜜蜂和蝴蝶吸引过来，晚上还能合拢保护娇嫩的花蕊。" },
      { id:"stamen", name:"雄蕊与花粉", x:37, y:34, desc:"细细的花丝顶着金黄色的花药，里面藏着数不清的微小花粉粒。小蜜蜂钻进花心时，全身都会沾满这些金色「小粉末」！" },
      { id:"pistil", name:"雌蕊柱头", x:50, y:12, desc:"立在花朵正中央最高处的是雌蕊柱头，表面黏糊糊的，专门用来稳稳接住小蜜蜂带来的花粉。" },
      { id:"ovary", name:"子房与胚珠", x:50, y:66, desc:"藏在花心底部胖乎乎的绿色小房子就是子房，里面住着一颗颗珍珠般的胚珠。传粉成功后，子房会膨大变成果实，胚珠变成种子！" },
      { id:"nectar", name:"蜜腺（花蜜）", x:38, y:81, desc:"花瓣根部藏着亮晶晶的甜甜花蜜！这是花朵给小蜜蜂准备的「辛苦费」，吸引它一次次来帮忙传粉。" }
    ];

    root.innerHTML = `
      <div class="card p1-card">
        <div class="p1-card-head">
          <div>
            <h2 class="section-title">花朵解剖与传粉小剧场</h2>
            <p class="section-sub">点一点花朵上的 5 个结构标签认识它们，再点「派小蜜蜂采蜜」，看花粉怎样变成香甜的果实！</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="p1-speak-btn" id="flower-speak">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14"/></svg>
              <span>听传粉讲解</span>
            </button>
            <button type="button" class="p1-btn primary" id="send-bee-btn">派小蜜蜂采蜜</button>
          </div>
        </div>
        <div class="flower-layout">
          <div class="flower-stage">
            <img class="flower-bg" src="./images/art/plant-flower-anatomy-bg.webp" alt="花朵纵切解剖绘本插画">
            <canvas class="flower-fx" id="flower-fx" width="1120" height="630"></canvas>
            ${PARTS.map((p,i) => `<button type="button" class="hotspot ${i===3?'on':''}" data-part="${p.id}" style="left:${p.x}%;top:${p.y}%">${p.name}</button>`).join("")}
          </div>
          <div class="flower-info-card">
            <h3 id="fl-part-title">${PARTS[3].name}</h3>
            <p id="fl-part-desc">${PARTS[3].desc}</p>
            <div class="bee-status" id="bee-status">准备就绪：点击「派小蜜蜂采蜜」，观察传粉与子房膨大成果实的全过程！</div>
          </div>
        </div>
      </div>
    `;

    const hotspots = [...root.querySelectorAll(".hotspot")];
    const titleEl = root.querySelector("#fl-part-title");
    const descEl = root.querySelector("#fl-part-desc");
    const statusEl = root.querySelector("#bee-status");
    const beeBtn = root.querySelector("#send-bee-btn");
    const canvas = root.querySelector("#flower-fx");
    const ctx = canvas.getContext("2d");

    hotspots.forEach(btn => {
      btn.onclick = () => {
        const p = PARTS.find(x => x.id === btn.dataset.part);
        if(!p) return;
        hotspots.forEach(b => b.classList.toggle("on", b === btn));
        titleEl.textContent = p.name;
        descEl.textContent = p.desc;
      };
    });
    root.querySelector("#flower-speak").onclick = () => playClip("flower-pollen", "花朵解剖与传粉");

    let animState = "idle"; // idle | running | done
    let animT = 0;
    const pollenParticles = [];

    beeBtn.onclick = () => {
      animState = "running";
      animT = 0;
      pollenParticles.length = 0;
      beeBtn.textContent = "小蜜蜂采蜜中...";
    };

    function lerp(a, b, k){ return a + (b - a) * k; }

    function drawBee(x, y, wingPhase, hasPollen){
      ctx.save();
      ctx.translate(x, y);
      // Wings
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.strokeStyle = "#8aa5b8";
      ctx.lineWidth = 1.5;
      const wAng = Math.sin(wingPhase) * 0.45;
      ctx.save(); ctx.rotate(-0.4 + wAng);
      ctx.beginPath(); ctx.ellipse(-4, -15, 13, 8, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.rotate(0.2 - wAng);
      ctx.beginPath(); ctx.ellipse(8, -14, 11, 7, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Body
      ctx.fillStyle = "#f7c427";
      ctx.strokeStyle = "#4b3207";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Stripes
      ctx.fillStyle = "#3a2909";
      ctx.fillRect(-10, -13, 5, 26);
      ctx.fillRect(1, -13, 5, 26);
      // Eye
      ctx.fillStyle = "#1d1b16";
      ctx.beginPath(); ctx.arc(13, -3, 3, 0, Math.PI * 2); ctx.fill();
      // Golden pollen basket on legs
      if(hasPollen){
        ctx.fillStyle = "#ffdf3b";
        ctx.shadowColor = "#ffbf00";
        ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(-4, 14, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }

    function tick(){
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      if(animState === "running" || animState === "done"){
        if(animState === "running") animT += 0.0085;
        const p = Math.min(1, animT);

        // Keypoints on flower-anatomy-bg.webp
        const start = { x: W * 0.06, y: H * 0.25 };
        const stamen = { x: W * 0.37, y: H * 0.34 };
        const nectar = { x: W * 0.38, y: H * 0.78 };
        const stigma = { x: W * 0.50, y: H * 0.13 };
        const exit = { x: W * 0.92, y: H * 0.18 };
        const ovary = { x: W * 0.50, y: H * 0.66 };

        let bx = start.x, by = start.y, hasPollen = false;
        if(p < 0.25){
          const k = p / 0.25;
          bx = lerp(start.x, stamen.x, k);
          by = lerp(start.y, stamen.y, k) - Math.sin(k * Math.PI) * 35;
          statusEl.textContent = "第 1 步：小蜜蜂被鲜艳的花瓣吸引，飞向金黄色的雄蕊！";
        } else if(p < 0.45){
          const k = (p - 0.25) / 0.2;
          bx = lerp(stamen.x, nectar.x, k);
          by = lerp(stamen.y, nectar.y, k);
          hasPollen = true;
          statusEl.textContent = "第 2 步：小蜜蜂刷过雄蕊，腿上沾满金色花粉，顺便喝一口甜甜的花蜜！";
          if(Math.random() < 0.45){
            pollenParticles.push({ x: stamen.x + (Math.random()-0.5)*35, y: stamen.y + (Math.random()-0.5)*25, vx:(Math.random()-0.5)*1.5, vy:Math.random()*1.2, life:1 });
          }
        } else if(p < 0.68){
          const k = (p - 0.45) / 0.23;
          bx = lerp(nectar.x, stigma.x, k);
          by = lerp(nectar.y, stigma.y, k) - Math.sin(k * Math.PI) * 60;
          hasPollen = true;
          statusEl.textContent = "第 3 步：小蜜蜂飞过雌蕊柱头，把金色花粉稳稳蹭在了黏黏的柱头上！";
        } else {
          const k = (p - 0.68) / 0.32;
          bx = lerp(stigma.x, exit.x, Math.min(1, k * 1.4));
          by = lerp(stigma.y, exit.y, Math.min(1, k * 1.4)) - Math.sin(Math.min(1, k*1.4) * Math.PI) * 30;
          // Golden pollen tube light pulse traveling down style to ovary
          const pulseY = lerp(stigma.y, ovary.y, Math.min(1, k * 1.5));
          ctx.save();
          ctx.strokeStyle = "rgba(255, 215, 64, 0.88)";
          ctx.lineWidth = 6;
          ctx.shadowColor = "#ffd000";
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.moveTo(stigma.x, stigma.y);
          ctx.lineTo(ovary.x, pulseY);
          ctx.stroke();
          ctx.restore();

          // Ovary golden glow + baby fruit swelling!
          const swell = Math.max(0, (k - 0.35) / 0.65);
          if(swell > 0){
            const rad = 32 + swell * 52;
            const g = ctx.createRadialGradient(ovary.x - 10, ovary.y - 10, 6, ovary.x, ovary.y, rad);
            g.addColorStop(0, "rgba(255, 232, 130," + (0.65 * swell) + ")");
            g.addColorStop(0.65, "rgba(235, 118, 66," + (0.52 * swell) + ")");
            g.addColorStop(1, "rgba(235, 118, 66, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(ovary.x, ovary.y, rad, 0, Math.PI * 2);
            ctx.fill();
          }
          statusEl.textContent = "第 4 步：传粉成功！花粉沿着花柱到达子房，子房发出金光开始膨大，准备长成小果实啦！";
        }

        // Render sparkling pollen particles
        for(let i = pollenParticles.length - 1; i >= 0; i--){
          const pt = pollenParticles[i];
          pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.018;
          if(pt.life <= 0){ pollenParticles.splice(i, 1); continue; }
          ctx.fillStyle = "rgba(255, 216, 56," + pt.life + ")";
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
        }

        if(p < 0.96) drawBee(bx, by, animT * 85, hasPollen);
        if(animT >= 1 && animState === "running"){
          animState = "done";
          beeBtn.textContent = "再派一次小蜜蜂";
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* =========================================================
     3. 奇妙植物园 (Tab 3: 食虫植物馆 + 防身术 + 蘑菇王国)
     ========================================================= */
  function initWonders(roots){
    // Mode 1: 食虫植物馆
    if(roots.carnivorous && !roots.carnivorous.dataset.init){
      roots.carnivorous.dataset.init = "1";
      roots.carnivorous.innerHTML = `
        <div class="wonders-grid">
          <article class="wonder-card">
            <div class="art-box"><img src="./images/art/wonder-venus.webp" alt="捕蝇草绘本插画"></div>
            <div class="w-body">
              <span class="w-tag">闪电夹击 · 还会数数</span>
              <h3>捕蝇草</h3>
              <p>生活在贫瘠沼泽里的捕蝇草，靠鲜红的叶片和花蜜香味吸引昆虫。每片夹子里长着 3 根超灵敏的触发刚毛，只要 20 秒内连续碰到两次，0.1 秒就会「咔嗒」合拢！</p>
            </div>
          </article>
          <article class="wonder-card">
            <div class="art-box"><img src="./images/art/wonder-pitcher.webp" alt="猪笼草绘本插画"></div>
            <div class="w-body">
              <span class="w-tag">甜蜜滑梯 · 消化水壶</span>
              <h3>猪笼草</h3>
              <p>挂在叶片末端的彩色「小水壶」其实是特化的叶子！瓶口分泌香甜花蜜而且滑溜溜的，小虫一不小心就会滑进瓶底的消化液里，为猪笼草补充宝贵的氮肥。</p>
            </div>
          </article>
          <article class="wonder-card">
            <div class="art-box"><img src="./images/art/wonder-sundew.webp" alt="茅膏菜绘本插画"></div>
            <div class="w-body">
              <span class="w-tag">晶莹露珠 · 强力粘胶</span>
              <h3>茅膏菜</h3>
              <p>粉红色小叶片上布满细长触须，每根顶端都挂着一颗在阳光下闪闪发光的「露珠」。那可不是水，而是超黏的消化胶水，粘住小飞虫后叶片还会慢慢卷起来拥抱它！</p>
            </div>
          </article>
        </div>

        <div class="interactive-lab-box">
          <div>
            <h3 class="section-title">点触捕蝇草 · 为什么它要「数到 2」才合拢？</h3>
            <p class="section-sub">合拢一次夹子要消耗好多能量！为了不被偶然落下的雨滴或小树叶骗到，捕蝇草进化出了神奇的「20秒双重确认」机制：<strong>点一次只会进入警觉状态，20 秒内再点一次才会闪电合拢！</strong></p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button type="button" class="p1-btn primary" id="venus-tap-btn">触碰一次刚毛</button>
              <button type="button" class="p1-btn ghost" id="venus-rain-btn">模拟雨滴（只落 1 下）</button>
              <button type="button" class="p1-btn ghost" id="venus-reset-btn">重新张开</button>
              <button type="button" class="p1-speak-btn" id="venus-speak">听捕蝇草秘密</button>
            </div>
          </div>
          <div class="venus-stage">
            <div id="venus-svg" class="venus-art-box" role="button" tabindex="0" aria-label="互动捕蝇草叶片">
              <img class="venus-open-img" src="./images/art/venus-open.webp" alt="张开的捕蝇草绘本插画">
              <img class="venus-closed-img" src="./images/art/venus-closed.webp" alt="合拢的捕蝇草绘本插画">
              <svg id="venus-bug" class="venus-fly-overlay" viewBox="0 0 32 32" aria-hidden="true">
                <ellipse cx="11" cy="11" rx="6" ry="3.5" transform="rotate(-25 11 11)" fill="rgba(255,255,255,0.82)" stroke="#5c6e73" stroke-width="1"/>
                <ellipse cx="21" cy="11" rx="6" ry="3.5" transform="rotate(25 21 11)" fill="rgba(255,255,255,0.82)" stroke="#5c6e73" stroke-width="1"/>
                <ellipse cx="16" cy="18" rx="4.5" ry="6" fill="#3a2f28"/>
                <circle cx="16" cy="11" r="3" fill="#2c221c"/>
              </svg>
              <svg id="venus-rain-fx" class="venus-rain-drop" viewBox="0 0 16 22" aria-hidden="true">
                <path d="M8 1 C8 1 15 10 15 15 A7 7 0 0 1 1 15 C1 10 8 1 8 1 Z" fill="#5ec2f0" stroke="#267aa8" stroke-width="1.2"/>
              </svg>
            </div>
            <div class="venus-meter"><span id="venus-bar"></span></div>
            <div class="venus-status" id="venus-status">叶片大张着：点一下红叶片或按钮试试！</div>
          </div>
        </div>
      `;

      let hits = 0, closed = false, timerId = null, remain = 0;
      const venusBox = roots.carnivorous.querySelector("#venus-svg");
      const status = roots.carnivorous.querySelector("#venus-status");
      const bar = roots.carnivorous.querySelector("#venus-bar");
      const rainFx = roots.carnivorous.querySelector("#venus-rain-fx");

      function resetVenus(){
        hits = 0; closed = false; remain = 0;
        if(timerId){ clearInterval(timerId); timerId = null; }
        venusBox.classList.remove("is-closed", "is-alert");
        rainFx.classList.remove("fall");
        bar.style.width = "0%";
        status.textContent = "叶片大张着：点一下红叶片或按钮试试！";
      }

      function triggerHair(isRain){
        if(closed){ status.textContent = "已经牢牢合拢啦！点「重新张开」再试一次。"; return; }
        hits++;
        if(isRain){
          rainFx.classList.remove("fall");
          void rainFx.offsetWidth;
          rainFx.classList.add("fall");
        }
        if(hits === 1){
          remain = 200; // 20.0s in tenths
          venusBox.classList.add("is-alert");
          status.textContent = isRain
            ? "滴答！雨滴只碰了 1 下，捕蝇草保持警觉但绝不上当合拢！"
            : "第 1 次触发！警觉中——20 秒内再碰第 2 下就会闪电合拢！";
          if(timerId) clearInterval(timerId);
          timerId = setInterval(() => {
            remain--;
            bar.style.width = (remain / 2) + "%";
            if(remain <= 0){
              clearInterval(timerId); timerId = null;
              hits = 0;
              venusBox.classList.remove("is-alert");
              status.textContent = "超过 20 秒没有第 2 下，捕蝇草判断只是风吹或雨滴，解除警报！";
            }
          }, 100);
        } else {
          closed = true;
          if(timerId){ clearInterval(timerId); timerId = null; }
          bar.style.width = "100%";
          venusBox.classList.remove("is-alert");
          venusBox.classList.add("is-closed");
          status.textContent = "咔嗒！20 秒内连续触发 2 次刚毛，捕蝇草 0.1 秒闪电合拢！";
        }
      }

      roots.carnivorous.querySelector("#venus-tap-btn").onclick = () => triggerHair(false);
      venusBox.onclick = () => triggerHair(false);
      venusBox.onkeydown = (e) => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); triggerHair(false); } };
      roots.carnivorous.querySelector("#venus-rain-btn").onclick = () => { resetVenus(); triggerHair(true); };
      roots.carnivorous.querySelector("#venus-reset-btn").onclick = resetVenus;
      roots.carnivorous.querySelector("#venus-speak").onclick = () => playClip("wonder-venus", "捕蝇草的双重触发机制");
    }

    // Mode 2: 植物防身术与奇观
    if(roots.defense && !roots.defense.dataset.init){
      roots.defense.dataset.init = "1";
      roots.defense.innerHTML = `
        <div class="wonders-grid">
          <article class="wonder-card">
            <div class="art-box"><img src="./images/art/wonder-mimosa.webp" alt="含羞草绘本插画"></div>
            <div class="w-body">
              <span class="w-tag">一碰就躲 · 膨压变化</span>
              <h3>含羞草</h3>
              <p>轻轻一碰，羽毛般的小叶片立刻排着队合拢下垂！这其实不是害羞，而是防身术——狂风暴雨或吃草昆虫来袭时，瞬间合拢能避免折断，还能把虫子吓跑。</p>
            </div>
          </article>
          <article class="wonder-card">
            <div class="art-box"><img src="./images/art/wonder-cactus.webp" alt="沙漠仙人掌绘本插画"></div>
            <div class="w-body">
              <span class="w-tag">叶变成刺 · 沙漠水塔</span>
              <h3>巨人柱仙人掌</h3>
              <p>为了在滚烫沙漠里省水，仙人掌把叶子退化成尖尖的刺——既减少水分蒸发，又能扎退口渴的动物！胖胖的绿色茎负责光合作用，雨季一次能储存几吨水。</p>
            </div>
          </article>
          <article class="wonder-card">
            <div class="art-box"><img src="./images/art/wonder-baobab.webp" alt="非洲猴面包树绘本插画"></div>
            <div class="w-body">
              <span class="w-tag">树干水库 · 千年巨树</span>
              <h3>猴面包树</h3>
              <p>非洲草原上的「大胖子树」！树干像海绵一样疏松，雨季能吸饱上万升水留到旱季用，粗得要十几个小朋友手拉手才能抱住，寿命可达数千年。</p>
            </div>
          </article>
        </div>

        <div class="interactive-lab-box">
          <div>
            <h3 class="section-title">轻碰含羞草 · 看看小叶子怎样波浪式合拢！</h3>
            <p class="section-sub">点击右侧任意一片含羞草小叶，观察「叶枕」细胞瞬间失水收缩（膨压下降）引发的连锁合拢波！</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button type="button" class="p1-btn primary" id="mimosa-touch-btn">轻轻碰一下</button>
              <button type="button" class="p1-btn ghost" id="mimosa-open-btn">恢复舒展</button>
              <button type="button" class="p1-speak-btn" id="mimosa-speak">听含羞草原理</button>
            </div>
          </div>
          <div class="mimosa-stage">
            <div class="mimosa-art-wrap">
              <svg id="mimosa-svg" viewBox="0 0 320 165" style="cursor:pointer" aria-label="互动含羞草">
                <defs>
                  <radialGradient id="mimosa-bg-grad" cx="50%" cy="50%" r="68%">
                    <stop offset="0%" stop-color="#fbf7e8"/>
                    <stop offset="100%" stop-color="#f1e7cc"/>
                  </radialGradient>
                </defs>
                <rect width="320" height="165" fill="url(#mimosa-bg-grad)"/>
                <path d="M18 98 Q165 86 302 82" stroke="#4f7c3b" stroke-width="4.2" fill="none" stroke-linecap="round"/>
                <path d="M18 98 Q165 86 302 82" stroke="#85b55e" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7"/>
                ${Array.from({length:8}).map((_,i) => {
                  const x = 52 + i * 31;
                  const y = 93 - i * 1.5;
                  return `
                    <g class="m-pair" data-idx="${i}">
                      <g class="m-top" style="transform-origin:${x}px ${y}px;transition:transform .36s cubic-bezier(.25,.9,.35,1)">
                        <image href="./images/art/sprite-mimosa-leaflet.webp" x="${x - 16}" y="${y - 54}" width="32" height="54" transform="rotate(-12 ${x} ${y})"/>
                      </g>
                      <g class="m-bot" style="transform-origin:${x}px ${y}px;transition:transform .36s cubic-bezier(.25,.9,.35,1)">
                        <image href="./images/art/sprite-mimosa-leaflet.webp" x="${x - 16}" y="${y - 54}" width="32" height="54" transform="scale(1,-1) translate(0,${-2 * y}) rotate(-12 ${x} ${y})"/>
                      </g>
                    </g>
                  `;
                }).join("")}
              </svg>
            </div>
            <div class="venus-status" id="mimosa-status">点一点绿色小叶，触发连锁合拢波！</div>
          </div>
        </div>
      `;

      const pairs = [...roots.defense.querySelectorAll(".m-pair")];
      const mStatus = roots.defense.querySelector("#mimosa-status");

      function foldFrom(startIdx){
        pairs.forEach((g, i) => {
          const delay = Math.abs(i - startIdx) * 75;
          setTimeout(() => {
            g.querySelector(".m-top").style.transform = "rotate(62deg) scaleY(0.32)";
            g.querySelector(".m-bot").style.transform = "rotate(-62deg) scaleY(0.32)";
          }, delay);
        });
        mStatus.textContent = "叶枕细胞瞬间失水变软，小叶像拉拉链一样波浪式合拢啦！";
      }
      function openAll(){
        pairs.forEach((g, i) => {
          setTimeout(() => {
            g.querySelector(".m-top").style.transform = "";
            g.querySelector(".m-bot").style.transform = "";
          }, i * 45);
        });
        mStatus.textContent = "水分慢慢流回叶枕细胞，小叶片又重新挺拔舒展！";
      }

      pairs.forEach(g => g.onclick = () => foldFrom(Number(g.dataset.idx)));
      roots.defense.querySelector("#mimosa-touch-btn").onclick = () => foldFrom(0);
      roots.defense.querySelector("#mimosa-open-btn").onclick = openAll;
      roots.defense.querySelector("#mimosa-speak").onclick = () => playClip("wonder-mimosa", "含羞草合拢的科学原理");
    }

    // Mode 3: 蘑菇王国（真菌不是植物！）
    if(roots.fungi && !roots.fungi.dataset.init){
      roots.fungi.dataset.init = "1";
      roots.fungi.innerHTML = `
        <div class="fungi-hero-grid">
          <article class="fungi-story-card">
            <img src="./images/art/fungi-wood-wide-web.webp" alt="森林地下菌丝互联网绘本插画">
            <div class="fungi-story-body">
              <h3>真菌不是植物！它们织出了森林「菌丝互联网」</h3>
              <p>蘑菇没有叶绿素，不能晒太阳自己造食物，它们属于独立的<strong>「真菌界」</strong>！我们看到的蘑菇伞只是冰山一角，泥土里藏着密密麻麻的金色菌丝网络（科学家叫它 <strong>Wood Wide Web 木维网</strong>）。</p>
              <p>菌丝紧紧连着大树树根：大树分享光合作用造出的糖分，真菌则帮忙吸收矿物质和水分，甚至在虫害发生时给邻居大树传「危险信号」！</p>
              <button type="button" class="p1-speak-btn" id="fungi-web-speak" style="align-self:flex-start">听菌丝互联网故事</button>
            </div>
          </article>
          <article class="fungi-story-card">
            <img src="./images/art/fungi-safe-vs-toxic.webp" alt="餐桌食用菌与野外毒蘑菇对比绘本插画">
            <div class="fungi-story-body">
              <h3>餐桌美味食用菌 vs 野外危险毒蘑菇</h3>
              <p><strong>左边餐桌好朋友：</strong>香菇、金针菇、平菇都是在干净棚室里人工培育的美味食用菌，营养丰富又鲜美。</p>
              <p><strong>右边野外危险警告：</strong>鲜红伞盖长白斑点的毒蝇伞、带着菌环和菌托的白毒伞都含有剧毒！而且有些剧毒蘑菇长得非常朴素，千万不能只靠颜色猜有没有毒。</p>
              <button type="button" class="p1-speak-btn" id="fungi-safe-speak" style="align-self:flex-start">听蘑菇安全口诀</button>
            </div>
          </article>
        </div>

        <div class="safety-rules">
          <div class="safety-pill"><strong>铁律 1 · 野外蘑菇不采摘</strong>公园草坪、山林树桩长出的野生蘑菇，只用眼睛观察拍照，绝不伸手采摘。</div>
          <div class="safety-pill"><strong>铁律 2 · 红伞伞白杆杆远离</strong>颜色鲜艳、有斑点、菌柄带环带托的蘑菇高度危险，但灰白色蘑菇同样可能含剧毒！</div>
          <div class="safety-pill"><strong>铁律 3 · 不认识绝不入口</strong>只吃超市与菜市场正规来源的香菇、平菇、金针菇、木耳等食用菌，并且充分煮熟。</div>
        </div>
      `;
      roots.fungi.querySelector("#fungi-web-speak").onclick = () => playClip("fungi-wood-wide-web", "森林地下菌丝互联网");
      roots.fungi.querySelector("#fungi-safe-speak").onclick = () => playClip("fungi-safety", "野外蘑菇安全准则");
    }
  }

  /* =========================================================
     4. 餐桌上的植物 (Tab 4: 12种常见食物归位游戏)
     ========================================================= */
  function initTableParts(root){
    if(!root || root.dataset.init) return;
    root.dataset.init = "1";

    const PARTS = [
      { id:"root", label:"根", x:49, y:83 },
      { id:"stem", label:"茎", x:48, y:55 },
      { id:"leaf", label:"叶", x:20, y:48 },
      { id:"flower", label:"花", x:33, y:13 },
      { id:"fruit", label:"果实", x:68, y:22 },
      { id:"seed", label:"种子", x:72, y:43 }
    ];

    const FOODS = [
      { id:"carrot", name:"胡萝卜", part:"root", color:"#e67628", shape:"root",
        fact:"原来如此！胡萝卜胖胖的橙红色部分是植物的「肉质直根」，里面储存着满满的胡萝卜素和养分。" },
      { id:"sweetpotato", name:"红薯", part:"root", color:"#b94a59", shape:"tuber",
        fact:"原来如此！红薯（地瓜）是植物地下的「块根」，把叶子光合作用造的淀粉甜甜地存进根里！" },
      { id:"potato", name:"土豆", part:"stem", color:"#c79a4b", shape:"potato",
        fact:"大揭秘！土豆虽然长在泥土里，但表面长着会发芽的「芽眼」——只有茎才长芽，所以土豆其实是「地下块茎」不是根！" },
      { id:"lotus", name:"莲藕", part:"stem", color:"#d6b48b", shape:"lotus",
        fact:"原来如此！脆脆的莲藕是荷花埋在池塘淤泥里的「地下根状茎」，里面的小孔还是给水下呼吸用的气道呢！" },
      { id:"celery", name:"芹菜", part:"stem", color:"#599c47", shape:"stem",
        fact:"原来如此！我们啃得嘎吱响的芹菜杆，主要是植物的茎与粗壮叶柄，里面一条条细丝是运送水分的维管束。" },
      { id:"cabbage", name:"大白菜", part:"leaf", color:"#7ab855", shape:"leaf",
        fact:"原来如此！大白菜一层包着一层，我们吃的就是它肥厚多汁、层层叠叠的叶片！" },
      { id:"spinach", name:"菠菜", part:"leaf", color:"#2d7c46", shape:"leaf",
        fact:"原来如此！深绿色的菠菜叶富含叶绿素和维生素，是我们餐桌上最经典的「吃叶菜」。" },
      { id:"broccoli", name:"西兰花", part:"flower", color:"#358046", shape:"flower",
        fact:"大揭秘！西兰花那些绿油油的小颗粒，其实是成百上千个还没开放的「小花骨朵（花蕾）」！放久了还会开黄花呢。" },
      { id:"daylily", name:"黄花菜", part:"flower", color:"#e0a526", shape:"flower",
        fact:"原来如此！黄花菜（金针菜）吃的就是细长的花蕾，晒干后煮汤特别鲜香！" },
      { id:"tomato", name:"番茄", part:"fruit", color:"#d94032", shape:"fruit",
        fact:"原来如此！圆滚滚的番茄是由花朵的子房发育而来的「浆果（果实）」，切开就能看到里面包裹着许多小种子。" },
      { id:"watermelon", name:"西瓜", part:"fruit", color:"#2d8649", shape:"melon",
        fact:"原来如此！夏天清甜解渴的大西瓜属于葫芦科的「果实」，黑黑的西瓜籽才是它的种子！" },
      { id:"peanut", name:"花生米", part:"seed", color:"#c78642", shape:"seed",
        fact:"原来如此！剥开脆脆的花生壳（果皮），里面红衣包裹的香香花生米就是「种子」，埋进土里能发芽长新苗！" }
    ];

    function foodIcon(shape, color){
      const icons = {
        root: `<svg viewBox="0 0 36 36" width="34" height="34"><path d="M18 10 C12 10 13 24 18 32 C23 24 24 10 18 10 Z" fill="${color}"/><path d="M18 10 L13 4 M18 10 L18 3 M18 10 L23 4" stroke="#2d7c46" stroke-width="2.4" stroke-linecap="round"/></svg>`,
        tuber: `<svg viewBox="0 0 36 36" width="34" height="34"><ellipse cx="18" cy="19" rx="13" ry="8" transform="rotate(-18 18 19)" fill="${color}"/><path d="M8 24 L5 26 M28 14 L31 12" stroke="${color}" stroke-width="2" stroke-linecap="round"/></svg>`,
        potato: `<svg viewBox="0 0 36 36" width="34" height="34"><ellipse cx="18" cy="19" rx="12" ry="9" fill="${color}"/><circle cx="13" cy="16" r="1.4" fill="#6b4b1e"/><circle cx="22" cy="18" r="1.4" fill="#6b4b1e"/><circle cx="17" cy="23" r="1.4" fill="#6b4b1e"/></svg>`,
        lotus: `<svg viewBox="0 0 36 36" width="34" height="34"><circle cx="18" cy="18" r="12" fill="${color}"/><circle cx="18" cy="12" r="2.1" fill="#fffdf7"/><circle cx="23" cy="16" r="2.1" fill="#fffdf7"/><circle cx="21" cy="22" r="2.1" fill="#fffdf7"/><circle cx="15" cy="22" r="2.1" fill="#fffdf7"/><circle cx="13" cy="16" r="2.1" fill="#fffdf7"/></svg>`,
        stem: `<svg viewBox="0 0 36 36" width="34" height="34"><path d="M13 30 L15 11 M18 30 L18 9 M23 30 L21 11" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/><circle cx="18" cy="8" r="4" fill="#7ec262"/></svg>`,
        leaf: `<svg viewBox="0 0 36 36" width="34" height="34"><path d="M9 28 C9 13 18 7 28 7 C28 18 22 28 9 28 Z" fill="${color}"/><path d="M9 28 L23 13" stroke="#e8f5e9" stroke-width="2" stroke-linecap="round"/></svg>`,
        flower: `<svg viewBox="0 0 36 36" width="34" height="34"><path d="M18 31 L18 19" stroke="#4f8f4b" stroke-width="4" stroke-linecap="round"/><circle cx="13" cy="15" r="6" fill="${color}"/><circle cx="23" cy="15" r="6" fill="${color}"/><circle cx="18" cy="11" r="6.5" fill="${color}"/></svg>`,
        fruit: `<svg viewBox="0 0 36 36" width="34" height="34"><circle cx="18" cy="20" r="11" fill="${color}"/><path d="M18 9 L14 6 M18 9 L22 6 M18 9 L18 5" stroke="#2d7c46" stroke-width="2.4" stroke-linecap="round"/></svg>`,
        melon: `<svg viewBox="0 0 36 36" width="34" height="34"><path d="M5 17 A13 13 0 0 0 31 17 Z" fill="${color}"/><path d="M8 17 A10 10 0 0 0 28 17 Z" fill="#e55046"/><circle cx="15" cy="21" r="1.2" fill="#231f1e"/><circle cx="21" cy="21" r="1.2" fill="#231f1e"/></svg>`,
        seed: `<svg viewBox="0 0 36 36" width="34" height="34"><ellipse cx="14" cy="19" rx="6" ry="9" transform="rotate(-18 14 19)" fill="${color}"/><ellipse cx="22" cy="19" rx="6" ry="9" transform="rotate(18 22 19)" fill="#d89d5b"/></svg>`
      };
      return icons[shape] || icons.fruit;
    }

    root.innerHTML = `
      <div class="table-layout">
        <div class="card anatomy-card">
          <div class="anatomy-stage">
            <img src="./images/art/plant-parts-anatomy.webp" alt="植物六大器官绘本解剖图">
            ${PARTS.map(p => `<button type="button" class="hotspot table-hs" data-part="${p.id}" style="left:${p.x}%;top:${p.y}%">${p.label}</button>`).join("")}
          </div>
          <div class="part-btn-grid">
            ${PARTS.map(p => `<button type="button" class="part-choice" data-part="${p.id}">${p.label}</button>`).join("")}
          </div>
        </div>

        <div class="card foods-card">
          <div class="foods-head">
            <div>
              <h2 class="section-title">我们吃的是植物的哪一部分？</h2>
              <p class="section-sub">先点选下面一种常见食物，再点左侧植物图上的对应器官（或 6 个部位按钮）帮它归位！</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <span class="progress-chip" id="table-progress">已归位 0 / 12</span>
              <button type="button" class="p1-btn ghost" id="table-reset">重新挑战</button>
            </div>
          </div>

          <div class="foods-grid" id="foods-grid">
            ${FOODS.map((f, i) => `
              <button type="button" class="food-tile ${i===0?'selected':''}" data-food="${f.id}">
                ${foodIcon(f.shape, f.color)}
                <span class="f-name">${f.name}</span>
                <span class="f-tag">待归位</span>
              </button>
            `).join("")}
          </div>

          <div class="reveal-box" id="table-reveal">
            当前已选中「<strong>胡萝卜</strong>」：猜一猜我们吃的是它的根、茎、叶、花、果实还是种子？点左侧植物图试试！
          </div>
        </div>
      </div>
    `;

    let selectedId = FOODS[0].id;
    const solved = new Set();
    const tiles = [...root.querySelectorAll(".food-tile")];
    const partBtns = [...root.querySelectorAll(".table-hs, .part-choice")];
    const revealEl = root.querySelector("#table-reveal");
    const progEl = root.querySelector("#table-progress");

    function selectFood(id){
      selectedId = id;
      tiles.forEach(t => t.classList.toggle("selected", t.dataset.food === id));
      const f = FOODS.find(x => x.id === id);
      if(!f) return;
      if(solved.has(id)){
        const partLabel = PARTS.find(p => p.id === f.part).label;
        revealEl.className = "reveal-box ok";
        revealEl.innerHTML = `<strong>${f.name} → ${partLabel}</strong>：${f.fact}`;
      } else {
        revealEl.className = "reveal-box";
        revealEl.innerHTML = `当前已选中「<strong>${f.name}</strong>」：点左侧植物插画上的对应部位（或下方 6 个按钮）来归位吧！`;
      }
    }

    tiles.forEach(t => t.onclick = () => selectFood(t.dataset.food));

    partBtns.forEach(btn => {
      btn.onclick = () => {
        const chosenPart = btn.dataset.part;
        const f = FOODS.find(x => x.id === selectedId);
        if(!f) return;
        const partLabel = PARTS.find(p => p.id === chosenPart).label;
        if(chosenPart === f.part){
          solved.add(f.id);
          const tile = tiles.find(t => t.dataset.food === f.id);
          tile.classList.add("solved");
          tile.querySelector(".f-tag").textContent = "属于 · " + partLabel;
          progEl.textContent = "已归位 " + solved.size + " / " + FOODS.length;
          revealEl.className = "reveal-box ok";
          revealEl.innerHTML = solved.size === FOODS.length
            ? `<strong>全通关！12 / 12 全部归位！</strong> ${f.name} → ${partLabel}：${f.fact}`
            : `<strong>答对啦！${f.name} → ${partLabel}</strong>：${f.fact}`;
          // Auto-select next unsolved food
          const next = FOODS.find(x => !solved.has(x.id));
          if(next){
            selectedId = next.id;
            tiles.forEach(t => t.classList.toggle("selected", t.dataset.food === next.id));
          }
        } else {
          revealEl.className = "reveal-box oops";
          const hint = f.id === "potato"
            ? "小提示：土豆虽然埋在土里，但上面会长芽眼，想想植物哪部分才会长芽？"
            : f.id === "broccoli"
            ? "小提示：仔细看西兰花绿绿的小颗粒，放久了它甚至会开出黄色小花哦！"
            : `再想想看，「${f.name}」不是${partLabel}哦，换一个部位试试！`;
          revealEl.innerHTML = `<strong>差一点点！</strong> ${hint}`;
        }
      };
    });

    root.querySelector("#table-reset").onclick = () => {
      solved.clear();
      tiles.forEach(t => {
        t.classList.remove("solved");
        t.querySelector(".f-tag").textContent = "待归位";
      });
      progEl.textContent = "已归位 0 / 12";
      selectFood(FOODS[0].id);
    };
  }

  window.PLANT_INTERACTIVE = {
    initSeedDiary,
    initFlowerTheater,
    initWonders,
    initTableParts
  };
})();
