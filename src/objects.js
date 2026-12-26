import * as T from "three";
import { add, lamp, orbitLine, planet } from "./space.js";
import diskShader from "./disk.frag?raw";

const TAU = Math.PI * 2;
const metal = (color, shininess = 28) =>
  new T.MeshPhongMaterial({ color, shininess, specular: 0x778395 });
const silver = metal(0xbfc8cf),
  bronze = metal(0xc6823d, 18),
  graphite = metal(0x36404c);
const gold = new T.MeshBasicMaterial({ color: 0xffdda1 });
const ice = new T.MeshBasicMaterial({ color: 0xbaeeff });
const cube = new T.BoxGeometry();
const tube = new T.CylinderGeometry(1, 1, 1, 32);
const globe = new T.SphereGeometry(1, 18, 12);

function solarCells() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#c3a479";
  ctx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 32; j++) {
      ctx.fillStyle = ["#294477", "#243b71", "#1b3062", "#254170"][
        (i * j + 3 * i + j) % 4
      ];
      ctx.fillRect(i * 32 + 1, j * 32 + 1, 31, 31);
    }
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = "#ffffff42";
    ctx.fillRect(i * 32 + 16, 0, 1, 1024);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshPhongMaterial({ map, shininess: 22, specular: 0x878fa2 });
}
const cells = solarCells();

// Repeated hull pieces and solar arrays share a draw call per geometry/material.
function assembly() {
  const parts = new Map();
  function part(geo, material, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz));
    m.scale(new T.Vector3(w, h, d)).setPosition(x, y, z);
    const key = geo.uuid + material.uuid;
    if (!parts.has(key)) parts.set(key, { geo, material, matrices: [] });
    parts.get(key).matrices.push(m);
  }
  function build() {
    const group = new T.Group();
    for (const { geo, material, matrices } of parts.values()) {
      const piece = new T.InstancedMesh(geo, material, matrices.length);
      matrices.forEach((m, i) => piece.setMatrixAt(i, m));
      group.add(piece);
    }
    return group;
  }
  return { part, build };
}

function spacecraft(large = false) {
  const { part, build } = assembly();
  const n = large ? 3 : 1;
  for (let side of [-1, 1]) {
    part(
      tube,
      graphite,
      side * (n * 1.5 + 1),
      0,
      0,
      0.23,
      3 * n + 2,
      0.23,
      0,
      0,
      Math.PI / 2,
    );
    for (let i = 0; i < n; i++) {
      const x = side * (3.3 + i * 3.2);
      part(tube, bronze, x, 0, 0, 0.34, 1.8, 0.34, 0, 0, Math.PI / 2);
      for (let dir of [-1, 1]) {
        const y = dir * (large ? 3.15 : 1.7);
        const h = large ? 5.34 : 2.5;
        part(cube, silver, x, y, 0, 2.54, h + 0.12, 0.08);
        part(cube, cells, x, y, 0, 2.44, h, 0.115);
        for (let j = -1; j <= 1; j++)
          part(cube, bronze, x, y + (h * j) / 4, 0, 2.48, 0.046, 0.14);
        part(cube, graphite, x, y, 0, 0.05, h, 0.15);
        part(cube, silver, x, dir * 0.29, 0, 0.19, 0.56, 0.18);
      }
    }
    if (large) {
      for (let row of [-1, 1]) {
        part(cube, silver, side * 5, row * 0.51, -0.36, 9, 0.11, 0.11);
        for (let i = 0; i < 8; i++)
          part(
            cube,
            silver,
            side * (i + 1.5),
            0,
            -0.36,
            0.1,
            1.46,
            0.1,
            0,
            0,
            (i % 2 ? 1 : -1) * 0.77,
          );
      }
      part(
        tube,
        silver,
        side * 1.74,
        0,
        2.1,
        0.58,
        2.85,
        0.58,
        0,
        0,
        Math.PI / 2,
      );
      part(
        tube,
        graphite,
        side * 3.1,
        0,
        2.1,
        0.62,
        0.18,
        0.62,
        0,
        0,
        Math.PI / 2,
      );
      part(tube, silver, 0, side * 1.7, -1.1, 0.67, 2.63, 0.67);
      part(tube, bronze, 0, side * 2.94, -1.1, 0.7, 0.25, 0.7);
      part(tube, silver, 0, side * 3.55, -1.1, 0.042, 1.2, 0.042);
    }
  }
  for (let k = 0; k < (large ? 3 : 1); k++) {
    const z = large ? (k - 1) * 2.95 : 0;
    part(
      tube,
      k === 1 ? silver : bronze,
      0,
      0,
      z,
      1.06,
      2.65,
      1.06,
      Math.PI / 2,
    );
    for (let dir of [-1, 1]) {
      part(tube, silver, 0, 0, z + dir * 1.18, 1.08, 0.33, 1.08, Math.PI / 2);
      part(tube, graphite, 0, 0, z + dir * 1.43, 0.89, 0.29, 0.89, Math.PI / 2);
      for (let j = -1; j <= 1; j++)
        part(
          tube,
          graphite,
          0,
          0,
          z + j * 0.66,
          1.08,
          0.044,
          1.08,
          Math.PI / 2,
        );
    }
    for (let i = 0; i < 14; i++) {
      const a = (i * TAU) / 14;
      part(
        cube,
        silver,
        1.06 * Math.sin(a),
        1.06 * Math.cos(a),
        z,
        0.065,
        0.068,
        2.24,
        0,
        0,
        -a,
      );
    }
  }
  const nose = large ? 4.47 : 1.6;
  part(tube, graphite, 0, 0, nose, 0.74, 0.6, 0.74, Math.PI / 2);
  part(tube, silver, 0, 0, nose + 0.32, 0.65, 0.14, 0.65, Math.PI / 2);
  part(tube, graphite, 0, 0, nose + 0.39, 0.45, 0.06, 0.45, Math.PI / 2);
  part(tube, ice, 0, 0, nose + 0.424, 0.26, 0.02, 0.26, Math.PI / 2);
  const model = build();
  add(model, lamp(0x79ccff, 3), 0, 0, nose + 0.5);
  for (let side of [-1, 1])
    add(
      model,
      lamp(side === 1 ? 0xff632f : 0xc2eaff, 1.44),
      side * (3.2 * n + 1.26),
      0,
      0,
    );
  return model;
}

