import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AppNotification {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications$ = new BehaviorSubject<AppNotification[]>([]);
  notifications = this.notifications$.asObservable();
  private counter = 0;

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') {
    const id = this.counter++;
    const current = this.notifications$.value;
    
    this.notifications$.next([...current, { id, type, message }]);

    // --- INTELIGENTNE ZNIKANIE ---
    // Błędy (error) wiszą, dopóki użytkownik ich nie zamknie.
    // Sukcesy (success/info) znikają same po 4 sekundach.
    // if (type !== 'error') {
    //   setTimeout(() => {
    //     this.remove(id);
    //   }, 4000); 
    // }
  }

  remove(id: number) {
    const current = this.notifications$.value;
    this.notifications$.next(current.filter(n => n.id !== id));
  }
}