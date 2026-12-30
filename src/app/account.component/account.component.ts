import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { apiErrorMessage } from '../services/api.config';

@Component({
  selector: 'app-account',
  standalone: true,
  templateUrl: './account.component.html',
  styleUrl: './account.component.css',
})
export class AccountComponent implements OnInit {
  denied = false;
  error = '';

  constructor(public auth: AuthService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.denied = this.route.snapshot.queryParamMap.get('denied') === 'yes';

    // GET /auth/me: ask the API who we are, using our token.
    this.auth.loadMe().subscribe({
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not load your account.');
      },
    });
  }
}
