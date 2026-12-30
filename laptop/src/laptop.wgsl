struct Part {
  center: vec3f, radius: f32,
  half: vec3f, bevel: f32,
  color: f32, material: f32, on_lid: f32, outer_bevel: f32,
}
struct Scene {
  camera: vec2f,
  lid: vec2f,
  scale: vec2f,
  hinge_y: f32,
  distance: f32,
  opening: f32,
  turn: vec2f,
}
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<storage, read> parts: array<Part>;

struct Varying {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) @interpolate(flat) part: u32,
}

// Direction of the lamp, up and to the left of the viewer.
const LAMP = vec3f(-0.4511, 0.7017, 0.5514);

const COLUMNS = 28u;
const ROWS = 10u;

fn lid_turn(p: vec3f) -> vec3f {
  return vec3f(p.x, p.z * scene.lid.x + p.y * scene.lid.y, p.z * scene.lid.y - p.y * scene.lid.x);
}

// Wraps a grid around a rounded box: columns go around the outline, rows go from the centre of the underside to the centre of the top.
@vertex fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) index: u32) -> Varying {
  let part = parts[index];
  let corner = vertex % 6u;
  let cell = vertex / 6u;
  let column = (cell % COLUMNS + select(0u, 1u, corner == 1u || corner == 2u || corner == 4u)) % COLUMNS;
  let row = cell / COLUMNS + select(0u, 1u, corner == 2u || corner == 4u || corner == 5u);

  let quadrant = column / 7u;
  let around = (f32(quadrant) + f32(column % 7u) / 6.0) * 1.5707963;
  let outward = vec2f(cos(around), sin(around));
  let side = vec2f(select(1.0, -1.0, quadrant == 1u || quadrant == 2u), select(1.0, -1.0, quadrant >= 2u));
  let top = row >= 5u;
  let y_side = select(-1.0, 1.0, top);
  let step = select(4.0 - f32(row), f32(row) - 5.0, top);
  let tilt = min(step / 3.0, 1.0) * 1.5707963;

  let bevel = select(part.bevel, part.outer_bevel, top == (part.on_lid > 0.5));
  let outline = side * (part.half.xz - part.radius) + outward * (part.radius - bevel + bevel * cos(tilt));
  let flat_xz = select(outline, vec2f(0.0), row == 0u || row == ROWS - 1u);
  let height = y_side * (part.half.y - bevel + bevel * sin(tilt));
  var world = part.center + vec3f(flat_xz.x, height, flat_xz.y);
  var normal = vec3f(outward.x * cos(tilt), y_side * sin(tilt), outward.y * cos(tilt));
  if (part.on_lid > 0.5) { world = lid_turn(world); normal = lid_turn(normal); }

  let x = world.x * scene.turn.y - world.z * scene.turn.x;
  let z = world.x * scene.turn.x + world.z * scene.turn.y;
  let y = world.y * scene.camera.y - z * scene.camera.x + scene.hinge_y;
  let w = scene.distance - world.y * scene.camera.x - z * scene.camera.y;
  var out: Varying;
  out.clip = vec4f(x * scene.scale.x, y * scene.scale.y, (w - 0.4 * scene.distance) * 1.25, w);
  out.world = world;
  out.normal = normal;
  out.part = index;
  return out;
}

// A photo studio: a bright ceiling, a darker floor and one large soft light up and to the left.
fn studio(dir: vec3f, blur: f32) -> f32 {
  let room = mix(0.12, 0.75, smoothstep(-0.5 - blur, 0.7 + blur, dir.y));
  let light = smoothstep(0.86 - blur * 2.0, 0.9 + blur * 0.4, dot(dir, LAMP));
  return room + light * 1.6;
}

// The share of the open sky that one edge of a shape hides from a point on the floor; adding up all the edges gives the whole shape.
fn edge_cover(a: vec3f, b: vec3f) -> f32 {
  let side = cross(a, b);
  return acos(clamp(dot(a, b), -0.99999, 0.99999)) * side.y / max(length(side), 0.00001) / 6.2831853;
}

fn quad_cover(p: vec3f, a: vec3f, b: vec3f, c: vec3f, d: vec3f) -> f32 {
  let u = normalize(a - p);
  let v = normalize(b - p);
  let w = normalize(c - p);
  let x = normalize(d - p);
  return abs(edge_cover(u, v) + edge_cover(v, w) + edge_cover(w, x) + edge_cover(x, u));
}

fn lid_cover(p: vec3f) -> f32 {
  let lid = parts[LID];
  let near = lid.center.z - lid.half.z;
  let far = lid.center.z + lid.half.z;
  let w = lid.half.x;
  let y = lid.center.y;
  return quad_cover(p, lid_turn(vec3f(-w, y, near)), lid_turn(vec3f(w, y, near)), lid_turn(vec3f(w, y, far)), lid_turn(vec3f(-w, y, far)));
}

