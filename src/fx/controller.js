import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONFIG } from '../config.js';
import { playControllerClick } from './sound.js';
import { prefersReducedMotion } from './transitions.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Sculpted 3D Controller Engine (three.js + GSAP ScrollTrigger).
 * - Smooth modern dual-grip sculpted body with clean underside arch
 * - Recessed concave elastomer thumbsticks with procedural radial grip texture & thin Chrome rings
 * - Clearly visible machined inset D-pad in a recessed dark dish
 * - Four face buttons with engraved geometric glyphs (triangle, square, circle, cross)
 * - Flush touchpad with a crisp subtle Signal-orange light bar
 * - Strong studio dual-rim lighting so the Carbon silhouette reads crisply on Graphite
 * - DOM-measured docking beside section panels (32% width in guaranteed empty space,
 *   alternating Rates right / Setup left / Events right / Book left; verified at 1280, 1440, 1920)
 * - Auto-triggered scroll-scrubbed Exploded View when Setup reaches 40% into view + Replay button
 */
export function createControllerEngine() {
  const stageEl = document.getElementById('controller-stage');
  const canvasEl = document.getElementById('controller-canvas');
  const stickHint = document.getElementById('stick-hint');
  const explodedLeadersEl = document.getElementById('exploded-leaders');
  const explodedLabelsEl = document.getElementById('exploded-labels');

  const MODEL_W = 3.92;
  const MODEL_H = 2.62;

  let activeButton = 'none';
  let activeSection = 'home';
  let activeSectionEl = null;
  let currentRoute = '/';
  let explodeTarget = 0;
  let explodeCurrent = 0;
  let isReplayingExplode = false;
  let replayTween = null;
  let isPaused = false;
  let isStageHidden = false;
  let rafId = 0;
  let scrollTriggers = [];
  let qualityLevel = 2;
  const reduced = prefersReducedMotion();

  let renderer = null;
  let scene = null;
  let camera = null;
  let rootGroup = null;
  let shellGroup = null;
  let touchpadGroup = null;
  let coreGroup = null;
  let sticksGroup = null;
  let buttonsGroup = null;
  let accentPointLight = null;
  let rimLightLeft = null;
  let rimLightRight = null;

  const faceButtons = {};
  const stickParts = {
    leftPivot: null,
    rightPivot: null,
    leftHit: null,
    rightHit: null
  };

  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0, active: false };
  const targetRot = { x: 0.14, y: -0.24, z: 0 };
  const currentRot = { x: 0.14, y: -0.24, z: 0 };
  const targetPos = { x: 0, y: 0, z: 0 };
  const currentPos = { x: 0, y: 0, z: 0 };
  const targetScale = { v: 1 };
  const currentScale = { v: 1 };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let draggingStick = null;
  let dragOrigin = { x: 0, y: 0 };
  const stickTarget = { leftX: 0, leftY: 0, rightX: 0, rightY: 0 };
  const stickCurrent = { leftX: 0, leftY: 0, rightX: 0, rightY: 0 };
  const sceneNudge = { x: 0, y: 0 };

  let lastFrameTs = 0;
  let frameSamples = [];
  let highFrameStrikes = 0;

  function getFrustumSize() {
    if (!camera) return { visW: 8, visH: 5 };
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const visH = 2 * Math.tan(vFov / 2) * camera.position.z;
    const visW = visH * camera.aspect;
    return { visW, visH };
  }

  /**
   * Studio softbox environment with bright crisp edge panels for rim reflection.
   */
  function createStudioEnvironment(glRenderer) {
    const pmrem = new THREE.PMREMGenerator(glRenderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#1A1E26');

    const topBox = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 6),
      new THREE.MeshBasicMaterial({ color: 0xf4f8ff })
    );
    topBox.position.set(0, 6.0, 2.2);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);

    const rimBoxL = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 4.5),
      new THREE.MeshBasicMaterial({ color: 0xe2eaf5 })
    );
    rimBoxL.position.set(-6.2, 2.6, -2.2);
    rimBoxL.lookAt(0, 0, 0);
    envScene.add(rimBoxL);

    const rimBoxR = new THREE.Mesh(
      new THREE.PlaneGeometry(6.5, 4.5),
      new THREE.MeshBasicMaterial({ color: 0xc6d0e0 })
    );
    rimBoxR.position.set(6.4, 2.0, -1.8);
    rimBoxR.lookAt(0, 0, 0);
    envScene.add(rimBoxR);

    const accentBounce = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 0.7),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(CONFIG.theme.accent) })
    );
    accentBounce.position.set(2.5, -3.5, 2.0);
    accentBounce.lookAt(0, 0, 0);
    envScene.add(accentBounce);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  /**
   * Procedural rubber micro-grip texture (subtle radial knurling & matte center dish)
   * for concave elastomer thumbstick caps.
   */
  function createThumbstickRubberTextures() {
    const size = 256;
    const albedo = document.createElement('canvas');
    albedo.width = size;
    albedo.height = size;
    const ctx = albedo.getContext('2d');

    const bump = document.createElement('canvas');
    bump.width = size;
    bump.height = size;
    const bctx = bump.getContext('2d');

    // Matte dark charcoal elastomer base
    ctx.fillStyle = '#1E222B';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#707070';
    bctx.fillRect(0, 0, size, size);

    // Subtle concentric molded grip grooves & micro-knurl dots
    for (let y = 0; y < size; y += 6) {
      const shade = y % 12 === 0 ? '#272C37' : '#181B23';
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, size, 2);

      bctx.fillStyle = y % 12 === 0 ? '#B8B8B8' : '#404040';
      bctx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 8) {
      for (let y = 0; y < size; y += 8) {
        if (y > size * 0.42 && y < size * 0.72) {
          ctx.fillStyle = 'rgba(200, 210, 224, 0.09)';
          ctx.fillRect(x, y, 3, 3);
          bctx.fillStyle = '#DCDCDC';
          bctx.fillRect(x, y, 3, 3);
        }
      }
    }

    const map = new THREE.CanvasTexture(albedo);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;

    const bumpMap = new THREE.CanvasTexture(bump);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;

    return { map, bumpMap };
  }

  function createButtonGlyphTextures(glyphType) {
    const size = 256;
    const baseCanvas = document.createElement('canvas');
    baseCanvas.width = size;
    baseCanvas.height = size;
    const ctx = baseCanvas.getContext('2d');

    const emisCanvas = document.createElement('canvas');
    emisCanvas.width = size;
    emisCanvas.height = size;
    const ectx = emisCanvas.getContext('2d');

    ctx.fillStyle = '#252A34';
    ctx.fillRect(0, 0, size, size);

    const grad = ctx.createRadialGradient(size * 0.44, size * 0.42, 10, size * 0.5, size * 0.5, size * 0.5);
    grad.addColorStop(0, 'rgba(232, 238, 247, 0.09)');
    grad.addColorStop(1, 'rgba(15, 17, 22, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, size, size);

    const drawGlyph = (c, strokeStyle, lineW) => {
      c.save();
      c.translate(size / 2, size / 2);
      c.strokeStyle = strokeStyle;
      c.lineWidth = lineW;
      c.lineCap = 'round';
      c.lineJoin = 'round';

      if (glyphType === 'triangle') {
        const r = 56;
        c.beginPath();
        c.moveTo(0, -r * 0.92);
        c.lineTo(r * 0.88, r * 0.68);
        c.lineTo(-r * 0.88, r * 0.68);
        c.closePath();
        c.stroke();
      } else if (glyphType === 'square') {
        const s = 46;
        c.strokeRect(-s, -s, s * 2, s * 2);
      } else if (glyphType === 'circle') {
        c.beginPath();
        c.arc(0, 0, 50, 0, Math.PI * 2);
        c.stroke();
      } else {
        const s = 46;
        c.beginPath();
        c.moveTo(-s, -s);
        c.lineTo(s, s);
        c.moveTo(s, -s);
        c.lineTo(-s, s);
        c.stroke();
      }
      c.restore();
    };

    drawGlyph(ctx, 'rgba(12, 14, 18, 0.92)', 20);
    drawGlyph(ctx, '#DCE4F0', 11);

    drawGlyph(ectx, '#FFFFFF', 14);
    ectx.beginPath();
    ectx.arc(size / 2, size / 2, size * 0.45, 0, Math.PI * 2);
    ectx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ectx.lineWidth = 8;
    ectx.stroke();

    const map = new THREE.CanvasTexture(baseCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;

    const emissiveMap = new THREE.CanvasTexture(emisCanvas);
    emissiveMap.anisotropy = 4;

    return { map, emissiveMap };
  }

  function buildControllerGeometry() {
    rootGroup = new THREE.Group();
    shellGroup = new THREE.Group();
    touchpadGroup = new THREE.Group();
    coreGroup = new THREE.Group();
    sticksGroup = new THREE.Group();
    buttonsGroup = new THREE.Group();

    const accentColor = new THREE.Color(CONFIG.theme.accent);
    const { map: rubberTex, bumpMap: rubberBump } = createThumbstickRubberTextures();

    const carbonBodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2D3340'),
      roughness: 0.46,
      metalness: 0.26
    });

    const carbonDarkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B1F28'),
      roughness: 0.58,
      metalness: 0.2
    });

    const rubberCapMat = new THREE.MeshStandardMaterial({
      map: rubberTex,
      bumpMap: rubberBump,
      bumpScale: 0.018,
      color: new THREE.Color('#252A34'),
      roughness: 0.82,
      metalness: 0.06
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C4CDD9'),
      roughness: 0.18,
      metalness: 0.92
    });

    const satinMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3B4352'),
      roughness: 0.34,
      metalness: 0.64
    });

    // Higher-contrast machined slate for clearly visible inset D-pad arms
    const dpadArmMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6C7688'),
      roughness: 0.28,
      metalness: 0.72
    });

    const accentEmissiveMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 2.1,
      roughness: 0.18,
      metalness: 0.1
    });

    // -----------------------------------------------------------------------
    // 1. SHELL GROUP (Smooth sculpted dual-grip body — clean underside arch)
    // -----------------------------------------------------------------------
    const s = new THREE.Shape();
    s.moveTo(-0.88, 0.72);
    s.bezierCurveTo(-0.35, 0.78, 0.35, 0.78, 0.88, 0.72);
    s.bezierCurveTo(1.36, 0.68, 1.62, 0.46, 1.72, 0.04);
    s.bezierCurveTo(1.84, -0.46, 1.86, -0.92, 1.62, -1.14);
    s.bezierCurveTo(1.42, -1.3, 1.16, -1.24, 1.0, -0.98);
    s.bezierCurveTo(0.84, -0.72, 0.68, -0.5, 0.36, -0.48);
    s.bezierCurveTo(0.12, -0.46, -0.12, -0.46, -0.36, -0.48);
    s.bezierCurveTo(-0.68, -0.5, -0.84, -0.72, -1.0, -0.98);
    s.bezierCurveTo(-1.16, -1.24, -1.42, -1.3, -1.62, -1.14);
    s.bezierCurveTo(-1.86, -0.92, -1.84, -0.46, -1.72, 0.04);
    s.bezierCurveTo(-1.62, 0.46, -1.36, 0.68, -0.88, 0.72);

    const bodyGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.3,
      bevelEnabled: true,
      bevelSegments: 8,
      curveSegments: 28,
      steps: 1,
      bevelSize: 0.14,
      bevelThickness: 0.15
    });
    bodyGeo.center();

    const mainBody = new THREE.Mesh(bodyGeo, carbonBodyMat);
    shellGroup.add(mainBody);

    // Sculpted rear grip contours tucked strictly behind palm grips
    const gripLobeGeo = new THREE.CapsuleGeometry(0.25, 0.6, 10, 18);
    const leftGripRear = new THREE.Mesh(gripLobeGeo, carbonDarkMat);
    leftGripRear.position.set(-1.34, -0.52, -0.14);
    leftGripRear.rotation.z = -0.26;
    leftGripRear.rotation.x = 0.12;
    shellGroup.add(leftGripRear);

    const rightGripRear = new THREE.Mesh(gripLobeGeo, carbonDarkMat);
    rightGripRear.position.set(1.34, -0.52, -0.14);
    rightGripRear.rotation.z = 0.26;
    rightGripRear.rotation.x = 0.12;
    shellGroup.add(rightGripRear);

    // Sleek Chrome shoulder contour seams
    const trimPointsL = [
      new THREE.Vector3(-1.42, 0.48, 0.22),
      new THREE.Vector3(-1.66, 0.02, 0.18),
      new THREE.Vector3(-1.68, -0.68, 0.12),
      new THREE.Vector3(-1.46, -1.06, 0.06)
    ];
    const trimL = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimPointsL), 20, 0.014, 8, false),
      chromeMat
    );
    shellGroup.add(trimL);

    const trimR = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(trimPointsL.map((v) => new THREE.Vector3(-v.x, v.y, v.z))),
        20,
        0.014,
        8,
        false
      ),
      chromeMat
    );
    shellGroup.add(trimR);

    // Curved Shoulder Bumpers (L1 / R1) & Angled Rear Triggers (L2 / R2)
    function buildShoulderSet(side) {
      const bumperCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.78, 0.85, 0.06),
        new THREE.Vector3(side * 1.12, 0.82, 0.05),
        new THREE.Vector3(side * 1.4, 0.67, 0.02)
      ]);
      const bumper = new THREE.Mesh(
        new THREE.TubeGeometry(bumperCurve, 16, 0.075, 10, false),
        satinMetalMat
      );
      bumper.scale.set(1, 0.72, 1.4);
      shellGroup.add(bumper);

      const triggerShape = new THREE.Shape();
      triggerShape.moveTo(-0.24, 0);
      triggerShape.quadraticCurveTo(0, 0.12, 0.24, 0);
      triggerShape.lineTo(0.2, -0.22);
      triggerShape.quadraticCurveTo(0, -0.16, -0.2, -0.22);
      triggerShape.closePath();

      const triggerGeo = new THREE.ExtrudeGeometry(triggerShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.03,
        bevelThickness: 0.03
      });
      triggerGeo.center();

      const trigger = new THREE.Mesh(triggerGeo, carbonDarkMat);
      trigger.position.set(side * 1.1, 0.84, -0.2);
      trigger.rotation.x = -0.45;
      trigger.rotation.z = -side * 0.2;
      shellGroup.add(trigger);
    }

    buildShoulderSet(-1);
    buildShoulderSet(1);

    // -----------------------------------------------------------------------
    // 2. TOUCHPAD GROUP (Flush touchpad + subtle Signal-orange light bar)
    // -----------------------------------------------------------------------
    const padShape = new THREE.Shape();
    const pw = 0.48;
    const ph = 0.22;
    const pr = 0.05;
    padShape.moveTo(-pw + pr, ph);
    padShape.lineTo(pw - pr, ph);
    padShape.quadraticCurveTo(pw, ph, pw, ph - pr);
    padShape.lineTo(pw, -ph + pr);
    padShape.quadraticCurveTo(pw, -ph, pw - pr, -ph);
    padShape.lineTo(-pw + pr, -ph);
    padShape.quadraticCurveTo(-pw, -ph, -pw, -ph + pr);
    padShape.lineTo(-pw, ph - pr);
    padShape.quadraticCurveTo(-pw, ph, -pw + pr, ph);

    const padGeo = new THREE.ExtrudeGeometry(padShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.015,
      bevelThickness: 0.015
    });
    padGeo.center();

    const touchpadMesh = new THREE.Mesh(padGeo, carbonDarkMat);
    touchpadMesh.position.set(0, 0.42, 0.31);
    touchpadGroup.add(touchpadMesh);

    // Hairline Chrome bezel beneath touchpad
    const padBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.01, 0.48, 0.02),
      chromeMat
    );
    padBezel.position.set(0, 0.42, 0.285);
    touchpadGroup.add(padBezel);

    // Subtle crisp Signal-orange light bar inlaid along the touchpad top edge
    const lightBar = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.015, 0.58, 6, 14),
      accentEmissiveMat
    );
    lightBar.rotation.z = Math.PI / 2;
    lightBar.position.set(0, 0.625, 0.332);
    touchpadGroup.add(lightBar);

    // Micro option pills flanking touchpad
    const optPillGeo = new THREE.CapsuleGeometry(0.02, 0.06, 4, 10);
    const leftOpt = new THREE.Mesh(optPillGeo, dpadArmMat);
    leftOpt.position.set(-0.62, 0.5, 0.312);
    leftOpt.rotation.z = 0.18;
    const rightOpt = new THREE.Mesh(optPillGeo, dpadArmMat);
    rightOpt.position.set(0.62, 0.5, 0.312);
    rightOpt.rotation.z = -0.18;
    touchpadGroup.add(leftOpt, rightOpt);

    // -----------------------------------------------------------------------
    // 3. CORE GROUP (Internal illuminated arena engine — revealed on explode)
    // -----------------------------------------------------------------------
    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.032, 12, 32),
      chromeMat
    );
    coreGroup.add(coreRing);

    const corePrism = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      accentEmissiveMat
    );
    coreGroup.add(corePrism);

    const pcbPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.52, 0.04),
      satinMetalMat
    );
    pcbPlate.position.z = -0.05;
    coreGroup.add(pcbPlate);

    coreGroup.position.set(0, 0.05, 0.0);

    // -----------------------------------------------------------------------
    // 4. STICKS GROUP (Concave textured rubber thumbsticks + thin Chrome rings)
    // -----------------------------------------------------------------------
    const capProfile = [
      new THREE.Vector2(0.0, 0.052),
      new THREE.Vector2(0.068, 0.058),
      new THREE.Vector2(0.128, 0.076),
      new THREE.Vector2(0.168, 0.09),
      new THREE.Vector2(0.188, 0.072),
      new THREE.Vector2(0.19, 0.042),
      new THREE.Vector2(0.155, 0.022),
      new THREE.Vector2(0.055, 0.018)
    ];
    const concaveCapGeo = new THREE.LatheGeometry(capProfile, 32);
    concaveCapGeo.rotateX(Math.PI / 2);

    function buildThumbstick(xPos, yPos) {
      const mount = new THREE.Group();
      mount.position.set(xPos, yPos, 0.28);

      const well = new THREE.Mesh(
        new THREE.CylinderGeometry(0.225, 0.21, 0.09, 28),
        carbonDarkMat
      );
      well.rotation.x = Math.PI / 2;
      well.position.z = -0.02;
      mount.add(well);

      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.013, 10, 36),
        chromeMat
      );
      collar.position.z = 0.026;
      mount.add(collar);

      const pivot = new THREE.Group();
      pivot.position.z = 0.01;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.068, 0.14, 16),
        satinMetalMat
      );
      stem.rotation.x = Math.PI / 2;
      stem.position.z = 0.065;
      pivot.add(stem);

      const cap = new THREE.Mesh(concaveCapGeo, rubberCapMat);
      cap.position.z = 0.115;
      pivot.add(cap);

      // Faint chrome tactile lip ring framing the concave thumb cup
      const innerRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.162, 0.007, 8, 32),
        chromeMat
      );
      innerRim.position.z = 0.198;
      pivot.add(innerRim);

      mount.add(pivot);

      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.z = 0.16;
      mount.add(hitMesh);

      sticksGroup.add(mount);
      return { pivot, hitMesh };
    }

    const leftStick = buildThumbstick(-0.56, -0.22);
    const rightStick = buildThumbstick(0.56, -0.22);
    stickParts.leftPivot = leftStick.pivot;
    stickParts.leftHit = leftStick.hitMesh;
    stickParts.rightPivot = rightStick.pivot;
    stickParts.rightHit = rightStick.hitMesh;

    // -----------------------------------------------------------------------
    // 5. BUTTONS GROUP (Clearly visible inset D-pad + 4 Engraved Face Buttons)
    // -----------------------------------------------------------------------
    const dpadGroup = new THREE.Group();
    dpadGroup.position.set(-1.14, 0.22, 0.295);

    const dpadWell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.255, 0.245, 0.05, 32),
      carbonDarkMat
    );
    dpadWell.rotation.x = Math.PI / 2;
    dpadWell.position.z = -0.01;
    dpadGroup.add(dpadWell);

    // Crisp hairline Chrome dish collar so the D-pad reads unmistakably
    const dpadRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.255, 0.01, 10, 36),
      chromeMat
    );
    dpadRim.position.z = 0.018;
    dpadGroup.add(dpadRim);

    const tabShape = new THREE.Shape();
    tabShape.moveTo(-0.052, 0.0);
    tabShape.lineTo(0.052, 0.0);
    tabShape.lineTo(0.058, 0.135);
    tabShape.quadraticCurveTo(0, 0.158, -0.058, 0.135);
    tabShape.closePath();

    const tabGeo = new THREE.ExtrudeGeometry(tabShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.01,
      bevelThickness: 0.012
    });
    tabGeo.center();

    const dpadDirs = [
      { x: 0, y: 0.12, rz: 0, rx: -0.12, ry: 0 },
      { x: 0, y: -0.12, rz: Math.PI, rx: 0.12, ry: 0 },
      { x: -0.12, y: 0, rz: Math.PI / 2, rx: 0, ry: -0.12 },
      { x: 0.12, y: 0, rz: -Math.PI / 2, rx: 0, ry: 0.12 }
    ];
    dpadDirs.forEach((d) => {
      const tab = new THREE.Mesh(tabGeo, dpadArmMat);
      tab.position.set(d.x, d.y, 0.036);
      tab.rotation.set(d.rx, d.ry, d.rz);
      dpadGroup.add(tab);

      // Subtle chrome directional micro-tick on each arm
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.045, 0.01), chromeMat);
      tick.position.set(d.x * 1.15, d.y * 1.15, 0.068);
      tick.rotation.z = d.rz;
      dpadGroup.add(tick);
    });

    const dpadCenter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.036, 18),
      satinMetalMat
    );
    dpadCenter.rotation.x = Math.PI / 2;
    dpadCenter.position.z = 0.03;
    dpadGroup.add(dpadCenter);

    buttonsGroup.add(dpadGroup);

    // Four Face Buttons with Engraved Vector Glyphs
    const faceCluster = new THREE.Group();
    faceCluster.position.set(1.14, 0.22, 0.295);

    const clusterRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.365, 0.009, 8, 36),
      satinMetalMat
    );
    clusterRim.position.z = 0.014;
    faceCluster.add(clusterRim);

    function createFaceButton(id, x, y, radius, glyphType) {
      const btnGroup = new THREE.Group();
      btnGroup.position.set(x, y, 0.022);

      const bezel = new THREE.Mesh(
        new THREE.TorusGeometry(radius + 0.014, 0.009, 8, 24),
        chromeMat
      );
      bezel.position.z = -0.005;
      btnGroup.add(bezel);

      const sideMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#222730'),
        emissive: accentColor,
        emissiveIntensity: 0,
        roughness: 0.35,
        metalness: 0.45
      });

      const { map, emissiveMap } = createButtonGlyphTextures(glyphType);
      const topMat = new THREE.MeshStandardMaterial({
        map,
        emissive: accentColor,
        emissiveMap,
        emissiveIntensity: 0.08,
        roughness: 0.28,
        metalness: 0.25
      });

      const cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius * 1.04, 0.075, 24),
        [sideMat, topMat, sideMat]
      );
      cylinder.rotation.x = Math.PI / 2;
      cylinder.position.z = 0.025;
      btnGroup.add(cylinder);

      faceCluster.add(btnGroup);

      faceButtons[id] = {
        group: btnGroup,
        sideMat,
        topMat,
        baseZ: 0.022,
        targetPress: 0,
        currentPress: 0
      };
    }

    createFaceButton('triangle', 0, 0.215, 0.095, 'triangle');
    createFaceButton('square', -0.215, 0, 0.095, 'square');
    createFaceButton('circle', 0.215, 0, 0.095, 'circle');
    createFaceButton('cross', 0, -0.22, 0.112, 'cross');

    buttonsGroup.add(faceCluster);

    rootGroup.add(shellGroup, coreGroup, touchpadGroup, sticksGroup, buttonsGroup);
    scene.add(rootGroup);
  }

  function initWebGL() {
    if (!canvasEl) return;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch {
      if (stageEl) stageEl.hidden = true;
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 40);
    camera.position.set(0, 0.0, 8.4);

    scene.environment = createStudioEnvironment(renderer);

    // Stronger dual-rim studio lighting so the sculpted Carbon silhouette reads crisply against Graphite
    const hemi = new THREE.HemisphereLight(0xf2f6fc, 0x1d222c, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf8fbff, 2.05);
    keyLight.position.set(4.0, 4.6, 6.4);
    scene.add(keyLight);

    rimLightLeft = new THREE.DirectionalLight(0xe4ecf8, 3.3);
    rimLightLeft.position.set(-5.2, 3.8, -4.2);
    scene.add(rimLightLeft);

    rimLightRight = new THREE.DirectionalLight(0xd0dcf0, 2.2);
    rimLightRight.position.set(5.4, 2.4, -4.6);
    scene.add(rimLightRight);

    const underFill = new THREE.DirectionalLight(0x9aa6ba, 0.85);
    underFill.position.set(0.0, -4.8, 2.8);
    scene.add(underFill);

    accentPointLight = new THREE.PointLight(
      new THREE.Color(CONFIG.theme.accent),
      0.55,
      5.5
    );
    accentPointLight.position.set(0.6, 0.4, 1.5);
    scene.add(accentPointLight);

    buildControllerGeometry();
    bindInputs();
    updateLayoutPose(currentRoute, 'home');

    currentPos.x = targetPos.x;
    currentPos.y = targetPos.y;
    currentRot.x = targetRot.x;
    currentRot.y = targetRot.y;
    currentScale.v = targetScale.v;

    if (reduced) {
      applyTransforms(0);
      renderer.render(scene, camera);
    } else {
      startLoop();
    }
  }

  function setStageDimmed(dimmed) {
    isStageHidden = dimmed;
    if (stageEl) {
      stageEl.classList.toggle('is-dimmed', dimmed);
    }
  }

  /**
   * Computes exact world X & scale so the docked controller sits 100% inside
   * the empty lane beside the active section's `.band-rail` panel without ever
   * touching or overlapping it at 1024, 1280, 1440, or 1920px.
   */
  function computeDockedPlacement(railOnLeft, sectionEl) {
    const vw = window.innerWidth;
    const { visW, visH } = getFrustumSize();
    const clearancePx = 40;
    const edgePx = 36;

    let emptyLeft = railOnLeft ? vw * 0.56 : edgePx;
    let emptyRight = railOnLeft ? vw - edgePx : vw * 0.44;

    const panel = sectionEl?.querySelector('.band-rail');
    if (panel) {
      const rect = panel.getBoundingClientRect();
      if (rect.width > 0) {
        if (railOnLeft) {
          emptyLeft = rect.right + clearancePx;
          emptyRight = vw - edgePx;
        } else {
          emptyLeft = edgePx;
          emptyRight = rect.left - clearancePx;
        }
      }
    }

    const availPx = Math.max(180, emptyRight - emptyLeft);
    const centerPx = emptyLeft + availPx * 0.5;
    const worldX = (centerPx / vw - 0.5) * visW;

    // Target ~32% viewport width, strictly capped to 88% of the measured empty lane
    const maxLaneFrac = (availPx / vw) * 0.88;
    const widthFrac = Math.min(0.32, maxLaneFrac);
    const s = Math.min((visW * widthFrac) / MODEL_W, (visH * 0.44) / MODEL_H);

    return { worldX, scale: s };
  }

  function updateLayoutPose(route, sectionKey = 'home', sectionEl = null) {
    activeSection = sectionKey;
    if (sectionEl) activeSectionEl = sectionEl;
    const vw = window.innerWidth;
    const isPhone = vw < 640;
    const isTablet = vw >= 640 && vw < 1024;
    const { visW, visH } = getFrustumSize();

    const fitScale = (maxWidthFrac, maxHeightFrac) => {
      const sW = (visW * maxWidthFrac) / MODEL_W;
      const sH = (visH * maxHeightFrac) / MODEL_H;
      return Math.min(sW, sH);
    };

    // 1. Centered Exploded View on /setup
    if (route === '/setup' && (explodeTarget > 0.03 || isReplayingExplode)) {
      setStageDimmed(false);
      targetScale.v = fitScale(isPhone ? 0.7 : isTablet ? 0.52 : 0.42, isPhone ? 0.34 : 0.46);
      targetPos.x = 0;
      targetPos.y = isPhone ? visH * 0.04 : -visH * 0.02;
      targetRot.x = 0.24;
      targetRot.y = -0.3;
      if (stickHint) stickHint.classList.remove('is-visible');
      return;
    }

    // 2. Home page
    if (route === '/') {
      if (sectionKey === 'home') {
        setStageDimmed(false);
        if (isPhone) {
          const phoneWidthFrac = ((vw - 32) / vw) * 0.88;
          targetScale.v = fitScale(phoneWidthFrac, 0.31);
          targetPos.x = 0;
          targetPos.y = visH * 0.285;
          targetRot.x = 0.16;
          targetRot.y = -0.14;
        } else if (isTablet) {
          targetScale.v = fitScale(0.5, 0.42);
          targetPos.x = visW * 0.19;
          targetPos.y = visH * 0.12;
          targetRot.x = 0.14;
          targetRot.y = -0.22;
        } else {
          const s = fitScale(0.49, 0.62);
          const halfRenderedW = MODEL_W * s * 0.5;
          const safeRightMargin = visW * 0.035;
          const idealX = visW * 0.205;
          targetScale.v = s;
          targetPos.x = Math.min(idealX, visW * 0.5 - halfRenderedW - safeRightMargin);
          targetPos.y = visH * 0.01;
          targetRot.x = 0.14;
          targetRot.y = -0.26;
        }
        if (stickHint) stickHint.classList.toggle('is-visible', !isPhone);
        return;
      }

      if (sectionKey === 'reviews' || sectionKey === 'floating-gap') {
        setStageDimmed(true);
        if (stickHint) stickHint.classList.remove('is-visible');
        return;
      }

      // Docked beside scrolled section panels (Rates right, Setup left, Events right, Book left)
      if (isPhone || isTablet) {
        setStageDimmed(true);
        if (stickHint) stickHint.classList.remove('is-visible');
        return;
      }

      setStageDimmed(false);
      const railOnLeft = sectionKey === 'rates' || sectionKey === 'events';
      const secNode =
        sectionEl || document.querySelector(`[data-controller-section="${sectionKey}"]`);
      const { worldX, scale } = computeDockedPlacement(railOnLeft, secNode);

      targetScale.v = scale;
      targetPos.x = worldX;
      targetPos.y = 0;
      targetRot.x = sectionKey === 'setup' && explodeTarget > 0.1 ? 0.22 : 0.1;
      targetRot.y = railOnLeft ? -0.18 : 0.18;
      if (stickHint) stickHint.classList.remove('is-visible');
      return;
    }

    // 3. Inner routes (/rates, /setup, /events, /book)
    if (isPhone || isTablet) {
      setStageDimmed(route !== '/setup');
      targetScale.v = fitScale(0.62, 0.28);
      targetPos.x = 0;
      targetPos.y = visH * 0.18;
      if (stickHint) stickHint.classList.remove('is-visible');
      return;
    }

    if (sectionKey === 'inner-content') {
      setStageDimmed(true);
      if (stickHint) stickHint.classList.remove('is-visible');
      return;
    }

    setStageDimmed(false);
    const s = fitScale(0.28, 0.34);
    const halfW = MODEL_W * s * 0.5;
    const edgePad = visW * 0.045;
    targetScale.v = s;
    targetPos.x = Math.min(visW * 0.31, visW * 0.5 - halfW - edgePad);
    targetPos.y = visH * 0.16;
    targetRot.x = 0.14;
    targetRot.y = -0.22;
    if (stickHint) stickHint.classList.remove('is-visible');
  }

  function pressButton(buttonId, { silent = false } = {}) {
    const changed = activeButton !== buttonId;
    activeButton = buttonId || 'none';

    Object.entries(faceButtons).forEach(([id, btn]) => {
      btn.targetPress = id === activeButton ? 1 : 0;
    });

    if (changed && activeButton !== 'none' && !silent) {
      playControllerClick(activeButton);
    }

    if (reduced && renderer && scene && camera) {
      applyTransforms(0);
      renderer.render(scene, camera);
    }
  }

  function setExplodeProgress(progress) {
    if (isReplayingExplode) return;
    explodeTarget = Math.max(0, Math.min(1, progress));
    if (currentRoute === '/setup') {
      updateLayoutPose('/setup', explodeTarget > 0.03 ? 'setup' : 'inner-content');
    }
    if (reduced && renderer && scene && camera) {
      explodeCurrent = explodeTarget;
      applyTransforms(0);
      renderer.render(scene, camera);
      updateExplodedCallouts();
    }
  }

  /**
   * Replays the exploded view smoothly (0 -> 1 -> hold -> 0) on demand via button click.
   */
  function replayExplode() {
    if (replayTween) replayTween.kill();
    isReplayingExplode = true;
    const proxy = { v: 0 };
    if (currentRoute === '/setup') {
      updateLayoutPose('/setup', 'setup');
    } else if (currentRoute === '/') {
      updateLayoutPose('/', 'setup');
    }
    playControllerClick('square');

    replayTween = gsap.timeline({
      onComplete: () => {
        isReplayingExplode = false;
        replayTween = null;
      }
    });
    replayTween
      .to(proxy, {
        v: 1,
        duration: 0.75,
        ease: 'power3.out',
        onUpdate: () => {
          explodeTarget = proxy.v;
        }
      })
      .to(proxy, { v: 1, duration: 1.4 })
      .to(proxy, {
        v: 0,
        duration: 0.65,
        ease: 'power2.inOut',
        onUpdate: () => {
          explodeTarget = proxy.v;
        }
      });
  }

  function updateExplodedCallouts() {
    if (!explodedLabelsEl || !explodedLeadersEl) return;

    const showLabels =
      explodeCurrent >= 0.14 &&
      !isStageHidden &&
      (currentRoute === '/setup' || (currentRoute === '/' && activeSection === 'setup')) &&
      Boolean(camera && rootGroup);

    if (!showLabels) {
      explodedLabelsEl.hidden = true;
      explodedLeadersEl.setAttribute('hidden', '');
      return;
    }

    if (!explodedLabelsEl.childElementCount) {
      explodedLabelsEl.innerHTML = CONFIG.explodedCallouts
        .map(
          (item) => `
          <div class="exploded-callout" data-part="${item.part}">
            <span class="exploded-callout-stat">${item.stat}</span>
            <span class="exploded-callout-detail">${item.detail}</span>
          </div>`
        )
        .join('');
    }

    explodedLabelsEl.hidden = false;
    explodedLeadersEl.removeAttribute('hidden');

    const opacity = Math.min(1, (explodeCurrent - 0.14) / 0.26);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isPhone = w < 640;

    const worldAnchors = {
      shell: new THREE.Vector3(-0.75, 0.72, 0.0).applyMatrix4(shellGroup.matrixWorld),
      touchpad: new THREE.Vector3(0.12, 0.48, 0.34).applyMatrix4(touchpadGroup.matrixWorld),
      buttons: new THREE.Vector3(1.18, 0.22, 0.32).applyMatrix4(buttonsGroup.matrixWorld),
      core: new THREE.Vector3(0.0, 0.04, 0.05).applyMatrix4(coreGroup.matrixWorld),
      sticks: new THREE.Vector3(-0.56, -0.24, 0.38).applyMatrix4(sticksGroup.matrixWorld)
    };

    // On Home Setup, keep callouts strictly inside the left empty docking lane!
    const homeLeftDock = currentRoute === '/';
    const labelTargets = homeLeftDock
      ? {
          shell: [12, 22],
          touchpad: [31, 20],
          buttons: [37, 74],
          core: [22, 82],
          sticks: [11, 74]
        }
      : isPhone
        ? {
            shell: [25, 24],
            touchpad: [75, 24],
            buttons: [76, 66],
            core: [50, 77],
            sticks: [24, 66]
          }
        : {
            shell: [18, 28],
            touchpad: [52, 20],
            buttons: [82, 34],
            core: [80, 68],
            sticks: [20, 70]
          };

    explodedLeadersEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
    explodedLeadersEl.setAttribute('width', String(w));
    explodedLeadersEl.setAttribute('height', String(h));
    const SVG_NS = 'http://www.w3.org/2000/svg';
    explodedLeadersEl.replaceChildren();

    explodedLabelsEl.querySelectorAll('.exploded-callout').forEach((el) => {
      const part = el.dataset.part;
      const vec = worldAnchors[part];
      const tgt = labelTargets[part];
      if (!vec || !tgt) return;

      vec.project(camera);
      const ax = (vec.x * 0.5 + 0.5) * w;
      const ay = (-vec.y * 0.5 + 0.5) * h;

      const lx = (tgt[0] / 100) * w;
      const ly = (tgt[1] / 100) * h;

      el.style.left = `${lx.toFixed(1)}px`;
      el.style.top = `${ly.toFixed(1)}px`;
      el.style.opacity = opacity.toFixed(2);

      const midX = ax + (lx - ax) * 0.55;
      const poly = document.createElementNS(SVG_NS, 'polyline');
      poly.setAttribute('points', `${ax.toFixed(1)},${ay.toFixed(1)} ${midX.toFixed(1)},${ly.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}`);
      poly.setAttribute('fill', 'none');
      poly.setAttribute('stroke', '#A9B1BD');
      poly.setAttribute('stroke-opacity', (opacity * 0.82).toFixed(2));
      poly.setAttribute('stroke-width', '1.2');
      explodedLeadersEl.appendChild(poly);

      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('cx', ax.toFixed(1));
      dot.setAttribute('cy', ay.toFixed(1));
      dot.setAttribute('r', '3.8');
      dot.setAttribute('fill', CONFIG.theme.accent);
      dot.setAttribute('fill-opacity', opacity.toFixed(2));
      explodedLeadersEl.appendChild(dot);
    });
  }

  function bindTiltButton() {
    const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const inlineTiltBtn = document.getElementById('tilt-permission-btn');
    if (!isTouch || typeof window.DeviceOrientationEvent === 'undefined') {
      if (inlineTiltBtn) inlineTiltBtn.hidden = true;
      return;
    }

    const enableOrientation = () => {
      window.addEventListener(
        'deviceorientation',
        (ev) => {
          if (ev.gamma == null || ev.beta == null) return;
          tilt.active = true;
          tilt.x = Math.max(-1, Math.min(1, ev.gamma / 30));
          tilt.y = Math.max(-1, Math.min(1, (ev.beta - 42) / 30));
        },
        { passive: true }
      );
    };

    if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      if (inlineTiltBtn) {
        inlineTiltBtn.hidden = false;
        inlineTiltBtn.onclick = async () => {
          try {
            const res = await window.DeviceOrientationEvent.requestPermission();
            if (res === 'granted') {
              enableOrientation();
              inlineTiltBtn.textContent = 'Tilt active';
              window.setTimeout(() => {
                inlineTiltBtn.hidden = true;
              }, 1200);
              return;
            }
          } catch {
            // Fall back silently
          }
          inlineTiltBtn.hidden = true;
        };
      }
    } else {
      enableOrientation();
      if (inlineTiltBtn) inlineTiltBtn.hidden = true;
    }
  }

  function bindInputs() {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

        if (draggingStick) {
          const dx = Math.max(-1, Math.min(1, (e.clientX - dragOrigin.x) / 64));
          const dy = Math.max(-1, Math.min(1, (e.clientY - dragOrigin.y) / 64));
          if (draggingStick === 'left') {
            stickTarget.leftX = dx;
            stickTarget.leftY = dy;
          } else {
            stickTarget.rightX = dx;
            stickTarget.rightY = dy;
          }
          window.dispatchEvent(
            new CustomEvent('megagamerz:stick-nudge', { detail: { x: dx, y: dy } })
          );
        }
      },
      { passive: true }
    );

    canvasEl.addEventListener('pointerdown', (e) => {
      if (isStageHidden || !camera || !stickParts.leftHit) return;
      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects([stickParts.leftHit, stickParts.rightHit], false);
      if (hits.length > 0) {
        draggingStick = hits[0].object === stickParts.leftHit ? 'left' : 'right';
        dragOrigin = { x: e.clientX, y: e.clientY };
        canvasEl.style.cursor = 'grabbing';
      }
    });

    const endStickDrag = () => {
      if (!draggingStick) return;
      draggingStick = null;
      stickTarget.leftX = 0;
      stickTarget.leftY = 0;
      stickTarget.rightX = 0;
      stickTarget.rightY = 0;
      canvasEl.style.cursor = '';
      window.dispatchEvent(new CustomEvent('megagamerz:stick-nudge', { detail: { x: 0, y: 0 } }));
    };

    window.addEventListener('pointerup', endStickDrag);
    window.addEventListener('pointercancel', endStickDrag);

    // Replay Exploded View button delegation
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-replay-explode]')) {
        replayExplode();
      }
    });

    window.addEventListener('resize', () => {
      if (renderer && camera) {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      }
      updateLayoutPose(currentRoute, activeSection, activeSectionEl);
      if (reduced && renderer && scene && camera) {
        applyTransforms(0);
        renderer.render(scene, camera);
        updateExplodedCallouts();
      }
    });

    document.addEventListener('visibilitychange', () => {
      isPaused = document.hidden;
      if (!isPaused && !reduced && !rafId) {
        lastFrameTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    });
  }

  function applyTransforms(t, ease = 1) {
    stickCurrent.leftX += (stickTarget.leftX - stickCurrent.leftX) * 0.22;
    stickCurrent.leftY += (stickTarget.leftY - stickCurrent.leftY) * 0.22;
    stickCurrent.rightX += (stickTarget.rightX - stickCurrent.rightX) * 0.22;
    stickCurrent.rightY += (stickTarget.rightY - stickCurrent.rightY) * 0.22;

    if (stickParts.leftPivot && stickParts.rightPivot) {
      stickParts.leftPivot.rotation.y = stickCurrent.leftX * 0.42;
      stickParts.leftPivot.rotation.x = stickCurrent.leftY * 0.42;
      stickParts.rightPivot.rotation.y = stickCurrent.rightX * 0.42;
      stickParts.rightPivot.rotation.x = stickCurrent.rightY * 0.42;
    }

    const nudgeTargetX = (stickCurrent.leftX + stickCurrent.rightX) * 0.26;
    const nudgeTargetY = -(stickCurrent.leftY + stickCurrent.rightY) * 0.2;
    sceneNudge.x += (nudgeTargetX - sceneNudge.x) * ease;
    sceneNudge.y += (nudgeTargetY - sceneNudge.y) * ease;

    const inputX = reduced ? 0 : tilt.active ? tilt.x : pointer.x;
    const inputY = reduced ? 0 : tilt.active ? tilt.y : pointer.y;
    const swayX = reduced ? 0 : Math.sin(t * 0.85) * 0.032;
    const swayY = reduced ? 0 : Math.cos(t * 0.62) * 0.05;
    const floatY = reduced ? 0 : Math.sin(t * 1.1) * 0.05;

    const desiredRotX = targetRot.x - inputY * 0.15 + swayX - sceneNudge.y * 0.28;
    const desiredRotY = targetRot.y + inputX * 0.2 + swayY + sceneNudge.x * 0.34;
    const desiredRotZ = targetRot.z - inputX * 0.032;

    currentRot.x += (desiredRotX - currentRot.x) * ease;
    currentRot.y += (desiredRotY - currentRot.y) * ease;
    currentRot.z += (desiredRotZ - currentRot.z) * ease;

    currentPos.x += (targetPos.x + sceneNudge.x * 0.22 - currentPos.x) * ease;
    currentPos.y += (targetPos.y + floatY + sceneNudge.y * 0.18 - currentPos.y) * ease;
    currentScale.v += (targetScale.v - currentScale.v) * ease;

    rootGroup.rotation.set(currentRot.x, currentRot.y, currentRot.z);
    rootGroup.position.set(currentPos.x, currentPos.y, 0);
    rootGroup.scale.setScalar(currentScale.v);

    // 5-axis Exploded View separation
    explodeCurrent += (explodeTarget - explodeCurrent) * (reduced ? 1 : 0.15);
    const e = explodeCurrent;
    shellGroup.position.set(-e * 0.22, e * 0.24, -e * 0.78);
    touchpadGroup.position.set(0, e * 0.56, e * 0.44);
    coreGroup.position.set(0, 0.04, 0.0);
    coreGroup.rotation.z = t * (0.35 + e * 1.1);
    coreGroup.scale.setScalar(0.84 + e * 0.46);
    buttonsGroup.position.set(e * 0.48, e * 0.12, e * 0.52);
    sticksGroup.position.set(-e * 0.36, -e * 0.46, e * 0.64);

    let anyLit = 0;
    Object.values(faceButtons).forEach((btn) => {
      btn.currentPress += (btn.targetPress - btn.currentPress) * (reduced ? 1 : 0.24);
      btn.group.position.z = btn.baseZ - btn.currentPress * 0.048;
      btn.topMat.emissiveIntensity = 0.08 + btn.currentPress * 2.2;
      btn.sideMat.emissiveIntensity = btn.currentPress * 0.9;
      anyLit = Math.max(anyLit, btn.currentPress);
    });

    if (accentPointLight) {
      accentPointLight.intensity = 0.5 + anyLit * 1.9 + e * 1.5;
    }
  }

  function startLoop() {
    lastFrameTs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function tick(ts) {
    if (isPaused || reduced) {
      rafId = 0;
      return;
    }

    const dtMs = Math.min(50, Math.max(4, ts - lastFrameTs));
    lastFrameTs = ts;
    const t = ts * 0.001;

    frameSamples.push(dtMs);
    if (frameSamples.length >= 45) {
      const avg = frameSamples.reduce((a, b) => a + b, 0) / frameSamples.length;
      frameSamples = [];
      if (avg > 14.5) {
        highFrameStrikes += 1;
        if (highFrameStrikes === 2 && qualityLevel === 2) {
          qualityLevel = 1;
          renderer.setPixelRatio(1);
          if (rimLightRight) rimLightRight.intensity = 1.4;
        }
      } else {
        highFrameStrikes = Math.max(0, highFrameStrikes - 1);
      }
    }

    const ease = 1 - Math.exp(-dtMs * 0.009);
    applyTransforms(t, ease);

    if (!isStageHidden) {
      renderer.render(scene, camera);
    }
    updateExplodedCallouts();
    rafId = requestAnimationFrame(tick);
  }

  function bindRouteScrollTriggers(routePath) {
    currentRoute = routePath;
    if (replayTween) {
      replayTween.kill();
      replayTween = null;
      isReplayingExplode = false;
    }
    scrollTriggers.forEach((st) => st.kill());
    scrollTriggers = [];
    explodeTarget = 0;
    explodeCurrent = 0;
    bindTiltButton();

    const routeMap = {
      '/': { section: 'home', button: 'none' },
      '/rates': { section: 'rates', button: CONFIG.controllerMap.rates.button },
      '/setup': { section: 'setup', button: CONFIG.controllerMap.setup.button },
      '/events': { section: 'events', button: CONFIG.controllerMap.events.button },
      '/book': { section: 'book', button: CONFIG.controllerMap.book.button }
    };

    const initial = routeMap[routePath] || routeMap['/'];
    updateLayoutPose(routePath, initial.section);
    pressButton(initial.button, { silent: true });

    // Bind scroll-triggered sections
    const sections = document.querySelectorAll('[data-controller-section]');
    sections.forEach((sec) => {
      const key = sec.getAttribute('data-controller-section');
      const mapping = CONFIG.controllerMap[key];
      if (!mapping) return;

      scrollTriggers.push(
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => activateSection(key, mapping.button, sec),
          onEnterBack: () => activateSection(key, mapping.button, sec)
        })
      );

      // Auto-trigger scroll-scrubbed Exploded View when Home Setup section is 40% into view!
      if (routePath === '/' && key === 'setup') {
        scrollTriggers.push(
          ScrollTrigger.create({
            trigger: sec,
            start: 'top 60%',
            end: 'bottom 35%',
            scrub: 0.35,
            onUpdate: (self) => {
              if (isReplayingExplode) return;
              const p = self.progress;
              const bell = p < 0.25 ? p / 0.25 : p < 0.78 ? 1 : Math.max(0, (1 - p) / 0.22);
              explodeTarget = bell;
            },
            onLeave: () => {
              if (!isReplayingExplode) explodeTarget = 0;
            },
            onLeaveBack: () => {
              if (!isReplayingExplode) explodeTarget = 0;
            }
          })
        );
      }
    });

    // Dim controller strictly when a floating-image gallery is centered, restoring cleanly on leave
    if (routePath === '/') {
      document.querySelectorAll('.floating-zone').forEach((zone) => {
        scrollTriggers.push(
          ScrollTrigger.create({
            trigger: zone,
            start: 'top 52%',
            end: 'bottom 48%',
            onEnter: () => setStageDimmed(true),
            onEnterBack: () => setStageDimmed(true),
            onLeave: () => setStageDimmed(false),
            onLeaveBack: () => setStageDimmed(false)
          })
        );
      });

      const reviewsBand = document.querySelector('.reviews-grid');
      if (reviewsBand) {
        scrollTriggers.push(
          ScrollTrigger.create({
            trigger: reviewsBand,
            start: 'top 76%',
            onEnter: () => updateLayoutPose('/', 'reviews'),
            onLeaveBack: () => updateLayoutPose('/', 'book')
          })
        );
      }
    } else if (routePath !== '/setup') {
      const firstBand = document.querySelector('main .band');
      if (firstBand) {
        scrollTriggers.push(
          ScrollTrigger.create({
            trigger: firstBand,
            start: 'top 62%',
            onEnter: () => updateLayoutPose(routePath, 'inner-content'),
            onLeaveBack: () => updateLayoutPose(routePath, initial.section)
          })
        );
      }
    }

    // Auto-trigger 5-axis Exploded View on /setup when 40% into view (top 60%)
    const explodeTrack = document.querySelector('[data-explode-track]');
    if (explodeTrack) {
      const fillEl = explodeTrack.querySelector('.explode-progress-fill');
      scrollTriggers.push(
        ScrollTrigger.create({
          trigger: explodeTrack,
          start: 'top 60%',
          end: 'bottom 45%',
          scrub: 0.35,
          onUpdate: (self) => {
            const p = self.progress;
            const amount = p < 0.22 ? p / 0.22 : p < 0.78 ? 1 : Math.max(0, (1 - p) / 0.22);
            setExplodeProgress(amount);
            if (fillEl) {
              fillEl.style.transform = `scaleX(${p.toFixed(3)})`;
            }
          }
        })
      );
    }

    ScrollTrigger.refresh();
  }

  function activateSection(sectionKey, buttonId, sectionEl) {
    updateLayoutPose(currentRoute, sectionKey, sectionEl);
    pressButton(buttonId, { silent: sectionKey === 'home' });

    document.querySelectorAll('[data-controller-section] .section-glyph').forEach((g) => {
      g.classList.remove('glyph-active');
    });
    const glyph = sectionEl?.querySelector('.section-glyph');
    if (glyph && buttonId !== 'none') {
      glyph.classList.add('glyph-active');
    }
  }

  initWebGL();

  return {
    onRouteChange: bindRouteScrollTriggers,
    pressButton,
    setExplodeProgress,
    replayExplode
  };
}
