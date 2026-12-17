import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-confirm-dialog',
  styleUrl: './confirm-dialog.css',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  // not required - if the parent does not pass a message, this one is shown
  message = input('Are you sure?');

  // tell the parent which button was clicked
  confirmed = output<void>();
  cancelled = output<void>();
}
