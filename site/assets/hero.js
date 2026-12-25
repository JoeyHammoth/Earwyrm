/* Decorative: a field of bars driven by a real register trace. Page works without it. */
const canvas = document.getElementById('hero');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  const THREE = await import('../vendor/three/three.module.js');
  const { parseSong } = await import('../core/song.js');
  const trace = parseSong(await (await fetch('examples/first_light.wyrm')).text());
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 9, 14); camera.lookAt(0, 0, 0);
  const COLS = 40, ROWS = 4, colors = [0x7cf2c2, 0xff8fab, 0x8fb8ff, 0xffd166];
  const geo = new THREE.BoxGeometry(0.34, 1, 0.34);
  const meshes = colors.map((color, r) => {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }), COLS);
    m.position.z = (r - (ROWS - 1) / 2) * 1.6; scene.add(m); return m;
  });
  const dummy = new THREE.Object3D();
  const draw = (t) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const start = Math.floor(t / 90);
    meshes.forEach((mesh, r) => {
      for (let i = 0; i < COLS; i++) {
        const f = trace[(start + i * 3) % trace.length];
        const height = 0.08 + (15 - f[r * 2 + 1]) / 4;
        dummy.position.set((i - COLS / 2) * 0.55, height / 2 - 1, 0); dummy.scale.set(1, height, 1); dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
    renderer.render(scene, camera);
  };
  if (still) draw(0);
  else {
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    const loop = (t) => { if (visible) draw(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
} catch { canvas.remove(); }
