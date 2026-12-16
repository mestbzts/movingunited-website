// The 3D moving day world. Loaded lazily, in the browser only, so it never
// slows down the first paint or the pre-rendered HTML.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { clamp01, easeInOut, easeOutBack, range, smooth } from "./story";

type Props = {
  progress: MutableRefObject<number>;
  onReady?: () => void;
  registerInvalidate: (fn: () => void) => void;
};

// ---------- palette (from the site's brand colours) ----------
const NAVY = "#0b2d52";
const TEAL = "#1f6b67";
const CARDBOARD = "#c8995c";
const TAPE = "#e9d3a7";
const WRAP = "#5b8fd1";
const SKIN = "#d7a27c";
const SKY_DAY = new THREE.Color("#cfe8f6");
const SKY_DUSK = new THREE.Color("#f4c49a");

// ---------- layout ----------
const OLD_HOUSE_X = 0;
const NEW_HOUSE_X = 50;
const ROAD_Z = 3.6;
const VAN_START_X = 5.6;
const VAN_END_X = VAN_START_X + (NEW_HOUSE_X - OLD_HOUSE_X);
const VAN_REAR = 2.35; // distance from van centre to its back doors
const CARRY_Y = 1.05;

const PACK = { start: 0.09, end: 0.27 };
const LOAD = { start: 0.285, end: 0.465 };
const DRIVE = { start: 0.475, end: 0.7 };
const UNLOAD = { start: 0.73, end: 0.885 };

const vanX = (p: number) =>
  VAN_START_X + (VAN_END_X - VAN_START_X) * easeInOut(range(p, DRIVE.start, DRIVE.end));

type Item = {
  size: [number, number, number];
  house: [number, number, number]; // world position in the old house
  van: [number, number, number]; // offset from the van centre
  home: [number, number, number]; // offset from the new house centre
  sofa?: boolean;
};

const B = 0.55;
const items: Item[] = [
  { size: [B, B, B], house: [-1.9, B / 2, -3.2], van: [-1.7, 0.75, -0.45], home: [-1.9, B / 2, -3.3] },
  { size: [B, B, B], house: [-1.3, B / 2, -3.2], van: [-1.7, 0.75, 0.45], home: [-1.3, B / 2, -3.3] },
  { size: [B, B, B], house: [-1.9, B / 2, -2.6], van: [-1.1, 0.75, -0.45], home: [-1.9, B * 1.5, -3.3] },
  { size: [B, B, B], house: [-1.3, B / 2, -2.6], van: [-1.1, 0.75, 0.45], home: [1.9, B / 2, -3.3] },
  { size: [B, B, B], house: [-1.6, B * 1.5, -3.0], van: [-1.7, 1.32, -0.45], home: [1.3, B / 2, -3.3] },
  { size: [0.7, 0.45, 0.5], house: [1.9, 0.225, -1.2], van: [-1.7, 1.25, 0.45], home: [1.9, 0.225, -2.6] },
  { size: [0.7, 0.45, 0.5], house: [1.9, 0.675, -1.2], van: [-1.1, 1.25, -0.45], home: [1.9, 0.675, -2.6] },
  { size: [0.45, 0.8, 0.45], house: [-0.6, 0.4, -3.3], van: [-1.1, 1.35, 0.45], home: [-0.6, 0.4, -3.4] },
  { size: [1.6, 0.6, 0.7], house: [0.3, 0.3, -2.9], van: [-0.25, 0.85, 0], home: [0.2, 0.3, -1.6], sofa: true },
];

// Two movers take turns: a carry, then the walk back for the next item.
const CYCLE = 0.032;
const CARRY = 0.02;
const OFFSET = 0.016;

const scheduleStart = (j: number, phase: { start: number }) =>
  phase.start + (j % 2) * OFFSET + Math.floor(j / 2) * CYCLE;

// ---------- helpers ----------
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp3 = (out: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, t: number) =>
  out.copy(a).lerp(b, t);

