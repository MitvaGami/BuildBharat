import { AfterViewInit, Component, ElementRef, Input, NgZone, OnChanges, OnDestroy, SimpleChanges, ViewChild, inject } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type ViewMode = 'realistic' | 'wireframe' | 'structural' | 'mep';
export interface Layers { architecture: boolean; structure: boolean; mep: boolean; site: boolean; }

const clamp = (v: number, min: number, max: number, fallback: number) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

function seeded(seed: number): () => number {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 3D model of a building made from a front elevation image and a few numbers.
 * It is a visual massing model (box with the elevation on the front and back), not a construction model.
 */
@Component({
  selector: 'app-building-viewer',
  standalone: true,
  templateUrl: './building-viewer.component.html',
  styleUrl: './building-viewer.component.css'
})
export class BuildingViewerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('stage', { static: true }) stage!: ElementRef<HTMLCanvasElement>;

  @Input() elevation: string | null = null;     // front elevation as an image URL or data URL
  @Input() floors = 12;
  @Input() width = 30;                          // metres
  @Input() depth = 24;                          // metres
  @Input() floorHeight = 3.2;                   // metres
  @Input() mode: ViewMode = 'realistic';
  @Input() layers: Layers = { architecture: true, structure: true, mep: false, site: true };
  @Input() view: 'model' | 'site' = 'model';    // 'site' = small top-down plot view that rotates slowly

  noWebGl = false;

  private zone = inject(NgZone);
  private renderer?: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(34, 1, 0.5, 3000);
  private controls?: OrbitControls;
  private sun = new THREE.DirectionalLight(0xffd7ab, 1.7);
  private root = new THREE.Group();
  private frameDisposables: { dispose(): void }[] = [];
  private elevTex: THREE.Texture | null = null;
  private avgColor = '#b9a99a';
  private resizeObserver?: ResizeObserver;
  private raf = 0;
  private ready = false;
  private needFrame = true;

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => this.init());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.ready) return;
    this.zone.runOutsideAngular(async () => {
      if (changes['view']) this.needFrame = true;
      if (changes['elevation']) await this.loadElevation();
      this.rebuild();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    this.clearRoot();
    this.elevTex?.dispose();
    this.renderer?.dispose();
  }

  // ---------------------------------------------------------------- setup
  private init(): void {
    const canvas = this.stage.nativeElement;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      this.zone.run(() => (this.noWebGl = true));
      return;
    }
    const r = this.renderer;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.add(new THREE.HemisphereLight(0xffe3c8, 0x1a110c, 0.9));
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.scene.add(this.sun, this.sun.target, this.root);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();

    this.ready = true;
    this.loadElevation().then(() => {
      this.rebuild();
      const loop = () => {
        this.controls?.update();
        r.render(this.scene, this.camera);
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    });
  }

  private resize(): void {
    const c = this.stage.nativeElement;
    const w = c.clientWidth, h = c.clientHeight;
    if (!w || !h || !this.renderer) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- elevation image
  private loadElevation(): Promise<void> {
    this.elevTex?.dispose();
    this.elevTex = null;
    this.avgColor = '#b9a99a';
    const src = this.elevation;
    if (!src) return Promise.resolve();
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        // average colour of the image, used to tint the side walls
        const c = document.createElement('canvas');
        c.width = c.height = 8;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 8, 8);
          const d = ctx.getImageData(0, 0, 8, 8).data;
          let rr = 0, gg = 0, bb = 0;
          for (let i = 0; i < d.length; i += 4) { rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; }
          const n = d.length / 4;
          this.avgColor = `rgb(${Math.round(rr / n)},${Math.round(gg / n)},${Math.round(bb / n)})`;
        }
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        this.elevTex = tex;
        resolve();
      };
      img.onerror = () => resolve();
      img.src = src;
    });
  }

  /** Window grid texture, used on the side walls and as the front when no elevation is uploaded. */
  private facadeTexture(cols: number, rows: number, base: string, seed: number): THREE.CanvasTexture {
    const cw = 44, ch = 30;
    const c = document.createElement('canvas');
    c.width = Math.min(1024, cols * cw);
    c.height = Math.min(2048, rows * ch);
    const ctx = c.getContext('2d')!;
    const rand = seeded(seed);
    const cellW = c.width / cols, cellH = c.height / rows;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const lit = rand() < 0.28;
        ctx.fillStyle = lit ? '#ffd9a0' : '#1c2733';
        ctx.fillRect(x * cellW + cellW * 0.16, y * cellH + cellH * 0.2, cellW * 0.68, cellH * 0.55);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, y * cellH + cellH - 2, c.width, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    this.frameDisposables.push(tex);
    return tex;
  }

  // ---------------------------------------------------------------- build the scene
  private track<T extends { dispose(): void }>(item: T): T {
    this.frameDisposables.push(item);
    return item;
  }

  private clearRoot(): void {
    this.root.clear();
    this.frameDisposables.forEach((d) => d.dispose());
    this.frameDisposables = [];
  }

  private std(color: number | string, extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
    return this.track(new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.05, ...extra }));
  }

  private box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, shadow = true): THREE.Mesh {
    const g = this.track(new THREE.BoxGeometry(w, h, d));
    g.translate(0, h / 2, 0);                       // base of every box sits at y
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = shadow;
    this.root.add(m);
    return m;
  }

  private rebuild(): void {
    this.clearRoot();
    const W = clamp(this.width, 6, 200, 30);
    const D = clamp(this.depth, 6, 200, 24);
    const F = Math.round(clamp(this.floors, 1, 80, 12));
    const FH = clamp(this.floorHeight, 2.4, 6, 3.2);
    const H = F * FH;
    const site = this.view === 'site';

    this.addGround(W, D, site || this.layers.site);

    if (site) {
      this.addNeighbours(W, D);
      this.box(W, H, D, this.std(0xffa24a, { emissive: 0xff8a2a, emissiveIntensity: 0.25, roughness: 0.6 }), 0, 0, 0);
    } else {
      if (this.layers.site) this.addLandscape(W, D);
      if (this.layers.architecture) this.addShell(W, D, F, FH);
      if (this.layers.structure) this.addStructure(W, D, F, FH);
      if (this.layers.mep) this.addMep(W, D, F, FH);
    }

    // light and shadow area follow the size of the building
    const R = Math.max(W, D, H);
    this.sun.position.set(R * 1.1, R * 1.6, R * 0.9);
    this.sun.target.position.set(0, H * 0.3, 0);
    const s = this.sun.shadow.camera;
    s.left = s.bottom = -R * 1.8; s.right = s.top = R * 1.8; s.near = 1; s.far = R * 6;
    s.updateProjectionMatrix();

    if (this.needFrame) { this.frameCamera(W, D, H); this.needFrame = false; }
  }

  /** Place the camera far enough away that the whole building fits, whatever the canvas shape. */
  private frameCamera(W: number, D: number, H: number): void {
    const c = this.controls;
    if (!c) return;
    const fovTan = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const aspect = Math.max(0.5, this.camera.aspect);
    if (this.view === 'site') {
      const reach = Math.max(W, D) * 3.2 + H;
      const dist = reach / (fovTan * Math.min(1, aspect));
      this.camera.position.set(0.6 * dist, 0.75 * dist, 0.6 * dist);
      c.target.set(0, H * 0.15, 0);
      c.autoRotate = true;
      c.autoRotateSpeed = 0.7;
      c.enableZoom = c.enablePan = c.enableRotate = false;
    } else {
      const fitH = H * 1.5 + 6;                                       // height plus a little ground and sky
      const fitW = Math.hypot(W, D) * 1.25;                           // width seen from a corner angle
      const dist = Math.max(fitH / fovTan, fitW / (fovTan * aspect));
      this.camera.position.set(0.42 * dist, 0.32 * dist + H * 0.25, 0.85 * dist);
      c.target.set(0, H * 0.4, 0);
      c.autoRotate = false;
      c.enableZoom = c.enablePan = c.enableRotate = true;
    }
    this.camera.far = Math.max(3000, Math.max(W, D, H) * 40);
    this.camera.updateProjectionMatrix();
    c.update();
  }

  private addGround(W: number, D: number, withPlot: boolean): void {
    const size = Math.max(W, D) * 6;
    const g = this.track(new THREE.PlaneGeometry(size, size));
    g.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(g, this.std(0x1b130f, { roughness: 1 }));
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    this.root.add(ground);

    const grid = new THREE.GridHelper(size, Math.round(size / 8), 0xffb27a, 0xffb27a);
    const gm = grid.material as THREE.Material;
    gm.transparent = true;
    gm.opacity = 0.09;
    this.track(grid.geometry);
    this.track(gm);
    this.root.add(grid);

    if (withPlot) {
      const pg = this.track(new THREE.PlaneGeometry(W + 24, D + 24));
      pg.rotateX(-Math.PI / 2);
      const plot = new THREE.Mesh(pg, this.std(0x2d2a1c, { roughness: 1 }));
      plot.position.y = 0.03;
      plot.receiveShadow = true;
      this.root.add(plot);
    }
  }

  private addLandscape(W: number, D: number): void {
    const rand = seeded(21);
    const trunk = this.std(0x4a3524);
    const crowns = [this.std(0x4a6a32), this.std(0x587a3a), this.std(0x3f5a2c)];
    const trunkGeo = this.track(new THREE.CylinderGeometry(0.25, 0.32, 1.6, 6));
    const crownGeo = this.track(new THREE.ConeGeometry(1.7, 4.6, 8));
    const hx = W / 2 + 7, hz = D / 2 + 7;
    const spots: [number, number][] = [];
    for (let x = -hx; x <= hx; x += 6) { spots.push([x, -hz], [x, hz]); }
    for (let z = -hz + 6; z < hz; z += 6) { spots.push([-hx, z], [hx, z]); }
    for (const [x, z] of spots) {
      if (rand() < 0.2) continue;
      const k = 0.8 + rand() * 0.6;
      const t = new THREE.Mesh(trunkGeo, trunk);
      t.position.set(x, 0.8 * k, z);
      t.scale.setScalar(k);
      const cr = new THREE.Mesh(crownGeo, crowns[Math.floor(rand() * 3)]);
      cr.position.set(x, 1.6 * k + 2.2 * k, z);
      cr.scale.setScalar(k);
      cr.castShadow = true;
      this.root.add(t, cr);
    }
  }

  private addNeighbours(W: number, D: number): void {
    const rand = seeded(9);
    const mat = this.std(0xd9cfc4, { roughness: 0.7 });
    const reach = Math.max(W, D) * 1.7;
    for (let i = 0; i < 26; i++) {
      const bw = 8 + rand() * 12, bd = 8 + rand() * 12, bh = 5 + rand() * 20;
      const x = (rand() * 2 - 1) * reach, z = (rand() * 2 - 1) * reach;
      if (Math.abs(x) < W / 2 + bw / 2 + 6 && Math.abs(z) < D / 2 + bd / 2 + 6) continue;   // keep our plot free
      this.box(bw, bh, bd, mat, x, 0, z);
    }
  }

  private addShell(W: number, D: number, F: number, FH: number): void {
    const H = F * FH;
    const real = this.mode === 'realistic';

    if (real) {
      const frontTex = this.elevTex ?? this.facadeTexture(Math.max(2, Math.round(W / 3.2)), F, this.avgColor, 1);
      const sideTex = this.facadeTexture(Math.max(2, Math.round(D / 3.2)), F, this.avgColor, 2);
      const side = this.std(0xffffff, { map: sideTex, roughness: 0.65 });
      const front = this.std(0xffffff, { map: frontTex, roughness: 0.65 });
      const roof = this.std(0x3a312b);
      // order of faces: +x, -x, +y, -y, +z (front), -z (back)
      this.box(W, H, D, [side, side, roof, roof, front, front] as unknown as THREE.Material, 0, 0, 0);
      this.box(W * 0.3, FH * 0.9, D * 0.32, roof, 0, H, 0);                 // roof top room
    } else {
      const ghost = this.track(new THREE.MeshBasicMaterial({
        color: 0x2a1d14, transparent: true, opacity: this.mode === 'wireframe' ? 0.35 : 0.1, depthWrite: false
      }));
      this.box(W, H, D, ghost, 0, 0, 0, false);
      this.addEdges(W, D, F, FH, this.mode === 'wireframe');
    }
  }

  /** Orange outline of the building. With "full" it also draws every floor and the window lines. */
  private addEdges(W: number, D: number, F: number, FH: number, full: boolean): void {
    const H = F * FH, hw = W / 2, hd = D / 2;
    const pts: number[] = [];
    const seg = (a: number[], b: number[]) => pts.push(...a, ...b);
    const levels = full ? F : 1;
    for (let k = 0; k <= levels; k++) {
      const y = full ? k * FH : k * H;
      seg([-hw, y, -hd], [hw, y, -hd]); seg([hw, y, -hd], [hw, y, hd]);
      seg([hw, y, hd], [-hw, y, hd]); seg([-hw, y, hd], [-hw, y, -hd]);
    }
    for (const [x, z] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) seg([x, 0, z], [x, H, z]);
    if (full) {
      const cols = Math.max(2, Math.round(W / 3.2));
      for (let c = 1; c < cols; c++) {
        const x = -hw + (W / cols) * c;
        seg([x, 0, hd], [x, H, hd]); seg([x, 0, -hd], [x, H, -hd]);
      }
    }
    const geo = this.track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const mat = this.track(new THREE.LineBasicMaterial({ color: 0xffb27a, transparent: true, opacity: full ? 0.9 : 0.5 }));
    this.root.add(new THREE.LineSegments(geo, mat));
  }

  private addStructure(W: number, D: number, F: number, FH: number): void {
    const H = F * FH;
    const strong = this.mode === 'structural';
    const slab = this.std(strong ? 0xffb27a : 0xd9a47a, { emissive: 0xff8a3a, emissiveIntensity: strong ? 0.3 : 0.05 });
    for (let k = 0; k <= F; k++) this.box(W * 0.97, 0.3, D * 0.97, slab, 0, k * FH, 0);

    const col = this.std(strong ? 0xffa24a : 0xb58660, { emissive: 0xff8a3a, emissiveIntensity: strong ? 0.2 : 0 });
    const nx = Math.max(2, Math.round(W / 6) + 1), nz = Math.max(2, Math.round(D / 6) + 1);
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const x = -W / 2 * 0.95 + (W * 0.95 / (nx - 1)) * i;
        const z = -D / 2 * 0.95 + (D * 0.95 / (nz - 1)) * j;
        this.box(0.55, H, 0.55, col, x, 0, z);
      }
    }
    this.box(W * 0.14, H + FH * 0.8, D * 0.22, this.std(0x8a5a38), 0, 0, 0);          // lift and stair core
  }

  private addMep(W: number, D: number, F: number, FH: number): void {
    const H = F * FH;
    const duct = this.std(0x5ad1c6, { emissive: 0x2a9d93, emissiveIntensity: 0.5 });
    const pipe = this.std(0xffd9b8, { emissive: 0xffb27a, emissiveIntensity: 0.3 });
    const riser = this.track(new THREE.CylinderGeometry(0.35, 0.35, H, 10));
    for (const dx of [-W * 0.1, W * 0.1]) {
      const m = new THREE.Mesh(riser, dx < 0 ? duct : pipe);
      m.position.set(dx, H / 2, D * 0.14);
      this.root.add(m);
    }
    for (let k = 1; k <= F; k++) {
      this.box(W * 0.8, 0.25, 0.25, duct, 0, k * FH - 0.7, D * 0.14);
      this.box(0.18, 0.18, D * 0.7, pipe, W * 0.1, k * FH - 0.5, 0);
    }
  }
}
