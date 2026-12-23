
/* js/audio.js */
﻿'use strict';

/* audio.js: 音效与语音朗读 */

/* ============ 音效 ============ */
let actx = null;
function beep(freq, dur, type) {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.13, actx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur + 0.02);
  } catch (e) { /* 静默失败 */ }
}

/* ============ 语音朗读 ============
 * 低年级小朋友不一定识字，题目和提示都要能"听"。
 *
 * 两条通道：
 *   1. 预生成的配音（首选）。九十四句提示在打包之前就用神经语音合成好了，
 *      和页面一起放在 audio/ 目录里。key 直接就是文件名：
 *        L01t ~ L27t  第 1~27 关的题目
 *        L01h ~ L27h  第 1~27 关的提示
 *        S01  ~ S31   第 1~31 个样板的 tip
 *      点一下只是取文件播放，不再现场合成——这是"机械音"真正的病根：
 *      浏览器本地 TTS 只有十几年前那几个 SAPI 音色，怎么调参数都是那个味。
 *      生成脚本在项目的 tools/voice 里，改了文案重跑一遍、把 audio/ 传上来就行。
 *   2. 实时合成（兜底）。文件没取到（离线、文件缺失）才退回浏览器自带的
 *      Web Speech API，至少"能听"，虽然音色就是系统那几个。
 *
 * 为什么先 fetch 成 blob 再播：COS 给 .m4a 的 Content-Type 是通用的
 * application/x-www-form-urlencoded，直接喂给 <audio> 有的浏览器会拒收。
 * blob 带上明确的 audio/mpeg 就没这个问题，顺便把同一个 key 的音频缓存住。
 */
const VOICE_BASE = 'audio/';
const VOICE_LEVELS = 31;     // 关卡数：加关卡要同步改这里，并在 audio/ 补 L24t / L24h
/*
 * 样板数只统计"有配音文件"的那一批，不是 SAMPLES.length：万一某个新样板还没配音，
 * 写成 SAMPLES.length 会让 voiceFile 也去找文件，找不到就静默退回浏览器 TTS。
 * 现在 31 个样板都有配音，所以是 31；以后加样板先补 audio/S32.m4a 再改这里。
 */
const VOICE_SAMPLES = 34;    // 有配音的样板数（= 当前 SAMPLES.length）

/* key 就是文件名，按规则拼，不用维护一张七十四行的表 */
function voiceFile(key) {
  const m = /^([LS])(\d\d)([th]?)$/.exec(key || '');
  if (!m) return '';
  const no = parseInt(m[2], 10);
  if (m[1] === 'L') return (m[3] && no >= 1 && no <= VOICE_LEVELS) ? key + '.m4a' : '';
  return (!m[3] && no >= 1 && no <= VOICE_SAMPLES) ? key + '.m4a' : '';
}
/* 0 基下标 → 两位编号的 key 前缀 */
function voiceKey(prefix, idx) {
  return prefix + (idx + 1 < 10 ? '0' : '') + (idx + 1);
}

const speechOK = ('speechSynthesis' in window) && typeof SpeechSynthesisUtterance === 'function';
let zhVoice = null;

function pickVoice() {
  if (!speechOK) return;
  let list = [];
  try { list = window.speechSynthesis.getVoices() || []; } catch (e) { return; }
  const zh = list.filter(function (v) { return /^zh/i.test(v.lang || ''); });
  /*
   * 只在兜底通道用得上，但顺手做好：名字里带 Natural / Online 的是 Edge 挂进来的
   * Azure 神经语音（比本地 SAPI 自然得多），排在前面；其次才挑本地合成的。
   */
  function score(v) {
    const nm = (v.name || '').toLowerCase();
    let sc = 0;
    if (nm.indexOf('natural') >= 0) sc += 4;
    if (nm.indexOf('online') >= 0) sc += 2;
    if (/xiaoxiao|xiaoyi|yunxi|yunjian|自然/.test(nm)) sc += 2;
    if (v.localService) sc += 1;
    return sc;
  }
  zh.sort(function (a, b) { return score(b) - score(a); });
  zhVoice = zh[0] || null;
}
if (speechOK) {
  pickVoice();
  try { window.speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
}

function setSpeakingUI(on) {
  if (btnSpeak) btnSpeak.classList.toggle('speaking', !!on);
}

let clipAudio = null;      // 当前在放的 <audio>
let clipKey = '';          // 它对应哪个 key（空 = 没在放预生成配音）
const clipURL = {};        // key → blob: URL（拿到就缓存，重播零延迟）

/* 不再使用浏览器自带 TTS（机械音）：配音文件播放失败时只复位按钮状态 */
function speechSay(text) {
  setSpeakingUI(false);
}

/* 把音频取成 blob 缓起来：同时解决 Content-Type 和"第二次秒播" */
function fetchClip(key) {
  const file = voiceFile(key);
  if (!file || clipURL[key]) return null;
  clipURL[key] = 'pending';
  return fetch(VOICE_BASE + file).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.blob();
  }).then(function (b) {
    clipURL[key] = URL.createObjectURL(new Blob([b], { type: 'audio/mp4' }));
    return clipURL[key];
  }).catch(function () {
    delete clipURL[key];
    return null;
  });
}
/* 预热：换关时把这一关的题目和提示先取下来，点喇叭就是"秒出声" */
function warmVoice(key) {
  if (voiceFile(key) && !clipURL[key]) fetchClip(key);
}

function stopVoice() {
  const a = clipAudio;
  clipAudio = null;
  clipKey = '';
  if (a) {
    try { a.onended = null; a.onerror = null; a.pause(); } catch (e) {}
  }
  if (speechOK) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  setSpeakingUI(false);
}

/*
 * 播一句。key 命中就放配音，播不出来再退回实时合成。
 * 注意 a.play() 返回的 promise 在"刚开就被 pause"时会以 AbortError 拒绝，
 * 所以 fallback 里要先确认 clipKey 还是自己，否则会把下一句的播放搅乱。
 */
function playVoice(key, text) {
  stopVoice();
  const file = voiceFile(key);
  if (!file) { speechSay(text); return; }
  const a = new Audio();
  a.preload = 'auto';
  clipAudio = a;
  clipKey = key;
  let done = false;      // 已经处理过失败，别再套娃
  function fallback() {
    if (done || clipKey !== key) return;
    done = true;
    const cached = clipURL[key];
    if (cached && cached !== 'pending') { speechSay(text); return; }
    fetchClip(key).then(function (url) {
      if (!url) { speechSay(text); setSpeakingUI(false); return; }
      if (clipKey !== key) return;
      a.src = url;
      const pr = a.play();
      if (pr && pr.catch) pr.catch(function () { speechSay(text); });
    });
  }
  a.onended = function () {
    if (clipKey === key) { clipKey = ''; clipAudio = null; setSpeakingUI(false); }
  };
  a.onerror = fallback;
  a.src = (clipURL[key] && clipURL[key] !== 'pending') ? clipURL[key] : (VOICE_BASE + file);
  setSpeakingUI(true);
  const pr = a.play();
  if (pr && pr.catch) pr.catch(fallback);
}

function speakBusy() {
  if (clipKey) return true;
  return false;
}

