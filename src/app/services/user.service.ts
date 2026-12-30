import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { UserInfo } from '../models/api.model';

/** For the Admin page. The API refuses everybody else. */
@Injectable({
  providedIn: 'root',
})
export class UserService {
  private url = API_BASE + '/users';

  constructor(private http: HttpClient) {}

  /** GET /api/users */
  getUsers(): Observable<UserInfo[]> {
    return this.http.get<UserInfo[]>(this.url);
  }

  /** DELETE /api/users/{id} */
  deleteUser(id: number): Observable<unknown> {
    return this.http.delete(this.url + '/' + id);
  }
}