fn ray_hits_box(start: vec3f, dir: vec3f, center: vec3f, half: vec3f) -> bool {
  let to_center = (center - start) / dir;
  let reach = abs(half / dir);
  let enter = to_center - reach;
  let leave = to_center + reach;
  return max(max(enter.x, enter.y), max(enter.z, 0.0)) < min(leave.x, min(leave.y, leave.z));
}

fn to_lid(p: vec3f) -> vec3f {
  return vec3f(p.x, p.y * scene.lid.y - p.z * scene.lid.x, p.y * scene.lid.x + p.z * scene.lid.y);
}

const LID = 1u;
const BASE = 3u;
const LAMP_SAMPLES = 64;

// How dark the floor is: the laptop hides part of the soft light from all around, and part of the lamp.
fn shadow(p: vec3f, pixel: vec2f) -> f32 {
  let lid = parts[LID];
  // An upright lid seen exactly edge-on hides nothing, which would leave a bright crease, so this averages across it.
  var hidden = 0.0;
  for (var i = 0; i < 12; i++) {
    let aside = (f32(i) - 5.5) / 5.5 * 0.45 * scene.lid.x * scene.lid.x;
    hidden += lid_cover(p + vec3f(0.0, 0.0, aside)) / 12.0;
  }

  // The contact shadow fades with distance from the base's rounded outline, as it would beside a low wall.
  let base = parts[BASE];
  let corner = abs(p.xz - base.center.xz) - base.half.xz + base.radius;
  let distance = length(max(corner, vec2f(0.0))) - base.radius + 0.04;
  hidden += 0.5 * (1.0 - distance / length(vec2f(distance, 0.1)));

  // The lamp sees the base as a plain box, pulled in just enough to stay inside its rounded corners and underside.
  let base_half = base.half - vec3f(0.65, 0.0, 0.65) * base.radius;

  // Starting each pixel's samples at a different angle turns visible steps in the soft edge into fine grain.
  let grain = fract(sin(dot(pixel, vec2f(12.9898, 78.233))) * 43758.547);
  let across = normalize(cross(LAMP, vec3f(0.0, 1.0, 0.0)));
  let up = cross(across, LAMP);
  var blocked = 0.0;
  for (var i = 0; i < LAMP_SAMPLES; i++) {
    let radius = 0.4 * sqrt((f32(i) + 0.5) / f32(LAMP_SAMPLES));
    let angle = f32(i) * 2.3999632 + grain * 6.2831853;
    let dir = LAMP + radius * (cos(angle) * across + sin(angle) * up);
    if (ray_hits_box(p, dir, base.center, base_half) || ray_hits_box(to_lid(p), to_lid(dir), lid.center, lid.half)) {
      blocked += 1.0 / f32(LAMP_SAMPLES);
    }
  }

  let floor_part = parts[0];
  let from_edge = (floor_part.half.xz - abs(p.xz - floor_part.center.xz)) / 0.6;
  let fade = smoothstep(0.0, 1.0, from_edge.x) * smoothstep(0.0, 1.0, from_edge.y);
  let light = 1.0 - fade * (0.65 * min(hidden, 1.0) + 0.35 * blocked);
  return 1.0 - pow(light, 1.0 / 2.2) + (grain - 0.5) / 255.0;
}

@fragment fn fs(in: Varying) -> @location(0) vec4f {
  let part = parts[in.part];
  if (part.material < 0.5) { return vec4f(0.0, 0.0, 0.0, shadow(in.world, in.clip.xy)); }
  let metal = part.material < 1.5;
  let glass = part.material > 2.5;
  let n = normalize(in.normal);
  let away = scene.distance * scene.camera.y;
  let eye = vec3f(away * scene.turn.x, scene.distance * scene.camera.x - scene.hinge_y, away * scene.turn.y);
  let view = normalize(eye - in.world);
  let mirrored = reflect(-view, n);
  let grazing = pow(1.0 - max(dot(n, view), 0.0), 5.0);

  let sun = max(dot(n, LAMP), 0.0);
  let diffuse = 0.4 + 0.25 * n.y + 0.8 * sun;
  let reflectance = select(select(0.02, 0.008, glass), part.color * 1.5, metal) + select(0.12, 0.4, metal) * grazing;
  let blur = select(select(0.35, 0.22, metal), 0.04, glass);
  var light = part.color * diffuse * select(1.0, 0.45, metal) + reflectance * studio(mirrored, blur);

  if (part.on_lid < 0.5 && n.y > 0.05) {
    light *= clamp(0.12 + scene.opening / 1.1, 0.0, 1.0) * mix(0.55, 1.0, smoothstep(0.0, 0.3, in.world.z));
  }
  let tint = select(vec3f(1.0), vec3f(0.96, 0.98, 1.04), metal);
  return vec4f(pow(light * tint, vec3f(1.0 / 2.2)), 1.0);
}
