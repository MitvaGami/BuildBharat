
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'inrShort',
  standalone: true
})
export class InrShortPipe implements PipeTransform {

  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) {
      return '-';
    }

    if (value >= 1e7) {
      return `₹${(value / 1e7).toFixed(1)} Cr`;
    }

    if (value >= 1e5) {
      return `₹${(value / 1e5).toFixed(1)} L`;
    }

    return '₹' + value.toLocaleString('en-IN');
  }
}
