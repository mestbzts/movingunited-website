// The 3D moving day world. Loaded lazily, in the browser only, so it never
// slows down the first paint or the pre-rendered HTML.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import logoUrl from "@/assets/moving-united-logo.png";
import { clamp01, easeInOut, easeOutBack, range, smooth } from "./story";

type Props = {
  progress: MutableRefObject<number>;
  onReady?: () => void;
  registerInvalidate: (fn: () => void) => void;
};

// ---------- palette (from the site's brand colours) ----------
const NAVY = "#0b2d52";
const TEAL = "#1f6b67";
const WRAP = "#f3f1ec"; // white moving blankets, like the video
const SKY_DAY = new THREE.Color("#a9d8f3");
const SKY_DUSK = new THREE.Color("#f6b48e");
const INK = "#1c1c22";

// ---------- anime look: 3-step toon shading plus ink outlines ----------
const TOON = (() => {
  const t = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const INK_MAT = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const BLOB_MAT = new THREE.MeshBasicMaterial({ color: "#1c2a1c", transparent: true, opacity: 0.22, depthWrite: false });

// One shared toon material per colour keeps the GPU state changes down.
const toonCache = new Map<string, THREE.MeshToonMaterial>();
const toon = (color: string) => {
  let m = toonCache.get(color);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: TOON });
    toonCache.set(color, m);
  }
  return m;
};
const T = ({ c }: { c: string }) => <primitive object={toon(c)} attach="material" />;

// Inverted-hull outline for a box of the given size (a fixed line width).
const Ink = ({ s, w = 0.035 }: { s: [number, number, number]; w?: number }) => (
  <mesh scale={[1 + (2 * w) / s[0], 1 + (2 * w) / s[1], 1 + (2 * w) / s[2]]} material={INK_MAT}>
    <boxGeometry args={s} />
  </mesh>
);
const InkSphere = ({ r, w = 0.03 }: { r: number; w?: number }) => (
  <mesh material={INK_MAT}>
    <sphereGeometry args={[r + w, 20, 14]} />
  </mesh>
);

// The real logo, drawn into canvas textures once it has loaded.
let logoImage: HTMLImageElement | null = null;
const logoWaiters: (() => void)[] = [];
const onLogo = (fn: () => void) => {
  if (logoImage) fn();
  else logoWaiters.push(fn);
};
if (typeof window !== "undefined") {
  const img = new Image();
  img.onload = () => {
    logoImage = img;
    logoWaiters.splice(0).forEach((fn) => fn());
  };
  img.src = logoUrl;
}

const canvasTexture = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  draw(ctx);
  onLogo(() => {
    draw(ctx);
    tex.needsUpdate = true;
  });
  return tex;
};

const drawLogo = (ctx: CanvasRenderingContext2D, cx: number, cy: number, width: number) => {
  if (!logoImage) return;
  const h = (width * logoImage.height) / logoImage.width;
  ctx.drawImage(logoImage, cx - width / 2, cy - h / 2, width, h);
};

const makeBoxTexture = () =>
  canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#d3a66b";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#c0904f";
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillRect(0, 246, 256, 10);
    ctx.fillStyle = "#e6cf9f";
    ctx.fillRect(108, 0, 40, 26);
    drawLogo(ctx, 128, 140, 210);
  });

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

const makeVanDecal = () =>
  canvasTexture(1024, 384, (ctx) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1024, 384);
    ctx.fillStyle = TEAL;
    ctx.fillRect(0, 312, 1024, 28);
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 340, 1024, 44);
    drawLogo(ctx, 512, 160, 760);
  });

