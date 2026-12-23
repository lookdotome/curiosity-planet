'use strict';
(function () {
  // Minimal 4x4 matrix math (column-major for WebGL)
  const M4 = {
    identity() {
      return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
    },
    perspective(fovY, aspect, near, far) {
      const f = 1 / Math.tan(fovY / 2), nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ]);
    },
    multiply(a, b) {
      const out = new Float32Array(16);
      for (let i = 0; i < 4; i++) {
        const ai0 = a[i], ai1 = a[i+4], ai2 = a[i+8], ai3 = a[i+12];
        out[i]    = ai0*b[0]  + ai1*b[1]  + ai2*b[2]  + ai3*b[3];
        out[i+4]  = ai0*b[4]  + ai1*b[5]  + ai2*b[6]  + ai3*b[7];
        out[i+8]  = ai0*b[8]  + ai1*b[9]  + ai2*b[10] + ai3*b[11];
        out[i+12] = ai0*b[12] + ai1*b[13] + ai2*b[14] + ai3*b[15];
      }
      return out;
    },
    translate(m, x, y, z) {
      const t = M4.identity();
      t[12] = x; t[13] = y; t[14] = z;
      return M4.multiply(m, t);
    },
    scale(m, x, y, z) {
      const s = M4.identity();
      s[0] = x; s[5] = y; s[10] = z;
      return M4.multiply(m, s);
    },
    rotX(m, a) {
      const c = Math.cos(a), s = Math.sin(a);
      const r = new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
      return M4.multiply(m, r);
    },
    rotY(m, a) {
      const c = Math.cos(a), s = Math.sin(a);
      const r = new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);
      return M4.multiply(m, r);
    },
    rotZ(m, a) {
      const c = Math.cos(a), s = Math.sin(a);
      const r = new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]);
      return M4.multiply(m, r);
    },
    lookAt(eye, target, up) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;
      let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      return new Float32Array([
        xx, yx, zx, 0,
        xy, yy, zy, 0,
        xz, yz, zz, 0,
        -(xx*eye[0]+xy*eye[1]+xz*eye[2]),
        -(yx*eye[0]+yy*eye[1]+yz*eye[2]),
        -(zx*eye[0]+zy*eye[1]+zz*eye[2]),
        1
      ]);
    }
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussian(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  // Geometry builders
  function buildSphere(latBands, lonBands) {
    const pos = [], norm = [], uv = [], idx = [];
    for (let lat = 0; lat <= latBands; lat++) {
      const theta = lat * Math.PI / latBands;
      const sinT = Math.sin(theta), cosT = Math.cos(theta);
      for (let lon = 0; lon <= lonBands; lon++) {
        const phi = lon * 2 * Math.PI / lonBands;
        const x = Math.cos(phi) * sinT;
        const y = cosT;
        const z = Math.sin(phi) * sinT;
        pos.push(x, y, z);
        norm.push(x, y, z);
        uv.push(1 - lon / lonBands, lat / latBands);
      }
    }
    const stride = lonBands + 1;
    for (let lat = 0; lat < latBands; lat++) {
      for (let lon = 0; lon < lonBands; lon++) {
        const a = lat * stride + lon;
        const b = a + stride;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    return {
      pos: new Float32Array(pos),
      norm: new Float32Array(norm),
      uv: new Float32Array(uv),
      idx: new Uint16Array(idx)
    };
  }

  function buildRing(innerR, outerR, segments) {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(c * innerR, 0, s * innerR);
      uv.push(0, i / segments);
      pos.push(c * outerR, 0, s * outerR);
      uv.push(1, i / segments);
    }
    for (let i = 0; i < segments; i++) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    return {
      pos: new Float32Array(pos),
      uv: new Float32Array(uv),
      idx: new Uint16Array(idx)
    };
  }

  function buildQuad() {
    return {
      pos: new Float32Array([-1,-1,0, 1,-1,0, -1,1,0, 1,1,0]),
      uv:  new Float32Array([0,0, 1,0, 0,1, 1,1]),
      idx: new Uint16Array([0,1,2, 2,1,3])
    };
  }

  // ---- SHADERS ----
  const PLANET_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUV;
    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uModel;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec3 vLocalPos;
    varying vec2 vUV;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vWorldNorm = normalize(mat3(uModel) * aNorm);
      vLocalPos = aPos;
      vUV = aUV;
      gl_Position = uProj * uView * wp;
    }
  `;

  const PLANET_FS = `
    precision highp float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec3 vLocalPos;
    varying vec2 vUV;
    uniform sampler2D uTex;
    uniform sampler2D uNightTex;
    uniform vec3 uLightDir;
    uniform vec3 uCamPos;
    uniform vec3 uRimColor;
    uniform float uRimStrength;
    uniform float uAmbient;
    uniform float uIsEarth;
    uniform float uHasRingShadow;
    uniform vec3 uRingNormal;
    uniform vec2 uRingBounds;
    uniform float uTime;
    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 L = normalize(uLightDir);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 albedo = texture2D(uTex, vUV).rgb;

      float ndotl = dot(N, L);
      float diff = smoothstep(-0.14, 0.85, ndotl);
      float lit = uAmbient + (1.0 - uAmbient) * diff;

      // Ring shadow cast onto Saturn
      if (uHasRingShadow > 0.5 && ndotl > -0.05) {
        float denom = dot(L, uRingNormal);
        if (abs(denom) > 0.001) {
          float t = -dot(vWorldPos, uRingNormal) / denom;
          if (t > 0.0) {
            vec3 hit = vWorldPos + L * t;
            float r = length(hit);
            if (r > uRingBounds.x && r < uRingBounds.y) {
              float band = smoothstep(uRingBounds.x, uRingBounds.x + 0.08, r) *
                           (1.0 - smoothstep(uRingBounds.y - 0.06, uRingBounds.y, r));
              // Cassini gap lets light through
              float u = (r - uRingBounds.x) / (uRingBounds.y - uRingBounds.x);
              float cassini = smoothstep(0.58, 0.61, u) * (1.0 - smoothstep(0.66, 0.69, u));
              float shadow = 0.58 * band * (1.0 - 0.75 * cassini);
              lit *= (1.0 - shadow);
            }
          }
        }
      }

      vec3 col = albedo * lit;

      // Earth ocean specular + night city lights
      if (uIsEarth > 0.5) {
        float isWater = smoothstep(0.03, 0.16, albedo.b - max(albedo.r, albedo.g) * 0.78);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 42.0) * isWater * smoothstep(0.0, 0.25, ndotl);
        col += vec3(0.85, 0.92, 1.0) * spec * 0.55;

        float nightMask = smoothstep(0.12, -0.22, ndotl);
        vec3 lights = texture2D(uNightTex, vUV).rgb;
        col += lights * vec3(1.25, 0.95, 0.55) * nightMask * 1.15;
      }

      // Fresnel atmospheric rim
      float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);
      float sunSide = smoothstep(-0.45, 0.65, ndotl);
      col += uRimColor * fres * uRimStrength * (0.28 + 0.72 * sunSide);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const CLOUD_FS = `
    precision highp float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec2 vUV;
    uniform sampler2D uTex;
    uniform vec3 uLightDir;
    uniform vec3 uCamPos;
    uniform float uOffset;
    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 L = normalize(uLightDir);
      vec2 uv = vec2(fract(vUV.x + uOffset), vUV.y);
      float c = texture2D(uTex, uv).r;
      float alpha = smoothstep(0.18, 0.88, c) * 0.62;
      float ndotl = dot(N, L);
      float lit = 0.08 + 0.96 * smoothstep(-0.18, 0.75, ndotl);
      gl_FragColor = vec4(vec3(0.96, 0.98, 1.0) * lit, alpha);
    }
  `;

  const ATMO_FS = `
    precision highp float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    uniform vec3 uCamPos;
    uniform vec3 uLightDir;
    uniform vec3 uColor;
    uniform float uPower;
    uniform float uIntensity;
    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 V = normalize(uCamPos - vWorldPos);
      float rim = pow(1.0 - max(dot(N, V), 0.0), uPower);
      float sun = 0.35 + 0.65 * smoothstep(-0.4, 0.6, dot(N, normalize(uLightDir)));
      gl_FragColor = vec4(uColor * rim * uIntensity * sun, rim * uIntensity * 0.75);
    }
  `;

  const RING_VS = `
    attribute vec3 aPos;
    attribute vec2 aUV;
    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uModel;
    varying vec3 vWorldPos;
    varying vec2 vUV;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vUV = aUV;
      gl_Position = uProj * uView * wp;
    }
  `;

  const RING_FS = `
    precision highp float;
    varying vec3 vWorldPos;
    varying vec2 vUV;
    uniform sampler2D uTex;
    uniform vec3 uLightDir;
    uniform float uPlanetRadius;
    uniform float uMode; // 0 = Saturn textured, 1 = Uranus procedural, 2 = Accretion disk
    uniform float uTime;
    uniform vec3 uCamPos;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }

    void main() {
      if (uMode < 0.5) {
        // Saturn real ring texture + planet shadow
        vec4 s = texture2D(uTex, vec2(vUV.x, 0.5));
        float alpha = s.a * 0.92;
        if (alpha < 0.015) discard;
        // Ray-sphere shadow from planet at origin
        vec3 L = normalize(uLightDir);
        float b = dot(vWorldPos, L);
        float shadow = 1.0;
        if (b < 0.0) {
          float distSq = dot(vWorldPos, vWorldPos) - b * b;
          float rSq = uPlanetRadius * uPlanetRadius;
          shadow = smoothstep(rSq - 0.07, rSq + 0.07, distSq);
          shadow = mix(0.16, 1.0, shadow);
        }
        vec3 col = s.rgb * vec3(1.08, 1.02, 0.92) * shadow;
        gl_FragColor = vec4(col, alpha);
      } else if (uMode < 1.5) {
        // Uranus delicate icy rings
        float u = vUV.x;
        float r1 = exp(-pow((u - 0.20) * 26.0, 2.0)) * 0.42;
        float r2 = exp(-pow((u - 0.44) * 20.0, 2.0)) * 0.50;
        float r3 = exp(-pow((u - 0.68) * 18.0, 2.0)) * 0.60;
        float r4 = exp(-pow((u - 0.88) * 28.0, 2.0)) * 0.72;
        float alpha = clamp(r1 + r2 + r3 + r4, 0.0, 0.82);
        if (alpha < 0.01) discard;
        vec3 L = normalize(uLightDir);
        float b = dot(vWorldPos, L);
        float shadow = 1.0;
        if (b < 0.0) {
          float d2 = dot(vWorldPos, vWorldPos) - b * b;
          shadow = mix(0.25, 1.0, smoothstep(0.92, 1.08, d2));
        }
        gl_FragColor = vec4(vec3(0.72, 0.92, 0.98) * shadow, alpha);
      } else {
        // Relativistic Accretion Disk
        float u = vUV.x;
        float ang = vUV.y * 6.2831853;
        float speed = mix(2.2, 0.55, u);
        float swirl = ang - uTime * speed + (1.0 - u) * 7.5;
        float n1 = noise(vec2(cos(swirl) * 2.2 + u * 8.0, sin(swirl) * 2.2 + u * 8.0));
        float n2 = noise(vec2(cos(swirl * 2.0) * 3.0 + u * 16.0 - uTime * 0.5, sin(swirl * 2.0) * 3.0));
        float streaks = 0.58 + 0.28 * sin(swirl * 3.0 + n1 * 3.5) + 0.28 * n2;
        float edgeIn = smoothstep(0.0, 0.09, u);
        float edgeOut = 1.0 - smoothstep(0.55, 1.0, u);
        float hot = pow(1.0 - u, 1.65);

        // Doppler beaming: side moving toward camera is brighter/bluer-white
        float horiz = length(vWorldPos.xz);
        vec3 tangent = horiz > 0.001 ? vec3(-vWorldPos.z / horiz, 0.0, vWorldPos.x / horiz) : vec3(1.0, 0.0, 0.0);
        vec3 toCam = normalize(uCamPos - vWorldPos);
        float flatMask = 1.0 - smoothstep(0.18, 0.55, abs(vWorldPos.y));
        float doppler = mix(0.96, 0.72 + 0.48 * dot(tangent, toCam), flatMask);

        vec3 cHot = vec3(1.0, 0.97, 0.86);
        vec3 cMid = vec3(1.0, 0.56, 0.14);
        vec3 cOut = vec3(0.68, 0.14, 0.06);
        vec3 col = mix(cOut, cMid, smoothstep(0.0, 0.6, hot));
        col = mix(col, cHot, smoothstep(0.55, 1.0, hot));
        col *= streaks * doppler * 1.45;
        float alpha = clamp(edgeIn * edgeOut * (0.45 + 0.55 * streaks) * 0.95, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    }
  `;

  // Procedural living star / plasma shader (Sun, Main-sequence star, Blue giant, Red giant, White dwarf, Neutron star)
  const STAR_FS = `
    precision highp float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec3 vLocalPos;
    varying vec2 vUV;
    uniform sampler2D uTex;
    uniform float uUseTex;
    uniform vec3 uCamPos;
    uniform vec3 uColorHot;
    uniform vec3 uColorMid;
    uniform vec3 uColorCool;
    uniform float uTime;
    uniform float uScale;
    uniform float uSpeed;
    uniform float uHotspot;

    float hash3(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }
    float noise3(vec3 x) {
      vec3 i = floor(x), f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash3(i+vec3(0,0,0)), hash3(i+vec3(1,0,0)), f.x),
            mix(hash3(i+vec3(0,1,0)), hash3(i+vec3(1,1,0)), f.x), f.y),
        mix(mix(hash3(i+vec3(0,0,1)), hash3(i+vec3(1,0,1)), f.x),
            mix(hash3(i+vec3(0,1,1)), hash3(i+vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }
    float fbm(vec3 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise3(p);
        p = p * 2.05 + vec3(1.7, 9.2, 4.3);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 V = normalize(uCamPos - vWorldPos);
      float ndotv = max(dot(N, V), 0.0);
      vec3 p = normalize(vLocalPos) * uScale;
      float n = fbm(p + vec3(uTime * uSpeed, -uTime * uSpeed * 0.6, uTime * uSpeed * 0.4));
      float n2 = fbm(p * 2.1 - vec3(0.0, uTime * uSpeed * 1.2, 0.0));
      float plasma = clamp(n * 0.65 + n2 * 0.55 - 0.12, 0.0, 1.0);

      vec3 col;
      if (uUseTex > 0.5) {
        vec2 uv = vec2(fract(vUV.x + (n - 0.5) * 0.012), clamp(vUV.y + (n2 - 0.5) * 0.012, 0.002, 0.998));
        vec3 tex = texture2D(uTex, uv).rgb;
        col = tex * (0.85 + 0.38 * plasma);
        col += vec3(1.0, 0.55, 0.12) * pow(1.0 - ndotv, 2.2) * 0.55;
      } else {
        col = mix(uColorCool, uColorMid, smoothstep(0.18, 0.62, plasma));
        col = mix(col, uColorHot, smoothstep(0.58, 0.95, plasma));
        float limb = mix(0.58, 1.15, pow(ndotv, 0.55));
        col *= limb;
        col += uColorHot * pow(1.0 - ndotv, 3.0) * 0.45;
      }

      if (uHotspot > 0.5) {
        float poles = pow(abs(normalize(vLocalPos).y), 6.0);
        col += vec3(0.7, 0.95, 1.0) * poles * 0.95;
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Billboard halo / corona / black hole lensing glow
  const HALO_VS = `
    attribute vec3 aPos;
    attribute vec2 aUV;
    uniform mat4 uProj;
    uniform mat4 uView;
    uniform vec3 uCenter;
    uniform float uScale;
    varying vec2 vUV;
    void main() {
      vUV = aUV * 2.0 - 1.0;
      vec3 right = vec3(uView[0][0], uView[1][0], uView[2][0]);
      vec3 up    = vec3(uView[0][1], uView[1][1], uView[2][1]);
      vec3 wp = uCenter + (right * aPos.x + up * aPos.y) * uScale;
      gl_Position = uProj * uView * vec4(wp, 1.0);
    }
  `;

  const HALO_FS = `
    precision highp float;
    varying vec2 vUV;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform float uMode; // 0 = soft radial corona, 1 = black hole photon ring, 2 = planetary nebula shell
    uniform float uTime;
    void main() {
      float r = length(vUV);
      if (r > 1.0) discard;
      if (uMode < 0.5) {
        float g = pow(max(0.0, 1.0 - r), 2.8);
        float ang = atan(vUV.y, vUV.x);
        float rays = 0.88 + 0.12 * sin(ang * 7.0 + uTime * 0.5) * sin(ang * 13.0 - uTime * 0.3);
        vec3 col = mix(uColor2, uColor1, pow(max(0.0, 1.0 - r), 1.6));
        gl_FragColor = vec4(col * g * rays, g * 0.82);
      } else if (uMode < 1.5) {
        // Gravitational lensing Einstein / photon ring around black hole
        float ring = exp(-pow((r - 0.51) * 18.0, 2.0));
        float outer = exp(-pow((r - 0.56) * 5.2, 2.0)) * 0.55;
        float ang = atan(vUV.y, vUV.x);
        float shimmer = 0.85 + 0.15 * sin(ang * 5.0 - uTime * 1.4);
        float mask = smoothstep(0.45, 0.50, r);
        vec3 col = mix(uColor2, uColor1, ring);
        float a = clamp((ring * 1.1 + outer) * shimmer * mask, 0.0, 1.0);
        gl_FragColor = vec4(col * a * 1.35, a);
      } else {
        // Glowing planetary nebula shell halo
        float shell = exp(-pow((r - 0.68) * 5.5, 2.0));
        float core = pow(max(0.0, 1.0 - r), 3.0) * 0.5;
        float ang = atan(vUV.y, vUV.x);
        float wisp = 0.78 + 0.22 * sin(ang * 4.0 + uTime * 0.35) * cos(ang * 9.0 - r * 6.0);
        vec3 col = mix(uColor2, uColor1, smoothstep(0.35, 0.78, r));
        float a = clamp((shell * 0.72 + core) * wisp, 0.0, 0.9);
        gl_FragColor = vec4(col * a * 1.1, a);
      }
    }
  `;

  // Simple solid black sphere (event horizon)
  const BLACK_FS = `
    precision highp float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    uniform vec3 uCamPos;
    uniform vec3 uRimColor;
    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 V = normalize(uCamPos - vWorldPos);
      float rim = pow(1.0 - max(dot(N, V), 0.0), 6.0);
      gl_FragColor = vec4(uRimColor * rim * 0.85, 1.0);
    }
  `;

  // Real-time General Relativistic Schwarzschild Black Hole (Geodesic Ray-Marching)
  const REL_BH_VS = `
    attribute vec3 aPos;
    varying vec2 vNDC;
    void main() {
      vNDC = aPos.xy;
      gl_Position = vec4(aPos.xy, 0.0, 1.0);
    }
  `;

  const REL_BH_FS = `
    precision highp float;
    varying vec2 vNDC;
    uniform vec3 uCamPos;
    uniform float uAspect;
    uniform float uTanHalfFov;
    uniform float uTime;
    uniform float uMode; // 0.0 = black hole (event horizon focus + lensed disk), 1.0 = blazing accretion disk
    uniform float uFitScale;
    uniform float uDiskTilt;
    uniform vec2 uResolution; // canvas backing-store size in device pixels

    // 3D smooth value noise (evaluated on circular cylinder to eliminate atan branch seam)
    float hash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }

    float vnoise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
      float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
      float nx00 = mix(n000, n100, f.x);
      float nx10 = mix(n010, n110, f.x);
      float nx01 = mix(n001, n101, f.x);
      float nx11 = mix(n011, n111, f.x);
      float nxy0 = mix(nx00, nx10, f.y);
      float nxy1 = mix(nx01, nx11, f.y);
      return mix(nxy0, nxy1, f.z);
    }

    float fbm3(vec3 p) {
      float v = 0.0;
      float a = 0.52;
      for (int i = 0; i < 4; i++) {
        v += a * vnoise(p);
        p = p * 2.04 + vec3(13.7, 29.1, 7.3);
        a *= 0.49;
      }
      return v;
    }

    // Physically inspired blackbody color ramp for relativistic plasma
    vec3 blackbody(float t) {
      vec3 cCrimson = vec3(0.42, 0.04, 0.01);
      vec3 cOrange  = vec3(0.96, 0.28, 0.04);
      vec3 cGold    = vec3(1.00, 0.66, 0.20);
      vec3 cCream   = vec3(1.00, 0.92, 0.74);
      vec3 cBlueW   = vec3(0.84, 0.94, 1.00);
      vec3 col = mix(cCrimson, cOrange, smoothstep(0.08, 0.42, t));
      col = mix(col, cGold,  smoothstep(0.40, 0.78, t));
      col = mix(col, cCream, smoothstep(0.75, 1.15, t));
      col = mix(col, cBlueW, smoothstep(1.12, 1.55, t));
      return col;
    }

    // ACES filmic tone mapping
    vec3 acesToneMap(vec3 x) {
      float a = 2.51;
      float b = 0.03;
      float c = 2.43;
      float d = 0.59;
      float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    mat2 rot2(float a) {
      float c = cos(a), s = sin(a);
      return mat2(c, -s, s, c);
    }

    // Trace one Schwarzschild geodesic for the ray through NDC coordinate ndc.
    // Returns PREMULTIPLIED colour + alpha.
    vec4 traceSample(vec2 ndc) {
      // Camera basis in world space
      vec3 fwd = normalize(-uCamPos);
      vec3 worldUp = vec3(0.0, 1.0, 0.0);
      vec3 right = normalize(cross(fwd, worldUp));
      vec3 up = cross(right, fwd);

      vec3 rdWorld = normalize(
        fwd +
        right * (ndc.x * uAspect * uTanHalfFov) +
        up    * (ndc.y * uTanHalfFov)
      );

      // Map world camera distance into Schwarzschild coordinates (r_s = 1.0)
      float bhScale = (uMode > 0.5 ? 4.85 : 5.05) * uFitScale;
      vec3 ro = uCamPos * bhScale;
      vec3 rd = rdWorld;

      // Apply slight cinematic disk axis tilt around Z in local black hole space
      mat2 tiltM = rot2(-uDiskTilt);
      ro.xy = tiltM * ro.xy;
      rd.xy = tiltM * rd.xy;

      // Disk radial bounds in Schwarzschild units (r_s = 1.0, photon sphere = 1.5, ISCO ~ 2.4-3.0)
      float rIn  = uMode > 0.5 ? 2.32 : 2.55;
      float rOut = uMode > 0.5 ? 9.10 : 8.15;
      float escapeR = max(length(ro) + 3.0, 34.0);

      // Schwarzschild photon geodesic state: a(p) = -1.5 * h^2 * p / |p|^5
      vec3 p = ro;
      vec3 v = rd;
      vec3 L = cross(p, v);
      float h2 = dot(L, L);

      float r2 = dot(p, p);
      float r = sqrt(r2);
      vec3 acc = -1.5 * h2 * p / (r2 * r2 * r);

      vec3 accumCol = vec3(0.0);
      float transmittance = 1.0;
      float minR = r;
      bool captured = false;
      float diskCrossings = 0.0;

      // Velocity Verlet integration with adaptive step size
      for (int i = 0; i < 140; i++) {
        // Finer steps near photon sphere and equatorial disk plane
        float planeProx = clamp(abs(p.y) * 0.35 + 0.35, 0.35, 1.0);
        float dt = clamp(r * 0.068 * planeProx, 0.032, 0.58);

        vec3 pPrev = p;
        p += v * dt + 0.5 * acc * dt * dt;

        float r2New = dot(p, p);
        float rNew = sqrt(r2New);
        vec3 seg = p - pPrev;
        float segLen2 = dot(seg, seg);
        float tSeg = segLen2 > 1e-8 ? clamp(-dot(pPrev, seg) / segLen2, 0.0, 1.0) : 1.0;
        minR = min(minR, length(pPrev + seg * tSeg));

        // Event horizon capture (r <= r_s)
        if (rNew < 1.02) {
          captured = true;
          break;
        }

        // Exact equatorial disk plane crossing (y = 0)
        if (pPrev.y * p.y <= 0.0 && abs(p.y - pPrev.y) > 1e-6) {
          float frac = pPrev.y / (pPrev.y - p.y);
          vec3 pHit = mix(pPrev, p, frac);
          float rHit = length(pHit.xz);

          if (rHit > rIn && rHit < rOut) {
            diskCrossings += 1.0;
            float radialT = clamp((rHit - rIn) / (rOut - rIn), 0.0, 1.0);

            // Smooth inner ISCO ramp and soft outer dissipation (no hard edges)
            float innerFade = smoothstep(0.0, 0.085, radialT);
            float outerFade = pow(1.0 - smoothstep(0.18, 1.0, radialT), 1.65);
            float radialEnv = innerFade * outerFade;

            // Keplerian differential rotation: omega(r) ~ r^(-1.5)
            float phi = atan(pHit.z, pHit.x);
            float omega = 3.6 * pow(rHit, -1.5);
            float spiralAngle = phi + omega * uTime + 2.85 * log(rHit);

            // Seamless 3D procedural sheared plasma filaments
            float c1 = cos(spiralAngle);
            float s1 = sin(spiralAngle);
            vec3 q1 = vec3(c1 * 1.45, s1 * 1.45, rHit * 1.15 - uTime * 0.06);
            float f1 = fbm3(q1 * 1.35);

            float spiralAngle2 = phi * 2.0 + omega * uTime * 1.35 + 4.4 * log(rHit);
            vec3 q2 = vec3(cos(spiralAngle2) * 1.9, sin(spiralAngle2) * 1.9, rHit * 2.3);
            float f2 = fbm3(q2 * 1.15);

            // Combine fine sheared streaks and luminous spiral lanes
            float streaks = smoothstep(0.18, 0.80, f1 * 0.65 + f2 * 0.50);
            float fineRings = 0.80 + 0.20 * sin(rHit * 5.2 + f1 * 5.5 - uTime * 0.35);
            float density = radialEnv * (0.64 + 0.86 * streaks) * fineRings;

            // Relativistic Doppler beaming + gravitational redshift
            vec3 velDir = normalize(vec3(-pHit.z, 0.0, pHit.x));
            float dopplerProj = dot(velDir, -normalize(v));
            float beta = clamp(sqrt(0.5 / max(rHit - 1.0, 0.32)), 0.08, 0.58);
            float gDoppler = sqrt(1.0 - beta * beta) / max(0.28, 1.0 - beta * dopplerProj);
            float gGrav = sqrt(max(0.10, 1.0 - 1.0 / rHit));
            float gShift = clamp(gDoppler * gGrav, 0.36, 1.82);

            // Dramatic brightness asymmetry & color temperature shift
            float beaming = pow(gShift, 2.45);
            float baseTemp = mix(1.08, 0.24, pow(radialT, 0.68));
            float temp = clamp(baseTemp * pow(gShift, 1.15) * (0.86 + 0.28 * streaks), 0.08, 1.65);

            vec3 plasmaCol = blackbody(temp);
            // Hot inner rim boost
            float innerHot = exp(-pow((rHit - rIn) * 1.35, 2.0)) * 0.55;
            plasmaCol += vec3(1.0, 0.86, 0.58) * innerHot * gShift;

            float modeBoost = uMode > 0.5 ? 1.95 : 1.36;
            // Secondary & tertiary lensed crossings get crisp brilliance
            float orderGain = diskCrossings > 1.5 ? 1.18 : 1.0;

            float localAlpha = clamp(density * (uMode > 0.5 ? 1.05 : 0.90), 0.0, 0.97);
            vec3 emission = plasmaCol * density * beaming * modeBoost * orderGain;

            accumCol += transmittance * emission;
            transmittance *= (1.0 - localAlpha * 0.80);
            if (transmittance < 0.025) break;
          }
        }

        // Escape check
        if (rNew > escapeR && dot(p, v) > 0.0) {
          break;
        }

        vec3 accNew = -1.5 * h2 * p / (r2New * r2New * rNew);
        v += 0.5 * (acc + accNew) * dt;
        acc = accNew;
        r = rNew;
      }

      // Razor-sharp relativistic photon ring hugging the shadow boundary (minR ~ 1.5)
      if (!captured) {
        float photonRing = exp(-pow((minR - 1.53) / 0.14, 2.0));
        float photonHalo = exp(-pow((minR - 1.66) / 0.34, 2.0)) * 0.34;
        // Subtle Doppler asymmetry around the photon ring too
        float ringSide = clamp(1.0 - ndc.x * 0.28, 0.72, 1.35);
        vec3 ringCol = mix(vec3(1.0, 0.58, 0.18), vec3(1.0, 0.94, 0.80), photonRing);
        float ringStrength = uMode > 0.5 ? 1.35 : 1.55;
        accumCol += transmittance * ringCol * (photonRing * ringStrength + photonHalo) * ringSide;

        // Soft warm outer volumetric glow that fades strictly to 0 well before canvas edges
        float outerGlow = exp(-pow(max(0.0, minR - 2.6) / 2.9, 2.0)) * smoothstep(10.6, 3.8, minR);
        accumCol += transmittance * vec3(0.95, 0.38, 0.08) * outerGlow * (uMode > 0.5 ? 0.24 : 0.17);
      }

      // ACES filmic tone mapping
      vec3 mapped = acesToneMap(accumCol * 1.30);
      // Slight gamma/vibrancy lift for deep space readability
      mapped = pow(mapped, vec3(0.95));

      if (captured) {
        // Pure pitch-black event horizon shadow (opaque) with foreground disk composited in front
        return vec4(mapped, 1.0); // premultiplied (alpha 1)
      } else {
        // Smooth un-premultiplied alpha compositing over deep space background (zero dark fringe)
        float lum = max(mapped.r, max(mapped.g, mapped.b));
        float alpha = clamp(max(1.0 - transmittance, smoothstep(0.0, 0.65, lum) * 1.05), 0.0, 1.0);
        // Gentle vignette guard near extreme NDC border so nothing can ever show a hard square edge
        float edgeGuard = 1.0 - smoothstep(0.90, 0.995, max(abs(ndc.x), abs(ndc.y)));
        alpha *= edgeGuard;
        vec3 rgb = alpha > 0.001 ? min(mapped / alpha, vec3(1.0)) : vec3(0.0);
        return vec4(mapped * edgeGuard, alpha); // premultiplied
      }
    }

    // Un-premultiply a premultiplied sample for straight-alpha canvas compositing
    vec4 straightAlpha(vec4 pm) {
      vec3 rgb = pm.a > 0.001 ? min(pm.rgb / pm.a, vec3(1.0)) : vec3(0.0);
      return vec4(rgb, pm.a);
    }

    void main() {
      // Ray impact parameter b = |ro x rd| (Schwarzschild units, r_s = 1): the critical
      // shadow boundary sits at b_crit = 3*sqrt(3)/2 ~ 2.598 (photon sphere r = 1.5).
      vec3 fwd = normalize(-uCamPos);
      vec3 worldUp = vec3(0.0, 1.0, 0.0);
      vec3 right = normalize(cross(fwd, worldUp));
      vec3 up = cross(right, fwd);
      float bhScale = (uMode > 0.5 ? 4.85 : 5.05) * uFitScale;
      vec3 ro = uCamPos * bhScale;
      vec3 rd = normalize(fwd + right * (vNDC.x * uAspect * uTanHalfFov) + up * (vNDC.y * uTanHalfFov));
      float bImpact = length(cross(ro, rd));

      // Adaptive 4x rotated-grid supersampling (RGSS) only inside the narrow critical band
      // around the shadow rim / photon ring; the rest of the frame traces a single ray.
      if (bImpact > 2.05 && bImpact < 3.30) {
        vec2 px = 2.0 / max(uResolution, vec2(1.0)); // one device pixel in NDC units
        vec4 s0 = traceSample(vNDC + vec2( 1.0,  3.0) * 0.125 * px);
        vec4 s1 = traceSample(vNDC + vec2( 3.0, -1.0) * 0.125 * px);
        vec4 s2 = traceSample(vNDC + vec2(-1.0, -3.0) * 0.125 * px);
        vec4 s3 = traceSample(vNDC + vec2(-3.0,  1.0) * 0.125 * px);
        gl_FragColor = straightAlpha(0.25 * (s0 + s1 + s2 + s3));
      } else {
        gl_FragColor = straightAlpha(traceSample(vNDC));
      }
    }
  `;

  // 3D Particle System shader (galaxies, nebulae, supernova, magnetic field, pulsar jets, background stars)
  const PARTICLE_VS = `
    attribute vec3 aPos;
    attribute vec3 aCol;
    attribute float aSize;
    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uModel;
    uniform float uPointScale;
    varying vec3 vCol;
    void main() {
      vec4 mv = uView * uModel * vec4(aPos, 1.0);
      gl_Position = uProj * mv;
      float depth = max(0.4, -mv.z);
      gl_PointSize = clamp(aSize * uPointScale / depth, 1.2, 92.0);
      vCol = aCol;
    }
  `;

  const PARTICLE_FS = `
    precision highp float;
    varying vec3 vCol;
    uniform float uAlpha;
    uniform float uSoftness;
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float d = dot(p, p);
      if (d > 1.0) discard;
      float g = pow(1.0 - d, uSoftness);
      gl_FragColor = vec4(vCol * g, g * uAlpha);
    }
  `;

  // ---- PROCEDURAL 3D PARTICLE SCENE GENERATORS ----
  function makeBgStars() {
    const rng = mulberry32(101);
    const n = 420;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = rng() * 2 - 1, phi = rng() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u), r = 24 + rng() * 8;
      pos[i*3] = r * s * Math.cos(phi);
      pos[i*3+1] = r * u;
      pos[i*3+2] = r * s * Math.sin(phi);
      const tint = rng();
      const b = 0.45 + rng() * 0.55;
      col[i*3]   = b * (tint < 0.3 ? 0.78 : 1.0);
      col[i*3+1] = b * (tint < 0.3 ? 0.88 : tint < 0.7 ? 0.96 : 0.86);
      col[i*3+2] = b * (tint > 0.7 ? 0.72 : 1.0);
      size[i] = 1.6 + Math.pow(rng(), 3) * 3.8;
    }
    return { pos, col, size, count: n };
  }

  function makeSpiralGalaxy(seed, opts) {
    const rng = mulberry32(seed);
    const n = opts.count || 4200;
    const arms = opts.arms || 4;
    const twist = opts.twist || 3.8;
    const radius = opts.radius || 1.85;
    const barLen = opts.bar || 0.32;
    const bulgeFrac = opts.bulgeFrac || 0.24;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      let x, y, z, rCol, gCol, bCol, sz;
      if (i < n * bulgeFrac) {
        // Dense warm central bulge & bar
        const r = Math.pow(rng(), 1.9) * (radius * 0.34);
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        x = r * Math.sin(phi) * Math.cos(theta) * (1 + barLen);
        y = r * Math.cos(phi) * 0.42;
        z = r * Math.sin(phi) * Math.sin(theta) * (1 - barLen * 0.45);
        const core = 1 - r / (radius * 0.34);
        rCol = 1.0;
        gCol = 0.76 + core * 0.22;
        bCol = 0.45 + core * 0.42;
        sz = 0.14 + rng() * 0.24;
      } else {
        // Logarithmic spiral arms
        const arm = i % arms;
        const t = Math.pow(rng(), 0.78);
        const r = 0.18 + t * (radius - 0.18);
        const baseAngle = (arm / arms) * Math.PI * 2 + r * twist;
        const spread = (0.09 + t * 0.21) * gaussian(rng);
        const ang = baseAngle + spread;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y = gaussian(rng) * (0.04 + 0.075 * (1 - t));
        const isNebulaWisp = rng() < 0.14;
        const pink = rng() < 0.09 && t > 0.18 && t < 0.85;
        if (isNebulaWisp) {
          rCol = 0.48 + (1 - t) * 0.42;
          gCol = 0.65 + (1 - t) * 0.22;
          bCol = 1.0;
          sz = 0.36 + rng() * 0.32;
        } else if (pink) {
          rCol = 1.0; gCol = 0.44; bCol = 0.75;
          sz = 0.22 + rng() * 0.24;
        } else {
          const hot = rng();
          rCol = 0.62 + (1 - t) * 0.38;
          gCol = 0.78 + (1 - t) * 0.18;
          bCol = 0.96 + hot * 0.04;
          sz = 0.11 + Math.pow(rng(), 2.1) * 0.28;
        }
      }
      pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z;
      col[i*3] = rCol; col[i*3+1] = gCol; col[i*3+2] = bCol;
      size[i] = sz;
    }

    // Optional satellite dwarf galaxies for Andromeda
    if (opts.satellites) {
      let idx = n - 260;
      const sats = [
        { cx: 1.05, cy: 0.42, cz: 0.55, rad: 0.22 },
        { cx: -1.18, cy: -0.34, cz: -0.62, rad: 0.26 }
      ];
      for (const sat of sats) {
        for (let k = 0; k < 130 && idx < n; k++, idx++) {
          const r = Math.pow(rng(), 1.8) * sat.rad;
          const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
          pos[idx*3]   = sat.cx + r * Math.sin(ph) * Math.cos(th);
          pos[idx*3+1] = sat.cy + r * Math.cos(ph) * 0.7;
          pos[idx*3+2] = sat.cz + r * Math.sin(ph) * Math.sin(th);
          col[idx*3] = 1.0; col[idx*3+1] = 0.88; col[idx*3+2] = 0.68;
          size[idx] = 0.14 + rng() * 0.18;
        }
      }
    }
    return { pos, col, size, count: n };
  }

  function makeEllipticalGalaxy() {
    const rng = mulberry32(303);
    const n = 3800;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const r = Math.pow(rng(), 2.15) * 1.75;
      const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
      pos[i*3]   = r * Math.sin(ph) * Math.cos(th) * 1.38;
      pos[i*3+1] = r * Math.cos(ph) * 0.82;
      pos[i*3+2] = r * Math.sin(ph) * Math.sin(th) * 0.92;
      const core = Math.max(0, 1 - r / 1.5);
      col[i*3]   = 1.0;
      col[i*3+1] = 0.70 + core * 0.27;
      col[i*3+2] = 0.36 + core * 0.45;
      size[i] = (0.10 + rng() * 0.22) * (0.7 + core * 0.6);
    }
    return { pos, col, size, count: n };
  }

  function makeGalaxyGroup() {
    const rng = mulberry32(404);
    const members = [
      { type: 'spiral', cx: -0.78, cy:  0.22, cz:  0.38, r: 0.74, rx: 0.45, rz: 0.3,  tint: [0.72, 0.84, 1.0], count: 1200 },
      { type: 'spiral', cx:  0.86, cy: -0.18, cz: -0.30, r: 0.64, rx: -0.55, rz: -0.4, tint: [0.78, 0.88, 1.0], count: 1050 },
      { type: 'spiral', cx:  0.08, cy:  0.66, cz: -0.58, r: 0.42, rx: 0.9,  rz: 0.2,  tint: [0.68, 0.90, 1.0], count: 600 },
      { type: 'ellip',  cx: -0.18, cy: -0.68, cz:  0.52, r: 0.34, rx: 0.2,  rz: 0.5,  tint: [1.0,  0.82, 0.55], count: 480 },
      { type: 'ellip',  cx:  0.55, cy:  0.42, cz:  0.72, r: 0.26, rx: -0.3, rz: 0.1,  tint: [1.0,  0.86, 0.65], count: 350 },
      { type: 'ellip',  cx: -0.92, cy: -0.38, cz: -0.65, r: 0.28, rx: 0.4,  rz: -0.3, tint: [0.95, 0.76, 0.88], count: 320 }
    ];
    const total = members.reduce((s, m) => s + m.count, 0);
    const pos = new Float32Array(total * 3), col = new Float32Array(total * 3), size = new Float32Array(total);
    let idx = 0;
    for (const m of members) {
      const cxA = Math.cos(m.rx), sxA = Math.sin(m.rx);
      const czA = Math.cos(m.rz), szA = Math.sin(m.rz);
      for (let i = 0; i < m.count; i++, idx++) {
        let lx, ly, lz, core;
        if (m.type === 'spiral') {
          const t = Math.pow(rng(), 0.85);
          const rr = t * m.r;
          const arm = i % 2;
          const ang = arm * Math.PI + rr * 5.2 + gaussian(rng) * (0.22 + t * 0.4);
          lx = Math.cos(ang) * rr;
          lz = Math.sin(ang) * rr;
          ly = gaussian(rng) * (0.03 + 0.05 * (1 - t));
          core = Math.max(0, 1 - t * 1.6);
        } else {
          const rr = Math.pow(rng(), 2.0) * m.r;
          const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
          lx = rr * Math.sin(ph) * Math.cos(th) * 1.25;
          ly = rr * Math.cos(ph) * 0.85;
          lz = rr * Math.sin(ph) * Math.sin(th);
          core = Math.max(0, 1 - rr / m.r);
        }
        // Rotate local point by rx, rz
        const y1 = ly * cxA - lz * sxA, z1 = ly * sxA + lz * cxA;
        const x2 = lx * czA - y1 * szA, y2 = lx * szA + y1 * czA;
        pos[idx*3] = m.cx + x2; pos[idx*3+1] = m.cy + y2; pos[idx*3+2] = m.cz + z1;
        col[idx*3]   = m.tint[0] * (1 - core) + 1.0 * core;
        col[idx*3+1] = m.tint[1] * (1 - core) + 0.92 * core;
        col[idx*3+2] = m.tint[2] * (1 - core) + 0.72 * core;
        size[idx] = 0.09 + rng() * 0.18 + core * 0.12;
      }
    }
    return { pos, col, size, count: total };
  }

  function makeNebula() {
    const rng = mulberry32(505);
    const cloudCount = 520, starCount = 380;
    const cPos = new Float32Array(cloudCount * 3), cCol = new Float32Array(cloudCount * 3), cSize = new Float32Array(cloudCount);
    const lobes = [
      { cx: 0.0,  cy: 0.0,  cz: 0.0,  rad: 1.05, rgb: [0.95, 0.34, 0.62] },
      { cx: 0.55, cy: 0.32, cz: 0.25, rad: 0.85, rgb: [0.24, 0.78, 0.96] },
      { cx:-0.58, cy:-0.25, cz: 0.35, rad: 0.88, rgb: [0.64, 0.32, 0.95] },
      { cx: 0.18, cy:-0.45, cz:-0.42, rad: 0.82, rgb: [1.0,  0.58, 0.28] },
      { cx:-0.25, cy: 0.48, cz:-0.35, rad: 0.78, rgb: [0.30, 0.90, 0.82] }
    ];
    for (let i = 0; i < cloudCount; i++) {
      const l = lobes[i % lobes.length];
      const r = Math.pow(rng(), 0.75) * l.rad;
      const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
      // Filamentary curl
      const wx = r * Math.sin(ph) * Math.cos(th);
      const wy = r * Math.cos(ph);
      const wz = r * Math.sin(ph) * Math.sin(th);
      cPos[i*3]   = l.cx + wx + Math.sin(wy * 3.0) * 0.18;
      cPos[i*3+1] = l.cy + wy + Math.cos(wz * 3.0) * 0.15;
      cPos[i*3+2] = l.cz + wz + Math.sin(wx * 3.0) * 0.18;
      const fade = 0.55 + rng() * 0.45;
      cCol[i*3]   = l.rgb[0] * fade;
      cCol[i*3+1] = l.rgb[1] * fade;
      cCol[i*3+2] = l.rgb[2] * fade;
      cSize[i] = 0.48 + rng() * 0.95;
    }
    const sPos = new Float32Array(starCount * 3), sCol = new Float32Array(starCount * 3), sSize = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const r = Math.pow(rng(), 1.3) * 1.55;
      const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
      sPos[i*3]   = r * Math.sin(ph) * Math.cos(th);
      sPos[i*3+1] = r * Math.cos(ph);
      sPos[i*3+2] = r * Math.sin(ph) * Math.sin(th);
      const hot = rng();
      sCol[i*3]   = hot < 0.5 ? 0.85 : 1.0;
      sCol[i*3+1] = hot < 0.5 ? 0.95 : 0.92;
      sCol[i*3+2] = hot < 0.5 ? 1.0 : 0.78;
      sSize[i] = 0.10 + Math.pow(rng(), 2.5) * 0.34;
    }
    return {
      clouds: { pos: cPos, col: cCol, size: cSize, count: cloudCount },
      stars:  { pos: sPos, col: sCol, size: sSize, count: starCount }
    };
  }

  function makeSupernova() {
    const rng = mulberry32(606);
    const n = 2800;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
      const dirX = Math.sin(ph) * Math.cos(th);
      const dirY = Math.cos(ph);
      const dirZ = Math.sin(ph) * Math.sin(th);
      const shell = rng() < 0.72;
      const ripple = 0.14 * Math.sin(th * 5.0) * Math.cos(ph * 4.0);
      const r = shell
        ? (0.98 + ripple + gaussian(rng) * 0.16)
        : (0.25 + Math.pow(rng(), 0.7) * 1.35);
      pos[i*3] = dirX * r; pos[i*3+1] = dirY * r; pos[i*3+2] = dirZ * r;
      if (r < 0.58) {
        col[i*3] = 1.0; col[i*3+1] = 0.96; col[i*3+2] = 0.85;
        size[i] = 0.25 + rng() * 0.35;
      } else if (r < 1.12) {
        const mixT = (r - 0.58) / 0.54;
        col[i*3]   = 1.0;
        col[i*3+1] = 0.62 - mixT * 0.35;
        col[i*3+2] = 0.18 + mixT * 0.55;
        size[i] = 0.22 + rng() * 0.42;
      } else {
        col[i*3] = 0.34; col[i*3+1] = 0.72; col[i*3+2] = 1.0;
        size[i] = 0.26 + rng() * 0.44;
      }
    }
    return { pos, col, size, count: n };
  }

  function makePlanetaryNebulaShell() {
    const rng = mulberry32(707);
    const n = 1500;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
      // Slight bipolar hourglass / ring nebula shape
      const bipolar = 1.0 + 0.24 * Math.pow(Math.cos(ph), 2);
      const r = (0.95 + gaussian(rng) * 0.12) * bipolar;
      pos[i*3]   = r * Math.sin(ph) * Math.cos(th);
      pos[i*3+1] = r * Math.cos(ph);
      pos[i*3+2] = r * Math.sin(ph) * Math.sin(th);
      const t = Math.abs(Math.cos(ph));
      col[i*3]   = 0.22 + t * 0.72;
      col[i*3+1] = 0.88 - t * 0.42;
      col[i*3+2] = 0.95 - t * 0.10;
      size[i] = 0.28 + rng() * 0.38;
    }
    return { pos, col, size, count: n };
  }

  function makeMagneticField(includeJets) {
    const pos = [], col = [], size = [];
    const loops = 12;
    const stepsPerLoop = 56;
    for (let l = 0; l < loops; l++) {
      const phi = (l / loops) * Math.PI * 2;
      const Rmax = (l % 2 === 0) ? 1.45 : 1.08;
      for (let s = 1; s < stepsPerLoop; s++) {
        const theta = (s / stepsPerLoop) * Math.PI;
        const r = Math.max(0.36, Rmax * Math.pow(Math.sin(theta), 2));
        const x = r * Math.sin(theta) * Math.cos(phi);
        const y = r * Math.cos(theta);
        const z = r * Math.sin(theta) * Math.sin(phi);
        pos.push(x, y, z);
        const pole = Math.abs(Math.cos(theta));
        col.push(0.28 + pole * 0.45, 0.76 + pole * 0.22, 1.0);
        size.push(0.17 + pole * 0.10);
      }
    }
    if (includeJets) {
      const rng = mulberry32(808);
      for (let dir of [-1, 1]) {
        for (let i = 0; i < 420; i++) {
          const t = Math.pow(rng(), 0.75);
          const dist = 0.38 + t * 1.85;
          const cone = 0.04 + t * 0.22;
          const ang = rng() * Math.PI * 2;
          const rad = Math.sqrt(rng()) * cone;
          pos.push(Math.cos(ang) * rad, dir * dist, Math.sin(ang) * rad);
          const b = 1 - t * 0.65;
          col.push(0.55 * b + 0.35, 0.92 * b + 0.08, 1.0);
          size.push(0.24 + (1 - t) * 0.34);
        }
      }
    }
    return {
      pos: new Float32Array(pos),
      col: new Float32Array(col),
      size: new Float32Array(size),
      count: pos.length / 3
    };
  }

  function makeStellarWind() {
    const rng = mulberry32(909);
    const n = 500;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
      const r = 1.05 + rng() * 0.85;
      pos[i*3]   = r * Math.sin(ph) * Math.cos(th);
      pos[i*3+1] = r * Math.cos(ph);
      pos[i*3+2] = r * Math.sin(ph) * Math.sin(th);
      const f = 1 - (r - 1.05) / 0.85;
      col[i*3] = 0.45 * f; col[i*3+1] = 0.78 * f; col[i*3+2] = 1.0 * f;
      size[i] = 0.14 + rng() * 0.22;
    }
    return { pos, col, size, count: n };
  }

  // ---- TOPIC CONFIGS (all 24 topics in topics.js) ----
  const TOPIC_CONFIG = {
    sun:       { kind: 'sun',    tex: 'sun',     tilt: 7.25,  dist: 3.55, yaw: 0.4,  pitch: 0.18, spin: 0.12 },
    mercury:   { kind: 'planet', tex: 'mercury', tilt: 0.03,  dist: 3.15, yaw: 0.6,  pitch: 0.16, spin: 0.14, rim: [0.78,0.76,0.74], rimS: 0.22, amb: 0.13 },
    venus:     { kind: 'planet', tex: 'venus',   tilt: 177.4, dist: 3.15, yaw: 0.55, pitch: 0.14, spin: -0.09, rim: [1.0,0.82,0.48], rimS: 0.62, amb: 0.16, atmo: [1.0,0.80,0.44], atmoI: 0.55 },
    earth:     { kind: 'earth',  tex: 'earth',   tilt: 23.4,  dist: 3.15, yaw: 0.55, pitch: 0.24, spin: 0.16, rim: [0.32,0.70,1.0], rimS: 0.78, amb: 0.13, atmo: [0.34,0.72,1.0], atmoI: 0.72 },
    moon:      { kind: 'planet', tex: 'moon',    tilt: 6.7,   dist: 3.15, yaw: 0.50, pitch: 0.10, spin: 0.12, rim: [0.85,0.88,0.94], rimS: 0.18, amb: 0.13 },
    mars:      { kind: 'planet', tex: 'mars',    tilt: 25.2,  dist: 3.15, yaw: 0.85, pitch: 0.20, spin: 0.16, rim: [0.98,0.56,0.38], rimS: 0.48, amb: 0.13, atmo: [0.96,0.54,0.36], atmoI: 0.35 },
    jupiter:   { kind: 'planet', tex: 'jupiter', tilt: 3.1,   dist: 3.25, yaw: 0.85, pitch: 0.14, spin: 0.26, rim: [0.98,0.86,0.68], rimS: 0.34, amb: 0.15, oblate: 0.935 },
    saturn:    { kind: 'saturn', tex: 'saturn',  tilt: 26.7,  dist: 5.05, yaw: 0.52, pitch: 0.34, spin: 0.22, rim: [0.98,0.90,0.68], rimS: 0.32, amb: 0.15, oblate: 0.905 },
    uranus:    { kind: 'uranus', tex: 'uranus',  tilt: 97.8,  dist: 4.15, yaw: 0.55, pitch: 0.22, spin: 0.20, rim: [0.58,0.94,0.98], rimS: 0.55, amb: 0.16, atmo: [0.55,0.92,0.98], atmoI: 0.42 },
    neptune:   { kind: 'planet', tex: 'neptune', tilt: 28.3,  dist: 3.20, yaw: 0.55, pitch: 0.18, spin: 0.22, rim: [0.34,0.62,1.0], rimS: 0.65, amb: 0.16, atmo: [0.32,0.58,1.0], atmoI: 0.55 },

    nebula:    { kind: 'nebula',    dist: 3.65, yaw: 0.3,  pitch: 0.20, spin: 0.11 },
    star:      { kind: 'star',      dist: 3.15, yaw: 0.2,  pitch: 0.16, spin: 0.14, hot: [1.0,0.98,0.86], mid: [1.0,0.78,0.30], cool: [0.88,0.38,0.08], halo1: [1.0,0.90,0.55], halo2: [1.0,0.48,0.10], scale: 3.8, speed: 0.22 },
    blue:      { kind: 'blue',      dist: 3.25, yaw: 0.3,  pitch: 0.18, spin: 0.24, hot: [0.95,0.99,1.0], mid: [0.42,0.76,1.0], cool: [0.12,0.32,0.88], halo1: [0.75,0.92,1.0], halo2: [0.18,0.48,1.0], scale: 4.5, speed: 0.38 },
    giant:     { kind: 'giant',     dist: 3.05, yaw: 0.2,  pitch: 0.15, spin: 0.08, hot: [1.0,0.74,0.30], mid: [0.92,0.28,0.08], cool: [0.42,0.05,0.02], halo1: [1.0,0.46,0.16], halo2: [0.72,0.12,0.04], scale: 2.3, speed: 0.14 },
    white:     { kind: 'white',     dist: 3.35, yaw: 0.4,  pitch: 0.28, spin: 0.15 },
    nova:      { kind: 'nova',      dist: 3.55, yaw: 0.25, pitch: 0.22, spin: 0.12 },

    hole:      { kind: 'hole',      dist: 4.15, yaw: 0.30, pitch: 0.18, spin: 0.16 },
    disk:      { kind: 'disk',      dist: 4.65, yaw: 0.35, pitch: 0.17, spin: 0.16 },
    neutron:   { kind: 'neutron',   dist: 3.55, yaw: 0.35, pitch: 0.26, spin: 0.45 },
    pulsar:    { kind: 'pulsar',    dist: 4.15, yaw: 0.35, pitch: 0.26, spin: 1.45 },

    milky:     { kind: 'milky',     dist: 4.25, yaw: 0.45, pitch: 0.62, spin: 0.11 },
    andromeda: { kind: 'andromeda', dist: 4.25, yaw: 0.35, pitch: 0.48, spin: 0.10 },
    ellipse:   { kind: 'ellipse',   dist: 3.85, yaw: 0.40, pitch: 0.32, spin: 0.10 },
    group:     { kind: 'group',     dist: 4.35, yaw: 0.35, pitch: 0.30, spin: 0.10 }
  };

  window.createGlobe3D = function createGlobe3D(canvas, options) {
    const opts = options || {};
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false, preserveDrawingBuffer: true }) ||
               canvas.getContext('experimental-webgl', { alpha: true, antialias: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) {
      return { supported: false };
    }

    // Programs
    const progPlanet   = createProgram(gl, PLANET_VS, PLANET_FS);
    const progCloud    = createProgram(gl, PLANET_VS, CLOUD_FS);
    const progAtmo     = createProgram(gl, PLANET_VS, ATMO_FS);
    const progRing     = createProgram(gl, RING_VS,   RING_FS);
    const progStar     = createProgram(gl, PLANET_VS, STAR_FS);
    const progHalo     = createProgram(gl, HALO_VS,   HALO_FS);
    const progBlack    = createProgram(gl, PLANET_VS, BLACK_FS);
    const progRelBH    = createProgram(gl, REL_BH_VS, REL_BH_FS);
    const progParticle = createProgram(gl, PARTICLE_VS, PARTICLE_FS);

    if (!progPlanet || !progRing || !progStar || !progHalo || !progParticle) {
      return { supported: false };
    }

    function uploadMesh(mesh) {
      const vbPos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbPos);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.pos, gl.STATIC_DRAW);

      let vbNorm = null;
      if (mesh.norm) {
        vbNorm = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbNorm);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.norm, gl.STATIC_DRAW);
      }

      const vbUV = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbUV);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.uv, gl.STATIC_DRAW);

      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);

      return { vbPos, vbNorm, vbUV, ib, count: mesh.idx.length };
    }

    function uploadParticles(p) {
      const vbPos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbPos);
      gl.bufferData(gl.ARRAY_BUFFER, p.pos, gl.STATIC_DRAW);
      const vbCol = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbCol);
      gl.bufferData(gl.ARRAY_BUFFER, p.col, gl.STATIC_DRAW);
      const vbSize = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbSize);
      gl.bufferData(gl.ARRAY_BUFFER, p.size, gl.STATIC_DRAW);
      return { vbPos, vbCol, vbSize, count: p.count };
    }

    const sphereMesh     = uploadMesh(buildSphere(48, 64));
    const saturnRingMesh = uploadMesh(buildRing(1.24, 2.32, 96));
    const uranusRingMesh = uploadMesh(buildRing(1.36, 1.88, 96));
    const accDiskMesh    = uploadMesh(buildRing(0.72, 2.28, 96));
    const quadMesh       = uploadMesh(buildQuad());

    const bgStarsBuf = uploadParticles(makeBgStars());
    const particleCache = {};
    function getParticles(key) {
      if (particleCache[key]) return particleCache[key];
      let data;
      if (key === 'milky') data = uploadParticles(makeSpiralGalaxy(111, { count: 4200, arms: 4, twist: 3.6, radius: 1.9, bar: 0.36, bulgeFrac: 0.24 }));
      else if (key === 'andromeda') data = uploadParticles(makeSpiralGalaxy(222, { count: 4400, arms: 2, twist: 4.5, radius: 1.95, bar: 0.14, bulgeFrac: 0.30, satellites: true }));
      else if (key === 'ellipse') data = uploadParticles(makeEllipticalGalaxy());
      else if (key === 'group') data = uploadParticles(makeGalaxyGroup());
      else if (key === 'nebula') {
        const neb = makeNebula();
        data = { clouds: uploadParticles(neb.clouds), stars: uploadParticles(neb.stars) };
      } else if (key === 'nova') data = uploadParticles(makeSupernova());
      else if (key === 'white') data = uploadParticles(makePlanetaryNebulaShell());
      else if (key === 'neutron') data = uploadParticles(makeMagneticField(false));
      else if (key === 'pulsar') data = uploadParticles(makeMagneticField(true));
      else if (key === 'wind') data = uploadParticles(makeStellarWind());
      particleCache[key] = data;
      return data;
    }

    // Texture cache
    const textures = new Map();
    const whiteTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, whiteTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([30, 50, 90, 255]));

    const blackTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, blackTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));

    function getTexture(name, clampEdge) {
      if (textures.has(name)) return textures.get(name);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([24, 42, 78, 255]));
      textures.set(name, tex);

      const img = new Image();
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, clampEdge ? gl.CLAMP_TO_EDGE : gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      };
      img.src = `images/tex/${name}.webp`;
      return tex;
    }

    // Camera & Interaction State
    let topicId = 'earth';
    let cfg = TOPIC_CONFIG.earth;
    let yaw = cfg.yaw, pitch = cfg.pitch, dist = cfg.dist;
    let targetDist = cfg.dist;
    let velYaw = 0, velPitch = 0;
    let autoSpin = true;
    let spinAngle = 0;
    let plasmaTime = 0;
    let idleResumeAt = 0;
    let visible = true;
    let destroyed = false;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointers = new Map();
    let lastPinchDist = 0;

    function notifyInteract() {
      if (opts.onInteract) opts.onInteract();
    }

    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      velYaw = 0; velPitch = 0;
      idleResumeAt = performance.now() + 2600;
      if (pointers.size === 2) {
        const pts = [...pointers.values()];
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
      notifyInteract();
    });

    canvas.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      e.preventDefault();
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      idleResumeAt = performance.now() + 2600;

      if (pointers.size === 1) {
        const sens = 0.0072;
        yaw -= dx * sens;
        pitch = Math.max(-1.46, Math.min(1.46, pitch + dy * sens));
        velYaw = -dx * sens * 0.72;
        velPitch = dy * sens * 0.72;
      } else if (pointers.size === 2) {
        const pts = [...pointers.values()];
        const curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist > 4) {
          const ratio = lastPinchDist / Math.max(4, curDist);
          targetDist = Math.max(1.85, Math.min(6.2, targetDist * ratio));
        }
        lastPinchDist = curDist;
      }
    });

    function endPointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) lastPinchDist = 0;
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);

    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = Math.exp(e.deltaY * 0.0012);
      targetDist = Math.max(1.85, Math.min(6.2, targetDist * factor));
      notifyInteract();
    }, { passive: false });

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // Draw helpers
    function bindAttrib(prog, name, buf, size) {
      const loc = gl.getAttribLocation(prog, name);
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }

    function drawParticles(buf, proj, view, model, pointScale, alpha, softness, additive) {
      gl.useProgram(progParticle);
      gl.uniformMatrix4fv(gl.getUniformLocation(progParticle, 'uProj'), false, proj);
      gl.uniformMatrix4fv(gl.getUniformLocation(progParticle, 'uView'), false, view);
      gl.uniformMatrix4fv(gl.getUniformLocation(progParticle, 'uModel'), false, model);
      gl.uniform1f(gl.getUniformLocation(progParticle, 'uPointScale'), pointScale * dpr);
      gl.uniform1f(gl.getUniformLocation(progParticle, 'uAlpha'), alpha);
      gl.uniform1f(gl.getUniformLocation(progParticle, 'uSoftness'), softness);
      bindAttrib(progParticle, 'aPos', buf.vbPos, 3);
      bindAttrib(progParticle, 'aCol', buf.vbCol, 3);
      bindAttrib(progParticle, 'aSize', buf.vbSize, 1);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.POINTS, 0, buf.count);
      gl.depthMask(true);
    }

    function drawHalo(proj, view, scale, col1, col2, mode, time, depthTest) {
      gl.useProgram(progHalo);
      gl.uniformMatrix4fv(gl.getUniformLocation(progHalo, 'uProj'), false, proj);
      gl.uniformMatrix4fv(gl.getUniformLocation(progHalo, 'uView'), false, view);
      gl.uniform3f(gl.getUniformLocation(progHalo, 'uCenter'), 0, 0, 0);
      gl.uniform1f(gl.getUniformLocation(progHalo, 'uScale'), scale);
      gl.uniform3fv(gl.getUniformLocation(progHalo, 'uColor1'), col1);
      gl.uniform3fv(gl.getUniformLocation(progHalo, 'uColor2'), col2);
      gl.uniform1f(gl.getUniformLocation(progHalo, 'uMode'), mode);
      gl.uniform1f(gl.getUniformLocation(progHalo, 'uTime'), time);
      bindAttrib(progHalo, 'aPos', quadMesh.vbPos, 3);
      bindAttrib(progHalo, 'aUV', quadMesh.vbUV, 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadMesh.ib);
      if (!depthTest) gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.drawElements(gl.TRIANGLES, quadMesh.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
      if (!depthTest) gl.enable(gl.DEPTH_TEST);
    }

    function drawRelBlackHole(camPos, aspect, pTime, mode) {
      if (!progRelBH) return;
      gl.useProgram(progRelBH);
      const fitScale = Math.max(1.0, 1.0 / Math.max(0.35, aspect));
      gl.uniform3fv(gl.getUniformLocation(progRelBH, 'uCamPos'), camPos);
      gl.uniform1f(gl.getUniformLocation(progRelBH, 'uAspect'), aspect);
      gl.uniform1f(gl.getUniformLocation(progRelBH, 'uTanHalfFov'), Math.tan(0.36));
      gl.uniform1f(gl.getUniformLocation(progRelBH, 'uTime'), pTime);
      gl.uniform1f(gl.getUniformLocation(progRelBH, 'uMode'), mode);
      gl.uniform1f(gl.getUniformLocation(progRelBH, 'uFitScale'), fitScale);
      gl.uniform1f(gl.getUniformLocation(progRelBH, 'uDiskTilt'), mode > 0.5 ? 0.14 : 0.10);
      gl.uniform2f(gl.getUniformLocation(progRelBH, 'uResolution'), canvas.width, canvas.height);
      bindAttrib(progRelBH, 'aPos', quadMesh.vbPos, 3);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadMesh.ib);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawElements(gl.TRIANGLES, quadMesh.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
    }

        function drawSphere(prog, proj, view, model) {
      gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uProj'), false, proj);
      gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uView'), false, view);
      gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uModel'), false, model);
      bindAttrib(prog, 'aPos', sphereMesh.vbPos, 3);
      bindAttrib(prog, 'aNorm', sphereMesh.vbNorm, 3);
      bindAttrib(prog, 'aUV', sphereMesh.vbUV, 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphereMesh.ib);
      gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);
    }

    function drawRing(mesh, proj, view, model, lightDir, camPos, mode, time, tex, planetR) {
      gl.useProgram(progRing);
      gl.uniformMatrix4fv(gl.getUniformLocation(progRing, 'uProj'), false, proj);
      gl.uniformMatrix4fv(gl.getUniformLocation(progRing, 'uView'), false, view);
      gl.uniformMatrix4fv(gl.getUniformLocation(progRing, 'uModel'), false, model);
      gl.uniform3fv(gl.getUniformLocation(progRing, 'uLightDir'), lightDir);
      gl.uniform3fv(gl.getUniformLocation(progRing, 'uCamPos'), camPos);
      gl.uniform1f(gl.getUniformLocation(progRing, 'uMode'), mode);
      gl.uniform1f(gl.getUniformLocation(progRing, 'uTime'), time);
      gl.uniform1f(gl.getUniformLocation(progRing, 'uPlanetRadius'), planetR);
      if (tex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(gl.getUniformLocation(progRing, 'uTex'), 0);
      }
      bindAttrib(progRing, 'aPos', mesh.vbPos, 3);
      bindAttrib(progRing, 'aUV', mesh.vbUV, 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, mode > 1.5 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }

    // Light direction in world space (illuminates front-right-upper hemisphere; rotating around lets you inspect night side too)
    const lightDir = [0.76, 0.28, 0.59];
    let lastTime = performance.now();

    function render(now) {
      if (destroyed) return;
      requestAnimationFrame(render);
      if (!visible || canvas.width < 2 || canvas.height < 2) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      // Inertia & auto-spin
      if (pointers.size === 0) {
        yaw += velYaw;
        pitch = Math.max(-1.46, Math.min(1.46, pitch + velPitch));
        velYaw *= 0.92;
        velPitch *= 0.92;
        if (Math.abs(velYaw) < 0.0001) velYaw = 0;
        if (Math.abs(velPitch) < 0.0001) velPitch = 0;
        if (autoSpin && now > idleResumeAt) {
          spinAngle += (cfg.spin || 0.14) * dt;
        }
      }
      if (autoSpin) {
        plasmaTime += dt;
      }
      dist += (targetDist - dist) * Math.min(1, dt * 10);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      const aspect = canvas.width / canvas.height;
      const proj = M4.perspective(0.72, aspect, 0.1, 100);
      const camPos = [
        dist * Math.cos(pitch) * Math.sin(yaw),
        dist * Math.sin(pitch),
        dist * Math.cos(pitch) * Math.cos(yaw)
      ];
      const view = M4.lookAt(camPos, [0, 0, 0], [0, 1, 0]);

      // Subtle 3D parallax starfield
      drawParticles(bgStarsBuf, proj, view, M4.identity(), 28, 0.72, 2.2, true);

      const kind = cfg.kind;
      const tiltRad = (cfg.tilt || 0) * Math.PI / 180;

      if (kind === 'planet' || kind === 'earth' || kind === 'saturn' || kind === 'uranus') {
        let baseM = M4.rotZ(M4.identity(), tiltRad);
        const ringNormal = [-Math.sin(tiltRad), Math.cos(tiltRad), 0];
        let bodyM = M4.rotY(baseM, spinAngle);
        if (cfg.oblate) bodyM = M4.scale(bodyM, 1, cfg.oblate, 1);

        gl.useProgram(progPlanet);
        gl.disable(gl.BLEND);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, getTexture(cfg.tex, false));
        gl.uniform1i(gl.getUniformLocation(progPlanet, 'uTex'), 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, kind === 'earth' ? getTexture('earth_night', false) : blackTex);
        gl.uniform1i(gl.getUniformLocation(progPlanet, 'uNightTex'), 1);

        gl.uniform3fv(gl.getUniformLocation(progPlanet, 'uLightDir'), lightDir);
        gl.uniform3fv(gl.getUniformLocation(progPlanet, 'uCamPos'), camPos);
        gl.uniform3fv(gl.getUniformLocation(progPlanet, 'uRimColor'), cfg.rim || [0.6, 0.8, 1.0]);
        gl.uniform1f(gl.getUniformLocation(progPlanet, 'uRimStrength'), cfg.rimS || 0.3);
        gl.uniform1f(gl.getUniformLocation(progPlanet, 'uAmbient'), cfg.amb || 0.1);
        gl.uniform1f(gl.getUniformLocation(progPlanet, 'uIsEarth'), kind === 'earth' ? 1 : 0);
        gl.uniform1f(gl.getUniformLocation(progPlanet, 'uHasRingShadow'), kind === 'saturn' ? 1 : 0);
        gl.uniform3fv(gl.getUniformLocation(progPlanet, 'uRingNormal'), ringNormal);
        gl.uniform2f(gl.getUniformLocation(progPlanet, 'uRingBounds'), 1.24, 2.32);
        gl.uniform1f(gl.getUniformLocation(progPlanet, 'uTime'), t);
        drawSphere(progPlanet, proj, view, bodyM);

        // Earth drifting cloud sphere
        if (kind === 'earth') {
          gl.useProgram(progCloud);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(false);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, getTexture('earth_clouds', false));
          gl.uniform1i(gl.getUniformLocation(progCloud, 'uTex'), 0);
          gl.uniform3fv(gl.getUniformLocation(progCloud, 'uLightDir'), lightDir);
          gl.uniform3fv(gl.getUniformLocation(progCloud, 'uCamPos'), camPos);
          gl.uniform1f(gl.getUniformLocation(progCloud, 'uOffset'), t * 0.0045);
          const cloudM = M4.scale(bodyM, 1.016, 1.016, 1.016);
          drawSphere(progCloud, proj, view, cloudM);
          gl.depthMask(true);
        }

        // Outer atmospheric Fresnel shell
        if (cfg.atmo) {
          gl.useProgram(progAtmo);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          gl.depthMask(false);
          gl.uniform3fv(gl.getUniformLocation(progAtmo, 'uCamPos'), camPos);
          gl.uniform3fv(gl.getUniformLocation(progAtmo, 'uLightDir'), lightDir);
          gl.uniform3fv(gl.getUniformLocation(progAtmo, 'uColor'), cfg.atmo);
          gl.uniform1f(gl.getUniformLocation(progAtmo, 'uPower'), 3.4);
          gl.uniform1f(gl.getUniformLocation(progAtmo, 'uIntensity'), cfg.atmoI || 0.5);
          const atmoM = M4.scale(bodyM, 1.055, 1.055, 1.055);
          drawSphere(progAtmo, proj, view, atmoM);
          gl.depthMask(true);
        }

        // Saturn & Uranus 3D rings
        if (kind === 'saturn') {
          drawRing(saturnRingMesh, proj, view, baseM, lightDir, camPos, 0, t, getTexture('saturn_ring', true), 0.99);
        } else if (kind === 'uranus') {
          drawRing(uranusRingMesh, proj, view, baseM, lightDir, camPos, 1, t, null, 0.99);
        }
      } else if (kind === 'sun' || kind === 'star' || kind === 'blue' || kind === 'giant') {
        const isSun = kind === 'sun';
        const halo1 = isSun ? [1.0, 0.85, 0.42] : cfg.halo1;
        const halo2 = isSun ? [1.0, 0.36, 0.05] : cfg.halo2;
        drawHalo(proj, view, kind === 'giant' ? 2.15 : 1.95, halo1, halo2, 0, t, false);

        const bodyM = M4.rotY(M4.rotZ(M4.identity(), tiltRad), spinAngle);
        gl.useProgram(progStar);
        gl.disable(gl.BLEND);
        if (isSun) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, getTexture('sun', false));
          gl.uniform1i(gl.getUniformLocation(progStar, 'uTex'), 0);
        }
        gl.uniform1f(gl.getUniformLocation(progStar, 'uUseTex'), isSun ? 1 : 0);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uCamPos'), camPos);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorHot'), cfg.hot || [1,0.95,0.8]);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorMid'), cfg.mid || [1,0.6,0.15]);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorCool'), cfg.cool || [0.7,0.2,0.05]);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uTime'), t);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uScale'), cfg.scale || 3.5);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uSpeed'), cfg.speed || 0.2);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uHotspot'), 0);
        drawSphere(progStar, proj, view, bodyM);

        if (kind === 'blue') {
          drawParticles(getParticles('wind'), proj, view, M4.rotY(M4.identity(), spinAngle * 0.7), 65, 0.55, 2.0, true);
        }
      } else if (kind === 'white') {
        // White dwarf core + 3D planetary nebula shell
        drawHalo(proj, view, 1.95, [0.42, 0.94, 0.98], [0.72, 0.36, 0.96], 2, t, false);
        drawHalo(proj, view, 0.85, [1.0, 1.0, 1.0], [0.65, 0.90, 1.0], 0, t, false);
        const coreM = M4.scale(M4.rotY(M4.identity(), spinAngle), 0.30, 0.30, 0.30);
        gl.useProgram(progStar);
        gl.disable(gl.BLEND);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uUseTex'), 0);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uCamPos'), camPos);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorHot'), [1.0, 1.0, 1.0]);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorMid'), [0.85, 0.96, 1.0]);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorCool'), [0.58, 0.82, 1.0]);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uTime'), t);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uScale'), 4.0);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uSpeed'), 0.3);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uHotspot'), 0);
        drawSphere(progStar, proj, view, coreM);
        drawParticles(getParticles('white'), proj, view, M4.rotY(M4.identity(), spinAngle * 0.45), 95, 0.45, 2.2, true);
      } else if (kind === 'nebula') {
        const neb = getParticles('nebula');
        const m = M4.rotY(M4.identity(), spinAngle * 0.6);
        drawParticles(neb.clouds, proj, view, m, 150, 0.28, 2.2, true);
        drawParticles(neb.stars,  proj, view, m, 80,  0.92, 2.4, true);
      } else if (kind === 'nova') {
        drawHalo(proj, view, 1.65, [1.0, 0.96, 0.82], [1.0, 0.44, 0.14], 0, t, false);
        const m = M4.rotY(M4.identity(), spinAngle * 0.55);
        drawParticles(getParticles('nova'), proj, view, m, 115, 0.52, 2.1, true);
      } else if (kind === 'hole') {
        // Real-time Schwarzschild general-relativistic gravitational lensing (event horizon focus)
        drawRelBlackHole(camPos, aspect, plasmaTime, 0.0);
      } else if (kind === 'disk') {
        // Real-time Schwarzschild general-relativistic gravitational lensing (blazing accretion disk)
        drawRelBlackHole(camPos, aspect, plasmaTime, 1.0);
      } else if (kind === 'neutron' || kind === 'pulsar') {
        const isPulsar = kind === 'pulsar';
        drawHalo(proj, view, 1.25, [0.88, 0.98, 1.0], [0.22, 0.62, 1.0], 0, t, false);
        const axisTilt = isPulsar ? 0.52 : 0.24;
        const rotM = M4.rotY(M4.identity(), spinAngle);
        const magM = M4.rotZ(rotM, axisTilt);
        const coreM = M4.scale(magM, 0.36, 0.36, 0.36);

        gl.useProgram(progStar);
        gl.disable(gl.BLEND);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uUseTex'), 0);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uCamPos'), camPos);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorHot'), [1.0, 1.0, 1.0]);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorMid'), [0.58, 0.90, 1.0]);
        gl.uniform3fv(gl.getUniformLocation(progStar, 'uColorCool'), [0.18, 0.48, 0.96]);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uTime'), t);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uScale'), 5.2);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uSpeed'), 0.6);
        gl.uniform1f(gl.getUniformLocation(progStar, 'uHotspot'), 1);
        drawSphere(progStar, proj, view, coreM);

        drawParticles(getParticles(kind), proj, view, magM, 108, 0.86, 1.9, true);
      } else if (kind === 'milky' || kind === 'andromeda' || kind === 'ellipse' || kind === 'group') {
        const m = M4.rotY(M4.identity(), spinAngle * 0.45);
        if (kind !== 'group') {
          drawHalo(proj, view, kind === 'ellipse' ? 1.55 : 1.15, [1.0, 0.93, 0.74], [0.95, 0.65, 0.30], 0, t, false);
        }
        drawParticles(getParticles(kind), proj, view, m, 98, 0.78, 2.1, true);
      }
    }

    requestAnimationFrame(render);

    return {
      supported: true,
      setTopic(id) {
        topicId = id;
        cfg = TOPIC_CONFIG[id] || TOPIC_CONFIG.earth;
        yaw = cfg.yaw;
        pitch = cfg.pitch;
        dist = cfg.dist;
        targetDist = cfg.dist;
        velYaw = 0;
        velPitch = 0;
        spinAngle = 0;
        idleResumeAt = 0;
        if (cfg.tex) getTexture(cfg.tex, false);
        if (cfg.kind === 'earth') {
          getTexture('earth_clouds', false);
          getTexture('earth_night', false);
        }
        if (cfg.kind === 'saturn') getTexture('saturn_ring', true);
      },
      resetView() {
        yaw = cfg.yaw;
        pitch = cfg.pitch;
        targetDist = cfg.dist;
        velYaw = 0;
        velPitch = 0;
      },
      setAutoSpin(on) {
        autoSpin = !!on;
      },
      isAutoSpin() {
        return autoSpin;
      },
      setVisible(on) {
        visible = !!on;
        if (visible) resize();
      },
      setCamera(newYaw, newPitch, newDist) {
        if (typeof newYaw === 'number') yaw = newYaw;
        if (typeof newPitch === 'number') pitch = Math.max(-1.46, Math.min(1.46, newPitch));
        if (typeof newDist === 'number') { dist = newDist; targetDist = newDist; }
        velYaw = 0; velPitch = 0;
      },
      getCamera() {
        return { yaw, pitch, dist, topicId };
      },
      resize,
      destroy() {
        destroyed = true;
        ro.disconnect();
      }
    };
  };
})();
