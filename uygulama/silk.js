// The silk over the picture. WebGL 1, because televisions before 2020 have nothing newer.
// Lengths are in a space of 1920 x 1080. The video lies under this canvas; alpha 0 lets it through.
(function () {
  'use strict';
  var CURVE = [
    'uniform float uT, uGust, uShift, uWide;',
    'float aside(){ return clamp(-uShift/230.,0.,1.); }',
    'float curve(float y){ float k=(1.-.55*smoothstep(560.,1000.,y))*(1.-.45*aside()); return 890.+uShift+k*(118.*sin(y*.0046+.55+uT*.17)+44.*sin(y*.0105-uT*.24))+uGust*34.*sin(y*.012-uT*5.); }',
  ].join('\n');

  // Three shapes: x a ribbon, y a curtain beside the picture, z the progress line
  var SILK_VERTEX = [
    'precision highp float;',
    'attribute vec2 along; attribute vec4 a;',
    'uniform vec3 uFast, uSlow; uniform float uIntro, uPanel, uLine, uDense;',
    'varying float vSide; varying float vWidth; varying vec4 vColor;',
    CURVE,
    'vec3 weights(float u){ vec3 w=mix(uFast,uSlow,clamp(u*.6+a.y*.4,0.,1.)); return w/(w.x+w.y+w.z+1e-4); }',
    'bool cold(){ return a.x>.84; }',
    'float twist0(float u){ return cold()?u*6.4+2.1-uT*.13+.5*sin(u*4.-uT*.1):u*5.0+.35+uT*.15+.55*sin(u*3.4+uT*.12); }',
    'vec2 mid0(float u){',
    '  if(cold()) return vec2(mix(-160.,2090.,u),210.+500.*smoothstep(.05,.95,u)-150.*sin(u*5.4+1.2-uT*.09));',
    '  return vec2(mix(-160.,2090.,u),250.+520.*smoothstep(.22,1.,u)+120.*sin(u*6.1+.5+uT*.10)+uGust*26.*sin(u*14.-uT*5.));',
    '}',
    'vec2 ribbon(float u){',
    '  float th=twist0(u), v=a.z*2.-1., w=cold()?95.:mix(150.,345.,.5+.5*sin(u*3.3+.9+uT*.06));',
    '  vec2 d=mid0(u+.004)-mid0(u-.004), n=normalize(vec2(-d.y,d.x)); return mid0(u)+n*(v*w*cos(th)+(v*v-.4)*w*.34*sin(th)+3.*sin(u*22.+a.w*6.+uT*.4));',
    '}',
    'float twist1(float u){ return cold()?u*5.2+1.4+uT*.16:u*4.4+.2-uT*.13+.5*sin(u*4.+uT*.16); }',
    'vec2 curtain(float u){',
    '  float y=mix(-110.,1190.,u), th=twist1(u), v=a.z*2.-1., w=(cold()?56.:mix(62.,138.,.5+.5*sin(u*4.6+2.+uT*.09)))*(1.-.25*aside());',
    '  float bend=45.*sin(y*.0056+.5+uT*.20)+15.*sin(y*.010-uT*.21)+uGust*9.*sin(u*14.-uT*4.);',
    '  float dx=bend+(cold()?-22.+23.*sin(u*7.+uT*.2):0.)+(cold()?24.:44.+15.*sin(u*6.+uT*.21))*(v*cos(th)+(v*v-.4)*.50*sin(th));',
    '  vec2 live=vec2(1004.+dx*inversesqrt(1.+dx*dx/(76.*76.)),y);',
    '  return mix(vec2(curve(y)+(cold()?-34.+26.*sin(u*7.+uT*.2):0.)+v*w*cos(th)+(v*v-.4)*w*.4*sin(th)+2.*sin(u*24.+a.w*6.+uT*.5),y),live,smoothstep(0.,1.,uWide));',
    '}',
    'vec2 line(float u){ float k=sin(3.14159*u); return vec2(mix(112.,uLine,u),918.+(a.z-.5)*4.+k*(a.y-.25)*6.*sin(u*10.+a.w*6.3-uT*1.5)); }',
    'vec2 path(float u,vec3 w){ vec2 p=vec2(0.); if(w.x>.001) p+=w.x*ribbon(u); if(w.y>.001) p+=w.y*curtain(u); if(w.z>.001) p+=w.z*line(u); return p; }',
    'void main(){',
    '  float u=along.x; vec3 w=weights(u); vec2 p=path(u,w), d=path(u+.004,weights(u+.004))-p, t=normalize(d+vec2(1e-4,0.)), n=vec2(-t.y,t.x);',
    '  float cloth=w.x+w.y, wide=mix(.55,(mix(1.,2.5,a.w*a.w)+w.x*mix(.7,1.5,a.w))*uDense,cloth); vWidth=wide; vSide=along.y*(wide+1.2); p+=n*vSide;',
    '  gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);',
    '  float v=a.z*2.-1., th=w.x>w.y?twist0(u):twist1(u), face=cos(th+v*.85-.5), lit=pow(max(face,0.),2.2), back=pow(max(-face,0.),1.6), grain=.72+.28*fract(a.w*7.3+a.y*3.1);',
    '  float band=pow(.5+.5*cos(2.*th+v*1.5-1.9+.5*sin(u*7.-uT*.2)),2.6)*(cos(th)>0.?1.:.62), sweep=exp(-pow(abs(u-fract(uT*.045)*1.5+.25)*5.,2.)); lit=mix(lit,clamp(band*(.80+.35*sweep)+.10*sweep,0.,1.),w.x); lit=max(lit,band*.86*w.y); back*=1.-(w.x+w.y)*.8;',
    '  vec3 dark=mix(vec3(.115,.055,.060),vec3(.205,.098,.098),max(w.x,w.y*.6)), copper=vec3(.86,.50,.375), pale=vec3(1.10,.90,.82);',
    '  vec3 c=mix(dark,copper,clamp(lit*1.05+.07,0.,1.))*grain; c=mix(c,pale,pow(lit,3.6)*.88*grain); c=mix(c,vec3(.40,.205,.185)*grain,back*.75);',
    '  float hem=smoothstep(.93,1.,abs(v)); c+=vec3(.62,.44,.38)*hem*(.35+.65*lit);',
    '  if(cold()){ vec3 q=mix(vec3(.10,.09,.20),vec3(.80,.76,.98),clamp(lit*1.1+.05,0.,1.)); c=mix(q,vec3(1.1,1.05,1.18),pow(lit,4.)*.8)*grain; }',
    '  float ends=smoothstep(0.,.05,u)*(1.-smoothstep(.95,1.,u)), alpha=mix(.93,.70,a.y), many=sqrt(uDense);',
    '  c=mix(c,mix(vec3(.80,.50,.40),vec3(1.12,.86,.75),.35+.65*fract(a.w*5.7)),w.z); alpha=mix(alpha,.20*many*uPanel*smoothstep(0.,.03,u),w.z);',
    '  c+=vec3(1.,.72,.6)*uGust*.22*(w.x+w.y)*lit; alpha*=mix(1.,ends,w.x)*smoothstep(u-.15,u,uIntro*1.16);',
    '  vColor=vec4(c,clamp(alpha,0.,1.));',
    '}',
  ].join('\n');

  var HIGH = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var SILK_FRAGMENT = HIGH + [
    'varying float vSide; varying float vWidth; varying vec4 vColor; uniform float uSoft;',
    'void main(){ float e=clamp((vWidth-abs(vSide))/uSoft+.5,0.,1.)*vColor.a; gl_FragColor=vec4(min(vColor.rgb,vec3(1.))*e,e); }',
  ].join('\n');

  var BACK_FRAGMENT = HIGH + [
    'uniform vec2 uRes; uniform float uIntro, uPlay, uCover, uReveal, uSide, uFoot;',
    CURVE,
    'float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }',
    'float bell(vec2 d){ return exp(-dot(d,d)); }',
    'float edge(vec2 p,float k){ return (p.x-mix(960.+1250.*uSide,960.-1250.*uSide,k)+90.*sin(p.y*.0052+uT*.3))*uSide; }',
    'void main(){',
    '  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes*vec2(1920.,1080.); float x=p.x/1920., y=p.y/1080.;',
    '  vec3 night=mix(vec3(.034,.036,.052),vec3(.040,.042,.132),smoothstep(.10,1.05,y+.10*sin(x*3.+uT*.12)));',
    '  night+=vec3(.27,.155,.135)*bell((p-vec2(1500.+80.*sin(uT*.11),330.+60.*sin(uT*.13)))/vec2(735.,457.))*uIntro;',
    '  float e=p.x-curve(p.y), mask=smoothstep(-2.,3.,e);',
    '  vec3 rest=night*1.15+vec3(.15,.085,.075)*bell((p-vec2(1420.,470.))/vec2(620.,470.));',
    '  float e1=edge(p,uCover), e2=edge(p,uReveal), covered=(uCover>=1.?1.:smoothstep(-6.,6.,e1))*(uReveal<=0.?1.:uReveal>=1.?0.:1.-smoothstep(-6.,6.,e2));',
    '  float low=smoothstep(mix(.52,.42,uPlay),1.,y)*uFoot*.88*(1.-uWide), dim=1.-.52*exp(-max(e,0.)/90.)*(1.-uPlay);',
    '  vec3 c=vec3(.022,.022,.058)*low*dim; float a=1.-(1.-low)*dim;',
    '  c=mix(c,rest,covered); a=mix(a,1.,covered);',
    '  float glow=(uCover<1.&&uCover>0.?exp(-abs(e1)/9.):0.)+(uReveal<1.&&uReveal>0.?exp(-abs(e2)/9.):0.); c+=vec3(1.,.62,.48)*glow*.75; a=min(1.,a+glow*.75);',
    '  vec2 q=(p-vec2(960.,540.))/vec2(1500.,980.); vec3 r=night*(1.-dot(q,q)*.38);',
    '  mask=mix(mask,1.,uPlay); c=mix(r,c,mask); a=mix(1.,a,mask);',
    '  if(uWide>.001){',
    '    vec2 z=abs(p-vec2(1468.,383.))-vec2(343.,182.);',
    '    float dist=length(max(z,0.))+min(max(z.x,z.y),0.)-25.;',
    '    float matte=smoothstep(-1.5,1.5,dist)*smoothstep(0.,1.,uWide);',
    '    vec3 ink=vec3(.039,.042,.092)+vec3(.045,.044,.094)*bell((p-vec2(880.,510.))/vec2(950.,720.));',
    '    ink+=vec3(.15,.085,.075)*(.74*bell((p-vec2(1250.,300.))/vec2(525.,640.))+.55*exp(-abs(dist)*.014));',
    '    c=mix(c,ink,matte); a=mix(a,1.,matte);',
    '  }',
    '  gl_FragColor=vec4(clamp(c+(hash(gl_FragCoord.xy+fract(uT)*91.)-.5)*.010*a,0.,1.),a);',
    '}',
  ].join('\n');

  var LEVELS = [{ threads: 460, points: 150, height: 1080 }, { threads: 300, points: 100, height: 720 }, { threads: 170, points: 64, height: 540 }];

  // Null where the screen cannot draw it; the page then keeps its plain dark background
  window.makeSilk = function (canvas, level) {
    var gl = null, ext = null;
    try { gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false }) || canvas.getContext('experimental-webgl', { alpha: true, antialias: false, depth: false }); } catch (e) { /* none */ }
    if (gl) ext = gl.getExtension('ANGLE_instanced_arrays');
    if (!gl || !ext) return null;

    function program(vs, fs, names) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
        var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      names.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var at = {};
      for (var i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { var n = gl.getActiveUniform(p, i).name; at[n] = gl.getUniformLocation(p, n); }
      return { p: p, at: at };
    }

    var back, silk, screen, strip, cloth;
    function setUp() {
      back = program('attribute vec2 along; void main(){ gl_Position=vec4(along,0.,1.); }', BACK_FRAGMENT, ['along']);
      silk = program(SILK_VERTEX, SILK_FRAGMENT, ['along', 'a']);
      screen = gl.createBuffer(); strip = gl.createBuffer(); cloth = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, screen); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      build();
    }
    function build() {
      var l = LEVELS[level], i, along = new Float32Array(l.points * 4), threads = new Float32Array(l.threads * 4), cold = Math.floor(l.threads * .16), seed = 11;
      function random() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      canvas.height = l.height; canvas.width = Math.round(l.height * 16 / 9);
      for (i = 0; i < l.points; i++) { var u = i / (l.points - 1); along.set([u, -1, u, 1], i * 4); }
      // Even spacing across the ribbon, so that it closes to cloth. The first sixth is the cold ribbon behind it.
      for (i = 0; i < l.threads; i++) threads.set([i < cold ? .845 + .15 * random() : .838 * ((i * .618034) % 1), random(), i < cold ? i / cold : (i - cold) / (l.threads - cold - 1), random()], i * 4);
      gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.bufferData(gl.ARRAY_BUFFER, along, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, cloth); gl.bufferData(gl.ARRAY_BUFFER, threads, gl.STATIC_DRAW);
    }
    function send(x, f) {
      gl.useProgram(x.p);
      for (var k in x.at) {
        var v = k === 'uWide' ? f.uWide || 0 : f[k];
        if (k === 'uRes') gl.uniform2f(x.at[k], canvas.width, canvas.height);
        else if (k === 'uDense') gl.uniform1f(x.at[k], 460 / LEVELS[level].threads);
        else if (k === 'uSoft') gl.uniform1f(x.at[k], 1080 / canvas.height);
        else if (v.length === 3) gl.uniform3f(x.at[k], v[0], v[1], v[2]);
        else gl.uniform1f(x.at[k], v);
      }
    }
    setUp();
    var lost = false;
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', function () { ext = gl.getExtension('ANGLE_instanced_arrays'); setUp(); lost = false; });

    return {
      level: function () { return level; },
      // Fewer threads for a set that does not keep up. False if there is nothing left to save.
      lower: function () { if (level >= LEVELS.length - 1) return false; level++; build(); return true; },
      draw: function (f) {
        if (lost) return;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.disable(gl.BLEND);
        gl.disableVertexAttribArray(1);
        gl.bindBuffer(gl.ARRAY_BUFFER, screen); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        send(back, f); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, cloth); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); ext.vertexAttribDivisorANGLE(1, 1);
        send(silk, f); ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, LEVELS[level].points * 2, LEVELS[level].threads);
        ext.vertexAttribDivisorANGLE(1, 0);
      },
    };
  };
})();
