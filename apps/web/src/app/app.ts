import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'domo-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
