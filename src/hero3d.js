// Hero ember field: lightweight three.js points with a custom shader.
// Loaded lazily after first paint, desktop and motion-OK only.
import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Points, ShaderMaterial, AdditiveBlending, Clock } from 'three';

export function start(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.z = 14;

  const N = 1400;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N), size = new Float32Array(N), hue = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 34;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    seed[i] = Math.random() * 100;
    size[i] = Math.random() < 0.06 ? 5 + Math.random() * 6 : 1.2 + Math.random() * 2.6;
    hue[i] = Math.random();
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new BufferAttribute(seed, 1));
  geo.setAttribute('aSize', new BufferAttribute(size, 1));
  geo.setAttribute('aHue', new BufferAttribute(hue, 1));

  const mat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uMouse: { value: [0, 0] }, uPR: { value: renderer.getPixelRatio() }, uFade: { value: 0 } },
    vertexShader: `
      uniform float uTime; uniform vec2 uMouse; uniform float uPR;
      attribute float aSeed; attribute float aSize; attribute float aHue;
      varying float vHue; varying float vAlpha;
      void main(){
        vec3 p = position;
        float t = uTime * 0.12 + aSeed;
        p.y = mod(p.y + uTime * (0.25 + fract(aSeed) * 0.5) + 10.0, 20.0) - 10.0;
        p.x += sin(t * 1.3 + p.y * 0.25) * 0.8;
        p.z += cos(t * 0.9) * 0.6;
        p.xy += uMouse * (0.4 + p.z * 0.06);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPR * (12.0 / -mv.z);
        vHue = aHue;
        vAlpha = smoothstep(-10.0, -6.0, p.y) * (1.0 - smoothstep(6.0, 10.0, p.y)) * (0.55 + 0.45 * sin(uTime * 1.7 + aSeed * 6.0));
      }`,
    fragmentShader: `
      uniform float uFade; varying float vHue; varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 red = vec3(0.86, 0.22, 0.13), gold = vec3(0.95, 0.72, 0.42), white = vec3(1.0, 0.93, 0.86);
        vec3 c = vHue < 0.55 ? red : (vHue < 0.88 ? gold : white);
        gl_FragColor = vec4(c, a * a * vAlpha * 0.85 * uFade);
      }`
  });
  scene.add(new Points(geo, mat));

  const target = [0, 0], mouse = [0, 0];
  window.addEventListener('pointermove', (e) => {
    target[0] = (e.clientX / window.innerWidth - 0.5) * 1.6;
    target[1] = -(e.clientY / window.innerHeight - 0.5) * 1.0;
  }, { passive: true });

  function resize() {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / Math.max(1, r.height);
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  let visible = true, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) loop(); });

  const clock = new Clock();
  function loop() {
    if (!visible || document.hidden) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    mouse[0] += (target[0] - mouse[0]) * 0.04; mouse[1] += (target[1] - mouse[1]) * 0.04;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uMouse.value = mouse;
    mat.uniforms.uFade.value = Math.min(1, t / 2.5);
    renderer.render(scene, camera);
  }
  loop();
}
