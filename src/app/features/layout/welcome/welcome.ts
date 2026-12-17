import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// the first page inside Home: a welcome message with links to the trips pages
@Component({
  imports: [RouterLink],
  selector: 'app-welcome',
  styleUrl: './welcome.css',
  templateUrl: './welcome.html',
})
export class Welcome {}