// Moves along A -> B -> C -> D with the middle leg taking most of the time.
const path4 = (
  out: THREE.Vector3,
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  d: THREE.Vector3,
  t: number
) => {
  if (t < 0.2) return lerp3(out, a, b, smooth(t / 0.2));
  if (t < 0.8) return lerp3(out, b, c, smooth((t - 0.2) / 0.6));
  return lerp3(out, c, d, smooth((t - 0.8) / 0.2));
};

const makeVanDecal = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = TEAL;
  ctx.fillRect(0, 300, canvas.width, 36);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 336, canvas.width, 48);
  ctx.fillStyle = NAVY;
  ctx.font = "900 120px system-ui, -apple-system, Segoe UI, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MOVING", canvas.width / 2, 135);
  ctx.fillStyle = TEAL;
  ctx.fillText("UNITED", canvas.width / 2, 250);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};

// ---------- static pieces ----------
const House = ({
  x,
  wall,
  roof,
  windowsRef,
}: {
  x: number;
  wall: string;
  roof: string;
  windowsRef?: MutableRefObject<THREE.MeshStandardMaterial | null>;
}) => {
  const roofShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.4, 0);
    s.lineTo(0, 1.9);
    s.lineTo(3.4, 0);
    s.lineTo(-3.4, 0);
    return s;
  }, []);
  return (
    <group position={[x, 0, -2]}>
      {/* floor */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[6, 0.06, 5]} />
        <meshStandardMaterial color="#c9a57a" />
      </mesh>
      {/* back + side walls: the front is open like a doll house */}
      <mesh position={[0, 1.5, -2.45]} castShadow receiveShadow>
        <boxGeometry args={[6, 3, 0.1]} />
        <meshStandardMaterial color={wall} />
      </mesh>
      {[-2.95, 2.95].map((wx) => (
        <mesh key={wx} position={[wx, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 3, 5]} />
          <meshStandardMaterial color={wall} />
        </mesh>
      ))}
      {/* front corner pillars and lintel */}
      {[-2.75, 2.75].map((wx) => (
        <mesh key={wx} position={[wx, 1.5, 2.45]} castShadow>
          <boxGeometry args={[0.5, 3, 0.1]} />
          <meshStandardMaterial color={wall} />
        </mesh>
      ))}
      <mesh position={[0, 2.85, 2.45]} castShadow>
        <boxGeometry args={[6, 0.3, 0.1]} />
        <meshStandardMaterial color={wall} />
      </mesh>
      {/* windows on the back wall */}
      {[-1.6, 1.6].map((wx) => (
        <mesh key={wx} position={[wx, 1.9, -2.39]}>
          <planeGeometry args={[1, 0.8]} />
          <meshStandardMaterial
            ref={windowsRef}
            color="#9cc4dd"
            emissive="#ffcf7a"
            emissiveIntensity={0}
          />
        </mesh>
      ))}
      {/* roof */}
      <mesh position={[0, 3, -2.6]} castShadow>
        <extrudeGeometry args={[roofShape, { depth: 5.2, bevelEnabled: false }]} />
        <meshStandardMaterial color={roof} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[1.8, 4.2, -1.2]} castShadow>
        <boxGeometry args={[0.5, 1.1, 0.5]} />
        <meshStandardMaterial color="#8a5a44" />
      </mesh>
      {/* path to the road */}
      <mesh position={[0, 0.02, 3.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.4, 2]} />
        <meshStandardMaterial color="#d8d2c4" />
      </mesh>
    </group>
  );
};

