import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type AvatarView = "front" | "three" | "side" | "back";
type AvatarPose = "idle" | "action" | "tpose";

const ALT_TEXT = "PacinGuy Productions- PcinGame Universe";

export default function PacinStyleBlankAvatar3D({ generated = false, pose = "idle", name = "Unnamed Doll" }: { generated?: boolean; pose?: AvatarPose; name?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<{ camera: THREE.PerspectiveCamera; controls: OrbitControls; avatar: THREE.Group; renderer: THREE.WebGLRenderer } | null>(null);
  const [view, setView] = useState<AvatarView>("front");
  const [wireframe, setWireframe] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let frame = 0;
    let disposed = false;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf7f5f2);
      scene.fog = new THREE.Fog(0xf7f5f2, 12, 22);
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
      camera.position.set(0, 1.55, 3.2);

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      scene.add(new THREE.HemisphereLight(0xffffff, 0xe8e2d8, 0.8));
      const key = new THREE.DirectionalLight(0xffffff, 1.2);
      key.position.set(2, 4, 3);
      key.castShadow = true;
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xffe8d6, 0.4);
      fill.position.set(-2, 2, -2);
      scene.add(fill);

      const ground = new THREE.Mesh(
        new THREE.CircleGeometry(5, 64),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);
      const grid = new THREE.GridHelper(10, 20, 0x000000, 0x000000);
      (grid.material as THREE.Material).opacity = 0.06;
      (grid.material as THREE.Material).transparent = true;
      grid.position.y = 0.001;
      scene.add(grid);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 1, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 1.2;
      controls.maxDistance = 8;
      controls.maxPolarAngle = Math.PI / 1.9;
      controls.minPolarAngle = 0.1;
      controls.enablePan = true;
      controls.update();

      const avatar = buildBlankAvatar();
      scene.add(avatar);
      sceneRef.current = { camera, controls, avatar, renderer };

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      const animate = () => {
        if (disposed) return;
        frame = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();
      animate();
      setLoading(false);

      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
        controls.dispose();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        renderer.dispose();
        sceneRef.current = null;
      };
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to initialize the 3D canvas");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const active = sceneRef.current;
    if (!active) return;
    active.avatar.traverse((object) => {
      if (object.userData.isWire) object.visible = wireframe;
    });
    const distance = 3.2;
    const angle = view === "front" ? 0 : view === "three" ? Math.PI / 4 : view === "side" ? Math.PI / 2 : Math.PI;
    active.camera.position.set(Math.sin(angle) * distance, 1.55, Math.cos(angle) * distance);
    active.controls.update();
  }, [view, wireframe]);

  useEffect(() => {
    const active = sceneRef.current;
    if (!active) return;
    const leftArm = active.avatar.getObjectByName("avatar-arm-left");
    const rightArm = active.avatar.getObjectByName("avatar-arm-right");
    const leftLeg = active.avatar.getObjectByName("avatar-leg-left");
    const rightLeg = active.avatar.getObjectByName("avatar-leg-right");
    if (!leftArm || !rightArm || !leftLeg || !rightLeg) return;
    leftArm.rotation.set(0, 0, -0.18); rightArm.rotation.set(0, 0, 0.18);
    leftLeg.rotation.set(0, 0, -0.08); rightLeg.rotation.set(0, 0, 0.08);
    if (pose === "action") { leftArm.rotation.x = -0.8; leftArm.rotation.z = -0.7; rightArm.rotation.x = 0.45; rightArm.rotation.z = 0.65; leftLeg.rotation.x = -0.3; rightLeg.rotation.x = 0.38; }
    if (pose === "tpose") { leftArm.rotation.z = -Math.PI / 2; rightArm.rotation.z = Math.PI / 2; }
  }, [pose]);

  const resetCamera = () => {
    const active = sceneRef.current;
    if (!active) return;
    active.controls.target.set(0, 1, 0);
    active.camera.position.set(0, 1.55, 3.2);
    setView("front");
    active.controls.update();
  };

  const savePNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "pacin-mannequin"}-${pose}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <section className="pacin-style-3d-card" aria-label="3D blank avatar canvas">
      <div className="pacin-style-3d-header">
        <div><b>Pacin<span>Style</span> // 3D BLANK-AVATAR CANVAS</b><small>Wireline mannequin · gender-neutral · no hair, clothes, makeup, tattoos, or jewelry</small></div>
        <span className="pacin-style-3d-badge">{generated ? `GENERATED · ${pose.toUpperCase()}` : "BLANK · READY"}</span>
      </div>
      <div className="pacin-style-3d-toolbar">
        {(["front", "three", "side", "back"] as AvatarView[]).map((item) => <button type="button" key={item} className={view === item ? "active" : ""} onClick={() => setView(item)}>{item === "three" ? "3/4 VIEW" : item.toUpperCase()}</button>)}
        <button type="button" onClick={resetCamera}>RESET CAMERA</button>
        <button type="button" className={wireframe ? "active" : ""} onClick={() => setWireframe((value) => !value)}>WIREFRAME: {wireframe ? "ON" : "OFF"}</button>
        <button type="button" onClick={savePNG}>SAVE MANNEQUIN PNG</button>
      </div>
      <div className="pacin-style-3d-stage">
        <canvas ref={canvasRef} aria-label={ALT_TEXT} />
        {loading && <div className="pacin-style-3d-loading">LOADING BLANK AVATAR · WIRELINE 3D MANNEQUIN</div>}
        {error && <div className="pacin-style-3d-loading">3D CANVAS ERROR: {error}</div>}
        <div className="pacin-style-3d-hint">DRAG: Rotate · SCROLL: Zoom · RIGHT-DRAG / 2-FINGER: Pan<br />{generated ? `${name} · MANNEQUIN FINAL DESTINATION · ${pose.toUpperCase()}` : "Blank canvas: generate from the live 2D doll when ready"}</div>
      </div>
      <div className="pacin-style-3d-anchors">HEAD · FACE · SCALP · EARS · NOSE · LIPS · NECK · TORSO · ARMS · HANDS · LEGS · FEET</div>
    </section>
  );
}

