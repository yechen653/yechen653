uniform sampler2D albedo;
uniform sampler2D cities;
uniform sampler2D weather;
uniform sampler2D heightMap;
uniform float time;
uniform int kind;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorld;
const vec3 sun = vec3(-.806, .582, .104);
const vec3 space = vec3(.006,.014,.027);

vec3 earth(vec3 base,vec3 n,vec3 view,float light,float edge) {
  vec2 layer = vUv + vec2(time*.00064 + .52,0.);
  float cloud = texture2D(weather,layer).r;
  float shadow = texture2D(weather, layer+vec2(-.002,.002)).r;
  float veil = texture2D(weather, vec2(2.,1.)*layer + vec2(.04,-.08)).r;
  cloud = min(1.,pow(cloud,.73)*1.32 + veil*.42);
  cloud *= 1.-smoothstep(.43,.50,abs(vUv.y-.5));
  float sea = smoothstep(.03,.12,base.b-base.r)*(1.-smoothstep(.52,.81,base.g));
  float noon = smoothstep(-.12,.63,light);
  float lit = pow(max(.0,light),.5);
  float coast = texture2D(cities,vUv).r;
  float lamps = smoothstep(.035,.64,coast)*(1.-smoothstep(-.26,.12,light));
  vec3 land = mix(base,vec3(dot(base,vec3(.28,.59,.13))),.42);
  vec3 seaColor = vec3(.025,.142,.285) + base*vec3(.45,.52,.56);
  vec3 water = mix(land*vec3(.79,.92,1.08),seaColor,sea);
  water *= 1.-min(.65,shadow);
  water += vec3(1.,.93,.79)*pow(max(dot(n,normalize(sun+view)),0.),36.)*.51*sea;
  vec3 day = mix(water,vec3(.88,.96,1.03),cloud);
  vec3 scatter = mix(vec3(.28,.53,.9),vec3(.97,.98,1.),noon);
  vec3 color = space + day*(.037+.21*noon+.86*lit)*scatter;
  color += vec3(.35,.49,.77)*pow(1.-abs(light),6.)*.12;
  color += vec3(1.,.65,.29)*lamps*(1.-.74*cloud)*1.65;
  float side = smoothstep(-.35,.76,light);
  color += vec3(.14,.49,.95)*pow(edge,2.3)*(.17+1.1*side);
  color += vec3(.77,1.,1.)*pow(edge,7.)*(.1+side);
  return color;
}

void main() {
  vec3 n=normalize(vNormal);
  vec3 view=normalize(cameraPosition-vWorld);
  float light=dot(n,sun);
  float edge = 1.-max(dot(n,view),0.);
  vec3 base = texture2D(albedo,vUv).rgb;
  vec3 color;
  if(kind==0) color=earth(base,n,view,light,edge);
  else if(kind==1) {
    vec3 dx = dFdx(n), dy = dFdy(n);
    vec3 tx = cross(dy,n), ty = cross(n,dx);
    float det = dot(dx,tx);
    float h = texture2D(heightMap,vUv).r;
    vec3 slope = dFdx(h)*tx + dFdy(h)*ty;
    vec3 normal = normalize(n - .013*slope/max(abs(det),.0000001));
    color=space+base*(vec3(.05,.075,.12)+vec3(1.13,1.07,.98)*pow(max(0.,dot(normal,sun)),.5));
  } else {
    float band=smoothstep(.02,.05,vUv.y-.5)*(1.-smoothstep(.075,.12,vUv.y-.5));
    color=space+base*(vec3(.04,.065,.1)+vec3(1.12,1.11,1.05)*sqrt(max(light,0.))*(1.-.25*band));
    color+=vec3(1.,.85,.63)*pow(edge,3.)*(.1+.65*max(0.,light));
  }
  gl_FragColor=vec4(color,1.);
}
