import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notification.service';
import { Observable } from 'rxjs'; 

@Component({
  selector: 'app-notification-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      
      <div *ngFor="let note of (notifications$ | async) || []" 
           class="pointer-events-auto transform transition-all duration-300 animate-slide-in shadow-2xl border-l-4 p-4 rounded-sm bg-[#1c1c1c] text-gray-200 font-mono text-sm relative overflow-hidden border border-gray-700"
           [ngClass]="{
             'border-l-green-500': note.type === 'success',
             'border-l-red-600': note.type === 'error',
             'border-l-yellow-500': note.type === 'warning',
             'border-l-blue-500': note.type === 'info'
           }">

        <div class="absolute inset-0 opacity-5 pointer-events-none"
             [ngClass]="{
               'bg-green-500': note.type === 'success',
               'bg-red-600': note.type === 'error',
               'bg-yellow-500': note.type === 'warning',
               'bg-blue-500': note.type === 'info'
             }"></div>

        <div class="relative flex items-start gap-3">
          <span class="text-xl mt-[-2px]">
            <ng-container *ngIf="note.type === 'success'">🟢</ng-container>
            <ng-container *ngIf="note.type === 'error'">☢️</ng-container>
            <ng-container *ngIf="note.type === 'warning'">⚠️</ng-container>
            <ng-container *ngIf="note.type === 'info'">📡</ng-container>
          </span>

          <div class="flex-1">
            <h4 class="font-bold uppercase text-[10px] opacity-60 mb-1 tracking-widest text-gray-400">
              {{ note.type === 'error' ? 'SYSTEM ALERT' : 'PDA LOG' }}
            </h4>
            <p class="leading-snug">{{ note.message }}</p>
          </div>

          <button (click)="close(note.id)" class="text-gray-500 hover:text-white transition">✕</button>
        </div>
      </div>

    </div>
  `,
  styles: [`
    @keyframes slide-in {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .animate-slide-in {
      animation: slide-in 0.3s ease-out forwards;
    }
  `]
})
export class NotificationToastComponent {
  notifications$;

  constructor(private service: NotificationService) {
    this.notifications$ = this.service.notifications;
  }

  close(id: number) {
    this.service.remove(id);
  }
}