import "../static/site-config.js";
import { STATIONS } from "./stations.js";

const $ = (selector) => document.querySelector(selector);
const { profile, displayName } = window.SITE_CONFIG;
const sections = STATIONS.map((s) => $("#" + s.id));
const panels = sections.map((section) => section.querySelector(".panel"));
const links = Array.from(document.querySelectorAll(".route a"));
const dialog = $("#reader");
const explore = $("#explore"),
  motion = $("#motion");
const preference = matchMedia("(prefers-reduced-motion: reduce)");
const last = sections.length - 1;
let galaxy,
  observing = false,
  moving = !preference.matches,
  ready = false;
let current = 0,
  progress = 0,
  positions,
  navigation = 0;

function element(name, text) {
  const item = document.createElement(name);
  item.textContent = text;
  return item;
}
function externalLink(url, label) {
  const a = element("a", label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.append($("#reader-open svg").cloneNode(true));
  return a;
}
function renderProfile() {
  document
    .querySelectorAll("[data-name]")
    .forEach((n) => (n.textContent = displayName));
  const title = $("#profile-title");
  const [primaryTitle, secondaryTitle] = profile.title.split(" × ");
  title.replaceChildren(document.createTextNode(`${primaryTitle} `));
  const separator = element("b", "×");
  title.append(separator, document.createTextNode(` ${secondaryTitle}`));
  $("#profile-target").textContent = `求职方向 · ${profile.target}`;
  $("#profile-summary").textContent = profile.summary;
  $("#about-summary").textContent = profile.summary;
  $("#reader-summary").textContent = profile.summary;
  $("#reader-title-role").textContent = profile.title;
  $("#reader-target").textContent = `求职方向：${profile.target}`;
  $("#education-school").textContent = profile.education.school;
  $("#education-major").textContent = profile.education.major;
  $("#education-degree").textContent = profile.education.degree;
  $("#education-dates").textContent = profile.education.dates;
  $("#education-location").textContent = profile.education.location;
  $("#reader-education").textContent =
    `${profile.education.school} · ${profile.education.major} ${profile.education.degree} · ${profile.education.dates} · ${profile.education.location}`;
  const github = profile.links.find((link) => link.name === "GitHub");
  if (github) $("[data-github]").href = github.url;
  else $("[data-github]").hidden = true;
  $("#year").textContent = new Date().getFullYear();
  for (const [i, p] of profile.projects.entries()) {
    const card = element("article", "");
    card.className = "project";
    card.append(
      element("p", `SELECTED WORK / 0${i + 1}`),
      element("h3", p.name),
      element("p", `${p.subtitle} · ${p.role}`),
      element("p", p.summary),
      element("p", p.stack),
    );
    card.children[0].className = "project-kicker";
    card.children[2].className = "project-subtitle";
    card.children[4].className = "project-stack";
    const links = element("div", "");
    links.className = "project-links";
    for (const link of p.links) links.append(externalLink(link.url, link.label));
    card.append(links);
    $("#project-list").append(card);

    const detail = element("article", "");
    detail.append(
      element("h4", `${p.name} · ${p.subtitle}`),
      element("p", p.role),
      element("p", `技术栈：${p.stack}`),
      element("p", p.summary),
    );
    const highlights = element("ul", "");
    highlights.className = "reader-project-highlights";
    for (const highlight of p.highlights)
      highlights.append(element("li", highlight));
    detail.append(highlights);
    const detailLinks = element("div", "");
    detailLinks.className = "project-links";
    for (const link of p.links)
      detailLinks.append(externalLink(link.url, link.label));
    detail.append(detailLinks);
    $("#reader-projects").append(detail);
  }
  for (const { title, description, items } of profile.stack) {
    const group = element("article", "");
    group.append(element("h3", title), element("p", items.join(" · ")));
    $("#skill-list").append(group);
    const article = element("article", "");
    article.append(element("h4", title), element("p", description));
    $("#reader-skill-list").append(article);
  }
  for (const { title, description } of profile.journey) {
    const item = element("li", "");
    item.append(element("h3", title), element("p", description));
    $("#journey-list").append(item);
  }
  for (const { name, url, role, handle } of profile.links) {
    const link = externalLink(url, name);
    link.className = "social";
    link.title = role;
    link.insertBefore(element("span", handle), link.lastChild);
    $("#social-list").append(link);
    $("#reader-social").append(link.cloneNode(true));
  }
  for (const { label, value, url } of profile.contact) {
    const row = element(url ? "a" : "div", "");
    row.className = "contact-row";
    if (url) row.href = url;
    row.append(element("span", label), element("strong", value));
    $("#contact-list").append(row);
  }
  links.forEach((link, i) => {
    link.setAttribute("aria-label", STATIONS[i].name);
    link.title = STATIONS[i].name;
  });
}
// A quiet, slowly evolving drone. No audio nodes are created before a user gesture.
function setupSound() {
  const button = $("#audio");
  if (!window.AudioContext) {
    button.hidden = true;
    return;
  }
  let audio,
    gain,
    enabled = false,
    stop;
  function create() {
    audio = new AudioContext();
    gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    [65.4, 98.06, 130.81, 131.04, 196.22, 293.66, 392.1].forEach((hz, i) => {
      const tone = audio.createOscillator();
      const amp = audio.createGain();
      const wave = audio.createOscillator();
      const depth = audio.createGain();
      tone.frequency.value = hz;
      amp.gain.value = 0.14 / (1 + i * 0.45);
      wave.frequency.value = 0.028 + i * 0.011;
      depth.gain.value = amp.gain.value * 0.68;
      wave.connect(depth).connect(amp.gain);
      tone.connect(amp).connect(gain);
      tone.start();
      wave.start();
    });
  }
  function update() {
    if (!audio) return;
    clearTimeout(stop);
    const play = enabled && !document.hidden;
    if (play) audio.resume();
    gain.gain.setTargetAtTime(
      play ? 0.38 : 0,
      audio.currentTime,
      play ? 0.35 : 0.09,
    );
    if (!play) stop = setTimeout(() => audio.suspend(), 650);
    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled ? "关闭环境音" : "开启环境音";
    button.setAttribute("aria-label", button.title);
  }
  button.onclick = () => {
    if (!audio) create();
    enabled = !enabled;
    update();
  };
  document.addEventListener("visibilitychange", update);
}

const stage = $("#voyage"),
  depth = $("#depth"),
  mode = $("#telemetry-mode");
let rendered = -1;
const clamp = (n) => Math.max(0, Math.min(1, n));
function update(p, z) {
  if (z !== undefined) {
    const value =
      "Z " +
      (z >= 0 ? "+" : "−") +
      String(Math.round(Math.abs(z))).padStart(4, "0");
    if (depth.textContent !== value) depth.textContent = value;
  }
  if (rendered === p) return;
  const direction = p > rendered ? 1 : -1;
  rendered = p;
  const n = Math.round(p);
  const distance = Math.abs(n - p);
  const fade = clamp((distance - 0.095) / 0.186);
  const opacity = 1 - fade * fade * (3 - 2 * fade);
  const flying = distance > 0.255;
  if (n !== current || !stage.classList.contains("tracked")) {
    current = n;
    stage.classList.add("tracked");
    sections.forEach((section, i) => {
      section.classList.toggle("active", i === n);
      section.inert = i !== n;
      if (i === n) links[i].setAttribute("aria-current", "location");
      else links[i].removeAttribute("aria-current");
    });
    document.body.classList.toggle("right-stage", n % 2 === 1);
    $("#station-number").textContent = "0" + (n + 1) + " / 0" + sections.length;
    $("#station-label").textContent = STATIONS[n].en;
    $("#flight-hint").textContent = n === last ? "向上返航" : "滚动穿行";
  }
  sections[n].inert = flying;
  panels[n].style.setProperty("--opacity", opacity);
  panels[n].style.setProperty("--lift", moving ? (n - p) * 155 + "px" : "0px");
  document.body.style.setProperty("--left-shade", opacity);
  document.body.classList.toggle("in-transit", flying);
  $("#route-progress").style.width = (p / last) * 100 + "%";
  if (flying) {
    const next = direction > 0 ? Math.ceil(p) : Math.floor(p);
    $("#next-label").textContent = "0" + (next + 1) + " / " + STATIONS[next].en;
  }
}

function onScroll(immediate = false) {
  if (observing) return;
  let i = positions.findLastIndex((y) => y <= scrollY);
  i = Math.max(0, Math.min(last - 1, i));
  const p =
    i + clamp((scrollY - positions[i]) / (positions[i + 1] - positions[i]));
  progress = ready && moving ? p : Math.round(p);
  if (ready) galaxy.setProgress(progress, immediate);
  else update(progress);
}
function measure() {
  positions = sections.map((s) => s.offsetTop);
  onScroll(true);
}
function cancelNavigation() {
  cancelAnimationFrame(navigation);
  navigation = 0;
}
function navigate(i) {
  cancelNavigation();
  if (observing) inspect(false);
  const from = scrollY,
    to = positions[i];
  if (location.hash !== "#" + STATIONS[i].id)
    history.pushState(null, "", "#" + STATIONS[i].id);
  if (!moving || !ready) {
    scrollTo(0, to);
    onScroll(true);
    return;
  }
  const start = performance.now();
  const duration = Math.min(3900, 1200 + Math.abs(progress - i) * 650);
  function glide(now) {
    const t = clamp((now - start) / duration);
    scrollTo(0, from + (to - from) * t * t * (3 - 2 * t));
    navigation = t < 1 ? requestAnimationFrame(glide) : 0;
  }
  navigation = requestAnimationFrame(glide);
}

function setupNavigation() {
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", () => onScroll(), { passive: true });
  window.addEventListener("wheel", cancelNavigation, { passive: true });
  window.addEventListener("touchstart", cancelNavigation, { passive: true });
  document.addEventListener("click", (event) => {
    const a = event.target.closest('a[href^="#"]');
    if (!a || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const i = STATIONS.findIndex((s) => "#" + s.id === a.hash);
    if (i < 0) return;
    event.preventDefault();
    navigate(i);
  });
  window.addEventListener("popstate", () => {
    cancelNavigation();
    if (observing) inspect(false);
    const i = STATIONS.findIndex(
      (station) => "#" + station.id === location.hash,
    );
    if (i >= 0) navigate(i);
    else if (!location.hash) navigate(0);
  });
  document.addEventListener("keydown", (e) => {
    if (dialog.open) return;
    if (e.key === "Escape" && observing) {
      inspect(false);
      return;
    }
    if (observing || e.altKey || e.metaKey || e.ctrlKey) return;
    if (["PageUp", "PageDown"].includes(e.key)) {
      e.preventDefault();
      navigate(
        Math.max(0, Math.min(last, current + (e.key === "PageDown" ? 1 : -1))),
      );
    } else if (["ArrowDown", "ArrowUp", "Home", "End", " "].includes(e.key))
      cancelNavigation();
  });
}
function setupReader() {
  const open = (skills) => {
    cancelNavigation();
    document.body.classList.add("reader-open");
    galaxy?.suspend(true);
    dialog.showModal();
    dialog.scrollTop = skills
      ? $("#reader-skills").getBoundingClientRect().top -
        dialog.getBoundingClientRect().top +
        dialog.scrollTop -
        $(".reader-header").offsetHeight
      : 0;
  };
  $("#reader-open").onclick = () => open(false);
  $("[data-read]").onclick = () => open(true);
  $("#reader-close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    document.body.classList.remove("reader-open");
    galaxy?.suspend(false);
  });
  dialog.addEventListener("click", (e) => {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  });
}
function inspect(value) {
  if (!galaxy) return;
  cancelNavigation();
  if (value) {
    scrollTo(0, positions[current]);
    progress = current;
    galaxy.setProgress(current, true);
    update(current);
  }
  observing = value;
  document.body.classList.toggle("exploring", value);
  explore.setAttribute("aria-pressed", String(value));
  $("#explore span").textContent = value ? "返回航线" : "自由观测";
  $(".explore-caption").hidden = !value;
  $("#explore-title").textContent = [
    "地球轨道",
    "月球前哨站",
    "土星与星环",
    "数据星座",
    "月球与小行星带",
    "黑洞与探测器",
  ][current];
  mode.textContent = value ? "FREE ORBIT" : "FLIGHT PATH";
  galaxy.observe(value);
  if (!value) onScroll(true);
}
function setMotion(value) {
  moving = value;
  motion.setAttribute("aria-pressed", String(!value));
  motion.title = value ? "暂停自动运动" : "恢复自动运动";
  motion.setAttribute("aria-label", motion.title);
  galaxy.setMotion(value);
  onScroll(true);
}
function enable(value) {
  ready = value;
  if (!value && observing) inspect(false);
  document.body.classList.toggle("webgl-ready", value);
  mode.textContent = value ? "FLIGHT PATH" : "STILL VIEW";
  motion.hidden = explore.hidden = depth.hidden = !value;
  if (value) setMotion(moving);
  else onScroll();
}
async function start() {
  const canvas = $("#universe");
  try {
    const context = canvas.getContext("webgl2", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!context) {
      enable(false);
      return;
    }
    const { createGalaxy } = await import("./galaxy.js");
    galaxy = await createGalaxy(canvas, context, {
      moving,
      start: progress,
      update,
      inspect: () => inspect(true),
    });
    canvas.addEventListener("webglcontextlost", () => enable(false));
    canvas.addEventListener("webglcontextrestored", () => enable(true));
    explore.onclick = () => inspect(!observing);
    motion.onclick = () => setMotion(!moving);
    preference.addEventListener("change", (e) => setMotion(!e.matches));
    galaxy.suspend(dialog.open);
    enable(true);
  } catch (error) {
    console.warn("已启用静态星空", error);
    enable(false);
  }
}
renderProfile();
setupNavigation();
setupReader();
setupSound();
start();
