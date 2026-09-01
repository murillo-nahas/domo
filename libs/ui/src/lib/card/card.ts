import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type CardVariant = 'default' | 'muted';

@Component({
  selector: 'domo-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card.html',
  styleUrl: './card.scss',
  host: {
    '[attr.data-variant]': 'variant()',
  },
})
export class Card {
  readonly title = input<string>();
  readonly variant = input<CardVariant>('default');
}