// ---------- static pieces ----------
const House = ({
  x,
  wall,
  roof,
  trim,
  windowsRef,
}: {
  x: number;
  wall: string;
  roof: string;
  trim: string;
  windowsRef?: MutableRefObject<THREE.MeshToonMaterial | null>;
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
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[6, 0.06, 5]} />
        <T c="#c9a57a" />
      </mesh>
      {/* back + side walls: the front is open like a doll house */}
      <mesh position={[0, 1.5, -2.45]}>
        <boxGeometry args={[6, 3, 0.1]} />
        <T c={wall} />
        <Ink s={[6, 3, 0.1]} />
      </mesh>
      {[-2.95, 2.95].map((wx) => (
        <mesh key={wx} position={[wx, 1.5, 0]}>
          <boxGeometry args={[0.1, 3, 5]} />
          <T c={wall} />
          <Ink s={[0.1, 3, 5]} />
        </mesh>
      ))}
      {/* front corner pillars and lintel */}
      {[-2.75, 2.75].map((wx) => (
        <mesh key={wx} position={[wx, 1.5, 2.45]}>
          <boxGeometry args={[0.5, 3, 0.1]} />
          <T c={trim} />
          <Ink s={[0.5, 3, 0.1]} />
        </mesh>
      ))}
      <mesh position={[0, 2.85, 2.45]}>
        <boxGeometry args={[6, 0.3, 0.1]} />
        <T c={trim} />
        <Ink s={[6, 0.3, 0.1]} />
      </mesh>
      {/* windows on the back wall */}
      {[-1.6, 1.6].map((wx) => (
        <mesh key={wx} position={[wx, 1.9, -2.39]}>
          <planeGeometry args={[1, 0.8]} />
          <meshToonMaterial gradientMap={TOON}
            ref={windowsRef}
            color="#9cc4dd"
            emissive="#ffcf7a"
            emissiveIntensity={0}
          />
        </mesh>
      ))}
      {/* roof */}
      <mesh position={[0, 3, -2.6]}>
        <extrudeGeometry args={[roofShape, { depth: 5.2, bevelEnabled: false }]} />
        <meshToonMaterial gradientMap={TOON} color={roof} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[1.8, 4.2, -1.2]}>
        <boxGeometry args={[0.5, 1.1, 0.5]} />
        <T c="#8a5a44" />
      </mesh>
      {/* path to the road */}
      <mesh position={[0, 0.02, 3.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 2]} />
        <T c="#d8d2c4" />
      </mesh>
    </group>
  );
};

const Decor = ({ x, refs }: { x: number; refs: MutableRefObject<(THREE.Group | null)[]> }) => (
  <>
    {/* lamp */}
    <group ref={(g) => (refs.current[0] = g)} position={[x + 2.2, 0, -3.9]}>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.4]} />
        <T c="#333" />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <coneGeometry args={[0.3, 0.35, 16, 1, true]} />
        <meshToonMaterial gradientMap={TOON} color="#f1e3c3" side={THREE.DoubleSide} />
      </mesh>
    </group>
    {/* plant */}
    <group ref={(g) => (refs.current[1] = g)} position={[x - 2.3, 0, -1.3]}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.2, 0.15, 0.4, 12]} />
        <T c="#b5643c" />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <icosahedronGeometry args={[0.35, 0]} />
        <T c="#3f8f4f" />
      </mesh>
    </group>
    {/* picture frame */}
    <group ref={(g) => (refs.current[2] = g)} position={[x + 0.3, 1.8, -4.38]}>
      <mesh>
        <boxGeometry args={[1.2, 0.8, 0.05]} />
        <T c={NAVY} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.05, 0.65]} />
        <T c="#9ad0c9" />
      </mesh>
    </group>
  </>
);

