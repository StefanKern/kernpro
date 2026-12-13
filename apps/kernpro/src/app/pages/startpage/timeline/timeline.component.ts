import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TimelineintersectionDirective } from './timelineintersection.directive';
import { TimelineDataService } from '../../../services/timeline-data.service';

@Component({
  selector: 'core-timeline',
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.scss'],
  imports: [MatIcon, TimelineintersectionDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class TimelineComponent {
  private readonly timelineDataService = inject(TimelineDataService);

  readonly items = this.timelineDataService.items;
}
