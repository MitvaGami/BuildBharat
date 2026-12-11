import { Component } from '@angular/core';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';

@Component({
  selector: 'app-contractor-profile',
  standalone: true,
  imports: [SubNavComponent],
  templateUrl: './contractor-profile.component.html',
  styleUrl: './contractor-profile.component.css'
})
export class ContractorProfileComponent {
}
