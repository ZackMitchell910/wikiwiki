const stage = document.querySelector("[data-webgl-stage]");
const canvas = document.querySelector("[data-webgl-canvas]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (stage && canvas && window.THREE) {
  initWikiwikiStage();
}

function initWikiwikiStage() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });

  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  const stageRig = new THREE.Group();
  const liquidRig = new THREE.Group();
  const canRig = new THREE.Group();
  const iceRig = new THREE.Group();
  scene.add(stageRig);
  stageRig.add(liquidRig, canRig, iceRig);

  const pointer = new THREE.Vector2(0, 0);
  const targetPointer = new THREE.Vector2(0, 0);
  const clock = new THREE.Clock();

  const liquidUniforms = {
    uTime: { value: 0 },
    uPointer: { value: pointer },
    uTintA: { value: new THREE.Color("#135c36") },
    uTintB: { value: new THREE.Color("#bd2d45") },
    uTintC: { value: new THREE.Color("#d28420") },
  };

  const liquidMaterial = new THREE.ShaderMaterial({
    uniforms: liquidUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime;
      uniform vec2 uPointer;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin((pos.x * 2.4) + (uTime * 0.86)) * 0.22;
        wave += sin((pos.x * 4.1) - (uTime * 0.46)) * 0.08;
        pos.z += wave;
        pos.y += sin((pos.x * 1.5) + uTime) * 0.1;
        pos.x += uPointer.x * 0.14 * smoothstep(0.15, 1.0, uv.x);
        pos.y += uPointer.y * 0.1;
        vWave = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTintA;
      uniform vec3 uTintB;
      uniform vec3 uTintC;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        vec3 leftMix = mix(uTintA, uTintB, smoothstep(0.12, 0.72, vUv.x));
        vec3 color = mix(leftMix, uTintC, smoothstep(0.58, 1.0, vUv.x));
        float edge = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.68, vUv.y);
        float line = 0.58 + (vWave * 1.6);
        float pulse = smoothstep(0.24, 0.9, 1.0 - abs(vUv.y - line));
        float alpha = edge * pulse * 0.34;
        gl_FragColor = vec4(color, alpha);
      }
    `,
  });

  const ribbonOne = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 2.7, 160, 48), liquidMaterial);
  ribbonOne.position.set(1.0, 0.14, -1.35);
  ribbonOne.rotation.set(-0.2, -0.18, -0.18);
  liquidRig.add(ribbonOne);

  const ribbonTwo = ribbonOne.clone();
  ribbonTwo.position.set(1.8, -0.76, -1.9);
  ribbonTwo.rotation.set(0.36, 0.25, 0.34);
  ribbonTwo.scale.set(0.82, 0.72, 1);
  liquidRig.add(ribbonTwo);

  const haloMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#f8fff0") },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - 0.5;
        float d = length(p);
        float ring = smoothstep(0.42, 0.18, d) - smoothstep(0.19, 0.42, d);
        float breath = 0.58 + (sin(uTime * 1.4) * 0.14);
        gl_FragColor = vec4(uColor, ring * breath * 0.22);
      }
    `,
  });

  const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4, 1, 1), haloMaterial);
  halo.position.set(1.58, -0.16, -1.65);
  liquidRig.add(halo);

  const bubbleMaterial = createBubbleMaterial(pointer);
  const bubbleGeometry = createBubbleGeometry(260);
  const bubbles = new THREE.Points(bubbleGeometry, bubbleMaterial);
  bubbles.position.set(1.15, -1.35, -0.9);
  liquidRig.add(bubbles);

  const flavorCards = [
    ["Pink Guava", "#a8aa2b", "#d8dc73"],
    ["Watermelon", "#135c36", "#8fd8aa"],
    ["Peach", "#bd2d45", "#ff91a4"],
    ["Pineapple", "#d28420", "#ffc45b"],
  ];

  flavorCards.forEach(([name, bandColor, fruitColor], index) => {
    const texture = new THREE.CanvasTexture(createCanTexture(name, bandColor, fruitColor));
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 8;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      toneMapped: false,
    });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.62), material);
    card.position.set((index - 1.5) * 0.52, Math.sin(index) * 0.08, index * -0.03);
    card.rotation.y = (index - 1.5) * -0.12;
    card.userData.baseY = card.position.y;
    card.userData.phase = index * 0.9;
    canRig.add(card);
  });

  const glassMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const glassBack = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 1.86), glassMaterial);
  glassBack.position.set(0, 0, -0.06);
  canRig.add(glassBack);

  const rimMaterial = new THREE.MeshBasicMaterial({
    color: 0xeffff7,
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
  });

  for (let i = 0; i < 4; i += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8 + i * 0.15, 0.01, 8, 80), rimMaterial);
    ring.position.set(0.1, -0.03, -0.12 - i * 0.07);
    ring.rotation.set(Math.PI * 0.5, i * 0.15, i * 0.24);
    canRig.add(ring);
  }

  const iceMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5fff9,
    roughness: 0.18,
    metalness: 0.02,
    transparent: true,
    opacity: 0.38,
  });

  for (let i = 0; i < 18; i += 1) {
    const size = 0.07 + Math.random() * 0.08;
    const ice = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), iceMaterial);
    ice.position.set(0.7 + Math.random() * 2.7, -1.55 + Math.random() * 2.7, -0.5 - Math.random() * 1.8);
    ice.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    ice.userData.spin = 0.25 + Math.random() * 0.65;
    iceRig.add(ice);
  }

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(2, 3, 5);
  scene.add(keyLight);
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  window.__wikiwikiWebgl = {
    ready: false,
    frame: 0,
    canCards: 0,
    reducedMotion,
  };

  function resize() {
    const rect = stage.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    const mobile = width < 760;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = mobile ? 6.2 : 5.2;
    camera.updateProjectionMatrix();

    stageRig.position.set(mobile ? 0.4 : 1.35, mobile ? -1.0 : -0.1, 0);
    stageRig.scale.setScalar(mobile ? 0.66 : 1);
    canRig.position.set(mobile ? 0.58 : 0.54, mobile ? -0.84 : 0.48, 0.18);
    canRig.userData.baseY = canRig.position.y;
    canRig.scale.setScalar(mobile ? 0.5 : 0.56);
    liquidRig.position.set(mobile ? -0.4 : 0, mobile ? -0.2 : 0, 0);
    iceRig.visible = !mobile;
  }

  function onPointerMove(event) {
    const rect = stage.getBoundingClientRect();
    targetPointer.x = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    targetPointer.y = -(((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2);
  }

  function animate() {
    const time = clock.getElapsedTime();
    pointer.lerp(targetPointer, 0.055);

    liquidUniforms.uTime.value = time;
    haloMaterial.uniforms.uTime.value = time;
    bubbleMaterial.uniforms.uTime.value = time;

    stageRig.rotation.y = pointer.x * 0.04;
    stageRig.rotation.x = pointer.y * 0.025;
    canRig.rotation.y = Math.sin(time * 0.42) * 0.07 + pointer.x * 0.16;
    canRig.rotation.x = Math.sin(time * 0.36) * 0.025 + pointer.y * 0.04;
    canRig.position.y = (canRig.userData.baseY || 0) + Math.sin(time * 0.9) * 0.035;

    canRig.children.forEach((child) => {
      if (child.userData.phase !== undefined) {
        child.position.y = child.userData.baseY + Math.sin(time * 1.1 + child.userData.phase) * 0.045;
      }
    });

    iceRig.children.forEach((ice) => {
      ice.rotation.x += 0.004 * ice.userData.spin;
      ice.rotation.y += 0.006 * ice.userData.spin;
    });

    renderer.render(scene, camera);

    window.__wikiwikiWebgl.ready = true;
    window.__wikiwikiWebgl.frame += 1;
    window.__wikiwikiWebgl.canCards = canRig.children.filter((child) => child.userData.phase !== undefined).length;
    document.body.classList.add("webgl-ready");

    if (!reducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  resize();
  animate();
}

function createBubbleGeometry(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const offsets = new Float32Array(count);
  const palette = [
    new THREE.Color("#d2d66b"),
    new THREE.Color("#8fd8aa"),
    new THREE.Color("#ff91a4"),
    new THREE.Color("#ffc45b"),
    new THREE.Color("#ffffff"),
  ];

  for (let i = 0; i < count; i += 1) {
    const radius = Math.random();
    positions[i * 3] = -1.3 + Math.random() * 4.1;
    positions[i * 3 + 1] = Math.random() * 3.3;
    positions[i * 3 + 2] = -1.4 + radius * 1.6;

    const color = palette[i % palette.length];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    sizes[i] = 5 + Math.random() * 16;
    offsets[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 1));
  return geometry;
}

function createBubbleMaterial(pointer) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: pointer },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aOffset;
      uniform float uTime;
      uniform vec2 uPointer;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 pos = position;
        float lift = fract(aOffset + uTime * (0.045 + aOffset * 0.045));
        pos.y = -1.1 + lift * 4.1;
        pos.x += sin((uTime * 0.8) + aOffset * 20.0) * 0.08 + uPointer.x * 0.08;
        pos.z += cos((uTime * 0.6) + aOffset * 16.0) * 0.08;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize * (1.0 / max(0.35, -mvPosition.z)) * 38.0;
        gl_Position = projectionMatrix * mvPosition;
        vColor = aColor;
        vAlpha = smoothstep(0.0, 0.24, lift) * smoothstep(1.0, 0.64, lift);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float shell = smoothstep(0.5, 0.28, d);
        float core = smoothstep(0.14, 0.0, d) * 0.35;
        gl_FragColor = vec4(vColor, (shell + core) * vAlpha * 0.48);
      }
    `,
  });
}

function createCanTexture(flavor, bandColor, fruitColor) {
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = 512;
  textureCanvas.height = 1340;
  const ctx = textureCanvas.getContext("2d");
  const center = textureCanvas.width / 2;

  ctx.clearRect(0, 0, textureCanvas.width, textureCanvas.height);
  ctx.save();
  ctx.shadowColor = "rgba(13, 13, 11, 0.28)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = "#f8f7f1";
  roundedRect(ctx, 104, 118, 304, 1048, 58);
  ctx.fill();
  ctx.restore();

  const bodyGradient = ctx.createLinearGradient(104, 0, 408, 0);
  bodyGradient.addColorStop(0, "#d6d4cd");
  bodyGradient.addColorStop(0.18, "#ffffff");
  bodyGradient.addColorStop(0.5, "#fbfaf4");
  bodyGradient.addColorStop(0.82, "#ffffff");
  bodyGradient.addColorStop(1, "#c8c7c0");
  ctx.fillStyle = bodyGradient;
  roundedRect(ctx, 104, 118, 304, 1048, 58);
  ctx.fill();

  ctx.fillStyle = "#0d0d0b";
  roundedRect(ctx, 111, 99, 290, 70, 34);
  ctx.fill();
  roundedRect(ctx, 111, 1122, 290, 72, 34);
  ctx.fill();

  ctx.fillStyle = bandColor;
  roundedRect(ctx, 118, 152, 276, 90, 24);
  ctx.fill();

  ctx.fillStyle = "#fffdf6";
  ctx.font = "700 27px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(flavor.toUpperCase(), center, 197);

  drawWikiMark(ctx, center, 466, bandColor);

  ctx.fillStyle = "#0d0d0b";
  ctx.font = "900 70px Arial Black, Arial";
  ctx.textAlign = "center";
  ctx.fillText("WIKIWIKI", center, 754);
  ctx.font = "700 20px Arial";
  ctx.fillText("SPARKLING JUICE BEVERAGE", center, 790);

  const fruitGradient = ctx.createRadialGradient(center - 18, 910, 8, center, 928, 78);
  fruitGradient.addColorStop(0, "#fff7be");
  fruitGradient.addColorStop(0.45, fruitColor);
  fruitGradient.addColorStop(1, bandColor);
  ctx.fillStyle = fruitGradient;
  ctx.beginPath();
  ctx.arc(center, 930, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = "rgba(13, 13, 11, 0.18)";
  ctx.stroke();

  ctx.fillStyle = "rgba(13, 13, 11, 0.28)";
  for (let i = 0; i < 18; i += 1) {
    const angle = (Math.PI * 2 * i) / 18;
    const radius = 22 + (i % 3) * 12;
    ctx.beginPath();
    ctx.arc(center + Math.cos(angle) * radius, 930 + Math.sin(angle) * radius, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = bandColor;
  ctx.font = "800 20px Arial";
  ctx.fillText("330 ml", center, 1086);

  return textureCanvas;
}

function drawWikiMark(ctx, center, y, fillColor) {
  ctx.save();
  ctx.translate(center, y);
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = "#0d0d0b";
  ctx.lineWidth = 20;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-118, 154);
  ctx.bezierCurveTo(-132, 83, -95, 32, -88, -42);
  ctx.bezierCurveTo(-82, -112, -66, -166, -42, -174);
  ctx.bezierCurveTo(-15, -128, -18, -48, -14, 25);
  ctx.bezierCurveTo(-9, 111, 11, 132, 42, 139);
  ctx.bezierCurveTo(70, 126, 72, 88, 70, 48);
  ctx.bezierCurveTo(67, -22, 91, -96, 124, -162);
  ctx.bezierCurveTo(154, -112, 148, -42, 155, 36);
  ctx.bezierCurveTo(164, 120, 188, 166, 151, 194);
  ctx.bezierCurveTo(98, 232, 41, 199, 7, 192);
  ctx.bezierCurveTo(-35, 186, -79, 232, -129, 194);
  ctx.bezierCurveTo(-144, 182, -138, 168, -118, 154);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
