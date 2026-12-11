import { Component } from '@angular/core';
import { computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { Project } from '../../../models/project.model';

@Component({
  selector: 'app-assigned-projects',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, SubNavComponent],
  templateUrl: './assigned-projects.component.html',
  styleUrl: './assigned-projects.component.css'
})
export class AssignedProjectsComponent {
  private auth = inject(AuthService);
  private projects = inject(ProjectService);

  assigned = computed(() => this.projects.assignedTo(this.auth.user()?.email ?? ''));
  errors = signal<Record<string, string>>({});
  private drafts: Record<string, { message: string; percent: number }> = {};

  draftOf(p: Project) {
    return (this.drafts[p.id] ??= { message: '', percent: p.percentComplete });
  }
  setMessage(p: Project, value: string): void { this.draftOf(p).message = value; }
  setPercent(p: Project, value: number): void { this.draftOf(p).percent = Number(value); }

  post(p: Project): void {
    const d = this.draftOf(p);
    let problem = '';
    if (!d.message.trim()) problem = 'Write a short update first.';
    else if (!(d.percent >= p.percentComplete && d.percent <= 100)) problem = `Percent must be between ${p.percentComplete} and 100.`;
    this.errors.update((e) => ({ ...e, [p.id]: problem }));
    if (problem) return;

    this.projects.postUpdate(p.id, this.auth.user()?.email ?? '', d.message.trim(), d.percent);
    delete this.drafts[p.id];
  }
}
