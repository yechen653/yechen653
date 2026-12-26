import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STATIONS } from "./stations.js";
import { add, deepSky, loadMaps, stars, lamp } from "./space.js";
import { scenes } from "./objects.js";

const { lerp, clamp, smoothstep } = T.MathUtils;
const vec = (p) => new T.Vector3(...p);
const targets = STATIONS.map((s) => vec(s.center).add(vec(s.focus)));
const stops = STATIONS.map((s) => vec(s.center).add(vec(s.camera)));

// Both flight markers and the moving camera use the same world-space curves.
function trajectory(a, b, i) {
  const cp1 = a.clone().lerp(b, 0.34),
    cp2 = a.clone().lerp(b, 0.68);
  cp1.x = lerp(a.x, b.x, 0.015);
  cp2.x = lerp(a.x, b.x, 0.82);
  cp1.y += [6, 14, -11, 14, 14][i];
  cp2.y += [11, -8, -17, -10, 14][i];
  return new T.CubicBezierCurve3(a, cp1, cp2, b);
}

function corridor(path) {
  const group = new T.Group();
  const frame = new T.MeshPhongMaterial({
    color: 0x35465a,
    shininess: 42,
    specular: 0x9caccb,
  });
  const warm = new T.MeshBasicMaterial({ color: 0xffd8a0 });
  const cold = new T.MeshBasicMaterial({ color: 0x8bcaf2 });
  const hoop = new T.TorusGeometry(10.8, 0.16, 8, 128);
  const light = new T.TorusGeometry(10.59, 0.055, 6, 32, Math.PI * 0.39);
  const plate = new T.BoxGeometry(0.9, 2.8, 1.42);
  const bulb = new T.BoxGeometry(0.13, 1.9, 1.49);
  for (let i = 0; i < 3; i++) {
    const u = 0.45 + i * 0.127;
    const ring = add(group, new T.Group(), ...path.getPoint(u));
    ring.lookAt(path.getPoint(u - 0.01));
    add(ring, new T.Mesh(hoop, frame));
    const rim = add(ring, new T.Mesh(hoop, frame), 0, 0, -0.66);
    rim.scale.setScalar(1.022);
    for (let j = 0; j < 4; j++) {
      const arm = add(ring, new T.Group());
      arm.rotation.z = Math.PI * (j * 0.5 + 0.054) + i * 0.23;
      add(arm, new T.Mesh(light, i === 1 ? warm : cold));
      add(arm, new T.Mesh(plate, frame), 10.8, 0, -0.3);
      add(arm, new T.Mesh(bulb, warm), 10.42, 0, -0.3);
      add(arm, lamp(0xffb66b, 4.4), 10.3, 0, 0.5);
    }
  }
  return group;
}

