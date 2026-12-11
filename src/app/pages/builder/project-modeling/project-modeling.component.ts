import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BuildingViewerComponent, Layers, ViewMode } from '../../../components/building-viewer/building-viewer.component';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';

const MAX_FILE_MB = 10;
const MAX_SIDE_PX = 1200;

@Component({
  selector: 'app-project-modeling',
  standalone: true,
  imports: [FormsModule, RouterLink, BuildingViewerComponent],
  templateUrl: './project-modeling.component.html',
  styleUrl: './project-modeling.component.css'
})
export class ProjectModelingComponent {
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private projects = inject(ProjectService);

  mine = computed(() => this.projects.forBuilder(this.auth.user()?.email ?? ''));
  projectId = signal<string | null>(null);
  selected = computed(() => this.mine().find((p) => p.id === this.projectId()));

  // values the builder is editing (not saved until "Save model")
  floors = 12;
  width = 30;
  depth = 24;
  floorHeight = 3.2;
  elevation = signal<string | null>(null);

  mode: ViewMode = 'realistic';
  layers: Layers = { architecture: true, structure: true, mep: false, site: true };
  readonly modes: { key: ViewMode; label: string }[] = [
    { key: 'realistic', label: 'Realistic' }, { key: 'wireframe', label: 'Wireframe' },
    { key: 'structural', label: 'Structural' }, { key: 'mep', label: 'MEP' }
  ];

  message = signal('');
  error = signal('');

  constructor() {
    const wanted = this.route.snapshot.queryParamMap.get('id');
    const list = this.mine();
    this.pick(list.find((p) => p.id === wanted)?.id ?? list[0]?.id ?? null);
  }

  pick(id: string | null): void {
    this.projectId.set(id);
    const m = this.selected()?.model;
    this.floors = m?.floors ?? 12;
    this.width = m?.width ?? 30;
    this.depth = m?.depth ?? 24;
    this.floorHeight = m?.floorHeight ?? 3.2;
    this.elevation.set(m?.elevationImage ?? null);
    this.message.set('');
    this.error.set('');
  }

  setMode(m: ViewMode): void {
    this.mode = m;
    if (m === 'structural') this.layers = { ...this.layers, structure: true };
    if (m === 'mep') this.layers = { ...this.layers, mep: true };
  }

  async onFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    this.message.set('');
    if (!file) return;
    if (!file.type.startsWith('image/')) { this.error.set('Please choose an image file (JPG or PNG).'); return; }
    if (file.size > MAX_FILE_MB * 1024 * 1024) { this.error.set(`The image is larger than ${MAX_FILE_MB} MB.`); return; }
    try {
      this.elevation.set(await this.shrink(file));
      this.error.set('');
    } catch {
      this.error.set('This image could not be read. Try another file.');
    }
  }

  removeImage(): void {
    this.elevation.set(null);
  }

  save(): void {
    const id = this.projectId();
    if (!id) return;
    this.projects.setModel(id, {
      floors: Math.round(Number(this.floors)) || 1,
      width: Number(this.width) || 30,
      depth: Number(this.depth) || 24,
      floorHeight: Number(this.floorHeight) || 3.2,
      elevationImage: this.elevation() ?? undefined
    });
    this.message.set('Model saved. It now shows on your dashboard.');
  }

  /** Shrinks the image so it stays small enough to store in the browser. */
  private async shrink(file: File): Promise<string> {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error('bad image'));
        i.src = url;
      });
      const scale = Math.min(1, MAX_SIDE_PX / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.85);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}