const Decor = ({ x, refs }: { x: number; refs: MutableRefObject<(THREE.Group | null)[]> }) => (
  <>
    {/* lamp */}
    <group ref={(g) => (refs.current[0] = g)} position={[x + 2.2, 0, -3.9]}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.4]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <coneGeometry args={[0.3, 0.35, 16, 1, true]} />
        <meshStandardMaterial color="#f1e3c3" side={THREE.DoubleSide} />
      </mesh>
    </group>
    {/* plant */}
    <group ref={(g) => (refs.current[1] = g)} position={[x - 2.3, 0, -1.3]}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.15, 0.4, 12]} />
        <meshStandardMaterial color="#b5643c" />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <icosahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#3f8f4f" flatShading />
      </mesh>
    </group>
    {/* picture frame */}
    <group ref={(g) => (refs.current[2] = g)} position={[x + 0.3, 1.8, -4.38]}>
      <mesh>
        <boxGeometry args={[1.2, 0.8, 0.05]} />
        <meshStandardMaterial color={NAVY} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.05, 0.65]} />
        <meshStandardMaterial color="#9ad0c9" />
      </mesh>
    </group>
  </>
);

const Mover = ({ groupRef }: { groupRef: (g: THREE.Group | null) => void }) => (
  <group ref={groupRef}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <boxGeometry args={[0.32, 0.84, 0.24]} />
      <meshStandardMaterial color="#2b2b33" />
    </mesh>
    <mesh position={[0, 1.12, 0]} castShadow>
      <capsuleGeometry args={[0.2, 0.4, 4, 10]} />
      <meshStandardMaterial color={NAVY} />
    </mesh>
    <mesh position={[0, 1.6, 0]} castShadow>
      <sphereGeometry args={[0.16, 16, 12]} />
      <meshStandardMaterial color={SKIN} />
    </mesh>
    <mesh position={[0, 1.72, 0.03]} castShadow>
      <cylinderGeometry args={[0.17, 0.17, 0.08, 16]} />
      <meshStandardMaterial color={TEAL} />
    </mesh>
    {/* arms reach forward as if carrying */}
    {[-0.24, 0.24].map((ax) => (
      <mesh key={ax} position={[ax, 1.15, 0.18]} rotation={[-1.1, 0, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.4, 4, 8]} />
        <meshStandardMaterial color={NAVY} />
      </mesh>
    ))}
  </group>
);

