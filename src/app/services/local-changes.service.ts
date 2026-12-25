import { Injectable } from '@angular/core';

interface Changes {
  saved: any[];
  deletedIds: number[];
}

export const FIRST_LOCAL_ID = 1000;

/**
 * DummyJSON answers "OK" when we add, edit or delete, but it does not keep the change.
 * So we remember the changes in this browser and put them on top of the API's list.
 */
@Injectable({
  providedIn: 'root',
})
export class LocalChangesService {
  apply(key: string, apiList: any[]): any[] {
    const changes = this.read(key);
    const result: any[] = [];

    for (let i = 0; i < apiList.length; i++) {
      if (changes.deletedIds.includes(apiList[i].id)) {
        continue;
      }
      let item = apiList[i];
      for (let j = 0; j < changes.saved.length; j++) {
        if (changes.saved[j].id === item.id) {
          item = changes.saved[j];
        }
      }
      result.push(item);
    }

    for (let i = 0; i < changes.saved.length; i++) {
      if (changes.saved[i].id >= FIRST_LOCAL_ID) {
        result.push(changes.saved[i]);
      }
    }
    return result;
  }

  saveItem(key: string, item: any) {
    const changes = this.read(key);
    let found = false;
    for (let i = 0; i < changes.saved.length; i++) {
      if (changes.saved[i].id === item.id) {
        changes.saved[i] = item;
        found = true;
      }
    }
    if (!found) {
      changes.saved.push(item);
    }
    this.write(key, changes);
  }

  deleteItem(key: string, id: number) {
    const changes = this.read(key);
    const remaining: any[] = [];
    for (let i = 0; i < changes.saved.length; i++) {
      if (changes.saved[i].id !== id) {
        remaining.push(changes.saved[i]);
      }
    }
    changes.saved = remaining;
    changes.deletedIds.push(id);
    this.write(key, changes);
  }

  nextId(key: string): number {
    const changes = this.read(key);
    let next = FIRST_LOCAL_ID;
    for (let i = 0; i < changes.saved.length; i++) {
      if (changes.saved[i].id >= next) {
        next = changes.saved[i].id + 1;
      }
    }
    for (let i = 0; i < changes.deletedIds.length; i++) {
      if (changes.deletedIds[i] >= next) {
        next = changes.deletedIds[i] + 1;
      }
    }
    return next;
  }

  private read(key: string): Changes {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch {}
    return { saved: [], deletedIds: [] };
  }

  private write(key: string, changes: Changes) {
    try {
      localStorage.setItem(key, JSON.stringify(changes));
    } catch {}
  }
}
