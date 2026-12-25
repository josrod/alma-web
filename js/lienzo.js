/* Dibuja la portada y las muestras. Un solo contexto WebGL pinta y se copia a cada lienzo. */
const Lienzo = (() => {
  const c = document.createElement("canvas");
  const gl = c.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const frag = `
precision highp float;
uniform vec2 r; uniform float t; uniform int m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float seda(vec2 p){p+=.55*vec2(n(p*1.1+t*.25),n(p*1.1+7.-t*.2));
  return sin(p.x*3.2+p.y*1.7+2.2*n(p*1.3+t*.15))*.5+.5+.22*sin(p.x*8.-p.y*4.+5.*n(p*1.6));}
void main(){
  vec2 uv=gl_FragCoord.xy/r, p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y); vec3 c=vec3(0);
  if(m==0){
    vec2 q=p*1.15+3.; float e=.012,a=seda(q);
    vec3 N=normalize(vec3(a-seda(q+vec2(e,0)),a-seda(q+vec2(0,e)),e*3.2));
    float d=max(dot(N,normalize(vec3(-.5,.65,.6))),0.), s=pow(max(dot(N,normalize(vec3(-.25,.4,.9))),0.),22.);
    c=mix(vec3(.24,.02,.12),vec3(.89,.19,.11),smoothstep(.05,.75,d));
    c=mix(c,vec3(1.,.62,.66),smoothstep(.62,1.,d)*.75)+s*vec3(.3,.2,.2);
  } else if(m==1){
    c=mix(vec3(1.,.72,.45),vec3(.55,.62,.78),smoothstep(.35,1.,uv.y));
    float S=length(p-vec2(.28,.17)); c+=vec3(1.,.55,.25)*exp(-S*4.)*.6; c=mix(vec3(1.,.95,.8),c,smoothstep(.075,.082,S));
    for(int i=0;i<5;i++){float k=float(i);
      float x=p.x*(1.5-k*.16)+k*3.7+t*.03*(k+1.);
      float y=.6-k*.13+.11*sin(x*1.9+k)+.09*n(vec2(x*1.4,k));
      float w=(y-uv.y); float cara=smoothstep(-.35,.45,cos(x*1.9+k)+.5*n(vec2(x*3.,w*5.)));
      vec3 D=mix(vec3(.36,.12,.14),vec3(.93,.5,.27),cara); D=mix(vec3(.93,.62,.5),D,.35+k*.16);
      D*=1.-.05*sin((w*70.+n(vec2(x*5.,w*9.))*5.)-t*.8)*smoothstep(.0,.2,w);
      c=mix(c,D,smoothstep(0.,.004,w));}
  } else if(m==2){
    p.y+=.02; c=mix(vec3(.16,.35,.72),vec3(.28,.52,.86),uv.y);
    for(int i=0;i<6;i++){float k=float(i),R=.56-k*.083;
      float a=atan(p.y,p.x)+k*.62+.12*sin(t*.5+k)+t*.04, l=length(p);
      float f=pow(abs(cos(a*2.5)),.55)*R*(1.+.04*sin(t*.8+k*2.));
      c*=1.-.35*(1.-smoothstep(0.,.06,l-f))*step(f,l);
      vec3 P=mix(vec3(.98,.78,.8),vec3(.88,.2,.32),k/5.); P*=.72+.42*l/R; P*=.95+.07*sin(a*42.);
      c=mix(P,c,smoothstep(0.,.005,l-f));}
    c=mix(vec3(1.,.8,.32)*(.75+.4*h(floor(p*130.))),c,smoothstep(.06,.066,length(p)));
  } else if(m==3){
    vec2 L=vec2(-.2,.2); float H=.47, l=length(p-L);
    if(uv.y>H){c=mix(vec3(.36,.38,.55),vec3(.05,.07,.19),smoothstep(H,1.,uv.y))+vec3(.8,.75,.6)*exp(-l*5.)*.5;
      c+=step(.9975,h(floor(gl_FragCoord.xy/2.)))*.5*uv.y;
      c=mix(vec3(1.,.96,.86)*(.86+.18*fbm(p*9.)),c,smoothstep(.12,.124,l));
    } else {float d=(H-uv.y), z=1./(d+.03);
      float w=n(vec2(p.x*z*1.1,z*5.+t*1.4))+.5*n(vec2(p.x*z*2.6+t*.4,z*11.-t));
      c=mix(vec3(.25,.27,.42),vec3(.02,.04,.12),smoothstep(0.,.45,d))*(.6+.55*w);
      c+=vec3(1.,.92,.74)*smoothstep(.82,1.12,w+.35*exp(-abs(p.x-L.x)*(9.-d*9.)))*exp(-abs(p.x-L.x)*(7.-d*8.));}
  } else if(m==4){
    vec2 q=p*1.5; vec2 a=vec2(fbm(q+t*.06),fbm(q+5.2-t*.05)); vec2 b=vec2(fbm(q+3.*a+1.7+t*.05),fbm(q+3.*a+9.2));
    float f=fbm(q+3.2*b), v=.5+.5*sin(f*26.);
    c=mix(vec3(.05,.33,.42),vec3(.97,.75,.3),smoothstep(.35,.62,b.x)); c=mix(c,vec3(.93,.36,.3),smoothstep(.45,.65,a.y));
    c=mix(c,vec3(1.,.95,.9),smoothstep(.72,1.,v)*.85); c*=.75+.35*f*1.6;
  } else {
    vec2 q=p*vec2(1.5,2.)+vec2(t*.05,0); float d=fbm(q*1.4+fbm(q*2.+t*.03)), e=fbm((q+vec2(-.09,.12))*1.4+fbm((q+vec2(-.09,.12))*2.+t*.03));
    c=mix(vec3(.62,.8,.93),vec3(.13,.4,.76),uv.y); float k=smoothstep(.5,.72,d+(.5-uv.y)*.3);
    c=mix(c,mix(vec3(.62,.66,.77),vec3(1.,.98,.95),smoothstep(-.1,.14,d-e+.03)),k);
  }
  c+=(h(gl_FragCoord.xy+fract(t))-.5)*.03; gl_FragColor=vec4(c,1);
}`;
  const prog = gl.createProgram();
  for (const [tipo, src] of [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "a"); gl.linkProgram(prog); gl.useProgram(prog);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = k => gl.getUniformLocation(prog, k), ur = u("r"), ut = u("t"), um = u("m");

  /* Pinta la escena "modo" en el instante "t" sobre el lienzo de destino. */
  return function pintar(destino, modo, t) {
    const caja = destino.getBoundingClientRect();
    if (!caja.width || gl.isContextLost()) return;
    const esc = Math.min(devicePixelRatio || 1, 1.5, 1400 / caja.width);
    const w = Math.round(caja.width * esc), h = Math.round(caja.height * esc);
    if (destino.width !== w || destino.height !== h) { destino.width = w; destino.height = h; }
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h); gl.uniform2f(ur, w, h); gl.uniform1f(ut, t); gl.uniform1i(um, modo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    destino.getContext("2d").drawImage(c, 0, 0);
  };
})();