const Van = ({
  groupRef,
  wheelRefs,
  doorRefs,
}: {
  groupRef: MutableRefObject<THREE.Group | null>;
  wheelRefs: MutableRefObject<(THREE.Mesh | null)[]>;
  doorRefs: MutableRefObject<(THREE.Group | null)[]>;
}) => {
  const decal = useMemo(makeVanDecal, []);
  useEffect(() => () => decal.dispose(), [decal]);
  return (
    <group ref={groupRef} position={[VAN_START_X, 0, ROAD_Z]}>
      {/* cargo box */}
      <mesh position={[-0.55, 1.35, 0]} castShadow>
        <boxGeometry args={[3.6, 1.9, 1.9]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* cab */}
      <mesh position={[1.65, 0.95, 0]} castShadow>
        <boxGeometry args={[0.9, 1.1, 1.9]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[1.62, 1.75, 0]} rotation={[0, 0, -0.45]} castShadow>
        <boxGeometry args={[0.95, 0.6, 1.86]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* windscreen and side windows */}
      <mesh position={[1.86, 1.72, 0]} rotation={[0, 0, -0.45]}>
        <boxGeometry args={[0.6, 0.5, 1.88]} />
        <meshStandardMaterial color="#2a3c4f" metalness={0.3} roughness={0.2} />
      </mesh>
      {/* bumper + chassis stripe */}
      <mesh position={[0.1, 0.42, 0]}>
        <boxGeometry args={[4.75, 0.22, 1.95]} />
        <meshStandardMaterial color="#3a3f46" />
      </mesh>
      {/* brand decals on both sides */}
      <mesh position={[-0.55, 1.35, 0.96]}>
        <planeGeometry args={[3.4, 1.27]} />
        <meshStandardMaterial map={decal} />
      </mesh>
      <mesh position={[-0.55, 1.35, -0.96]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[3.4, 1.27]} />
        <meshStandardMaterial map={decal} />
      </mesh>
      {/* headlights */}
      <mesh position={[2.11, 0.85, 0.6]}>
        <boxGeometry args={[0.02, 0.16, 0.3]} />
        <meshStandardMaterial color="#fff6d6" emissive="#fff1b8" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[2.11, 0.85, -0.6]}>
        <boxGeometry args={[0.02, 0.16, 0.3]} />
        <meshStandardMaterial color="#fff6d6" emissive="#fff1b8" emissiveIntensity={0.6} />
      </mesh>
      {/* wheels */}
      {[
        [-1.5, 0.98],
        [-1.5, -0.98],
        [1.4, 0.98],
        [1.4, -0.98],
      ].map(([wx, wz], i) => (
        <mesh
          key={i}
          ref={(m) => (wheelRefs.current[i] = m)}
          position={[wx, 0.36, wz]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
          <meshStandardMaterial color="#1d1f22" />
        </mesh>
      ))}
      {/* rear doors hinge on the outer edges */}
      {[1, -1].map((side, i) => (
        <group
          key={side}
          ref={(g) => (doorRefs.current[i] = g)}
          position={[-VAN_REAR, 1.35, 0.95 * side]}
        >
          <mesh position={[0, 0, -0.475 * side]} castShadow>
            <boxGeometry args={[0.05, 1.85, 0.93]} />
            <meshStandardMaterial color="#f4f4f4" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Environment = () => {
  const trees = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let x = -14; x <= 66; x += 4.5) {
      if (Math.abs(x - OLD_HOUSE_X) < 4 || Math.abs(x - NEW_HOUSE_X) < 4) continue;
      list.push([x + ((x * 7) % 3) * 0.4, 0, 7.6 + ((x * 3) % 2)]);
      if (x < 12 || x > 42) list.push([x + 1.5, 0, -6.5 - ((x * 5) % 3)]);
    }
    return list;
  }, []);
  const buildings = useMemo(() => {
    const list: { pos: [number, number, number]; size: [number, number, number]; color: string }[] = [];
    const colors = ["#9fb4c7", "#c7cdd3", "#7f97ad", "#d8c9b4", "#a6b9b5"];
    let i = 0;
    for (let x = 14; x <= 40; x += 2.6) {
      const h = 4 + ((i * 37) % 11);
      list.push({ pos: [x, h / 2, -9 - (i % 3)], size: [2.2, h, 2.2], color: colors[i % colors.length] });
      i++;
    }
    return list;
  }, []);
  const dashes = useMemo(() => {
    const list: number[] = [];
    for (let x = -16; x <= 70; x += 2) list.push(x);
    return list;
  }, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[25, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 80]} />
        <meshStandardMaterial color="#8fbf7a" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[25, 0.01, ROAD_Z]} receiveShadow>
        <planeGeometry args={[110, 3.4]} />
        <meshStandardMaterial color="#4a4f57" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[25, 0.015, ROAD_Z - 2.1]} receiveShadow>
        <planeGeometry args={[110, 0.8]} />
        <meshStandardMaterial color="#d8d2c4" />
      </mesh>
      {dashes.map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, ROAD_Z]}>
          <planeGeometry args={[0.9, 0.1]} />
          <meshBasicMaterial color="#f3e6a1" />
        </mesh>
      ))}
      {trees.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 1, 8]} />
            <meshStandardMaterial color="#7b5236" />
          </mesh>
          <mesh position={[0, 1.6, 0]} castShadow>
            <coneGeometry args={[0.8, 1.9, 8]} />
            <meshStandardMaterial color={i % 3 ? "#3f8a52" : "#5aa05f"} flatShading />
          </mesh>
        </group>
      ))}
      {buildings.map((b, i) => (
        <mesh key={i} position={b.pos} castShadow receiveShadow>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color={b.color} />
        </mesh>
      ))}
      {/* a tall needle tower on the skyline */}
      <group position={[28, 0, -20]}>
        <mesh position={[0, 9, 0]}>
          <cylinderGeometry args={[0.25, 0.7, 18, 10]} />
          <meshStandardMaterial color="#b9c2cb" />
        </mesh>
        <mesh position={[0, 13.5, 0]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#9aa6b2" />
        </mesh>
        <mesh position={[0, 20, 0]}>
          <cylinderGeometry args={[0.06, 0.2, 9, 8]} />
          <meshStandardMaterial color="#c9d0d6" />
        </mesh>
      </group>
    </>
  );
};

