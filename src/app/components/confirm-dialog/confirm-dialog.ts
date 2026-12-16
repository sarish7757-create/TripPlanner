import { Component, input, output } from '@angular/core';

// "Are you sure?" popup with Cancel / Confirm.
// It does not delete anything and does not know what it is asking about -
// the parent decides when to show it (@if) and what to do with the answer.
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
