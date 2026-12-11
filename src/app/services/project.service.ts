import { Injectable, signal } from '@angular/core';
import { BuildingModel, Project, ProjectUpdate } from '../models/project.model';
import { SEED_PROJECTS, SEED_UPDATES } from './demo-data';
import { load, save, uid } from './storage';

const PROJECTS_KEY = 'buildbid_projects_v1';
const UPDATES_KEY = 'buildbid_updates_v1';

export type NewProject = Pick<Project, 'name' | 'location' | 'area' | 'totalFlats' | 'quotation' | 'description'>;

/** Demo version keeps data in the browser. Swap each method for an HTTP call later. */
@Injectable({ providedIn: 'root' })
export class ProjectService {
  private _projects = signal<Project[]>(load(PROJECTS_KEY, SEED_PROJECTS));
  private _updates = signal<ProjectUpdate[]>(load(UPDATES_KEY, SEED_UPDATES));

  readonly projects = this._projects.asReadonly();

  byId(id: string): Project | undefined {
    return this._projects().find((p) => p.id === id);
  }
  forBuilder(email: string): Project[] {
    return this._projects().filter((p) => p.builderEmail === email);
  }
  openProjects(): Project[] {
    return this._projects().filter((p) => p.status === 'OPEN');
  }
  assignedTo(email: string): Project[] {
    return this._projects().filter((p) => p.assignedContractorEmail === email);
  }
  updatesFor(projectIds: string[]): ProjectUpdate[] {
    return this._updates()
      .filter((u) => projectIds.includes(u.projectId))
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  add(builderEmail: string, data: NewProject): void {
    const project: Project = {
      ...data, id: uid(), builderEmail, status: 'OPEN', percentComplete: 0, createdAt: new Date().toISOString()
    };
    this.setProjects([project, ...this._projects()]);
  }
  edit(id: string, data: NewProject): void {
    this.setProjects(this._projects().map((p) => (p.id === id ? { ...p, ...data } : p)));
  }
  remove(id: string): void {
    this.setProjects(this._projects().filter((p) => p.id !== id));
  }
  assign(id: string, contractorEmail: string): void {
    this.setProjects(this._projects().map((p) =>
      p.id === id ? { ...p, status: 'ASSIGNED', assignedContractorEmail: contractorEmail } : p));
  }

  /** Save the 3D model settings (and elevation image) of a project. */
  setModel(id: string, model: BuildingModel | undefined): void {
    this.setProjects(this._projects().map((p) => (p.id === id ? { ...p, model } : p)));
  }

  /** Contractor posts progress. 100% marks the project completed. */
  postUpdate(projectId: string, postedBy: string, message: string, percent: number): void {
    const pct = Math.max(0, Math.min(100, Math.round(percent)));
    const update: ProjectUpdate = {
      id: uid(), projectId, postedBy, message, percentComplete: pct, date: new Date().toISOString()
    };
    this._updates.set([update, ...this._updates()]);
    save(UPDATES_KEY, this._updates());
    this.setProjects(this._projects().map((p) =>
      p.id === projectId ? { ...p, percentComplete: pct, status: pct >= 100 ? 'COMPLETED' : 'IN_PROGRESS' } : p));
  }

  private setProjects(list: Project[]): void {
    this._projects.set(list);
    save(PROJECTS_KEY, list);
  }
}
