
import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { BidService } from '../../../services/bid.service';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { InrPipe } from '../../../pipes/inr.pipe';
import { Project } from '../../../models/project.model';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    DecimalPipe,
    FormsModule,
    InrPipe,
    StatusBadgeComponent,
    SubNavComponent
  ],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css'
})
export class ProjectListComponent {
  private auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  rows = computed(() =>
    this.projects.forBuilder(this.auth.user()?.email ?? '')
      .map((p) => ({
        ...p,
        bidCount: this.bids.countFor(p.id)
      }))
  );

  // ---------------- ADD PROJECT ----------------

  addingProject = signal(false);
  addError = signal('');

  addForm = {
    name: '',
    location: '',
    area: null as number | null,
    totalFlats: null as number | null,
    quotation: null as number | null,
    description: ''
  };

  openAdd(): void {
    this.addForm = {
      name: '',
      location: '',
      area: null,
      totalFlats: null,
      quotation: null,
      description: ''
    };

    this.addError.set('');
    this.addingProject.set(true);
  }

  closeAdd(): void {
    this.addingProject.set(false);
    this.addError.set('');
  }

  saveAdd(): void {
  const f = this.addForm;

  if (!f.name.trim() || !f.location.trim()) {
    this.addError.set('Please enter the project name and location.');
    return;
  }

  if (
    !(Number(f.area) > 0) ||
    !(Number(f.totalFlats) > 0) ||
    !(Number(f.quotation) > 0)
  ) {
    this.addError.set(
      'Area, total flats and quotation must be greater than zero.'
    );
    return;
  }

  const builderEmail = this.auth.user()?.email;

  if (!builderEmail) {
    this.addError.set('Unable to identify the logged-in builder.');
    return;
  }

  const data = {
    name: f.name.trim(),
    location: f.location.trim(),
    area: Number(f.area),
    totalFlats: Number(f.totalFlats),
    quotation: Number(f.quotation),
    description: f.description.trim()
  };

  this.projects.add(builderEmail, data);

  this.closeAdd();
}

  // ---------------- EDIT PROJECT ----------------

  editingProject = signal<Project | null>(null);
  editError = signal('');

  editForm = {
    name: '',
    location: '',
    area: null as number | null,
    totalFlats: null as number | null,
    quotation: null as number | null,
    description: ''
  };

  openEdit(p: Project): void {
    if (p.status !== 'OPEN') return;

    this.editForm = {
      name: p.name,
      location: p.location,
      area: p.area,
      totalFlats: p.totalFlats,
      quotation: p.quotation,
      description: p.description
    };

    this.editError.set('');
    this.editingProject.set(p);
  }

  closeEdit(): void {
    this.editingProject.set(null);
    this.editError.set('');
  }

  saveEdit(): void {
    const project = this.editingProject();
    if (!project) return;

    const f = this.editForm;

    if (!f.name.trim() || !f.location.trim()) {
      this.editError.set('Please enter the project name and location.');
      return;
    }

    if (
      !(Number(f.area) > 0) ||
      !(Number(f.totalFlats) > 0) ||
      !(Number(f.quotation) > 0)
    ) {
      this.editError.set(
        'Area, total flats and quotation must be greater than zero.'
      );
      return;
    }

    const data = {
      name: f.name.trim(),
      location: f.location.trim(),
      area: Number(f.area),
      totalFlats: Number(f.totalFlats),
      quotation: Number(f.quotation),
      description: f.description.trim()
    };

    this.projects.edit(project.id, data);
    this.closeEdit();
  }

  // ---------------- DELETE PROJECT ----------------

  remove(p: { id: string; name: string }): void {
    if (confirm(`Delete "${p.name}"? Its bids will also be removed.`)) {
      this.bids.removeForProject(p.id);
      this.projects.remove(p.id);
    }
  }
}
