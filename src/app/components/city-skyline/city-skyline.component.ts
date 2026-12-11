import { Component } from '@angular/core';
import { SCAFFOLD_H, SITE, buildSkyline, craneLattice, scaffoldGrid } from './skyline-data';

@Component({
  selector: 'app-city-skyline',
  standalone: true,
  templateUrl: './city-skyline.component.html',
  styleUrl: './city-skyline.component.css'
})
export class CitySkylineComponent {
  towers = buildSkyline();
  crane = craneLattice();
  scaffold = scaffoldGrid();
  scaffoldHeight = SCAFFOLD_H;
  site = SITE;
}
