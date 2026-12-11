/* =========================================================
   PrismaticBurst — vanilla port
   Original React component: React Bits (prismatic.dev / reactbits.dev)
   Shaders and math kept as-is; only the React shell was replaced
   with plain DOM so it works on a static HTML page.

   Usage:
     const burst = PrismaticBurst.mount(el, { colors: [...] });
     burst.destroy();
   ========================================================= */
(function () {
  'use strict';

  var BLOOM_LEVELS = 4;
  var MAX_PULSES = 4;

  var VERTEX = '#version 300 es\n' +
    'in vec2 aPosition;\n' +
    'void main() {\n' +
    '  gl_Position = vec4(aPosition, 0.0, 1.0);\n' +
    '}';

  var BURST = '#version 300 es\n' + [
    'precision highp float;',
    'precision highp int;',
    'uniform vec2 uResolution;',
    'uniform float uTime;',
    'uniform float uPhase;',
    'uniform float uIntensity;',
    'uniform mat3 uOrient;',
    'uniform int uColorCount;',
    'uniform float uDistort;',
    'uniform vec2 uOffset;',
    'uniform sampler2D uGradient;',
    'uniform float uNoiseAmount;',
    'uniform int uRayCount;',
    'uniform float uZoom;',
    'uniform float uRayWidth;',
    'uniform float uTwist;',
    'uniform float uFlow;',
    'uniform float uCenterFade;',
    'uniform vec4 uPointer;',
    'uniform vec4 uPulses[4];',
    'uniform vec3 uIntro;',
    'uniform float uEncode;',
    'out vec4 outColor;',
    '',
    'float hash21(vec2 p) {',
    '  p = floor(p);',
    '  float f = 52.9829189 * fract(dot(p, vec2(0.065, 0.005)));',
    '  return fract(f);',
    '}',
    '',
    'mat2 rot30() { return mat2(0.8, -0.5, 0.5, 0.8); }',
    '',
    'float layeredNoise(vec2 fragPx) {',
    '  vec2 p = mod(fragPx + vec2(uTime * 30.0, -uTime * 21.0), 1024.0);',
    '  vec2 q = rot30() * p;',
    '  float n = 0.0;',
    '  n += 0.40 * hash21(q);',
    '  n += 0.25 * hash21(q * 2.0 + 17.0);',
    '  n += 0.20 * hash21(q * 4.0 + 47.0);',
    '  n += 0.10 * hash21(q * 8.0 + 113.0);',
    '  n += 0.05 * hash21(q * 16.0 + 191.0);',
    '  return n;',
    '}',
    '',
    'float edgeFade(vec2 frag, vec2 res, vec2 offset) {',
    '  vec2 toC = frag - 0.5 * res - offset;',
    '  float r = length(toC) / (0.5 * min(res.x, res.y) * uCenterFade);',
    '  float x = clamp(r, 0.0, 1.0);',
    '  float q = x * x * x * (x * (x * 6.0 - 15.0) + 10.0);',
    '  float s = q * 0.5;',
    '  s = pow(s, 1.5);',
    '  float tail = 1.0 - pow(1.0 - s, 2.0);',
    '  s = mix(s, tail, 0.2);',
    '  float dn = (layeredNoise(frag * 0.15) - 0.5) * 0.0015 * s;',
    '  return clamp(s + dn, 0.0, 1.0);',
    '}',
    '',
    'vec2 rot2(vec2 v, float a) {',
    '  float s = sin(a);',
    '  float c = cos(a);',
    '  return mat2(c, -s, s, c) * v;',
    '}',
    '',
    'float bendAngle(vec3 q, float t) {',
    '  return 0.8 * sin(q.x * 0.55 + t * 0.6) + 0.7 * sin(q.y * 0.50 - t * 0.5) + 0.6 * sin(q.z * 0.60 + t * 0.7);',
    '}',
    '',
    'void main() {',
    '  vec2 frag = gl_FragCoord.xy;',
    '  float t = uPhase;',
    '  float jitterAmp = 0.1 * clamp(uNoiseAmount, 0.0, 1.0);',
    '  vec2 centered = 2.0 * (frag - uOffset) - uResolution;',
    '  vec3 dir = normalize(vec3(centered, uResolution.y * max(uZoom, 1e-3)));',
    '  float marchT = 0.0;',
    '  vec3 col = vec3(0.0);',
    '  float n = layeredNoise(frag);',
    '  float amp = clamp(uDistort, 0.0, 50.0) * 0.15;',
    '  float edge = 0.5 - 0.35 * (uRayWidth - 1.0);',
    '  mat2 twist = mat2(1.0);',
    '  if (uTwist != 0.0) {',
    '    float a = uTwist * length(centered) / uResolution.y;',
    '    float c = cos(a);',
    '    float s = sin(a);',
    '    twist = mat2(c, s, -s, c);',
    '  }',
    '',
    '  for (int i = 0; i < 44; ++i) {',
    '    vec3 P = marchT * dir;',
    '    P.z -= 2.0;',
    '    float rad = length(P);',
    '    vec3 Pl = P * (10.0 / max(rad, 1e-6));',
    '    if (uTwist != 0.0) Pl.xy = twist * Pl.xy;',
    '    Pl = uOrient * Pl;',
    '',
    '    float stepLen = min(rad - 0.3, n * jitterAmp) + 0.1;',
    '',
    '    vec3 Pb = Pl;',
    '    if (amp > 0.0) {',
    '      float grow = smoothstep(0.35, 3.0, marchT);',
    '      float a1 = amp * grow * bendAngle(Pl * 0.6, t);',
    '      float a2 = 0.5 * amp * grow * bendAngle(Pl.zyx * 0.5 + 3.1, t * 0.9);',
    '      Pb.xz = rot2(Pb.xz, a1);',
    '      Pb.xy = rot2(Pb.xy, a2);',
    '    }',
    '',
    '    float rayPattern = smoothstep(',
    '      edge,',
    '      edge + 0.2,',
    '      sin(Pb.x + cos(Pb.y) * cos(Pb.z)) * sin(Pb.z + sin(Pb.y) * cos(Pb.x + t))',
    '    );',
    '',
    '    if (uRayCount > 0) {',
    '      float ang = atan(Pb.y, Pb.x);',
    '      float comb = 0.5 + 0.5 * cos(float(uRayCount) * ang);',
    '      comb = pow(comb, 3.0);',
    '      rayPattern *= smoothstep(0.15, 0.95, comb);',
    '    }',
    '',
    '    float depth = marchT - uFlow;',
    '    vec3 spectral;',
    '    if (uColorCount > 0) {',
    '      float saw = fract(depth * 0.25);',
    '      float tRay = saw * saw * (3.0 - 2.0 * saw);',
    '      spectral = 2.0 * texture(uGradient, vec2(clamp(tRay, 0.0, 1.0), 0.5)).rgb;',
    '    } else {',
    '      spectral = 1.0 + cos(depth * 3.0 + vec3(0.0, 1.0, 2.0));',
    '    }',
    '',
    '    col += (0.05 / (0.4 + stepLen)) * smoothstep(5.0, 0.0, rad) * spectral * rayPattern;',
    '    marchT += stepLen;',
    '  }',
    '',
    '  col *= edgeFade(frag, uResolution, uOffset);',
    '  col *= uIntensity;',
    '',
    '  float unit = 0.5 * min(uResolution.x, uResolution.y);',
    '  float radius = length(frag - 0.5 * uResolution - uOffset) / unit;',
    '  float lift = 1.0;',
    '  for (int k = 0; k < 4; k++) {',
    '    vec4 pulse = uPulses[k];',
    '    if (pulse.y <= 0.0) continue;',
    '    float d = (radius - pulse.x) / pulse.z;',
    '    lift += pulse.y * exp(-d * d) + pulse.w;',
    '  }',
    '  if (uPointer.z > 0.0) {',
    '    vec2 m = (frag - uPointer.xy) / unit;',
    '    lift += uPointer.z * exp(-dot(m, m) / max(uPointer.w * uPointer.w, 1e-4));',
    '  }',
    '  if (uIntro.z > 0.0) {',
    '    vec2 toC = frag - 0.5 * uResolution - uOffset;',
    '    float ang = atan(toC.y, toC.x);',
    '    float streak = 0.5 + 0.22 * sin(ang * 5.0 + 1.3) + 0.16 * sin(ang * 13.0 + 4.1) + 0.12 * sin(ang * 29.0 + 2.2);',
    '    float front = uIntro.x * (0.7 + 0.3 * streak);',
    '    float d = (radius - front) / 0.2;',
    '    lift += uIntro.y * exp(-d * d);',
    '    lift *= smoothstep(front, front - 0.5, radius);',
    '  }',
    '',
    '  outColor = vec4(col * lift * uEncode, 1.0);',
    '}'
  ].join('\n');

  var DOWNSAMPLE = '#version 300 es\n' + [
    'precision highp float;',
    'uniform sampler2D uSource;',
    'uniform vec2 uTarget;',
    'uniform vec2 uTexel;',
    'uniform float uLimit;',
    'out vec4 outColor;',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uTarget;',
    '  vec3 color = texture(uSource, uv - uTexel).rgb;',
    '  color += texture(uSource, uv + uTexel).rgb;',
    '  color += texture(uSource, uv + vec2(uTexel.x, -uTexel.y)).rgb;',
    '  color += texture(uSource, uv + vec2(-uTexel.x, uTexel.y)).rgb;',
    '  outColor = vec4(min(color * 0.25, vec3(uLimit)), 1.0);',
    '}'
  ].join('\n');

  var BLUR = '#version 300 es\n' + [
    'precision highp float;',
    'uniform sampler2D uSource;',
    'uniform vec2 uTarget;',
    'uniform vec2 uStep;',
    'out vec4 outColor;',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uTarget;',
    '  vec3 color = texture(uSource, uv).rgb * 0.181862;',
    '  color += (texture(uSource, uv + uStep * 1.423135).rgb + texture(uSource, uv - uStep * 1.423135).rgb) * 0.284316;',
    '  color += (texture(uSource, uv + uStep * 3.326702).rgb + texture(uSource, uv - uStep * 3.326702).rgb) * 0.106598;',
    '  color += (texture(uSource, uv + uStep * 5.242989).rgb + texture(uSource, uv - uStep * 5.242989).rgb) * 0.018156;',
    '  outColor = vec4(color, 1.0);',
    '}'
  ].join('\n');

  var COMPOSITE = '#version 300 es\n' + [
    'precision highp float;',
    'uniform sampler2D uScene;',
    'uniform vec2 uSceneSize;',
    'uniform sampler2D uBloom0;',
    'uniform sampler2D uBloom1;',
    'uniform sampler2D uBloom2;',
    'uniform sampler2D uBloom3;',
    'uniform vec2 uView;',
    'uniform float uExact;',
    'uniform float uDecode;',
    'uniform float uBloom;',
    'uniform float uFade;',
    'uniform float uLightMode;',
    'out vec4 outColor;',
    '',
    'vec3 tap(vec2 uv) { return textureLod(uScene, uv, 0.0).rgb; }',
    '',
    'vec3 bicubic(vec2 uv) {',
    '  vec2 position = uv * uSceneSize;',
    '  vec2 center = floor(position - 0.5) + 0.5;',
    '  vec2 f = position - center;',
    '  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));',
    '  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);',
    '  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));',
    '  vec2 w3 = f * f * (-0.5 + 0.5 * f);',
    '  vec2 w12 = w1 + w2;',
    '  vec2 t0 = (center - 1.0) / uSceneSize;',
    '  vec2 t3 = (center + 2.0) / uSceneSize;',
    '  vec2 t12 = (center + w2 / w12) / uSceneSize;',
    '  vec3 result = tap(vec2(t0.x, t0.y)) * w0.x * w0.y;',
    '  result += tap(vec2(t12.x, t0.y)) * w12.x * w0.y;',
    '  result += tap(vec2(t3.x, t0.y)) * w3.x * w0.y;',
    '  result += tap(vec2(t0.x, t12.y)) * w0.x * w12.y;',
    '  result += tap(vec2(t12.x, t12.y)) * w12.x * w12.y;',
    '  result += tap(vec2(t3.x, t12.y)) * w3.x * w12.y;',
    '  result += tap(vec2(t0.x, t3.y)) * w0.x * w3.y;',
    '  result += tap(vec2(t12.x, t3.y)) * w12.x * w3.y;',
    '  result += tap(vec2(t3.x, t3.y)) * w3.x * w3.y;',
    '  return max(result, 0.0);',
    '}',
    '',
    'float smootherstep01(float t) {',
    '  t = clamp(t, 0.0, 1.0);',
    '  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);',
    '}',
    '',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uView;',
    '  vec3 col = uExact > 0.5 ? texelFetch(uScene, ivec2(gl_FragCoord.xy), 0).rgb : bicubic(uv);',
    '  if (uBloom > 0.0) {',
    '    vec3 halo = texture(uBloom0, uv).rgb * 0.42;',
    '    halo += texture(uBloom1, uv).rgb * 0.3;',
    '    halo += texture(uBloom2, uv).rgb * 0.18;',
    '    halo += texture(uBloom3, uv).rgb * 0.1;',
    '    col += halo * uBloom * (uLightMode > 0.5 ? 0.25 : 1.0);',
    '  }',
    '  col = clamp(col * uDecode, 0.0, 1.0);',
    '',
    '  float mask = 1.0;',
    '  float edge = uFade * 0.5;',
    '  if (edge > 0.0) {',
    '    mask *= smootherstep01(uv.x / edge) * smootherstep01((1.0 - uv.x) / edge);',
    '    mask *= smootherstep01(uv.y / edge) * smootherstep01((1.0 - uv.y) / edge);',
    '  }',
    '',
    '  if (uLightMode > 0.5) {',
    '    float energy = max(max(col.r, col.g), col.b);',
    '    vec3 hue = col / max(energy, 0.0001);',
    '    float neutral = min(hue.r, min(hue.g, hue.b));',
    '    hue = max(hue - vec3(neutral * 0.68), vec3(0.0));',
    '    hue /= max(max(hue.r, max(hue.g, hue.b)), 0.0001);',
    '    vec3 pigment = mix(hue, hue * hue, 0.24) * 0.64;',
    '    float coverage = smoothstep(0.001, 0.32, energy);',
    '    coverage = pow(coverage, 0.72) * 0.92 * mask;',
    '    outColor = vec4(pigment * coverage, coverage);',
    '  } else {',
    '    col *= mask;',
    '    outColor = vec4(col, max(col.r, max(col.g, col.b)));',
    '  }',
    '}'
  ].join('\n');

  var QUALITY = { low: 0.35, medium: 0.5, high: 0.7 };
  var MIN_SCALE = 0.2;
  var INTRO_SECONDS = 2.4;
  var PULSE_LIFE = 1.5;
  var ANIMATIONS = { rotate: 0, rotate3d: 1, hover: 2 };

  function clampi(value, min, max) { return Math.min(max, Math.max(min, value)); }

  function toPx(value) {
    if (value == null) return 0;
    if (typeof value === 'number') return value;
    var parsed = parseFloat(String(value).trim().replace('px', ''));
    return isNaN(parsed) ? 0 : parsed;
  }

  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { var c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  function multiply(a, b) {
    var out = new Float32Array(9);
    for (var col = 0; col < 3; col++) {
      for (var row = 0; row < 3; row++) {
        out[col * 3 + row] = a[row] * b[col * 3] + a[3 + row] * b[col * 3 + 1] + a[6 + row] * b[col * 3 + 2];
      }
    }
    return out;
  }

  function compile(gl, type, source) {
    var shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    if (window.__prismaticDebug) console.warn('[PrismaticBurst] shader:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  function link(gl, fragmentSource) {
    var vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    var fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    var program = gl.createProgram();
    if (!vertex || !fragment || !program) return null;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (window.__prismaticDebug) console.warn('[PrismaticBurst] link:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    var uniforms = {};
    var count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < count; i++) {
      var info = gl.getActiveUniform(program, i);
      if (info) uniforms[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, info.name);
    }
    return { program: program, uniforms: uniforms };
  }

  function mount(container, options) {
    if (!container) return null;
    var opts = options || {};

    var canvas = document.createElement('canvas');
    canvas.className = 'prismatic-burst-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    var gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    });

    // Нет WebGL2 — тихо выходим: hero остаётся обычным, без пустого canvas
    if (!gl) {
      if (window.__prismaticDebug) console.warn('[PrismaticBurst] WebGL2 недоступен');
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      return { destroy: function () {}, update: function () {} };
    }

    var settings = {
      colors: Array.isArray(opts.colors) ? opts.colors.slice(0, 64).map(String) : [],
      intensity: Math.max(0, opts.intensity != null ? opts.intensity : 2),
      speed: opts.speed != null ? opts.speed : 0.5,
      animation: ANIMATIONS[opts.animationType] != null ? ANIMATIONS[opts.animationType] : ANIMATIONS.rotate3d,
      distort: Math.max(0, opts.distort || 0),
      rayCount: Math.max(0, Math.floor(opts.rayCount || 0)),
      rayWidth: clampi(opts.rayWidth != null ? opts.rayWidth : 1, 0.2, 2.5),
      zoom: Math.max(0.05, opts.zoom != null ? opts.zoom : 1),
      twist: opts.twist || 0,
      flow: opts.flow || 0,
      centerFade: clampi(opts.centerFade != null ? opts.centerFade : 1, 0.5, 3),
      grain: clampi(opts.grain != null ? opts.grain : 0.8, 0.3, 1),
      glow: Math.max(0, opts.glow || 0),
      offsetX: toPx(opts.offset && opts.offset.x),
      offsetY: toPx(opts.offset && opts.offset.y),
      mouseInteraction: opts.mouseInteraction !== false,
      mouseStrength: Math.max(0, opts.mouseStrength != null ? opts.mouseStrength : 0.5),
      hoverDampness: clampi(opts.hoverDampness != null ? opts.hoverDampness : 0.25, 0, 1),
      clickBurst: opts.clickBurst !== false,
      intro: opts.intro !== false,
      fade: clampi(opts.fade || 0, 0, 1),
      scale: clampi(opts.resolution != null ? opts.resolution : (QUALITY[opts.quality] || QUALITY.high), MIN_SCALE, 1),
      lightMode: !!opts.lightMode,
      paused: !!opts.paused,
      dpr: opts.dpr
    };

    var floatTargets = !!gl.getExtension('EXT_color_buffer_float');
    var burstProgram = link(gl, BURST);
    var downProgram = link(gl, DOWNSAMPLE);
    var blurProgram = link(gl, BLUR);
    var compositeProgram = link(gl, COMPOSITE);
    if (!burstProgram || !downProgram || !blurProgram || !compositeProgram) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      return { destroy: function () {}, update: function () {} };
    }

    var buffer = gl.createBuffer();
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    var format = floatTargets ? gl.RGBA16F : gl.RGBA8;
    var encode = floatTargets ? 1 : 0.25;

    function createTarget() {
      return { texture: null, framebuffer: gl.createFramebuffer(), width: 0, height: 0 };
    }
    var scene = createTarget();
    var levels = [];
    for (var li = 0; li < BLOOM_LEVELS; li++) levels.push([createTarget(), createTarget()]);

    function allocate(target, width, height) {
      if (target.texture && target.width === width && target.height === height) return;
      if (target.texture) gl.deleteTexture(target.texture);
      target.texture = gl.createTexture();
      target.width = width;
      target.height = height;
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
    }

    function pass(target, program) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
      gl.viewport(0, 0, target ? target.width : canvas.width, target ? target.height : canvas.height);
      gl.useProgram(program.program);
      return program.uniforms;
    }

    function bindTexture(unit, texture) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    }

    var gradient = gl.createTexture();
    var gradientKey = null;
    var probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    function toRgb(value) {
      if (!probe) return [255, 255, 255];
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = '#ffffff';
      probe.fillStyle = value;
      probe.fillRect(0, 0, 1, 1);
      var data = probe.getImageData(0, 0, 1, 1).data;
      return [data[0], data[1], data[2]];
    }

    function uploadGradient(list) {
      var key = list.join('|');
      if (key === gradientKey) return;
      gradientKey = key;
      var count = Math.max(1, list.length);
      var data = new Uint8Array(count * 4);
      data.fill(255);
      list.forEach(function (value, index) {
        var rgb = toRgb(value);
        data[index * 4] = rgb[0];
        data[index * 4 + 1] = rgb[1];
        data[index * 4 + 2] = rgb[2];
        data[index * 4 + 3] = 255;
      });
      gl.bindTexture(gl.TEXTURE_2D, gradient);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, count, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
    var pointer = { x: 0, y: 0, inside: false };
    var state = {
      time: 0, phase: 0, flow: 0, kick: 0,
      intro: settings.intro && !reduce ? 0 : 1,
      hoverX: 0.5, hoverY: 0.5, smoothX: 0, smoothY: 0,
      touch: 0, governor: 1, slow: 0, quick: 0
    };
    var pulses = [];
    var pulseData = new Float32Array(MAX_PULSES * 4);
    var raf = 0;
    var last = 0;
    var visible = true;
    var destroyed = false;

    function render() {
      var s = settings;
      var width = canvas.width;
      var height = canvas.height;
      var cssWidth = Math.max(1, container.clientWidth);
      var cssHeight = Math.max(1, container.clientHeight);
      var scale = Math.max(MIN_SCALE, s.scale * state.governor);
      var sceneWidth = Math.max(1, Math.round(width * scale));
      var sceneHeight = Math.max(1, Math.round(height * scale));
      var exact = sceneWidth === width && sceneHeight === height;

      gl.bindVertexArray(vao);
      allocate(scene, sceneWidth, sceneHeight);
      levels.forEach(function (pair, index) {
        var levelWidth = Math.max(1, Math.round(cssWidth / Math.pow(2, index + 1)));
        var levelHeight = Math.max(1, Math.round(cssHeight / Math.pow(2, index + 1)));
        allocate(pair[0], levelWidth, levelHeight);
        allocate(pair[1], levelWidth, levelHeight);
      });
      uploadGradient(s.colors);

      var toScene = sceneWidth / cssWidth;
      var engaged = s.mouseInteraction ? state.touch : 0;
      var nx = cssWidth > 0 ? (state.smoothX / cssWidth) * 2 - 1 : 0;
      var ny = cssHeight > 0 ? (state.smoothY / cssHeight) * 2 - 1 : 0;
      var parallax = 0.06 * s.mouseStrength * engaged * Math.min(sceneWidth, sceneHeight) * 0.5;
      var offsetX = s.offsetX * toScene + nx * parallax;
      var offsetY = s.offsetY * toScene - ny * parallax;

      var t = state.phase;
      var orient;
      if (s.animation === 0) {
        var a = t * 0.2;
        var c0 = Math.cos(a);
        orient = [c0, 0, Math.cos(a + 11), 0, 1, 0, Math.cos(a + 33), 0, c0];
      } else if (s.animation === 1) {
        orient = multiply(multiply(rotZ(t * 0.17), rotY(t * 0.21)), rotX(t * 0.31));
      } else {
        var mx = state.hoverX * 2 - 1;
        var my = state.hoverY * 2 - 1;
        orient = multiply(rotY(mx * 0.6), rotX(my * 0.6));
      }
      if (s.animation !== 2 && engaged > 0) {
        var tilt = 0.3 * s.mouseStrength * engaged;
        orient = multiply(orient, multiply(rotY(nx * tilt), rotX(ny * tilt)));
      }

      pulseData.fill(0);
      pulses.forEach(function (pulse, index) {
        var life = pulse.age / PULSE_LIFE;
        pulseData.set([
          pulse.age * 1.7,
          1.6 * Math.pow(1 - life, 1.6),
          0.2 + pulse.age * 0.16,
          0.35 * Math.exp(-pulse.age * 7)
        ], index * 4);
      });

      var unit = 0.5 * Math.min(sceneWidth, sceneHeight);
      var reach = Math.hypot(sceneWidth * 0.5 + Math.abs(offsetX), sceneHeight * 0.5 + Math.abs(offsetY)) / Math.max(unit, 1);
      var rise = 1 - Math.pow(1 - state.intro, 3);

      var b = pass(scene, burstProgram);
      bindTexture(0, gradient);
      gl.uniform1i(b.uGradient, 0);
      gl.uniform2f(b.uResolution, sceneWidth, sceneHeight);
      gl.uniform1f(b.uTime, state.time);
      gl.uniform1f(b.uPhase, t);
      gl.uniform1f(b.uIntensity, s.intensity);
      gl.uniformMatrix3fv(b.uOrient, false, orient);
      gl.uniform1i(b.uColorCount, s.colors.length);
      gl.uniform1f(b.uDistort, s.distort);
      gl.uniform2f(b.uOffset, offsetX, offsetY);
      gl.uniform1f(b.uNoiseAmount, s.grain);
      gl.uniform1i(b.uRayCount, s.rayCount);
      gl.uniform1f(b.uZoom, s.zoom);
      gl.uniform1f(b.uRayWidth, s.rayWidth);
      gl.uniform1f(b.uTwist, s.twist);
      gl.uniform1f(b.uFlow, state.flow);
      gl.uniform1f(b.uCenterFade, s.centerFade * Math.max(1, s.zoom));
      gl.uniform4f(
        b.uPointer,
        state.smoothX * toScene,
        (cssHeight - state.smoothY) * toScene,
        s.mouseInteraction ? 0.7 * s.mouseStrength * engaged : 0,
        0.45
      );
      gl.uniform4fv(b.uPulses, pulseData);
      gl.uniform3f(b.uIntro, (rise * (reach + 0.6)) / 0.7, 1.6 * (1 - state.intro), state.intro < 1 ? 1 : 0);
      gl.uniform1f(b.uEncode, encode);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (s.glow > 0) {
        var source = scene;
        levels.forEach(function (pair) {
          var front = pair[0];
          var back = pair[1];
          var d = pass(front, downProgram);
          bindTexture(0, source.texture);
          gl.uniform1i(d.uSource, 0);
          gl.uniform2f(d.uTarget, front.width, front.height);
          gl.uniform2f(d.uTexel, 1 / source.width, 1 / source.height);
          gl.uniform1f(d.uLimit, 3 * encode);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          var u = pass(back, blurProgram);
          bindTexture(0, front.texture);
          gl.uniform1i(u.uSource, 0);
          gl.uniform2f(u.uTarget, back.width, back.height);
          gl.uniform2f(u.uStep, 1 / front.width, 0);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          u = pass(front, blurProgram);
          bindTexture(0, back.texture);
          gl.uniform1i(u.uSource, 0);
          gl.uniform2f(u.uTarget, front.width, front.height);
          gl.uniform2f(u.uStep, 0, 1 / back.height);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          source = front;
        });
      }

      var c = pass(null, compositeProgram);
      bindTexture(0, scene.texture);
      gl.uniform1i(c.uScene, 0);
      levels.forEach(function (pair, index) {
        bindTexture(index + 1, pair[0].texture);
        gl.uniform1i(c['uBloom' + index], index + 1);
      });
      gl.uniform2f(c.uSceneSize, sceneWidth, sceneHeight);
      gl.uniform2f(c.uView, width, height);
      gl.uniform1f(c.uExact, exact ? 1 : 0);
      gl.uniform1f(c.uDecode, 1 / encode);
      gl.uniform1f(c.uBloom, s.glow);
      gl.uniform1f(c.uFade, s.fade);
      gl.uniform1f(c.uLightMode, s.lightMode ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (var unitIndex = BLOOM_LEVELS; unitIndex >= 0; unitIndex--) bindTexture(unitIndex, null);
    }

    function tune(interval) {
      if (interval > 1 / 40) {
        state.slow += 1;
        state.quick = 0;
      } else if (interval < 1 / 55) {
        state.quick += 1;
        state.slow = 0;
      }
      if (state.slow > 20) {
        state.governor = Math.max(0.5, state.governor * 0.85);
        state.slow = 0;
      } else if (state.quick > 180 && state.governor < 1) {
        state.governor = Math.min(1, state.governor * 1.1);
        state.quick = 0;
      }
    }

    function frame(now) {
      raf = 0;
      if (destroyed || !visible || document.hidden) return;
      var s = settings;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      if (last) tune((now - last) / 1000);
      last = now;

      if (!s.intro || reduce) state.intro = 1;
      else if (state.intro < 1) state.intro = Math.min(1, state.intro + dt / INTRO_SECONDS);
      var rush = 3 * Math.pow(1 - state.intro, 2);
      var running = !s.paused && !reduce;
      if (running) {
        state.time += dt;
        state.phase += dt * s.speed * (1 + rush) + state.kick * dt;
        state.flow += dt * s.flow * 1.2;
      }
      state.kick *= Math.exp(-dt * 3.5);
      if (state.kick < 1e-3) state.kick = 0;

      var engaged = s.mouseInteraction && pointer.inside && !reduce;
      var tau = 0.02 + s.hoverDampness * 0.5;
      var follow = 1 - Math.exp(-dt / tau);
      if (engaged && state.touch < 0.01) {
        state.smoothX = pointer.x;
        state.smoothY = pointer.y;
      }
      state.smoothX += (pointer.x - state.smoothX) * follow;
      state.smoothY += (pointer.y - state.smoothY) * follow;
      state.touch += ((engaged ? 1 : 0) - state.touch) * (1 - Math.exp(-dt * (engaged ? 5 : 2.5)));
      if (s.animation === 2 && pointer.inside) {
        var hoverW = Math.max(1, container.clientWidth);
        var hoverH = Math.max(1, container.clientHeight);
        state.hoverX += (clampi(pointer.x / hoverW, 0, 1) - state.hoverX) * follow;
        state.hoverY += (clampi(pointer.y / hoverH, 0, 1) - state.hoverY) * follow;
      }

      for (var i = pulses.length - 1; i >= 0; i--) {
        pulses[i].age += dt;
        if (pulses[i].age > PULSE_LIFE) pulses.splice(i, 1);
      }

      render();

      var settling =
        state.intro < 1 ||
        pulses.length > 0 ||
        state.kick > 0 ||
        Math.abs((engaged ? 1 : 0) - state.touch) > 0.002 ||
        Math.abs(pointer.x - state.smoothX) + Math.abs(pointer.y - state.smoothY) > 0.2;
      if ((running && (s.speed !== 0 || s.grain > 0 || s.flow !== 0)) || settling) {
        raf = requestAnimationFrame(frame);
      } else {
        last = 0;
      }
    }

    function wake() {
      if (!raf && visible && !document.hidden && !destroyed) raf = requestAnimationFrame(frame);
    }

    function resize() {
      var s = settings;
      var width = Math.max(1, container.clientWidth);
      var height = Math.max(1, container.clientHeight);
      var ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      render();
      wake();
    }

    function locate(event) {
      var rect = container.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      return { x: x, y: y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
    }

    // Слушаем только на самом блоке, а не на window — не перехватываем клики по странице
    function onPointerMove(event) {
      var point = locate(event);
      pointer.x = point.x;
      pointer.y = point.y;
      pointer.inside = point.inside;
      wake();
    }

    function onPointerDown(event) {
      var point = locate(event);
      if (!point.inside) return;
      pointer.x = point.x;
      pointer.y = point.y;
      pointer.inside = true;
      if (settings.mouseInteraction && settings.clickBurst && !reduce) {
        if (pulses.length >= MAX_PULSES) pulses.shift();
        pulses.push({ age: 0 });
        state.kick = Math.min(5, state.kick + 2.4);
      }
      wake();
    }

    function onPointerLeave() {
      pointer.inside = false;
      wake();
    }

    function onVisibility() {
      last = 0;
      wake();
    }

    var resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    var intersection = new IntersectionObserver(function (entries) {
      visible = entries.some(function (entry) { return entry.isIntersecting; });
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(container);
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    resize();

    return {
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        intersection.disconnect();
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerdown', onPointerDown);
        container.removeEventListener('pointerleave', onPointerLeave);
        document.removeEventListener('visibilitychange', onVisibility);
        var targets = [scene].concat(levels[0], levels[1], levels[2], levels[3]);
        targets.forEach(function (target) {
          if (target.texture) gl.deleteTexture(target.texture);
          gl.deleteFramebuffer(target.framebuffer);
        });
        gl.deleteTexture(gradient);
        [burstProgram, downProgram, blurProgram, compositeProgram].forEach(function (item) {
          gl.deleteProgram(item.program);
        });
        gl.deleteBuffer(buffer);
        gl.deleteVertexArray(vao);
        if (!gl.isContextLost()) {
          var lose = gl.getExtension('WEBGL_lose_context');
          if (lose) lose.loseContext();
        }
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      },
      update: function (next) {
        Object.keys(next || {}).forEach(function (key) {
          if (key === 'colors') {
            settings.colors = (next.colors || []).slice(0, 64).map(String);
          } else if (key in settings) {
            settings[key] = next[key];
          }
        });
        wake();
      }
    };
  }

  window.PrismaticBurst = { mount: mount };
})();
