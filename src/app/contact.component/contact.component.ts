import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  name = '';
  email = '';
  messageText = '';
  sent = false;

  constructor(private router: Router) {}

  send() {
    if (!this.name.trim() || !this.messageText.trim()) {
      return;
    }
    this.sent = true;
    this.name = '';
    this.email = '';
    this.messageText = '';
  }

  gotoHome() {
    this.router.navigate(['/home']);
  }
}