// Face drawn like the video's movers: big eyes with highlights and a grin.
const makeFace = () =>
  canvasTexture(256, 256, (ctx) => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = INK;
    for (const x of [92, 164]) {
      ctx.beginPath();
      ctx.ellipse(x, 118, 15, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    for (const x of [97, 169]) {
      ctx.beginPath();
      ctx.arc(x, 110, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (const [x1, x2] of [[72, 108], [148, 184]]) {
      ctx.beginPath();
      ctx.moveTo(x1, 84);
      ctx.lineTo(x2, 90);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(128, 160, 26, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,120,120,0.35)";
    for (const x of [70, 186]) {
      ctx.beginPath();
      ctx.ellipse(x, 150, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

type MoverRig = {
  root: THREE.Group | null;
  legs: (THREE.Group | null)[];
  arms: (THREE.Group | null)[];
};

// Stick figure like the film: round white head, ink-line limbs. The crew wear
// navy caps and teal tees; the family get hair and their own colours.
const Mover = ({
  rig,
  face,
  shirt = TEAL,
  hair,
  scale = 1,
  position,
}: {
  rig: MoverRig;
  face: THREE.Texture;
  shirt?: string;
  hair?: string;
  scale?: number;
  position?: [number, number, number];
}) => (
  <group ref={(g) => (rig.root = g)} scale={scale} position={position}>
    {/* soft contact shadow instead of real-time shadows */}
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={BLOB_MAT}>
      <circleGeometry args={[0.32, 16]} />
    </mesh>
    {/* legs swing from the hips */}
    {[-0.09, 0.09].map((x, i) => (
      <group key={x} ref={(g) => (rig.legs[i] = g)} position={[x, 0.8, 0]}>
        <mesh position={[0, -0.38, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.76, 8]} />
          <meshBasicMaterial color={INK} />
        </mesh>
        <mesh position={[0, -0.76, 0.06]}>
          <boxGeometry args={[0.12, 0.08, 0.22]} />
          <T c="#ffffff" />
          <Ink s={[0.12, 0.08, 0.22]} w={0.015} />
        </mesh>
      </group>
    ))}
    {/* tee shirt */}
    <mesh position={[0, 1.05, 0]}>
      <boxGeometry args={[0.4, 0.5, 0.24]} />
      <T c={shirt} />
      <Ink s={[0.4, 0.5, 0.24]} w={0.02} />
    </mesh>
    {/* arms swing from the shoulders */}
    {[-0.24, 0.24].map((x, i) => (
      <group key={x} ref={(g) => (rig.arms[i] = g)} position={[x, 1.24, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
          <meshBasicMaterial color={INK} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <sphereGeometry args={[0.055, 10, 8]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      </group>
    ))}
    {/* head, face and cap */}
    <group position={[0, 1.62, 0]}>
      <mesh>
        <sphereGeometry args={[0.28, 20, 14]} />
        <T c="#ffffff" />
      </mesh>
      <InkSphere r={0.28} w={0.02} />
      <mesh position={[0, -0.06, 0.29]}>
        <planeGeometry args={[0.36, 0.36]} />
        <meshBasicMaterial map={face} transparent depthWrite={false} />
      </mesh>
      {hair ? (
        <mesh position={[0, 0.06, -0.03]} rotation={[-0.35, 0, 0]}>
          <sphereGeometry args={[0.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <T c={hair} />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 0.11, 0]} rotation={[-0.2, 0, 0]}>
            <sphereGeometry args={[0.295, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <T c={NAVY} />
          </mesh>
          <mesh position={[0, 0.14, 0.3]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.34, 0.03, 0.2]} />
            <T c={NAVY} />
          </mesh>
        </>
      )}
    </group>
  </group>
);

// White box truck like the film: tall cargo box with the logo, a separate
// cab, a roll-up back door and a loading ramp.
const Van = ({
  groupRef,
  wheelRefs,
  doorRef,
  rampRef,
}: {
  groupRef: MutableRefObject<THREE.Group | null>;
  wheelRefs: MutableRefObject<(THREE.Mesh | null)[]>;
  doorRef: MutableRefObject<THREE.Mesh | null>;
  rampRef: MutableRefObject<THREE.Group | null>;
}) => {
  const decal = useMemo(makeVanDecal, []);
  const decalMat = useMemo(() => new THREE.MeshToonMaterial({ map: decal, gradientMap: TOON }), [decal]);
  useEffect(
    () => () => {
      decal.dispose();
      decalMat.dispose();
    },
    [decal, decalMat]
  );
  return (
    <group ref={groupRef} position={[VAN_START_X, 0, ROAD_Z]}>
      <mesh position={[-0.1, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={BLOB_MAT}>
        <planeGeometry args={[5, 2.4]} />
      </mesh>
      {/* cargo box */}
      <mesh position={[-0.6, 1.6, 0]}>
        <boxGeometry args={[3.5, 2.3, 2]} />
        <T c="#ffffff" />
        <Ink s={[3.5, 2.3, 2]} w={0.03} />
      </mesh>
      {/* logo panels on both sides */}
      <mesh position={[-0.6, 1.62, 1.005]} material={decalMat}>
        <planeGeometry args={[3.3, 1.24 * (3.3 / 3.4)]} />
      </mesh>
      <mesh position={[-0.6, 1.62, -1.005]} rotation={[0, Math.PI, 0]} material={decalMat}>
        <planeGeometry args={[3.3, 1.24 * (3.3 / 3.4)]} />
      </mesh>
      {/* cab */}
      <mesh position={[1.7, 1.05, 0]}>
        <boxGeometry args={[1.0, 1.3, 1.9]} />
        <T c="#ffffff" />
        <Ink s={[1.0, 1.3, 1.9]} w={0.03} />
      </mesh>
      <mesh position={[2.205, 1.3, 0]}>
        <boxGeometry args={[0.02, 0.55, 1.6]} />
        <T c="#33475c" />
      </mesh>
      {[0.955, -0.955].map((z) => (
        <mesh key={z} position={[1.78, 1.32, z]}>
          <boxGeometry args={[0.6, 0.45, 0.02]} />
          <T c="#33475c" />
        </mesh>
      ))}
      {/* grille, bumper, chassis */}
      <mesh position={[2.21, 0.72, 0]}>
        <boxGeometry args={[0.04, 0.3, 1.2]} />
        <T c="#2a2d33" />
      </mesh>
      <mesh position={[0.1, 0.42, 0]}>
        <boxGeometry args={[4.6, 0.2, 1.7]} />
        <T c="#2a2d33" />
      </mesh>
      {[0.65, -0.65].map((z) => (
        <mesh key={z} position={[2.22, 0.92, z]}>
          <boxGeometry args={[0.02, 0.14, 0.26]} />
          <meshBasicMaterial color="#fff3c4" />
        </mesh>
      ))}
      {/* wheels */}
      {[
        [-1.5, 0.92],
        [-1.5, -0.92],
        [1.55, 0.92],
        [1.55, -0.92],
      ].map(([wx, wz], i) => (
        <mesh
          key={i}
          ref={(m) => (wheelRefs.current[i] = m)}
          position={[wx, 0.38, wz]}
          rotation={[Math.PI / 2, 0, 0]}
         
        >
          <cylinderGeometry args={[0.38, 0.38, 0.28, 14]} />
          <T c="#1d1f22" />
        </mesh>
      ))}
      {/* dark cargo opening, revealed as the door rolls up */}
      <mesh position={[-VAN_REAR - 0.005, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.85, 2.15]} />
        <meshBasicMaterial color="#3b3a38" />
      </mesh>
      {/* roll-up door: scales up towards the roof */}
      <mesh ref={doorRef} position={[-VAN_REAR - 0.02, 1.6, 0]}>
        <boxGeometry args={[0.04, 2.15, 1.85]} />
        <T c="#eeeeee" />
      </mesh>
      {/* ramp, hinged at the cargo floor */}
      <group ref={rampRef} position={[-VAN_REAR, 0.5, 0]} visible={false}>
        <mesh position={[-0.9, 0, 0]}>
          <boxGeometry args={[1.8, 0.05, 1.0]} />
          <T c="#a9b0b8" />
          <Ink s={[1.8, 0.05, 1.0]} w={0.015} />
        </mesh>
      </group>
    </group>
  );
};

// Draws many copies of one shape in a single call.
const Instances = ({
  geometry,
  color,
  items,
  basic,
}: {
  geometry: THREE.BufferGeometry;
  color?: string;
  items: { p: [number, number, number]; s?: [number, number, number]; r?: [number, number, number]; c?: string }[];
  basic?: boolean;
}) => {
  const mesh = useMemo(() => {
    const mat = basic
      ? new THREE.MeshBasicMaterial({ color: color ?? "#ffffff" })
      : new THREE.MeshToonMaterial({ color: color ?? "#ffffff", gradientMap: TOON });
    const m = new THREE.InstancedMesh(geometry, mat, items.length);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...(it.s ?? [1, 1, 1]));
      o.rotation.set(...(it.r ?? [0, 0, 0]));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (it.c) m.setColorAt(i, c.set(it.c));
    });
    m.frustumCulled = false;
    return m;
  }, [geometry, color, items, basic,]);
  useEffect(
    () => () => {
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    },
    [mesh]
  );
  return <primitive object={mesh} />;
};

const BRIDGE = { start: 18, end: 34 };

const Environment = () => {
  const geo = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      plane: new THREE.PlaneGeometry(1, 1),
      trunk: new THREE.CylinderGeometry(0.12, 0.16, 1, 6),
      cone: new THREE.ConeGeometry(0.8, 1.9, 7),
      blossom: new THREE.IcosahedronGeometry(1, 1),
      puff: new THREE.SphereGeometry(1, 12, 8),
      rod: new THREE.CylinderGeometry(1, 1, 1, 5),
    }),
    []
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const scenery = useMemo(() => {
    const trunks: { p: [number, number, number] }[] = [];
    const pines: { p: [number, number, number]; c: string }[] = [];
    const blossoms: { p: [number, number, number]; c: string }[] = [];
    let i = 0;
    for (let x = -14; x <= 66; x += 4.5) {
      if (Math.abs(x - OLD_HOUSE_X) < 4 || Math.abs(x - NEW_HOUSE_X) < 4) continue;
      if (x > BRIDGE.start - 2 && x < BRIDGE.end + 2) continue; // water under the bridge
      const spots: [number, number][] = [[x + ((x * 7) % 3) * 0.4, 7.6 + ((x * 3) % 2)]];
      if (x < 12 || x > 40) spots.push([x + 1.5, -6.5 - ((x * 5) % 3)]);
      for (const [tx, tz] of spots) {
        trunks.push({ p: [tx, 0.5, tz] });
        if (tx > 40) blossoms.push({ p: [tx, 1.8, tz], c: i % 2 ? "#f6b6cc" : "#f19bb8" });
        else pines.push({ p: [tx, 1.6, tz], c: i % 3 ? "#3f8a52" : "#5aa05f" });
        i++;
      }
    }
    const towers: { p: [number, number, number]; s: [number, number, number]; c: string }[] = [];
    const colors = ["#9fb4c7", "#c9cfd6", "#7f97ad", "#e2cdb4", "#a6b9b5", "#b7a7c9"];
    let k = 0;
    // the skyline sits across the river, behind the bridge
    for (let x = 12; x <= 42; x += 2.2) {
      const h = 5 + ((k * 37) % 14);
      towers.push({ p: [x, h / 2, -24 - (k % 3) * 1.8], s: [2, h, 2], c: colors[k % colors.length] });
      k++;
    }
    const dashes: { p: [number, number, number]; s: [number, number, number]; r: [number, number, number] }[] = [];
    for (let x = -16; x <= 70; x += 2) dashes.push({ p: [x, 0.035, ROAD_Z], s: [0.9, 0.1, 1], r: [-Math.PI / 2, 0, 0] });
    const clouds: { p: [number, number, number]; s: [number, number, number] }[] = [];
    [
      [-6, 12, -26, 1.4],
      [12, 14, -30, 1.8],
      [28, 13, -28, 1.5],
      [46, 12, -26, 1.7],
      [62, 14, -30, 1.3],
    ].forEach(([cx, cy, cz, k2]) => {
      [
        [0, 0, 0, 1.4],
        [1.5, -0.2, 0.2, 1.1],
        [-1.5, -0.3, 0, 1],
        [0.6, 0.6, -0.2, 1],
      ].forEach(([px, py, pz, r]) =>
        clouds.push({ p: [cx + px * k2, cy + py * k2, cz + pz * k2], s: [r * k2, r * 0.7 * k2, r * 0.8 * k2] })
      );
    });
    // suspension bridge: hangers between the main cables and the deck
    const hangers: { p: [number, number, number]; s: [number, number, number] }[] = [];
    const cableY = (x: number) => {
      const mid = (BRIDGE.start + BRIDGE.end) / 2;
      const half = (BRIDGE.end - BRIDGE.start) / 2;
      return 1.6 + 5.4 * Math.pow((x - mid) / half, 2);
    };
    for (let x = BRIDGE.start + 0.5; x < BRIDGE.end; x += 1) {
      for (const z of [ROAD_Z - 2.1, ROAD_Z + 2.1]) {
        const top = cableY(x);
        hangers.push({ p: [x, (top + 0.3) / 2, z], s: [0.025, top - 0.3, 0.025] });
      }
    }
    const cables = [ROAD_Z - 2.1, ROAD_Z + 2.1].map((z) => {
      const pts: THREE.Vector3[] = [];
      for (let x = BRIDGE.start - 3; x <= BRIDGE.end + 3; x += 0.5) pts.push(new THREE.Vector3(x, cableY(x), z));
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 5, false);
    });
    return { trunks, pines, blossoms, towers, dashes, clouds, hangers, cables };
  }, []);
  useEffect(() => () => scenery.cables.forEach((c) => c.dispose()), [scenery]);

  const mid = (BRIDGE.start + BRIDGE.end) / 2;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[25, 0, 0]}>
        <planeGeometry args={[160, 80]} />
        <T c="#9ccf7f" />
      </mesh>
      {/* river under the bridge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mid, 0.012, -10]}>
        <planeGeometry args={[BRIDGE.end - BRIDGE.start + 2, 70]} />
        <T c="#5fb0d6" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[25, 0.02, ROAD_Z]}>
        <planeGeometry args={[110, 3.4]} />
        <T c="#4a4f57" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[25, 0.025, ROAD_Z - 2.1]}>
        <planeGeometry args={[110, 0.8]} />
        <T c="#d8d2c4" />
      </mesh>
      <Instances geometry={geo.plane} color="#f3e6a1" items={scenery.dashes} basic />
      <Instances geometry={geo.trunk} color="#7b5236" items={scenery.trunks} />
      <Instances geometry={geo.cone} items={scenery.pines} />
      <Instances geometry={geo.blossom} items={scenery.blossoms} />
      <Instances geometry={geo.box} items={scenery.towers} />
      <Instances geometry={geo.puff} items={scenery.clouds} />
      {/* bridge: rails, two towers, main cables and hangers */}
      {[ROAD_Z - 2.1, ROAD_Z + 2.1].map((z) => (
        <mesh key={z} position={[mid, 0.35, z]}>
          <boxGeometry args={[BRIDGE.end - BRIDGE.start + 6, 0.3, 0.12]} />
          <T c="#c0392b" />
          <Ink s={[BRIDGE.end - BRIDGE.start + 6, 0.3, 0.12]} w={0.02} />
        </mesh>
      ))}
      {[BRIDGE.start, BRIDGE.end].map((x) => (
        <group key={x} position={[x, 0, ROAD_Z]}>
          {[-2.1, 2.1].map((z) => (
            <mesh key={z} position={[0, 3.6, z]}>
              <boxGeometry args={[0.45, 7.2, 0.45]} />
              <T c="#c0392b" />
              <Ink s={[0.45, 7.2, 0.45]} w={0.03} />
            </mesh>
          ))}
          {[5.2, 7].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <boxGeometry args={[0.35, 0.35, 4.6]} />
              <T c="#c0392b" />
              <Ink s={[0.35, 0.35, 4.6]} w={0.03} />
            </mesh>
          ))}
        </group>
      ))}
      {scenery.cables.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color="#8e2a20" />
        </mesh>
      ))}
      <Instances geometry={geo.rod} color="#8e2a20" items={scenery.hangers} basic />
      {/* a tall needle tower on the skyline */}
      <group position={[30, 0, -24]}>
        <mesh position={[0, 9, 0]}>
          <cylinderGeometry args={[0.25, 0.7, 18, 8]} />
          <T c="#b9c2cb" />
        </mesh>
        <mesh position={[0, 13.5, 0]}>
          <sphereGeometry args={[1, 12, 8]} />
          <T c="#9aa6b2" />
        </mesh>
        <mesh position={[0, 20, 0]}>
          <cylinderGeometry args={[0.06, 0.2, 9, 6]} />
          <T c="#c9d0d6" />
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
    pos.set(x - 6.5, 3.6, 12.5);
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
  const door = useRef<THREE.Mesh | null>(null);
  const ramp = useRef<THREE.Group | null>(null);
  const family = useMemo<MoverRig[]>(() => [0, 1, 2].map(() => ({ root: null, legs: [], arms: [] })), []);
  const itemRefs = useRef<(THREE.Group | null)[]>([]);
  const sofaMat = useRef<THREE.MeshToonMaterial | null>(null);
  const rigs = useMemo<MoverRig[]>(() => [0, 1].map(() => ({ root: null, legs: [], arms: [] })), []);
  const moverPrev = useRef([v3(), v3()]);
  const face = useMemo(makeFace, []);
  const boxTexture = useMemo(makeBoxTexture, []);
  const boxMat = useMemo(() => new THREE.MeshToonMaterial({ map: boxTexture, gradientMap: TOON }), [boxTexture]);
  useEffect(
    () => () => {
      face.dispose();
      boxTexture.dispose();
      boxMat.dispose();
    },
    [face, boxTexture, boxMat]
  );
  const oldDecor = useRef<(THREE.Group | null)[]>([]);
  const newDecor = useRef<(THREE.Group | null)[]>([]);
  const newWindows = useRef<THREE.MeshToonMaterial | null>(null);
  const sun = useRef<THREE.DirectionalLight | null>(null);
  const hemi = useRef<THREE.HemisphereLight | null>(null);
  const sky = useMemo(() => SKY_DAY.clone(), []);

  const tmp = useMemo(
    () => ({ a: v3(), b: v3(), c: v3(), d: v3(), out: v3(), pos: v3(), look: v3(), dir: v3() }),
    []
  );
  const sofaBase = useMemo(() => new THREE.Color("#7fb7b0"), []);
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
      const home = tmp.d.set(NEW_HOUSE_X + it.home[0], it.home[1], it.home[2]);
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
  const placeMover = (m: number, p: number, vx: number, itemPos: THREE.Vector3[], out: THREE.Vector3): "carry" | "walk" | "idle" => {
    for (const phase of [LOAD, UNLOAD]) {
      for (let j = m; j < items.length; j += 2) {
        const s = scheduleStart(j, phase);
        if (p >= s && p < s + CARRY) {
          // Stand just behind the box, relative to where it's heading.
          const box = itemPos[j];
          const it = items[j];
          if (phase === LOAD) tmp.b.set(vx - VAN_REAR - it.house[0], 0, ROAD_Z - it.house[2]);
          else tmp.b.set(NEW_HOUSE_X + it.home[0] - vx + VAN_REAR, 0, it.home[2] - ROAD_Z);
          tmp.b.normalize().multiplyScalar(0.42);
          out.set(box.x, 0, box.z).sub(tmp.b);
          out.x = Math.min(out.x, vx - VAN_REAR - 0.45);
          return "carry";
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
            from.set(NEW_HOUSE_X + items[j].home[0], 0, items[j].home[2] + 0.5);
            if (nj < 0) moverIdle(m, p, vx, tmp.b);
            else tmp.b.set(vx - VAN_REAR - 0.45, 0, ROAD_Z);
            out.copy(from).lerp(tmp.b, t);
          }
          return "walk";
        }
      }
      // Walk out to the first pickup just before a phase starts.
      const first = scheduleStart(m, phase);
      if (p >= first - 0.012 && p < first) {
        moverIdle(m, p, vx, tmp.a);
        if (phase === LOAD) tmp.b.set(items[m].house[0], 0, items[m].house[2] + 0.5);
        else tmp.b.set(vx - VAN_REAR - 0.45, 0, ROAD_Z);
        out.copy(tmp.a).lerp(tmp.b, smooth(range(p, first - 0.012, first)));
        return "walk";
      }
    }
    moverIdle(m, p, vx, out);
    return "idle";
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
    // roll-up door slides into the roof, then the ramp swings down
    if (door.current) {
      door.current.scale.y = Math.max(0.05, 1 - doorOpen * 0.95);
      door.current.position.y = 1.6 + (2.15 * (1 - door.current.scale.y)) / 2;
    }
    if (ramp.current) {
      const r = smooth(range(doorOpen, 0.4, 1));
      ramp.current.visible = r > 0.01;
      // stowed upright against the door, lowered to the road at ~16 degrees
      ramp.current.rotation.z = -(Math.PI / 2) * (1 - r) + 0.28 * r;
    }

    // the family waits at the new home and waves when the truck arrives
    family.forEach((rig, f) => {
      if (!rig.root) return;
      rig.root.visible = p > 0.69;
      rig.root.rotation.y = -0.5;
      const wave = Math.sin(p * 520 + f) * 0.35;
      if (rig.arms[1]) {
        rig.arms[1].rotation.z = 2.5 + wave;
        rig.arms[1].rotation.x = 0;
      }
      if (rig.arms[0]) rig.arms[0].rotation.z = -0.15;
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

    // movers: walk cycle comes from how far along their path they are
    rigs.forEach((rig, m) => {
      const mg = rig.root;
      if (!mg) return;
      const state = placeMover(m, p, vx, itemPositions, tmp.out);
      const inVan = p > 0.474 && p < 0.705;
      mg.visible = !inVan;
      const prev = moverPrev.current[m];
      tmp.dir.subVectors(tmp.out, prev);
      const step = tmp.dir.length();
      const moving = step > 1e-3 && step < 2;
      if (moving) mg.rotation.y = Math.atan2(tmp.dir.x, tmp.dir.z);
      else if (state === "idle") mg.rotation.y = p < LOAD.start ? 0.25 * (m ? -1 : 1) : 0.5;
      prev.copy(tmp.out);
      mg.position.copy(tmp.out);
      const stride = state === "idle" ? 0 : Math.sin((tmp.out.x + tmp.out.z) * 4.5);
      mg.position.y = Math.abs(stride) * 0.04;
      rig.legs.forEach((leg, i) => {
        if (leg) leg.rotation.x = (i ? 1 : -1) * stride * 0.55;
      });
      rig.arms.forEach((arm, i) => {
        if (!arm) return;
        if (state === "carry") {
          arm.rotation.x = -1.35;
          arm.rotation.z = (i ? -1 : 1) * 0.25;
        } else {
          arm.rotation.x = (i ? -1 : 1) * stride * 0.5;
          arm.rotation.z = (i ? 1 : -1) * 0.12;
        }
      });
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
    // the drive heads into a sunset over the bridge, as in the film
    const dusk = smooth(range(p, 0.5, 0.66)) * 0.7 + smooth(range(p, 0.86, 1)) * 0.3;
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
      />
      <Environment />
      <House x={OLD_HOUSE_X} wall="#f1ebe0" trim="#b8674c" roof="#5d3a33" />
      <House x={NEW_HOUSE_X} wall="#f3e6cf" trim="#ffffff" roof="#7a4f3a" windowsRef={newWindows} />
      <Decor x={OLD_HOUSE_X} refs={oldDecor} />
      <Decor x={NEW_HOUSE_X} refs={newDecor} />
      <Van groupRef={van} wheelRefs={wheels} doorRef={door} rampRef={ramp} />
      {items.map((it, j) => (
        <group key={j} ref={(g) => (itemRefs.current[j] = g)} position={it.house}>
          {it.sofa ? (
            <>
              <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[it.size[0], it.size[1] * 0.5, it.size[2]]} />
                <meshToonMaterial gradientMap={TOON} ref={sofaMat} color="#7fb7b0" />
                <Ink s={[it.size[0], it.size[1] * 0.5, it.size[2]]} w={0.02} />
              </mesh>
              <mesh position={[0, 0.1, -it.size[2] / 2 + 0.1]}>
                <boxGeometry args={[it.size[0], it.size[1], 0.2]} />
                <T c="#6aa39c" />
                <Ink s={[it.size[0], it.size[1], 0.2]} w={0.02} />
              </mesh>
            </>
          ) : (
            <>
              <mesh>
                <boxGeometry args={it.size} />
                <primitive object={boxMat} attach="material" />
                <Ink s={it.size} w={0.018} />
              </mesh>
            </>
          )}
        </group>
      ))}
      {[0, 1].map((m) => (
        <Mover key={m} rig={rigs[m]} face={face} />
      ))}
      {/* the family at their new home */}
      <Mover rig={family[0]} face={face} shirt="#ffffff" hair="#1c1c22" position={[NEW_HOUSE_X + 2.0, 0, 1.6]} />
      <Mover rig={family[1]} face={face} shirt="#f2a7b5" hair="#3b2a22" position={[NEW_HOUSE_X + 2.8, 0, 1.3]} />
      <Mover rig={family[2]} face={face} shirt="#ffffff" hair="#1c1c22" scale={0.65} position={[NEW_HOUSE_X + 2.4, 0, 2.0]} />
    </>
  );
};

const MovingDayScene = ({ progress, onReady, registerInvalidate }: Props) => (
  <Canvas
    frameloop="demand"
    dpr={[1, 1.5]}
    camera={{ fov: 42, near: 0.1, far: 120, position: [-3, 5.5, 15] }}
    gl={{ antialias: true, powerPreference: "high-performance" }}
    onCreated={() => onReady?.()}
    aria-hidden="true"
  >
    <World progress={progress} registerInvalidate={registerInvalidate} />
  </Canvas>
);

export default memo(MovingDayScene);
