import { Component } from '@angular/core';
import { AsyncPipe, NgIf } from '@angular/common';
import { LoadingService } from '../../services/loading.service';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [NgIf, AsyncPipe],
  template: `
    <div *ngIf="loadingService.isLoading$ | async"
         class="fixed inset-0 bg-black/50 z-[9999] flex justify-center items-center">

      <div class="w-16 h-16 border-8 border-gray-200 border-t-[#0da100] rounded-full animate-spin"></div>

    </div>
  `,
  styles: []
})
export class SpinnerComponent {
  constructor(public loadingService: LoadingService) {}
}
