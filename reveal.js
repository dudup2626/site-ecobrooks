/* Desenho → foto real. Cada imagem só ganha WebGL quando está perto da tela,
   e o contexto é liberado quando ela se afasta (o navegador limita quantos podem existir).
   Só redesenha quando o progresso muda. */
window.Reveal = (function () {
  'use strict';
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = [
    'precision mediump float;varying vec2 v;uniform sampler2D tP,tS;uniform float p,ar,ir,z;uniform vec2 f;',
    'float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
    'float n2(vec2 q){vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}',
    'float fbm(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(q);q*=2.03;a*=.5;}return s;}',
    'void main(){',
    ' vec2 sc=ar>ir?vec2(1.,ir/ar):vec2(ar/ir,1.);',
    ' vec2 c=f*(1.-sc)+sc*.5; vec2 iu=c+(v-.5)*sc; iu=f+(iu-f)/z; iu=clamp(iu,0.,1.);',
    ' vec2 A=vec2(ir,1.); float n=fbm(iu*A*3.2);',
    ' float k=n*.5+(1.-distance(iu*A,f*A)/length(A)*1.6)*.5;',
    ' float th=mix(1.,-.2,clamp(p/.9,0.,1.));',
    ' float m1=smoothstep(th,th+.06,k+.1), m2=smoothstep(th,th+.1,k-.04);',
    ' vec3 s=texture2D(tS,iu).rgb, col=texture2D(tP,iu).rgb;',
    ' float g=dot(col,vec3(.3,.59,.11)); vec3 w=mix(vec3(g)*vec3(1.03,1.,.94),col,.3);',
    ' vec3 o=mix(s,w*mix(vec3(1.),s,.25),m1); o=mix(o,col,m2);',
    ' float fr=1.-smoothstep(0.,.0055,abs(k+.1-th-.03)); o=mix(o,vec3(.886,.137,.102),fr*.7*step(.005,p)*step(p,.97));',
    ' gl_FragColor=vec4(o,1.);}'
  ].join('\n');

  function R(canvas, photo, sketch, opt) {
    this.cv = canvas; this.ps = photo; this.ss = sketch;
    this.o = Object.assign({ fx: .5, fy: .5, zoom: .12, dpr: 1.5 }, opt || {});
    this.ip = null; this.is = null; this.ok = false; this.gl = null; this.c2 = null; this.last = -1; this.failGL = false;
  }
  R.prototype.load = function () {
    if (this.ip) return;
    const ip = new Image(), is = new Image(); let n = 0;
    const done = () => { if (++n === 2) { this.ok = true; this.last = -1; } };
    ip.decoding = is.decoding = 'async';
    ip.onload = is.onload = done; ip.src = this.ps; is.src = this.ss; this.ip = ip; this.is = is;
  };
  R.prototype.fit = function () {
    const r = this.cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, this.o.dpr);
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; this.last = -1; }
  };
  R.prototype.initGL = function () {
    if (this.gl || this.c2) return;
    let gl = null;
    if (!this.failGL) try { gl = this.cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (gl) {
      try {
        const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw 0; return s; };
        const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0;
        gl.useProgram(pr);
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        [this.ip, this.is].forEach((im, i) => {
          const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        });
        this.u = {}; ['tP', 'tS', 'p', 'ar', 'ir', 'z', 'f'].forEach(k => this.u[k] = gl.getUniformLocation(pr, k));
        gl.uniform1i(this.u.tP, 0); gl.uniform1i(this.u.tS, 1);
        this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.drop(true); }, { once: true });
        this.gl = gl;
      } catch (e) { this.failGL = true; this.swap(); gl = null; }
    }
    if (!this.gl) { this.failGL = true; this.c2 = this.cv.getContext('2d'); }
    this.last = -1;
  };
  R.prototype.swap = function () { const n = this.cv.cloneNode(false); this.cv.replaceWith(n); this.cv = n; if (this.onswap) this.onswap(n); };
  R.prototype.drop = function (lost) {
    if (this.gl) { if (!lost) { const x = this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } this.gl = null; this.swap(); if (lost) this.failGL = true; }
    this.c2 = null; this.last = -1;
  };
  R.prototype.draw = function (p) {
    if (!this.ok) return;
    this.initGL(); this.fit();
    if (Math.abs(p - this.last) < .0008) return; this.last = p;
    const W = this.cv.width, H = this.cv.height, ar = W / H, ir = this.ip.width / this.ip.height, z = 1 + this.o.zoom * p;
    if (this.gl) {
      const gl = this.gl; gl.viewport(0, 0, W, H);
      gl.uniform1f(this.u.p, p); gl.uniform1f(this.u.ar, ar); gl.uniform1f(this.u.ir, ir); gl.uniform1f(this.u.z, z); gl.uniform2f(this.u.f, this.o.fx, this.o.fy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else if (this.c2) {
      const c = this.c2, sc = Math.max(W / this.ip.width, H / this.ip.height) * z, dw = this.ip.width * sc, dh = this.ip.height * sc;
      const x = Math.min(0, Math.max(W - dw, W / 2 - this.o.fx * dw)), y = Math.min(0, Math.max(H - dh, H / 2 - this.o.fy * dh));
      c.globalAlpha = 1; c.drawImage(this.is, x, y, dw, dh);
      c.globalAlpha = Math.max(0, Math.min(1, (p - .12) / .6)); c.drawImage(this.ip, x, y, dw, dh); c.globalAlpha = 1;
    }
  };
  return function (canvas, photo, sketch, opt) { return new R(canvas, photo, sketch, opt); };
})();
