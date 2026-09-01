import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'domo-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input.html',
  styleUrl: './input.scss',
})
export class Input {
  readonly label = input<string>();
  readonly type = input<'text' | 'email' | 'password'>('text');
  readonly placeholder = input('');
  readonly disabled = input(false);
  readonly autocomplete = input<string>();
}