// ---------- camera path ----------
type Key = { p: number; pos: [number, number, number]; look: [number, number, number] } | { p: number; follow: true };

// The chapter text sits on the left on desktop, so shots keep the action
// right of centre.
const camKeys: Key[] = [
  { p: 0, pos: [-3, 5.5, 15], look: [2.5, 1.2, 0] },
  { p: 0.08, pos: [-1.6, 3.6, 8.2], look: [-1.7, 1.1, -2.2] },
  { p: 0.27, pos: [-1.2, 3.4, 7.8], look: [-1.5, 1, -2] },
  { p: 0.305, pos: [-0.6, 6.4, 14], look: [-0.4, 0.8, 0.4] },
  { p: 0.465, pos: [0, 6, 13.5], look: [0.2, 0.8, 0.6] },
  { p: 0.5, follow: true },
  { p: 0.69, follow: true },
  { p: 0.725, pos: [49.2, 6.4, 14], look: [49, 0.8, 0.4] },
  { p: 0.885, pos: [48.4, 3.6, 8.2], look: [48.3, 1.1, -2.2] },
  { p: 1, pos: [44, 8.5, 21], look: [50.5, 1.2, 0] },
];

const keyPose = (k: Key, pos: THREE.Vector3, look: THREE.Vector3) => {
  if ("follow" in k) {
    const x = vanX(k.p);
    pos.set(x - 5, 2.9, 10.5);
    look.set(x + 1, 1.1, ROAD_Z - 1);
  } else {
    pos.set(...k.pos);
    look.set(...k.look);
  }
};

const camA = { pos: v3(), look: v3() };
const camB = { pos: v3(), look: v3() };
const cameraPose = (p: number, pos: THREE.Vector3, look: THREE.Vector3) => {
  let i = 0;
  while (i < camKeys.length - 2 && p > camKeys[i + 1].p) i++;
  const a = camKeys[i];
  const b = camKeys[i + 1];
  // Between two follow keys the camera rides along with the van.
  if ("follow" in a && "follow" in b) {
    keyPose({ p, follow: true }, pos, look);
    return;
  }
  keyPose(a, camA.pos, camA.look);
  keyPose(b, camB.pos, camB.look);
  const t = smooth(range(p, a.p, b.p));
  pos.copy(camA.pos).lerp(camB.pos, t);
  look.copy(camA.look).lerp(camB.look, t);
};