function earth(ctx, root) {
  add(root, planet(ctx, 0, 13.4));
  add(root, planet(ctx, 1, 3.4), -27, 18, -27);
  const orbit = add(root, orbitLine(22.8, 0.27));
  orbit.rotation.set(0.32, 0, 0.4, "ZXY");
  const sat = add(orbit, spacecraft());
  sat.scale.setScalar(0.47);
  const marker = add(orbit, lamp(0xffdb8e, 1.2));
  // A distant sun crests the limb on approach and is occluded on the far side.
  const sun = add(root, lamp(0xffcb86, 13, true), -11, 9.55, -0.4);
  add(sun, lamp(0xffffee, 5));
  ctx.animate.push((t) => {
    const a = 2.11 + t * 0.017;
    sat.position.set(22.8 * Math.cos(a), 0, 22.8 * Math.sin(a));
    sat.rotation.set(-0.11, 0.55 + t * 0.025, -0.81);
    marker.position.set(
      22.8 * Math.cos(a + Math.PI),
      0,
      22.8 * Math.sin(a + Math.PI),
    );
  });
}
function station(ctx, root) {
  const craft = add(root, spacecraft(true));
  ctx.animate.push((t) =>
    craft.rotation.set(
      -0.31 + 0.08 * Math.sin(t * 0.17),
      -0.68 + 0.19 * Math.sin(t * 0.09),
      0.55,
    ),
  );
  add(root, planet(ctx, 1, 18), -36, -17, -55);
}
function giant(ctx, root) {
  add(root, planet(ctx, 2, 10.7));
  add(root, planet(ctx, 1, 1.75), -13.4, 10.2, 8);
  add(root, planet(ctx, 1, 1.1), 15, -8, -18);
  const scout = add(root, spacecraft(), -8, -8.9, 23);
  scout.scale.setScalar(0.28);
  scout.rotation.set(-0.1, 0.41, -0.44);
}

