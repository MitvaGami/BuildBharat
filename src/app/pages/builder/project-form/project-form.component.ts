import { Component } from '@angular/core';
import { inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [FormsModule, RouterLink, SubNavComponent],
  templateUrl: './project-form.component.html',
  styleUrl: './project-form.component.css'
})
export class ProjectFormComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private projects = inject(ProjectService);

  id = this.route.snapshot.paramMap.get('id');
  error = signal('');
  form = {
    name: '',
    location: '',
    area: null as number | null,
    totalFlats: null as number | null,
    quotation: null as number | null,
    description: ''
  };

  constructor() {
    if (!this.id) return;
    const p = this.projects.byId(this.id);
    // only the owner can edit, and only while the project is open
    if (!p || p.builderEmail !== this.auth.user()?.email || p.status !== 'OPEN') {
      this.router.navigateByUrl('/builder/projects');
      return;
    }
    this.form = {
      name: p.name, location: p.location, area: p.area,
      totalFlats: p.totalFlats, quotation: p.quotation, description: p.description
    };
  }

  submit(): void {
    const f = this.form;
    if (!f.name.trim() || !f.location.trim()) {
      this.error.set('Please enter the project name and location.');
      return;
    }
    if (!(Number(f.area) > 0) || !(Number(f.totalFlats) > 0) || !(Number(f.quotation) > 0)) {
      this.error.set('Area, total flats and quotation must be greater than zero.');
      return;
    }
    const data = {
      name: f.name.trim(), location: f.location.trim(), area: Number(f.area),
      totalFlats: Number(f.totalFlats), quotation: Number(f.quotation), description: f.description.trim()
    };
    if (this.id) {
      this.projects.edit(this.id, data);
    } else {
      this.projects.add(this.auth.user()?.email ?? '', data);
    }
    this.router.navigateByUrl('/builder/projects');
  }
}