// ---------- the animated world ----------
const World = ({ progress, registerInvalidate }: Omit<Props, "onReady">) => {
  const { camera, scene, invalidate } = useThree();
  const current = useRef(progress.current);

  const van = useRef<THREE.Group | null>(null);
  const wheels = useRef<(THREE.Mesh | null)[]>([]);
  const doors = useRef<(THREE.Group | null)[]>([]);
  const itemRefs = useRef<(THREE.Group | null)[]>([]);
  const sofaMat = useRef<THREE.MeshStandardMaterial | null>(null);
  const movers = useRef<(THREE.Group | null)[]>([]);
  const moverPrev = useRef([v3(), v3()]);
  const oldDecor = useRef<(THREE.Group | null)[]>([]);
  const newDecor = useRef<(THREE.Group | null)[]>([]);
  const newWindows = useRef<THREE.MeshStandardMaterial | null>(null);
  const sun = useRef<THREE.DirectionalLight | null>(null);
  const hemi = useRef<THREE.HemisphereLight | null>(null);
  const sky = useMemo(() => SKY_DAY.clone(), []);

  const tmp = useMemo(
    () => ({ a: v3(), b: v3(), c: v3(), d: v3(), out: v3(), pos: v3(), look: v3(), dir: v3() }),
    []
  );
  const sofaBase = useMemo(() => new THREE.Color("#c0563f"), []);
  const wrap = useMemo(() => new THREE.Color(WRAP), []);

  useEffect(() => {
    registerInvalidate(invalidate);
    scene.background = sky;
    scene.fog = new THREE.Fog(sky, 30, 75);
  }, [invalidate, registerInvalidate, scene, sky]);

  // Where item j is, and which mover (if any) is carrying it.
  const placeItem = (j: number, p: number, vx: number, out: THREE.Vector3) => {
    const it = items[j];
    const loadT = range(p, scheduleStart(j, LOAD), scheduleStart(j, LOAD) + CARRY);
    const unloadT = range(p, scheduleStart(j, UNLOAD), scheduleStart(j, UNLOAD) + CARRY);
    const rear = tmp.c.set(vx - VAN_REAR - 0.5, CARRY_Y, ROAD_Z);
    if (unloadT > 0) {
      const home = tmp.d.set(NEW_HOUSE_X + it.home[0], it.home[1], -2 + it.home[2]);
      tmp.a.set(vx + it.van[0], it.van[1], ROAD_Z + it.van[2]);
      tmp.b.set(vx - VAN_REAR + 0.2, CARRY_Y, ROAD_Z);
      const homeUp = tmp.dir.set(home.x, CARRY_Y, home.z);
      path4(out, tmp.a, tmp.b, homeUp, home, unloadT);
      return unloadT < 1;
    }
    if (loadT >= 1) {
      out.set(vx + it.van[0], it.van[1], ROAD_Z + it.van[2]);
      return false;
    }
    tmp.a.set(...it.house);
    tmp.b.set(it.house[0], CARRY_Y, it.house[2]);
    tmp.d.set(vx + it.van[0], it.van[1], ROAD_Z + it.van[2]);
    if (loadT <= 0) {
      out.copy(tmp.a);
      return false;
    }
    path4(out, tmp.a, tmp.b, rear, tmp.d, loadT);
    return true;
  };

  const moverIdle = (m: number, p: number, vx: number, out: THREE.Vector3) => {
    if (p < LOAD.start) return out.set(OLD_HOUSE_X - 0.6 + m * 1.4, 0, -0.6 - m * 0.4);
    if (p < UNLOAD.start - 0.02) return out.set(vx - VAN_REAR - 1.2, 0, ROAD_Z - 0.8 + m * 1.6);
    if (p < UNLOAD.end + 0.02) return out.set(vx - VAN_REAR - 1.2, 0, ROAD_Z - 0.8 + m * 1.6);
    return out.set(NEW_HOUSE_X - 0.8 + m * 1.6, 0, 0.6);
  };

  // Mover m's position: carrying, walking back for the next item, or idle.
  const placeMover = (m: number, p: number, vx: number, itemPos: THREE.Vector3[], out: THREE.Vector3) => {
    for (const phase of [LOAD, UNLOAD]) {
      for (let j = m; j < items.length; j += 2) {
        const s = scheduleStart(j, phase);
        if (p >= s && p < s + CARRY) {
          // Stand just behind the box, relative to where it's heading.
          const box = itemPos[j];
          const it = items[j];
          if (phase === LOAD) tmp.b.set(vx - VAN_REAR - it.house[0], 0, ROAD_Z - it.house[2]);
          else tmp.b.set(NEW_HOUSE_X + it.home[0] - vx + VAN_REAR, 0, -2 + it.home[2] - ROAD_Z);
          tmp.b.normalize().multiplyScalar(0.42);
          out.set(box.x, 0, box.z).sub(tmp.b);
          out.x = Math.min(out.x, vx - VAN_REAR - 0.45);
          return true;
        }
        const next = j + 2 < items.length ? scheduleStart(j + 2, phase) : s + CYCLE;
        if (p >= s + CARRY && p < next) {
          const t = smooth(range(p, s + CARRY, next));
          const from = tmp.a.set(vx - VAN_REAR - 0.45, 0, ROAD_Z);
          const nj = j + 2 < items.length ? j + 2 : -1;
          if (phase === LOAD) {
            if (nj < 0) moverIdle(m, p, vx, tmp.b);
            else tmp.b.set(items[nj].house[0], 0, items[nj].house[2] + 0.5);
            out.copy(from).lerp(tmp.b, t);
          } else {
            from.set(NEW_HOUSE_X + items[j].home[0], 0, -2 + items[j].home[2] + 0.5);
            if (nj < 0) moverIdle(m, p, vx, tmp.b);
            else tmp.b.set(vx - VAN_REAR - 0.45, 0, ROAD_Z);
            out.copy(from).lerp(tmp.b, t);
          }
          return true;
        }
      }
      // Walk out to the first pickup just before a phase starts.
      const first = scheduleStart(m, phase);
      if (p >= first - 0.012 && p < first) {
        moverIdle(m, p, vx, tmp.a);
        if (phase === LOAD) tmp.b.set(items[m].house[0], 0, items[m].house[2] + 0.5);
        else tmp.b.set(vx - VAN_REAR - 0.45, 0, ROAD_Z);
        out.copy(tmp.a).lerp(tmp.b, smooth(range(p, first - 0.012, first)));
        return true;
      }
    }
    moverIdle(m, p, vx, out);
    return false;
  };

  const itemPositions = useMemo(() => items.map(() => v3()), []);

  useFrame((_, delta) => {
    const target = progress.current;
    const diff = target - current.current;
    current.current += diff * Math.min(1, delta * 5);
    if (Math.abs(diff) > 0.0004) invalidate();
    else current.current = target;
    const p = current.current;

    // van
    const vx = vanX(p);
    if (van.current) {
      van.current.position.x = vx;
      // small bounce while driving
      const driving = p > DRIVE.start && p < DRIVE.end;
      van.current.position.y = driving ? Math.abs(Math.sin(vx * 2.2)) * 0.03 : 0;
    }
    wheels.current.forEach((w) => {
      if (w) w.rotation.y = -(vx - VAN_START_X) / 0.36;
    });
    const doorOpen = Math.max(
      smooth(range(p, 0.27, 0.285)) * (1 - smooth(range(p, 0.462, 0.474))),
      smooth(range(p, 0.705, 0.725))
    );
    doors.current.forEach((d, i) => {
      if (d) d.rotation.y = (i === 0 ? 1 : -1) * doorOpen * 1.9;
    });

    // boxes and sofa
    items.forEach((it, j) => {
      const g = itemRefs.current[j];
      if (!g) return;
      placeItem(j, p, vx, itemPositions[j]);
      g.position.copy(itemPositions[j]);
      if (it.sofa) {
        g.scale.setScalar(1);
        if (sofaMat.current) {
          const w = smooth(range(p, 0.22, 0.26)) * (1 - smooth(range(p, 0.87, 0.89)));
          sofaMat.current.color.copy(sofaBase).lerp(wrap, w);
        }
      } else {
        const a = PACK.start + j * 0.017;
        const s = easeOutBack(range(p, a, a + 0.03));
        // boxes are unpacked and disappear once in the new home
        const gone = 1 - smooth(range(p, 0.92 + j * 0.006, 0.95 + j * 0.006));
        g.scale.setScalar(Math.max(0.0001, s * gone));
      }
    });

    // movers
    movers.current.forEach((mg, m) => {
      if (!mg) return;
      placeMover(m, p, vx, itemPositions, tmp.out);
      const inVan = p > 0.474 && p < 0.705;
      mg.visible = !inVan;
      const prev = moverPrev.current[m];
      tmp.dir.subVectors(tmp.out, prev);
      if (tmp.dir.lengthSq() > 1e-6) mg.rotation.y = Math.atan2(tmp.dir.x, tmp.dir.z);
      else if (p < LOAD.start) mg.rotation.y = Math.PI;
      prev.copy(tmp.out);
      mg.position.copy(tmp.out);
      mg.position.y = Math.abs(Math.sin(p * 900 + m)) * 0.04;
    });

    // decor: packed away in the old house, unpacked in the new one
    oldDecor.current.forEach((g, i) => {
      if (g) g.scale.setScalar(Math.max(0.0001, 1 - smooth(range(p, 0.12 + i * 0.03, 0.15 + i * 0.03))));
    });
    newDecor.current.forEach((g, i) => {
      if (g) g.scale.setScalar(Math.max(0.0001, easeOutBack(range(p, 0.9 + i * 0.02, 0.93 + i * 0.02))));
    });
    if (newWindows.current) newWindows.current.emissiveIntensity = smooth(range(p, 0.88, 0.95)) * 0.9;

    // light: morning to golden hour
    const dusk = smooth(range(p, 0.86, 1));
    sky.copy(SKY_DAY).lerp(SKY_DUSK, dusk);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(sky);
    if (sun.current) {
      sun.current.color.setRGB(1, 1 - dusk * 0.2, 1 - dusk * 0.4);
      sun.current.position.set(vx + 8 - dusk * 14, 14 - dusk * 7, 10);
      sun.current.target.position.set(vx - 2, 0, 0);
      sun.current.target.updateMatrixWorld();
    }
    if (hemi.current) hemi.current.intensity = 1.1 - dusk * 0.35;

    cameraPose(clamp01(p), tmp.pos, tmp.look);
    camera.position.copy(tmp.pos);
    camera.lookAt(tmp.look);
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#ffffff", "#7a9a6a", 1.1]} />
      <directionalLight
        ref={sun}
        position={[12, 14, 10]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-bias={-0.0005}
      />
      <Environment />
      <House x={OLD_HOUSE_X} wall="#efe6d8" roof="#8b4a3c" />
      <House x={NEW_HOUSE_X} wall="#dfe9ef" roof={NAVY} windowsRef={newWindows} />
      <Decor x={OLD_HOUSE_X} refs={oldDecor} />
      <Decor x={NEW_HOUSE_X} refs={newDecor} />
      <Van groupRef={van} wheelRefs={wheels} doorRefs={doors} />
      {items.map((it, j) => (
        <group key={j} ref={(g) => (itemRefs.current[j] = g)} position={it.house}>
          {it.sofa ? (
            <>
              <mesh position={[0, -0.1, 0]} castShadow>
                <boxGeometry args={[it.size[0], it.size[1] * 0.5, it.size[2]]} />
                <meshStandardMaterial ref={sofaMat} color="#c0563f" />
              </mesh>
              <mesh position={[0, 0.1, -it.size[2] / 2 + 0.1]} castShadow>
                <boxGeometry args={[it.size[0], it.size[1], 0.2]} />
                <meshStandardMaterial color="#a9483a" />
              </mesh>
            </>
          ) : (
            <>
              <mesh castShadow receiveShadow>
                <boxGeometry args={it.size} />
                <meshStandardMaterial color={CARDBOARD} />
              </mesh>
              <mesh position={[0, it.size[1] / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[it.size[0] + 0.002, 0.12]} />
                <meshStandardMaterial color={TAPE} />
              </mesh>
            </>
          )}
        </group>
      ))}
      {[0, 1].map((m) => (
        <Mover key={m} groupRef={(g) => (movers.current[m] = g)} />
      ))}
    </>
  );
};

const MovingDayScene = ({ progress, onReady, registerInvalidate }: Props) => (
  <Canvas
    shadows
    frameloop="demand"
    dpr={[1, 1.75]}
    camera={{ fov: 42, near: 0.1, far: 120, position: [-3, 5.5, 15] }}
    gl={{ antialias: true, powerPreference: "high-performance" }}
    onCreated={() => onReady?.()}
    aria-hidden="true"
  >
    <World progress={progress} registerInvalidate={registerInvalidate} />
  </Canvas>
);

export default MovingDayScene;