function constellation(ctx, root) {
  const net = add(root, new T.Group());
  const links = [],
    dots = [];
  const { part, build } = assembly();
  for (let i = 0; i < 160; i++) {
    const p = new T.Vector3().setFromSphericalCoords(
      8.15,
      Math.acos(1 - (2 * i + 1) / 160),
      i * 2.39996,
    );
    for (const other of dots) {
      if (other.distanceTo(p) < 2.88) links.push(p, other);
    }
    dots.push(p);
    const r = i % 9 ? 0.068 : 0.14;
    part(globe, i % 9 ? ice : gold, p.x, p.y, p.z, r, r, r);
    if (!(i % 9)) add(net, lamp(0xffcb6c, 2.2), ...p);
  }
  add(net, build());
  const lines = new T.LineBasicMaterial({
    color: 0x7dc4ff,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  add(
    net,
    new T.LineSegments(new T.BufferGeometry().setFromPoints(links), lines),
  );
  const core = add(
    root,
    new T.Mesh(
      new T.IcosahedronGeometry(3.25, 1),
      new T.MeshPhongMaterial({
        color: 0x156bd1,
        emissive: 0x082978,
        specular: 0xe7fcff,
        flatShading: true,
        shininess: 9,
      }),
    ),
  );
  add(
    core,
    new T.LineSegments(
      new T.EdgesGeometry(core.geometry),
      new T.LineBasicMaterial({ color: 0xaadeff }),
    ),
  );
  add(root, lamp(0x368cff, 32, true), 0, 0, 3.3);
  const orbiters = [];
  for (let i = 0; i < 3; i++) {
    const ring = add(
      root,
      orbitLine(10.5 + i * 0.82, 0.53, i === 1 ? 0xffd691 : 0xa4d2ff),
    );
    ring.rotation.set(0.34, i * 0.63, 0.4 + i * 1.13, "ZXY");
    const node = add(ring, new T.Mesh(globe, gold));
    node.scale.setScalar(0.215);
    add(node, lamp(0xffbf76, 21));
    orbiters.push(node);
  }
  ctx.animate.push((t) => {
    net.rotation.set(0.06 * t, 0.09 * t, 0.1);
    core.rotation.set(0.12 * t, -0.25 * t, 0.2);
    orbiters.forEach((node, i) => {
      const a = 0.27 * t + i * 2.03;
      node.position.set(
        Math.cos(a) * (10.5 + i * 0.82),
        0,
        Math.sin(a) * (10.5 + i * 0.82),
      );
    });
  });
}

function lunar(ctx, root) {
  add(root, planet(ctx, 1, 13));
  const probe = add(root, spacecraft(), -7, 7, 18);
  probe.rotation.set(-0.46, 0.5, 0.8);
  probe.scale.setScalar(0.28);
  const rocks = new T.IcosahedronGeometry(1, 2);
  const positions = rocks.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(positions, i);
    p.multiplyScalar(
      0.94 +
        0.11 * Math.sin(p.x * 9 + p.y * 4) * Math.cos(p.z * 12) +
        0.07 * Math.sin(p.z * 7 - p.x * 3),
    );
    positions.setXYZ(i, p.x, p.y, p.z);
  }
  rocks.computeVertexNormals();
  const belt = new T.InstancedMesh(
    rocks,
    new T.MeshPhongMaterial({ color: 0x9a9087, flatShading: true }),
    380,
  );
  const rock = new T.Object3D();
  const random = T.MathUtils.seededRandom;
  random(338);
  for (let i = 0; i < belt.count; i++) {
    const a = random() * TAU;
    const r = 22 + random() * 29;
    const scale = 0.06 + 1.56 * random() ** 5;
    rock.position.set(Math.cos(a) * r, (random() - 0.5) * 5, Math.sin(a) * r);
    rock.rotation.set(a * 7, random() * TAU, random() * TAU);
    rock.scale.set(scale, scale * (0.43 + random() * 0.64), scale * 0.74);
    rock.updateMatrix();
    belt.setMatrixAt(i, rock.matrix);
  }
  belt.rotation.set(0.28, 0, -0.39, "ZXY");
  add(root, belt);
  ctx.animate.push((t) => (belt.rotation.y = t * 0.003));
}

function singularity(ctx, root) {
  const horizon = add(
    root,
    new T.Mesh(
      new T.SphereGeometry(6.4, 96, 64),
      new T.MeshBasicMaterial({ color: 0x000104 }),
    ),
  );
  // The apparent photon ring is tangent to the view ray, the disc has a fixed plane.
  const disk = add(
    root,
    new T.Mesh(
      new T.RingGeometry(6.55, 19.5, 256, 5),
      new T.ShaderMaterial({
        uniforms: { time: ctx.clock },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
        vertexShader: `
        varying vec2 p;
        void main(){
          p=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader: diskShader,
      }),
    ),
  );
  disk.rotation.set(-1.34, 0, 0.26, "ZXY");
  const lens = add(
    root,
    new T.Mesh(
      new T.SphereGeometry(13, 96, 64),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.BackSide,
        vertexShader: `
      varying vec3 eye,ray;
      void main(){
        eye=cameraPosition-modelMatrix[3].xyz;
        ray=position-eye;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
        fragmentShader: `
      varying vec3 eye,ray;
      void main(){
        vec3 tangent=eye-dot(eye,normalize(ray))*normalize(ray);
        float d=length(tangent)-6.4;
        float s=.65+.35*sin(tangent.y*.44-tangent.x*.27);
        float glow=.42*exp(-1.1*d)+.12*exp(-.52*d)+.64*exp(-5.*abs(d-.15));
        float line=pow(.5+.5*sin(19.*d+2.*sin(tangent.x)),3.);
        glow+=s*.46*exp(-1.9*abs(d-.9))*(.5+.7*line);
        gl_FragColor=vec4(vec3(1.,.47,.14)*glow+vec3(1.,.91,.68)*exp(-6.*abs(d-.13)),1.);
      }`,
      }),
    ),
  );
  lens.renderOrder = 1;
  add(horizon, lamp(0xed742a, 63, true), 0, 0, -2);
  const probe = add(root, spacecraft(), 5.2, -4.2, 20);
  probe.scale.setScalar(0.21);
  probe.rotation.set(-0.35, 0.28, -0.44);
}
export const scenes = [
  earth,
  station,
  giant,
  constellation,
  lunar,
  singularity,
];
