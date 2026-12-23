import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Full-body rigged 3D humanoid robot powered by Xbot.glb (65 Mixamo bones):
 * - Pearl-white clearcoated metallic armor + dark carbon-navy recessed mechanical joints
 * - Curved glossy black obsidian glass visor with soft glowing violet LED eyes & subtle smile
 * - Glowing purple ear rings + cyan-to-violet circular chest core ring + forearm LED strips
 * - Real motion-captured skeletal `walk` cycle scrubbed deterministically by scroll progress
 * - Axis-independent world-space 2-bone IK on the near-side left arm extending naturally
 *   backward with curled articulated fingers gripping the glowing tow rope handle.
 *
 * NOTE: Three.js GLTFLoader sanitizes colons out of bone names (`mixamorig:Head` -> `mixamorigHead`).
 * All lookups strip colons so every bone binding succeeds reliably.
 */

const MODEL_URL = "/models/Xbot.glb";

const normName = (name = "") => name.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

function createVisorTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const bg = ctx.createRadialGradient(256, 236, 24, 256, 256, 285);
  bg.addColorStop(0, "#12183a");
  bg.addColorStop(0.55, "#060818");
  bg.addColorStop(1, "#02030a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Soft glowing violet-lavender LED eyes matching original pcs-ai-robot.png
  const drawEye = (cx, cy) => {
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62);
    halo.addColorStop(0, "rgba(196, 181, 253, 0.96)");
    halo.addColorStop(0.35, "rgba(139, 92, 246, 0.56)");
    halo.addColorStop(1, "rgba(139, 92, 246, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e0e7ff";
    ctx.beginPath();
    ctx.roundRect(cx - 34, cy - 11, 68, 22, 11);
    ctx.fill();

    ctx.fillStyle = "rgba(30, 27, 75, 0.35)";
    for (let y = cy - 10; y <= cy + 10; y += 4) {
      ctx.fillRect(cx - 34, y, 68, 1.5);
    }
  };

  drawEye(178, 232);
  drawEye(334, 232);

  // Friendly glowing violet smile arc
  ctx.save();
  ctx.strokeStyle = "rgba(167, 139, 250, 0.88)";
  ctx.shadowColor = "#8b5cf6";
  ctx.shadowBlur = 18;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(256, 272, 62, 0.24 * Math.PI, 0.76 * Math.PI);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCoreTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  ctx.clearRect(0, 0, 256, 256);
  const g = ctx.createLinearGradient(36, 36, 220, 220);
  g.addColorStop(0, "#38bdf8");
  g.addColorStop(0.5, "#818cf8");
  g.addColorStop(1, "#c084fc");

  ctx.save();
  ctx.strokeStyle = g;
  ctx.shadowColor = "#818cf8";
  ctx.shadowBlur = 24;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(128, 128, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "rgba(224, 231, 255, 0.28)";
  ctx.beginPath();
  ctx.arc(128, 128, 56, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reusable scratch objects for zero-allocation per-frame IK solving
const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();
const _pC = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _toT = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _poleDir = new THREE.Vector3();
const _orthoPole = new THREE.Vector3();
const _newElbow = new THREE.Vector3();
const _deltaQ = new THREE.Quaternion();
const _worldQ = new THREE.Quaternion();
const _parentQ = new THREE.Quaternion();
const _gripWorld = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _ikTarget = new THREE.Vector3();
const _ikPole = new THREE.Vector3();
const _footPt = new THREE.Vector3();
const _tmpEuler = new THREE.Euler();
const _tmpQ = new THREE.Quaternion();

function rotateBoneToward(bone, childBone, targetWorldPos) {
  bone.getWorldPosition(_pA);
  childBone.getWorldPosition(_pB);
  _v1.subVectors(_pB, _pA);
  _v2.subVectors(targetWorldPos, _pA);
  if (_v1.lengthSq() < 1e-6 || _v2.lengthSq() < 1e-6) return;
  _v1.normalize();
  _v2.normalize();

  _deltaQ.setFromUnitVectors(_v1, _v2);
  bone.getWorldQuaternion(_worldQ);
  _worldQ.premultiply(_deltaQ);

  if (bone.parent) {
    bone.parent.getWorldQuaternion(_parentQ);
    bone.quaternion.copy(_parentQ.invert()).multiply(_worldQ);
  } else {
    bone.quaternion.copy(_worldQ);
  }
  bone.updateMatrixWorld(true);
}

function solveTwoBoneIKGeneric(upperBone, lowerBone, endBone, targetWorld, poleWorld) {
  upperBone.updateMatrixWorld(true);
  upperBone.getWorldPosition(_pA);
  lowerBone.getWorldPosition(_pB);
  endBone.getWorldPosition(_pC);

  const L1 = _pA.distanceTo(_pB);
  const L2 = _pB.distanceTo(_pC);
  if (L1 < 1e-4 || L2 < 1e-4) return;

  _toT.subVectors(targetWorld, _pA);
  const rawDist = _toT.length();
  const minD = Math.abs(L1 - L2) + 0.025;
  const maxD = L1 + L2 - 0.02;
  const d = Math.max(minD, Math.min(maxD, rawDist));

  _dir.copy(_toT).normalize();
  _poleDir.subVectors(poleWorld, _pA);
  _orthoPole.copy(_poleDir).addScaledVector(_dir, -_poleDir.dot(_dir));
  if (_orthoPole.lengthSq() < 1e-5) {
    _orthoPole.set(0, -1, 0.4);
  }
  _orthoPole.normalize();

  const cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
  const clampedCos = Math.max(-1, Math.min(1, cosA));
  const sinA = Math.sqrt(Math.max(0, 1 - clampedCos * clampedCos));

  _newElbow
    .copy(_pA)
    .addScaledVector(_dir, d * clampedCos)
    .addScaledVector(_orthoPole, d * sinA);

  rotateBoneToward(upperBone, lowerBone, _newElbow);
  rotateBoneToward(lowerBone, endBone, targetWorld);
}

function curlFingerBone(bone, amountRad, axis = "z") {
  if (!bone) return;
  _tmpEuler.set(
    axis === "x" ? amountRad : 0,
    axis === "y" ? amountRad : 0,
    axis === "z" ? amountRad : 0
  );
  _tmpQ.setFromEuler(_tmpEuler);
  bone.quaternion.multiply(_tmpQ);
}

const Robot3D = forwardRef(function Robot3D({ className = "" }, ref) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 25);
    camera.position.set(0.06, 1.0, 4.35);
    camera.lookAt(0.06, 0.92, 0);

    // Balanced studio lighting for sculpted pearl-white ceramic + deep metallic joints
    const hemi = new THREE.HemisphereLight(0xc7d2fe, 0x0b1026, 0.62);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xf8fafc, 1.65);
    key.position.set(-2.6, 3.8, 3.2);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x818cf8, 0.68);
    fill.position.set(2.4, 1.5, 2.8);
    scene.add(fill);

    const rimViolet = new THREE.DirectionalLight(0xa78bfa, 2.85);
    rimViolet.position.set(3.4, 2.6, -2.2);
    scene.add(rimViolet);

    const rimCyan = new THREE.DirectionalLight(0x38bdf8, 2.15);
    rimCyan.position.set(-3.2, 1.6, -1.5);
    scene.add(rimCyan);

    // Soft grounded contact shadow fused right beneath planted boots at y = 0.004
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext("2d");
    const sGrad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 118);
    sGrad.addColorStop(0, "rgba(15, 23, 42, 0.72)");
    sGrad.addColorStop(0.28, "rgba(99, 102, 241, 0.44)");
    sGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.16)");
    sGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.68),
      shadowMat
    );
    shadowPlane.rotation.x = -Math.PI * 0.5;
    shadowPlane.position.set(0.02, 0.004, 0);
    scene.add(shadowPlane);

    // Root wrapper facing 3/4 left (-X walking direction, turned slightly toward camera +Z)
    const modelWrap = new THREE.Group();
    modelWrap.rotation.y = -Math.PI * 0.28;
    scene.add(modelWrap);

    const visorTex = createVisorTexture();
    const coreTex = createCoreTexture();
    const extraDisposables = [shadowTex, shadowMat, visorTex, coreTex];

    let rig = null;
    let lastArgs = { walkPhase: 0.4, walkActive: 0, stageEl: null };
    let lastPoseState = { time: -999, active: -999 };
    const debugQuat = () => {
      if (!rig) return null;
      const q = (b) =>
        b
          ? [b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w].map(
              (v) => Number(v.toFixed(5))
            )
          : null;
      return {
        head: q(rig.bones.head),
        spine: q(rig.bones.spine),
        leftArm: q(rig.bones.leftArm),
        leftForeArm: q(rig.bones.leftForeArm),
        leftHand: q(rig.bones.leftHand),
      };
    };

    const resize = () => {
      const w = Math.max(1, container.clientWidth || 410);
      const h = Math.max(1, container.clientHeight || 555);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      const dist = h > w ? 4.85 * (h / w) * 0.72 : 4.25;
      camera.position.set(0.05, 0.99, Math.max(4.1, Math.min(5.9, dist)));
      camera.lookAt(0.05, 0.91, 0);
      camera.updateProjectionMatrix();
    };

    const poseAndRender = (rawWalkPhase, rawWalkActive, stageEl, force = false) => {
      const walkActive = Math.max(0, Math.min(1, Number.isFinite(rawWalkActive) ? rawWalkActive : 0));
      const walkPhase = Number.isFinite(rawWalkPhase) ? rawWalkPhase : 0;
      lastArgs = { walkPhase, walkActive, stageEl };
      if (!rig) {
        renderer.render(scene, camera);
        return null;
      }

      const {
        root,
        mixer,
        walkAction,
        walkDur,
        bones,
        gripNode,
        soleOffsetY,
        baseRootY,
        baseQuats,
        controlledBones,
      } = rig;

      // Scrub the REAL motion-captured Adobe Mixamo `walk` cycle deterministically!
      // At the start or final resting position (walkActive <= 0.01), lock strictly onto
      // the stable forward-braced pulling stance so it NEVER loops or drifts!
      const normCycle = ((walkPhase / (Math.PI * 2)) % 1 + 1) % 1;
      const walkTime = normCycle * walkDur;
      const restTime = 0.2 * walkDur;
      const targetTime =
        walkActive <= 0.01
          ? restTime
          : walkActive >= 0.08
          ? walkTime
          : THREE.MathUtils.lerp(restTime, walkTime, walkActive / 0.08);
      const clampedTime = Math.max(0, Math.min(walkDur, targetTime));

      // Skip bone recomputation completely when pose hasn't meaningfully changed ->
      // mathematically guarantees ZERO accumulation, spinning, or jitter when stopped!
      const poseChanged =
        force ||
        Math.abs(clampedTime - lastPoseState.time) > 1e-4 ||
        Math.abs(walkActive - lastPoseState.active) > 1e-4;

      if (poseChanged) {
        // 1. Reset every controlled bone to its clean initial bind quaternion FIRST
        //    so repeated calls with identical `clampedTime` NEVER compound rotations!
        for (let i = 0; i < controlledBones.length; i++) {
          const b = controlledBones[i];
          const bq = baseQuats.get(b);
          if (bq) b.quaternion.copy(bq);
        }

        // 2. Evaluate the Mixamo walk clip at the exact absolute timestamp
        walkAction.paused = false;
        walkAction.enabled = true;
        walkAction.setEffectiveWeight(1);
        mixer.setTime(clampedTime);

        // 3. Apply clamped, non-accumulating pulling posture offsets
        if (bones.spine) {
          const pitch = THREE.MathUtils.clamp(0.10 + 0.05 * walkActive, 0.08, 0.16);
          _tmpEuler.set(pitch, 0, 0);
          _tmpQ.setFromEuler(_tmpEuler);
          bones.spine.quaternion.multiply(_tmpQ);
        }
        if (bones.spine1) {
          const pitch = THREE.MathUtils.clamp(0.05 + 0.02 * walkActive, 0.04, 0.08);
          _tmpEuler.set(pitch, 0, 0);
          _tmpQ.setFromEuler(_tmpEuler);
          bones.spine1.quaternion.multiply(_tmpQ);
        }
        if (bones.head) {
          // Stable forward-facing gaze (zero continuous yaw/pitch accumulation)
          _tmpEuler.set(-0.14, 0.14, 0);
          _tmpQ.setFromEuler(_tmpEuler);
          bones.head.quaternion.multiply(_tmpQ);
        }

        // 4. Ground-contact solve: keep lowest foot planted cleanly on y = 0 (track rail!)
        root.position.y = baseRootY;
        modelWrap.updateMatrixWorld(true);

        let minY = Infinity;
        const footBones = [
          bones.leftToeBase,
          bones.rightToeBase,
          bones.leftFoot,
          bones.rightFoot,
        ];
        for (let i = 0; i < footBones.length; i++) {
          const fb = footBones[i];
          if (!fb) continue;
          fb.getWorldPosition(_footPt);
          if (_footPt.y < minY) minY = _footPt.y;
        }
        if (Number.isFinite(minY)) {
          root.position.y += soleOffsetY - minY;
        }
        modelWrap.updateMatrixWorld(true);

        // 5. Clamped 2-bone IK on the near-side LEFT ARM strictly OUTSIDE the torso
        if (bones.leftArm && bones.leftForeArm && bones.leftHand) {
          const pullPulse = Math.sin(walkPhase * 2) * 0.018 * walkActive;
          const handBob = Math.sin(walkPhase) * 0.014 * walkActive;
          const tx = THREE.MathUtils.clamp(0.54 + pullPulse, 0.48, 0.62);
          const ty = THREE.MathUtils.clamp(1.07 + handBob, 0.99, 1.15);
          _ikTarget.set(tx, ty, 0.24);
          // Outward-downward elbow pole prevents the arm from ever swinging inside the chest
          _ikPole.set(0.28, 0.8, 0.96);
          solveTwoBoneIKGeneric(
            bones.leftArm,
            bones.leftForeArm,
            bones.leftHand,
            _ikTarget,
            _ikPole
          );

          bones.leftGripFingers.forEach(({ bone, rad, axis }) => {
            curlFingerBone(bone, rad, axis);
          });
        }

        modelWrap.updateMatrixWorld(true);
        lastPoseState = { time: clampedTime, active: walkActive };
        renderer.render(scene, camera);
      }

      // Project EXACT 3D world position of the grip handle inside the closed hand!
      if (gripNode && stageEl) {
        gripNode.getWorldPosition(_gripWorld);
        _proj.copy(_gripWorld).project(camera);
        const cRect = container.getBoundingClientRect();
        const sRect = stageEl.getBoundingClientRect();
        const x = cRect.left - sRect.left + (_proj.x * 0.5 + 0.5) * cRect.width;
        const y = cRect.top - sRect.top + (-_proj.y * 0.5 + 0.5) * cRect.height;

        _proj.set(0, 0, 0).project(camera);
        const groundLocalY = (-_proj.y * 0.5 + 0.5) * cRect.height;
        return { x, y, groundLocalY };
      }

      return null;
    };

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;

        // Upgrade GLB materials to pearl-white metallic ceramic & dark carbon-navy joints
        const armorMat = new THREE.MeshPhysicalMaterial({
          color: 0xd8e0ef,
          roughness: 0.24,
          metalness: 0.44,
          clearcoat: 1.0,
          clearcoatRoughness: 0.12,
          envMapIntensity: 1.32,
        });

        const jointMat = new THREE.MeshPhysicalMaterial({
          color: 0x0f172f,
          roughness: 0.34,
          metalness: 0.78,
          emissive: 0x1e1b4b,
          emissiveIntensity: 0.28,
          clearcoat: 0.45,
          clearcoatRoughness: 0.28,
          envMapIntensity: 1.15,
        });

        extraDisposables.push(armorMat, jointMat);

        root.traverse((obj) => {
          if (!obj.isMesh) return;
          obj.frustumCulled = false;
          const matName = obj.material?.name || "";
          if (/Joints/i.test(matName)) {
            obj.material = jointMat;
          } else {
            obj.material = armorMat;
          }
        });

        // Build normalized bone lookup stripping colons (`mixamorig:Head` -> `mixamorighead`)
        const boneMap = {};
        root.traverse((obj) => {
          if (obj.isBone || /mixamorig/i.test(obj.name || "")) {
            boneMap[normName(obj.name)] = obj;
          }
        });
        const getBone = (short) => boneMap[normName(`mixamorig${short}`)];

        // Normalize total height to ~1.86m standing on y = 0
        modelWrap.add(root);
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const rawH = Math.max(0.01, box.max.y - box.min.y);
        const scale = 1.86 / rawH;
        root.scale.setScalar(scale);
        root.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(root);
        const baseRootY = -scaledBox.min.y;
        root.position.y = baseRootY;
        root.updateMatrixWorld(true);

        const leftToe = getBone("LeftToeBase");
        let soleOffsetY = 0.035;
        if (leftToe) {
          leftToe.getWorldPosition(_footPt);
          soleOffsetY = Math.max(0.02, _footPt.y - scaledBox.min.y);
        }

        // Attach PCS obsidian glass visor + glowing violet ear discs onto Head bone (cm units!)
        const headBone = getBone("Head");
        if (headBone) {
          const visorMat = new THREE.MeshPhysicalMaterial({
            map: visorTex,
            emissive: 0x4f46e5,
            emissiveMap: visorTex,
            emissiveIntensity: 1.5,
            roughness: 0.06,
            metalness: 0.35,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
          });
          const ringMat = new THREE.MeshStandardMaterial({
            color: 0xa78bfa,
            emissive: 0x8b5cf6,
            emissiveIntensity: 1.9,
            roughness: 0.2,
          });
          extraDisposables.push(visorMat, ringMat);

          // Curved black glass faceplate seated cleanly OUTSIDE Xbot's sculpted skull
          const visorGeo = new THREE.SphereGeometry(
            11.4,
            32,
            24,
            Math.PI * 0.14,
            Math.PI * 0.72,
            Math.PI * 0.25,
            Math.PI * 0.44
          );
          const visorMesh = new THREE.Mesh(visorGeo, visorMat);
          visorMesh.scale.set(0.86, 1.04, 1.08);
          visorMesh.position.set(0, 9.6, 2.25);
          headBone.add(visorMesh);

          // Subtle glowing violet ear discs flush on temples
          [-1, 1].forEach((side) => {
            const ear = new THREE.Mesh(
              new THREE.TorusGeometry(2.8, 0.46, 10, 24),
              ringMat
            );
            ear.rotation.y = Math.PI * 0.5;
            ear.position.set(side * 9.5, 9.6, 1.0);
            headBone.add(ear);
          });
        }

        // Attach glowing cyan-to-violet chest reactor ring flush on sculpted sternum!
        const spine2 = getBone("Spine2");
        if (spine2) {
          const coreMat = new THREE.MeshStandardMaterial({
            map: coreTex,
            emissive: 0xa78bfa,
            emissiveMap: coreTex,
            emissiveIntensity: 1.15,
            transparent: true,
            depthWrite: false,
          });
          extraDisposables.push(coreMat);
          const coreDisc = new THREE.Mesh(
            new THREE.PlaneGeometry(9.4, 9.4),
            coreMat
          );
          coreDisc.position.set(0, 12.6, 13.7);
          spine2.add(coreDisc);
        }

        // Subtle glowing purple telemetry rings hugging both forearms
        const foreRingMat = new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          emissive: 0x8b5cf6,
          emissiveIntensity: 1.7,
          roughness: 0.2,
        });
        extraDisposables.push(foreRingMat);
        [getBone("LeftForeArm"), getBone("RightForeArm")].forEach((fa, i) => {
          if (!fa) return;
          const r = new THREE.Mesh(
            new THREE.TorusGeometry(4.2, 0.44, 8, 24),
            foreRingMat
          );
          r.rotation.y = Math.PI * 0.5;
          r.position.set(i === 0 ? 15.5 : -15.5, 0, 0);
          fa.add(r);
        });

        // Attach glowing cyber-handle directly inside Mixamo LeftHand (+X axis along forearm!)
        const leftHand = getBone("LeftHand");
        let gripNode = null;
        if (leftHand) {
          const handleMat = new THREE.MeshStandardMaterial({
            color: 0x312e81,
            emissive: 0x6366f1,
            emissiveIntensity: 0.95,
            roughness: 0.25,
            metalness: 0.65,
          });
          const ringMat = new THREE.MeshStandardMaterial({
            color: 0x7dd3fc,
            emissive: 0x38bdf8,
            emissiveIntensity: 2.1,
            roughness: 0.15,
          });
          extraDisposables.push(handleMat, ringMat);

          const handle = new THREE.Mesh(
            new THREE.CylinderGeometry(1.55, 1.55, 12.8, 16),
            handleMat
          );
          handle.position.set(8.5, -1.0, 1.0);
          handle.rotation.x = Math.PI * 0.5;
          leftHand.add(handle);

          const tipRing = new THREE.Mesh(
            new THREE.TorusGeometry(2.2, 0.58, 10, 20),
            ringMat
          );
          tipRing.position.set(8.5, -1.0, 1.0);
          leftHand.add(tipRing);

          gripNode = new THREE.Object3D();
          gripNode.position.set(8.5, -1.0, 1.5);
          leftHand.add(gripNode);
        }

        // Curl real articulated Mixamo fingers snugly around the cyber-handle
        const fingerSpecs = ["Index", "Middle", "Ring", "Pinky"].flatMap((f) => [
          { bone: getBone(`LeftHand${f}1`), rad: -1.15, axis: "z" },
          { bone: getBone(`LeftHand${f}2`), rad: -1.25, axis: "z" },
          { bone: getBone(`LeftHand${f}3`), rad: -0.95, axis: "z" },
        ]);
        fingerSpecs.push(
          { bone: getBone("LeftHandThumb1"), rad: 0.55, axis: "y" },
          { bone: getBone("LeftHandThumb2"), rad: 0.75, axis: "y" }
        );
        const leftGripFingers = fingerSpecs.filter((e) => Boolean(e.bone));

        // Bind embedded Adobe Mixamo motion-captured `walk` clip
        const mixer = new THREE.AnimationMixer(root);
        const walkClip =
          gltf.animations.find((a) => /^walk$/i.test(a.name)) ||
          gltf.animations[0];
        const walkAction = mixer.clipAction(walkClip);
        walkAction.play();

        // Snapshot clean bind quaternions so repeated evaluations at any timestamp never accumulate
        const controlledBones = [
          getBone("Spine"),
          getBone("Spine1"),
          spine2,
          headBone,
          getBone("LeftArm"),
          getBone("LeftForeArm"),
          leftHand,
          ...leftGripFingers.map((e) => e.bone),
        ].filter(Boolean);
        const baseQuats = new Map();
        controlledBones.forEach((b) => baseQuats.set(b, b.quaternion.clone()));

        rig = {
          root,
          mixer,
          walkAction,
          walkDur: Math.max(0.1, walkClip.duration),
          gripNode,
          soleOffsetY,
          baseRootY,
          baseQuats,
          controlledBones,
          bones: {
            hips: getBone("Hips"),
            spine: getBone("Spine"),
            spine1: getBone("Spine1"),
            spine2,
            head: headBone,
            leftArm: getBone("LeftArm"),
            leftForeArm: getBone("LeftForeArm"),
            leftHand,
            leftFoot: getBone("LeftFoot"),
            rightFoot: getBone("RightFoot"),
            leftToeBase: leftToe,
            rightToeBase: getBone("RightToeBase"),
            leftGripFingers,
          },
        };

        lastPoseState = { time: -999, active: -999 };
        poseAndRender(lastArgs.walkPhase, lastArgs.walkActive, lastArgs.stageEl, true);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("pcs-robot-ready"));
        }
      },
      undefined,
      (err) => {
        console.error("Failed to load Xbot.glb:", err);
      }
    );

    resize();
    renderer.render(scene, camera);

    engineRef.current = { resize, poseAndRender, debugQuat };

    const ro = new ResizeObserver(() => resize());
    ro.observe(container);

    return () => {
      disposed = true;
      ro.disconnect();
      engineRef.current = null;
      if (rig?.mixer) rig.mixer.stopAllAction();
      extraDisposables.forEach((d) => d?.dispose?.());
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    updatePose: (walkPhase, walkActive, stageEl) => {
      if (!engineRef.current) return null;
      return engineRef.current.poseAndRender(walkPhase, walkActive, stageEl);
    },
    resize: () => engineRef.current?.resize(),
    getDebugQuats: () => engineRef.current?.debugQuat?.() ?? null,
  }));

  return <div ref={containerRef} className={`pcs-wt-robot3d ${className}`} aria-hidden="true" />;
});

export default Robot3D;