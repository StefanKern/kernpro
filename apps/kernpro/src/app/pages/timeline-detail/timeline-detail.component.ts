import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { TimelineDataService } from '../../services/timeline-data.service';

@Component({
  selector: 'core-timeline-detail',
  templateUrl: './timeline-detail.component.html',
  styleUrl: './timeline-detail.component.scss',
  imports: [MatIconModule],
})
export class TimelineDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dataService = inject(TimelineDataService);

  item = this.dataService.getItem(this.route.snapshot.paramMap.get('id'));

  get transitionName(): string | null {
    return this.item ? `timeline-logo-${this.item.id}` : null;
  }

  goBack() {
    if (history.length > 1) {
      this.router.navigate(['/'], { state: { scrollTo: 'Timeline' } });
    } else {
      this.router.navigate(['/']);
    }
  }
}