function buildBlankAvatar() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf2ede6, roughness: 0.45, metalness: 0.08 });
  const wire = new THREE.LineBasicMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.18 });
  const makePart = (geometry: THREE.BufferGeometry, position: THREE.Vector3, parent: THREE.Object3D) => {
    const mesh = new THREE.Mesh(geometry, skin.clone());
    mesh.position.copy(position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const line = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 15), wire.clone());
    line.userData.isWire = true;
    mesh.add(line);
    parent.add(mesh);
    return mesh;
  };
  const anchor = (name: string, position: THREE.Vector3, parent: THREE.Object3D) => {
    const point = new THREE.Object3D();
    point.name = `anchor_${name}`;
    point.userData = { anchor: name, isAnchor: true };
    point.position.copy(position);
    point.visible = false;
    parent.add(point);
  };

  const head = makePart(new THREE.SphereGeometry(0.21, 32, 32), new THREE.Vector3(0, 1.62, 0), group);
  anchor("head", new THREE.Vector3(0, 0.21, 0), head); anchor("scalp", new THREE.Vector3(0, 0.2, 0), head); anchor("face", new THREE.Vector3(0, 0.02, 0.18), head); anchor("ears", new THREE.Vector3(0.21, 0, 0), head); anchor("nose", new THREE.Vector3(0, 0, 0.21), head); anchor("lips", new THREE.Vector3(0, -0.08, 0.19), head);
  const neck = makePart(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 20), new THREE.Vector3(0, 1.36, 0), group); anchor("neck", new THREE.Vector3(0, 0.09, 0), neck);
  const torso = makePart(new THREE.CapsuleGeometry(0.24, 0.55, 8, 16), new THREE.Vector3(0, 0.95, 0), group); anchor("torso", new THREE.Vector3(0, 0.1, 0), torso);

  const upperArm = new THREE.CapsuleGeometry(0.07, 0.32, 4, 12), foreArm = new THREE.CapsuleGeometry(0.06, 0.3, 4, 12), hand = new THREE.CapsuleGeometry(0.05, 0.12, 4, 10);
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.name = side < 0 ? "avatar-arm-left" : "avatar-arm-right"; arm.position.set(side * 0.32, 1.18, 0); arm.rotation.z = side * -0.18; group.add(arm);
    makePart(upperArm, new THREE.Vector3(0, -0.18, 0), arm); makePart(foreArm, new THREE.Vector3(0, -0.52, 0), arm); makePart(hand, new THREE.Vector3(0, -0.78, 0), arm); anchor("arms", new THREE.Vector3(0, -0.18, 0), arm); anchor("hands", new THREE.Vector3(0, -0.78, 0), arm);
  }
  const thigh = new THREE.CapsuleGeometry(0.11, 0.42, 6, 14), shin = new THREE.CapsuleGeometry(0.09, 0.4, 6, 14), foot = new THREE.BoxGeometry(0.13, 0.08, 0.24);
  for (const side of [-1, 1]) {
    const leg = new THREE.Group(); leg.name = side < 0 ? "avatar-leg-left" : "avatar-leg-right"; leg.position.set(side * 0.15, 0.55, 0); leg.rotation.z = side * 0.08; group.add(leg);
    makePart(thigh, new THREE.Vector3(0, -0.22, 0), leg); makePart(shin, new THREE.Vector3(0, -0.7, 0), leg); makePart(foot, new THREE.Vector3(0, -0.98, 0.05), leg); anchor("legs", new THREE.Vector3(0, -0.22, 0), leg); anchor("feet", new THREE.Vector3(0, -0.98, 0.05), leg);
  }
  return group;
}
