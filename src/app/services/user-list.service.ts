import { Injectable } from '@angular/core';

export interface KnownUser {
  email: string;
  lastLogin: string;
}

const USERS_KEY = 'nova_pc_users';

@Injectable({
  providedIn: 'root',
})
export class UserListService {
  remember(email: string) {
    const list: KnownUser[] = [{ email: email, lastLogin: new Date().toISOString() }];
    const users = this.getUsers();
    for (let i = 0; i < users.length; i++) {
      if (users[i].email.toLowerCase() !== email.toLowerCase()) {
        list.push(users[i]);
      }
    }
    this.save(USERS_KEY, list);
  }

  getUsers(): KnownUser[] {
    return this.read(USERS_KEY);
  }

  deleteUser(email: string) {
    const listsWithEmails = [USERS_KEY, 'nova_offline_users', 'nova_pc_saved_logins'];
    for (let i = 0; i < listsWithEmails.length; i++) {
      const list = this.read(listsWithEmails[i]);
      const remaining: any[] = [];
      for (let j = 0; j < list.length; j++) {
        if (list[j].email.toLowerCase() !== email.toLowerCase()) {
          remaining.push(list[j]);
        }
      }
      this.save(listsWithEmails[i], remaining);
    }
    try {
      localStorage.removeItem('nova_pc_cart_' + email.toLowerCase());
    } catch {}
  }

  private read(key: string): any[] {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        const list = JSON.parse(saved);
        if (Array.isArray(list)) {
          return list;
        }
      }
    } catch {}
    return [];
  }

  private save(key: string, list: any[]) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
  }
}
