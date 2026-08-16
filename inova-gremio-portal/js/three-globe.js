/**
 * INOVA - 3D Golden Metallic Globe Engine
 * Powered by Three.js (WebGL)
 * Features: Metallic Gold Sphere, Latitude/Longitude Rings, Orbital Glow, Particle Stardust, Smooth Rotation
 */

class InovaGlobeEngine {
  constructor(canvasContainerId) {
    this.container = document.getElementById(canvasContainerId);
    if (!this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.globeGroup = null;
    this.innerSphere = null;
    this.wireframeGlobe = null;
    this.latLongRings = [];
    this.orbitRings = [];
    this.particles = null;
    this.animationFrameId = null;
    this.rotationSpeed = 0.004;

    this.init();
  }

  init() {
    // 1. Scene setup
    this.scene = new THREE.Scene();

    // 2. Camera setup
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.z = 5.2;

    // 3. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    const canvas = this.renderer.domElement;
    canvas.id = 'globe-canvas';
    this.container.appendChild(canvas);

    // 4. Main Group
    this.globeGroup = new THREE.Group();
    // Tilt the globe naturally by ~23.5 degrees
    this.globeGroup.rotation.z = THREE.MathUtils.degToRad(18);
    this.globeGroup.rotation.x = THREE.MathUtils.degToRad(8);
    this.scene.add(this.globeGroup);

    // 5. Lighting
    this.setupLighting();

    // 6. 3D Geometries & Materials
    this.buildMetallicGlobe();
    this.buildLatitudeLongitudeGrid();
    this.buildOrbitalRings();
    this.buildGoldenStardust();

    // 7. Event listeners
    window.addEventListener('resize', this.onResize.bind(this));

    // 8. Start Animation Loop
    this.animate();
  }

  setupLighting() {
    // Ambient light with deep golden-blue tone
    const ambientLight = new THREE.AmbientLight(0xd4af37, 0.45);
    this.scene.add(ambientLight);

    // Key Light: Radiant warm gold
    const keyLight = new THREE.DirectionalLight(0xfff3a8, 2.2);
    keyLight.position.set(5, 4, 6);
    this.scene.add(keyLight);

    // Rim/Accent Light: Deep soft blue
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-6, -3, -4);
    this.scene.add(rimLight);

    // Center point glow
    const centerGlow = new THREE.PointLight(0xf3c642, 1.8, 12);
    centerGlow.position.set(0, 0, 2);
    this.scene.add(centerGlow);
  }

  buildMetallicGlobe() {
    const radius = 1.55;
    const geometry = new THREE.SphereGeometry(radius, 64, 64);

    // Custom metallic gold physical material
    const material = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.92,
      roughness: 0.18,
      emissive: 0x5a4108,
      emissiveIntensity: 0.22,
      wireframe: false,
    });

    this.innerSphere = new THREE.Mesh(geometry, material);
    this.globeGroup.add(this.innerSphere);
  }

  buildLatitudeLongitudeGrid() {
    const radius = 1.58;

    // Outer Wireframe Sphere (Latitude & Longitude grid)
    const wireframeGeo = new THREE.SphereGeometry(radius, 24, 16);
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0xfae49d,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    this.wireframeGlobe = new THREE.Mesh(wireframeGeo, wireframeMat);
    this.globeGroup.add(this.wireframeGlobe);

    // Explicit Golden Latitude rings
    const latCount = 5;
    for (let i = -latCount; i <= latCount; i++) {
      const latAngle = (i / (latCount + 1)) * (Math.PI / 2.2);
      const ringRadius = Math.cos(latAngle) * radius;
      const ringY = Math.sin(latAngle) * radius;

      const ringGeo = new THREE.RingGeometry(ringRadius - 0.005, ringRadius + 0.005, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf3c642,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = ringY;
      this.latLongRings.push(ringMesh);
      this.globeGroup.add(ringMesh);
    }
  }

  buildOrbitalRings() {
    // Outer floating glowing equator orbit rings
    const orbitGeo1 = new THREE.TorusGeometry(2.15, 0.012, 16, 100);
    const orbitMat1 = new THREE.MeshBasicMaterial({
      color: 0xfae49d,
      transparent: true,
      opacity: 0.65
    });
    const orbit1 = new THREE.Mesh(orbitGeo1, orbitMat1);
    orbit1.rotation.x = Math.PI / 2.3;
    orbit1.rotation.y = 0.25;
    this.globeGroup.add(orbit1);
    this.orbitRings.push(orbit1);

    const orbitGeo2 = new THREE.TorusGeometry(2.35, 0.008, 16, 100);
    const orbitMat2 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.4
    });
    const orbit2 = new THREE.Mesh(orbitGeo2, orbitMat2);
    orbit2.rotation.x = -Math.PI / 2.6;
    orbit2.rotation.y = -0.35;
    this.globeGroup.add(orbit2);
    this.orbitRings.push(orbit2);
  }

  buildGoldenStardust() {
    const particleCount = 180;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const goldColor = new THREE.Color(0xf3c642);
    const blueColor = new THREE.Color(0x38bdf8);

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.0 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const mixedColor = Math.random() > 0.3 ? goldColor : blueColor;
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    this.animationFrameId = requestAnimationFrame(this.animate.bind(this));

    // Rotate Globe
    if (this.globeGroup) {
      this.globeGroup.rotation.y += this.rotationSpeed;
    }

    // Counter rotate outer wireframe and orbits slightly for 3D depth
    if (this.wireframeGlobe) {
      this.wireframeGlobe.rotation.y += 0.001;
    }

    if (this.orbitRings[0]) {
      this.orbitRings[0].rotation.z += 0.003;
    }
    if (this.orbitRings[1]) {
      this.orbitRings[1].rotation.z -= 0.0025;
    }

    // Rotate particle field
    if (this.particles) {
      this.particles.rotation.y += 0.0008;
      this.particles.rotation.x += 0.0004;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.onResize.bind(this));
    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}

// Export to window
window.InovaGlobeEngine = InovaGlobeEngine;