export async function createGalaxy(canvas, context, ui) {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(39, 1, 0.09, 2600);
  const controls = new OrbitControls(camera);
  controls.enablePan = false;
  controls.zoomSpeed = 0.77;
  controls.maxDistance = 115;
  controls.rotateSpeed = 0.58;
  const clock = { value: 0 },
    ratio = { value: 1 };
  const animate = [];
  let textures;
  try {
    textures = await loadMaps(renderer);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const sky = add(scene, deepSky(textures.stardust));
  scene.add(
    stars(clock, ratio),
    new T.HemisphereLight(0xadbfe3, 0x697587, 0.78),
  );
  add(scene, new T.DirectionalLight(0xffedd6, 3.2), -8, 6, 3);
  add(scene, new T.DirectionalLight(0x8fc4ff, 2.8), 4, 2, -6);
  const worlds = scenes.map((build, i) => {
    const root = add(scene, new T.Group(), ...targets[i]);
    build({ clock, textures, animate }, root);
    return root;
  });
  const paths = stops.slice(1).map((stop, i) => trajectory(stops[i], stop, i));
  const tunnels = paths.map((path) => add(scene, corridor(path)));
  const pointer = new T.Vector2(),
    mouse = new T.Vector2();
  const pos = new T.Vector3(),
    dir = new T.Vector3(),
    look = new T.Vector3();
  let width,
    height,
    fov,
    mobile,
    active = 0;
  let progress = ui.start,
    destination = progress;
  let moving = ui.moving,
    reading = false,
    observing = false,
    blend = 0,
    frame = 0,
    last = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    mobile = width <= 700;
    const aspect = width / height;
    fov = mobile
      ? clamp((2 * Math.atan(0.38 / aspect) * 180) / Math.PI, 63, 88)
      : Math.max(37.5, (2 * Math.atan(0.5 / aspect) * 180) / Math.PI);
    ratio.value = Math.min(
      window.devicePixelRatio || 1,
      1.65,
      Math.max(1, 2200 / width),
    );
    renderer.setPixelRatio(ratio.value);
    renderer.setSize(width, height, false);
    schedule();
  }
  function rail(p, dt) {
    const index = Math.min(Math.floor(p), paths.length - 1);
    const amount = p - index;
    active = Math.round(p);
    const path = paths[index];
    const u = smoothstep(amount, 0, 1);
    const fly = smoothstep(u, 0, 0.36) * (1 - smoothstep(u, 0.66, 1));
    const side = active % 2 ? 1 : -1;
    const stationView = 1 - smoothstep(Math.abs(p - active), 0, 0.39);
    if (moving) mouse.lerp(pointer, 1 - Math.exp(-dt * 4.1));
    path.getPoint(u, pos);
    const sway = clock.value;
    const drift = mobile ? 0.35 : 1;
    const x = (mouse.x * 3.1 + Math.sin(sway * 0.16) * 0.88) * drift;
    const y = (mouse.y * 1.8 + Math.sin(sway * 0.21) * 0.5) * drift;
    pos.x += x;
    pos.y += y;
    // Gradually bank into the outgoing tangent, then track the next subject.
    dir.subVectors(targets[index], stops[index]).normalize();
    dir.lerp(
      look.subVectors(targets[index + 1], stops[index + 1]).normalize(),
      u,
    );
    dir.lerp(path.getTangent(Math.min(1, u + 0.04), look), fly).normalize();
    look.copy(pos).addScaledVector(dir, 57);
    look.x -= x * 0.74;
    look.y -= y * 0.74;

    const offsetX = mobile
      ? 0
      : side * (width / height > 2.05 ? 0.187 : 0.217) * stationView;
    const offsetY = mobile ? -0.189 * stationView : 0;
    const widen = mobile ? 0 : 10 * fly;
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.rotateZ(0.055 * Math.sin(u * Math.PI * 2) * side * fly);
    camera.fov = fov + widen;
    camera.setViewOffset(
      width,
      height,
      width * offsetX,
      height * offsetY,
      width,
      height,
    );
  }
  const orbitCamera = new T.PerspectiveCamera();
  const initial = new T.Quaternion();
  function updateView(dt) {
    if (!observing || blend < 1) {
      rail(progress, dt);
    }
    if (observing || blend > 0) {
      // OrbitControls owns the viewing direction during inspection.
      const step = moving ? dt * 1.85 : 1;
      blend = clamp(blend + (observing ? step : -step), 0, 1);
      const mix = smoothstep(blend, 0, 1);
      if (mix === 1) {
        camera.position.copy(orbitCamera.position);
        camera.quaternion.copy(orbitCamera.quaternion);
        camera.clearViewOffset();
      } else {
        const focus = targets[active];
        // Interpolate radius and direction separately so the return flight never cuts through a planet.
        const a = pos.copy(camera.position).sub(focus);
        const b = dir.copy(orbitCamera.position).sub(focus);
        const radius = lerp(a.length(), b.length(), mix);
        const turn = initial.setFromUnitVectors(a.normalize(), b.normalize());
        const rotation = new T.Quaternion().slerp(turn, mix);
        camera.position.copy(
          a.applyQuaternion(rotation).multiplyScalar(radius).add(focus),
        );
        camera.quaternion.slerp(orbitCamera.quaternion, mix);
        camera.view.offsetX *= 1 - mix;
        camera.view.offsetY *= 1 - mix;
      }
      camera.fov = lerp(
        fov,
        Math.max(38, (2 * Math.atan((0.318 * height) / width) * 180) / Math.PI),
        mix,
      );
      camera.updateProjectionMatrix();
    }
  }

  function observe(value) {
    if (value === observing) return;
    observing = value;
    if (value) {
      progress = destination = Math.round(destination);
      active = destination;
      controls.target.copy(targets[active]);
      controls.minDistance = [16, 14, 25, 15, 16, 21][active];
      orbitCamera.position
        .copy(stops[active])
        .sub(controls.target)
        .setLength([54, 46, 58, 49, 52, 51][active])
        .add(controls.target);
      controls.connect(canvas);
      controls.update();
    } else {
      controls.disconnect();
    }
    schedule();
  }
  controls.object = orbitCamera;
  controls.addEventListener("change", schedule);
  const raycaster = new T.Raycaster();
  const cursor = new T.Vector2();
  function hit(e) {
    if (
      observing ||
      Math.abs(progress - active) > 0.18 ||
      !worlds[active].visible
    )
      return false;
    cursor.set((2 * e.clientX) / width - 1, 1 - (2 * e.clientY) / height);
    raycaster.setFromCamera(cursor, camera);
    return raycaster
      .intersectObjects(worlds[active].children, true)
      .some(
        ({ object }) =>
          object.isInstancedMesh ||
          (object.isMesh && object.material.side !== T.BackSide),
      );
  }
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || observing || reading) return;
      pointer.set(
        clamp((2 * e.clientX) / width - 1, -1, 1),
        clamp(1 - (2 * e.clientY) / height, -1, 1),
      );
      canvas.style.cursor = e.target === canvas && hit(e) ? "zoom-in" : "";
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => pointer.set(0, 0));
  canvas.addEventListener("click", (e) => {
    if (hit(e)) {
      canvas.style.cursor = "";
      ui.inspect();
    }
  });

  function draw(now) {
    frame = 0;
    if (document.hidden || reading || context.isContextLost()) return;
    let dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    if (last && dt < (mobile ? 0.03 : 0.014)) {
      frame = requestAnimationFrame(draw);
      return;
    }
    last = now;
    if (moving) clock.value += dt;
    const gap = destination - progress;
    if (Math.abs(gap) < 0.00035 || !moving) progress = destination;
    else progress += gap * (1 - Math.exp(-dt * 8.5));
    updateView(dt);
    sky.position.copy(camera.position);
    worlds.forEach(
      (world, i) =>
        (world.visible = camera.position.distanceTo(targets[i]) < 305),
    );
    tunnels.forEach(
      (tunnel, i) =>
        (tunnel.visible =
          progress > i + 0.1 && progress < i + 0.95 && blend < 0.1),
    );
    for (const fn of animate) fn(clock.value);
    renderer.render(scene, camera);
    ui.update(progress, camera.position.z);
    if (moving || blend !== Number(observing) || progress !== destination)
      frame = requestAnimationFrame(draw);
  }
  function schedule() {
    if (frame || reading || document.hidden) return;
    last = 0;
    frame = requestAnimationFrame(draw);
  }
  document.addEventListener("visibilitychange", schedule);
  new ResizeObserver(resize).observe(canvas);
  resize();
  return {
    observe,
    setProgress(p, immediate = false) {
      if (observing) return;
      destination = p;
      if (immediate || !moving) progress = p;
      schedule();
    },
    setMotion(value) {
      moving = value;
      schedule();
    },
    suspend(value) {
      reading = value;
      schedule();
    },
  };
}
