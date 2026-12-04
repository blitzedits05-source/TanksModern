import * as THREE from 'three';

export function createT34() {
  const root = new THREE.Group();
  root.name = 'T-34-85';
  const green = new THREE.MeshStandardMaterial({ color: 0x596b43, roughness: 0.82, metalness: 0.18 });
  const greenLight = new THREE.MeshStandardMaterial({ color: 0x74865a, roughness: 0.78, metalness: 0.16 });
  const shadowGreen = new THREE.MeshStandardMaterial({ color: 0x34402e, roughness: 0.9 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x343b35, roughness: 0.72, metalness: 0.55 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x171b19, roughness: 0.96 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x172b2b, roughness: 0.25, metalness: 0.45 });
  const rust = new THREE.MeshStandardMaterial({ color: 0x51483a, roughness: 0.92, metalness: 0.25 });

  function mesh(geometry, material, parent = root, x = 0, y = 0, z = 0) {
    const o = new THREE.Mesh(geometry, material);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  function box(parent, x, y, z, w, h, d, material = green, rx = 0, ry = 0, rz = 0) {
    const o = mesh(new THREE.BoxGeometry(w, h, d), material, parent, x, y, z);
    o.rotation.set(rx, ry, rz);
    return o;
  }
  function cylinder(parent, x, y, z, radius, length, material, radial = 24, axis = 'y') {
    const o = mesh(new THREE.CylinderGeometry(radius, radius, length, radial), material, parent, x, y, z);
    if (axis === 'x') o.rotation.z = Math.PI / 2;
    if (axis === 'z') o.rotation.x = Math.PI / 2;
    return o;
  }

  // Lower hull: tapered front and rear plates, not a rectangular placeholder.
  const profile = [
    [-2.65, 0.58], [2.55, 0.58], [2.25, 1.28], [1.55, 1.55],
    [-1.85, 1.48], [-2.55, 1.08]
  ];
  const vertices = [];
  for (const x of [-1.23, 1.23]) for (const [z, y] of profile) vertices.push(x, y, z);
  const faces = [];
  const n = profile.length;
  for (let i = 1; i < n - 1; i++) {
    faces.push(0, i, i + 1, n, n + i + 1, n + i);
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    faces.push(i, j, n + j, i, n + j, n + i);
  }
  const hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  hullGeo.setIndex(faces);
  hullGeo.computeVertexNormals();
  mesh(hullGeo, green);

  // Upper glacis, rear deck and side armor plates.
  box(root, 0, 1.38, 0.7, 2.34, 0.18, 2.8, greenLight, -0.07);
  box(root, 0, 1.34, 2.04, 2.3, 0.12, 0.78, green, -0.27);
  box(root, 0, 1.42, -1.72, 2.22, 0.14, 0.9, green);
  for (const s of [-1, 1]) {
    box(root, s * 1.24, 1.04, -0.1, 0.12, 0.62, 3.65, greenLight, 0, 0, s * -0.035);
    box(root, s * 1.29, 0.92, 1.72, 0.16, 0.42, 0.55, shadowGreen);
  }

  // Running gear: five large road wheels, idler, drive sprocket and detailed track links.
  for (const side of [-1, 1]) {
    const x = side * 1.34;
    for (let i = 0; i < 5; i++) {
      const z = -1.45 + i * 0.72;
      cylinder(root, x, 0.64, z, 0.43, 0.2, rubber, 32, 'x');
      cylinder(root, side * 1.46, 0.64, z, 0.31, 0.22, greenLight, 32, 'x');
      cylinder(root, side * 1.58, 0.64, z, 0.105, 0.025, steel, 20, 'x');
      cylinder(root, side * 1.60, 0.64, z, 0.045, 0.03, greenLight, 12, 'x');
      for (let b = 0; b < 8; b++) {
        const a = b * Math.PI / 4;
        cylinder(root, side * 1.62, 0.64 + Math.sin(a) * 0.23, z + Math.cos(a) * 0.23, 0.025, 0.025, steel, 8, 'x');
      }
    }
    for (const z of [-2.12, 2.12]) {
      cylinder(root, x, 0.68, z, 0.39, 0.2, rubber, 32, 'x');
      cylinder(root, side * 1.48, 0.68, z, 0.3, 0.22, steel, 32, 'x');
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        cylinder(root, side * 1.61, 0.68 + Math.sin(a) * 0.23, z + Math.cos(a) * 0.23, 0.055, 0.025, greenLight, 8, 'x');
      }
    }
    // Individual steel track shoes follow an oval path around the wheels.
    const count = 42;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const z = Math.cos(a) * 2.36;
      const y = 0.67 + Math.sin(a) * 0.53;
      const link = box(root, side * 1.48, y, z, 0.19, 0.12, 0.34, steel);
      link.rotation.x = -Math.atan2(-Math.cos(a) * 0.53, -Math.sin(a) * 2.36);
      box(root, side * 1.49, y + 0.065, z, 0.19, 0.025, 0.12, shadowGreen);
    }
    box(root, side * 1.3, 1.17, -0.05, 0.16, 0.1, 3.15, green);
    // Fender brackets and bolts.
    for (let i = 0; i < 7; i++) {
      const z = -1.45 + i * 0.47;
      cylinder(root, side * 1.34, 1.2, z, 0.045, 0.04, steel, 10, 'x');
    }
  }

  // Rear engine deck, exhausts, tow hooks and external fuel drums.
  for (const s of [-1, 1]) {
    cylinder(root, s * 0.82, 1.48, -2.05, 0.13, 0.42, rust, 16, 'z');
    cylinder(root, s * 1.08, 1.38, -2.34, 0.22, 0.66, green, 24, 'z');
    cylinder(root, s * 1.08, 1.38, -2.68, 0.2, 0.05, steel, 20, 'z');
    box(root, s * 1.1, 1.25, -1.72, 0.18, 0.12, 0.5, shadowGreen);
    cylinder(root, s * 1.1, 0.58, 2.45, 0.1, 0.32, steel, 12, 'x');
  }
  for (let i = 0; i < 8; i++) {
    const x = -0.82 + i * 0.235;
    box(root, x, 1.51, -1.72, 0.16, 0.07, 0.5, shadowGreen);
  }
  // Driver hatch, periscopes and front lights.
  const hatch = mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.09, 32), greenLight, root, -0.62, 1.53, 1.68);
  hatch.rotation.x = -0.16;
  cylinder(root, -0.62, 1.61, 1.68, 0.12, 0.05, steel, 20);
  for (const s of [-1, 1]) {
    cylinder(root, s * 0.93, 1.47, 2.08, 0.14, 0.12, steel, 20);
    cylinder(root, s * 0.93, 1.47, 2.15, 0.105, 0.04, glass, 20);
  }

  // Cast turret and 85 mm gun.
  cylinder(root, 0, 1.58, -0.1, 0.88, 0.18, shadowGreen, 48);
  const turret = new THREE.Group();
  turret.position.set(0, 1.62, -0.1);
  root.add(turret);
  const cast = mesh(new THREE.SphereGeometry(1, 40, 28), greenLight, turret, 0, 0.42, 0);
  cast.scale.set(1.02, 0.59, 0.94);
  const turretRoof = mesh(new THREE.SphereGeometry(1, 36, 24), green, turret, 0, 0.65, -0.04);
  turretRoof.scale.set(0.88, 0.28, 0.75);
  const mantlet = mesh(new THREE.SphereGeometry(1, 28, 20), green, turret, 0, 0.42, 0.77);
  mantlet.scale.set(0.38, 0.34, 0.35);
  const gun = new THREE.Group();
  gun.position.set(0, 0.43, 0.93);
  turret.add(gun);
  cylinder(gun, 0, 0, 1.25, 0.105, 2.55, steel, 24, 'z');
  cylinder(gun, 0, 0, 0.28, 0.16, 0.42, green, 24, 'z');
  cylinder(gun, 0, 0, 2.55, 0.13, 0.32, steel, 24, 'z');
  cylinder(gun, 0, 0, 2.73, 0.105, 0.018, shadowGreen, 24, 'z');
  // Commander cupola, hatch covers, periscopes and grab handles.
  cylinder(turret, 0, 0.83, -0.34, 0.3, 0.16, green, 32);
  cylinder(turret, 0, 0.94, -0.34, 0.23, 0.08, greenLight, 32);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    cylinder(turret, Math.cos(a) * 0.23, 1.0, -0.34 + Math.sin(a) * 0.23, 0.035, 0.035, steel, 8);
  }
  const hatch2 = mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.08, 28), greenLight, turret, -0.52, 0.79, -0.08);
  hatch2.rotation.z = -0.18;
  for (const s of [-1, 1]) {
    cylinder(turret, s * 0.72, 0.62, -0.15, 0.13, 0.09, steel, 20);
    cylinder(turret, s * 0.72, 0.68, -0.15, 0.085, 0.04, glass, 20);
    // Weld seams as fine raised lines around turret sides.
    const seam = mesh(new THREE.TorusGeometry(0.47, 0.018, 6, 32, Math.PI), steel, turret, s * 0.91, 0.43, -0.05);
    seam.rotation.y = s * Math.PI / 2;
  }
  // Antenna and side stowage.
  const antenna = cylinder(turret, 0.75, 0.98, -0.5, 0.012, 1.1, steel, 8);
  antenna.rotation.z = -0.08;
  for (const s of [-1, 1]) {
    box(root, s * 1.27, 1.31, -0.95, 0.18, 0.28, 0.48, shadowGreen);
    box(root, s * 1.28, 1.32, -0.95, 0.19, 0.035, 0.5, greenLight);
  }

  root.userData.turret = turret;
  root.userData.gun = gun;
  return root;
}
