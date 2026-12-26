varying vec2 p;
uniform float time;
float noise(float x) {
  float f=fract(x);
  float i=floor(x);
  return mix(fract(sin(i*37.3)*731.4),fract(sin((i+1.)*37.3)*731.4),f*f*(3.-2.*f));
}
void main(){
  float r=length(p);
  float a=atan(p.y,p.x)-time*6./r;
  float s=r+sin(a*3.+r)*.21+sin(a*5.+r)*.07;
  float density=.32*noise(s*2.)+.35*noise(s*9.)+.33*noise(s*43.)+.12*sin(s*106.);
  float f=1.-smoothstep(7.,19.5,s);
  vec3 color=mix(vec3(.94,.25,.055),vec3(1.,.93,.73),pow(f,2.)*1.2*density);
  float glow=.6-.38*p.x/r;
  gl_FragColor=vec4(color+glow*density*.37,f*(density+.45)*(.4+glow));
}
