import * as T from "three";
import planetShader from "./planet.frag?raw";

const TAU = Math.PI * 2;
const sphere = new T.SphereGeometry(1, 144, 96);
const vertexShader = `
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main(){
  vUv=uv;
  vWorld=(modelMatrix*vec4(position,1.)).xyz;
  vNormal=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

export function add(parent, object, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

export async function loadMaps(renderer) {
  const textures = {};
  const loader = new T.TextureLoader();
  await Promise.all(
    [
      "earth-blue-marble",
      "luna",
      "cities",
      "elevation",
      "giant",
      "weather",
      "stardust",
    ].map(async (name) => {
      const texture = await loader.loadAsync("/textures/" + name + ".webp");
      texture.wrapS = T.RepeatWrapping;
      texture.anisotropy = Math.min(
        4,
        renderer.capabilities.getMaxAnisotropy(),
      );
      textures[name] = texture;
    }),
  );
  return textures;
}

// Angular mapping keeps the Milky Way at infinity, independent of translation.
export function deepSky(texture) {
  texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping;
  const sky = new T.Mesh(
    new T.SphereGeometry(1800, 48, 32),
    new T.ShaderMaterial({
      uniforms: { skyMap: { value: texture } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
    varying vec3 direction;
    void main(){
      direction=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
      varying vec3 direction;
      uniform sampler2D skyMap;
      void main(){
        vec3 d=normalize(direction);
        vec2 coord=vec2(atan(d.x,-d.z)*.63662,asin(d.y)*1.16)+vec2(.51,.43);
        vec3 dust=texture2D(skyMap, coord).rgb;
        gl_FragColor=vec4(dust*.91,1.);
      }`,
    }),
  );
  sky.renderOrder = -5;
  return sky;
}

export function stars(clock, ratio) {
  const geometry = new T.BufferGeometry();
  const points = [];
  for (let i = 0; i < 22000; i++) {
    points.push(
      (Math.random() - 0.5) * 450,
      (Math.random() - 0.5) * 260,
      250 - Math.random() * 1400,
    );
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  return new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms: { time: clock, ratio },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
    uniform float ratio,time;
    varying float intensity;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      float size=pow(fract(abs(position.x*49.15)),5.);
      float z=max(1.,-p.z);
      intensity=(.37+size*.58)*(.85+.15*sin(time+position.z))*
        smoothstep(2.,19.,z)*(1.-smoothstep(210.,425.,z));
      gl_PointSize=ratio*min(13.,(1.2+size*3.)*(.48+65./z));
      gl_Position=projectionMatrix*p;
    }`,
      fragmentShader: `
    varying float intensity;
    void main(){
      float d=length(gl_PointCoord-.5);
      gl_FragColor=vec4(vec3(.78,.88,1.),intensity*(exp(-38.*d*d)+.1*exp(-10.*d*d)));
    }`,
    }),
  );
}

// Distance to the true spherical limb, including when orbiting the night side.
function atmosphere(isEarth) {
  return new T.Mesh(
    sphere,
    new T.ShaderMaterial({
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { earth: { value: isEarth } },
      vertexShader: `
      varying vec3 ray;
      varying vec3 center;
      varying float radius;
      void main(){
        center=modelMatrix[3].xyz-cameraPosition;
        ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        radius=length(modelMatrix[0].xyz)/1.62;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      uniform bool earth;
      varying vec3 ray,center;
      varying float radius;
      void main(){
        vec3 dir=normalize(ray);
        vec3 tangent=dir*dot(dir,center)-center;
        float d=max(0.,length(tangent)/radius-1.);
        float light=max(0.,dot(normalize(tangent),vec3(-.806,.582,.104)));
        vec3 scatter=earth ? vec3(.17,.5,1.) : vec3(1.,.62,.28);
        vec3 color=scatter*(.17*exp(-8.*d)+.55*exp(-45.*d))+vec3(.78,.93,1.)*.9*exp(-170.*d);
        gl_FragColor=vec4(color,(.07+light)*(earth?1.:.47));
      }`,
    }),
  );
}

function rings() {
  const mesh = new T.Mesh(
    new T.RingGeometry(1.19, 2.21, 320),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader: `
    varying vec2 point;
    varying vec3 radial;
    void main(){
      point=position.xy;
      radial=mat3(modelMatrix)*position/length(modelMatrix[0].xyz);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
      varying vec2 point;
      varying vec3 radial;
      void main(){
        float r=length(point);
        float density=.18+.77*smoothstep(1.26,1.53,r);
        density*=1.-.92*smoothstep(1.79,1.81,r)+.61*smoothstep(1.86,1.88,r);
        density*=1.-.83*smoothstep(2.08,2.1,r);
        density*=.86+.12*sin(130.*r)+.09*sin(52.*r)+.12*sin(395.*r)+.07*sin(574.*r);
        float d=max(0.,dot(-radial,vec3(-.806,.582,.104)));
        float shadow=smoothstep(.88,1.,dot(radial,radial)-d*d);
        vec3 stone=mix(vec3(.57,.54,.52),vec3(.99,.92,.78),smoothstep(1.32,1.71,r));
        gl_FragColor=vec4(stone*(.095+.905*shadow),density);
      }`,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export function planet(ctx, kind, radius) {
  const { textures, clock, animate } = ctx;
  const group = new T.Group();
  group.scale.setScalar(radius);
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader: planetShader,
    uniforms: {
      time: clock,
      kind: { value: kind },
      albedo: {
        value: [textures["earth-blue-marble"], textures.luna, textures.giant][
          kind
        ],
      },
      heightMap: { value: textures.elevation },
      cities: { value: textures.cities },
      weather: { value: textures.weather },
    },
  });
  const body = add(group, new T.Mesh(sphere, material));
  if (kind !== 1) add(group, atmosphere(kind === 0)).scale.setScalar(1.62);
  if (kind === 2) add(group, rings());
  group.rotation.set(
    [0.24, -0.05, 0.29][kind],
    0,
    [-0.28, 0.18, 0.36][kind],
    "ZXY",
  );
  animate.push(
    (time) =>
      (body.rotation.y =
        [-3.38, -1.57, 0.58][kind] + time * [0.014, 0.006, 0.029][kind]),
  );
  return group;
}

// A single shared circular falloff for lamps, markers and the solar flare.
function makeGlow(streak) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [r, a] of [
    [0, 1],
    [0.025, 1],
    [0.065, 0.59],
    [0.15, 0.28],
    [0.37, 0.087],
    [0.72, 0.014],
    [1, 0],
  ])
    g.addColorStop(r, "rgba(255,255,255," + a + ")");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  if (streak) {
    ctx.translate(128, 128);
    ctx.scale(1, 0.022);
    ctx.translate(-128, -128);
    ctx.fillRect(0, 0, 256, 256);
  }
  return new T.CanvasTexture(canvas);
}
const glow = makeGlow(false),
  sunburst = makeGlow(true);
export function lamp(color, size, flare = false) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: flare ? sunburst : glow,
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  sprite.scale.setScalar(size);
  sprite.renderOrder = 2;
  return sprite;
}

export function orbitLine(radius, opacity = 0.25, color = 0xafcbee) {
  const points = Array.from(
    { length: 320 },
    (_, i) =>
      new T.Vector3(
        radius * Math.cos((TAU * i) / 320),
        0,
        radius * Math.sin((TAU * i) / 320),
      ),
  );
  return new T.LineLoop(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
}
