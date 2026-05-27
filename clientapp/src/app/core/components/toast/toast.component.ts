import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../services/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <div *ngFor="let t of toasts$ | async"
           class="pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border bg-white/95 backdrop-blur-sm animate-in slide-in-from-right duration-300 relative overflow-hidden transition-all duration-300 hover:translate-y-[-2px] hover:shadow-xl"
           [ngClass]="{
             'border-emerald-100 shadow-emerald-50/50': t.type === 'success',
             'border-rose-100 shadow-rose-50/50': t.type === 'error',
             'border-amber-100 shadow-amber-50/50': t.type === 'warning',
             'border-blue-100 shadow-blue-50/50': t.type === 'info'
           }">
        
        <!-- Type Border Accent Bar -->
        <div class="absolute left-0 top-0 bottom-0 w-1"
             [ngClass]="{
               'bg-emerald-500': t.type === 'success',
               'bg-rose-500': t.type === 'error',
               'bg-amber-500': t.type === 'warning',
               'bg-blue-500': t.type === 'info'
             }"></div>

        <!-- Left Icon -->
        <div class="shrink-0 rounded-lg p-1.5"
             [ngClass]="{
               'bg-emerald-50 text-emerald-600': t.type === 'success',
               'bg-rose-50 text-rose-600': t.type === 'error',
               'bg-amber-50 text-amber-600': t.type === 'warning',
               'bg-blue-50 text-blue-600': t.type === 'info'
             }">
          <!-- Success Checkmark -->
          <svg *ngIf="t.type === 'success'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
          <!-- Error Cross / Triangle -->
          <svg *ngIf="t.type === 'error'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <!-- Warning Circle -->
          <svg *ngIf="t.type === 'warning'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <!-- Info Circle -->
          <svg *ngIf="t.type === 'info'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <!-- Content -->
        <div class="flex-grow min-w-0 pr-4">
          <h4 class="font-bold text-slate-800 text-sm leading-tight mb-0.5">{{ t.title }}</h4>
          <p class="text-xs text-slate-500 leading-normal">{{ t.message }}</p>
        </div>

        <!-- Dismiss Button -->
        <button (click)="remove(t.id)" 
                class="shrink-0 text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-50 transition-colors pointer-events-auto">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

      </div>
    </div>
  `
})
export class ToastContainerComponent implements OnInit {
  toasts$: Observable<Toast[]>;

  constructor(private toastService: ToastService) {
    this.toasts$ = this.toastService.toasts;
  }

  ngOnInit(): void {}

  remove(id: string) {
    this.toastService.remove(id);
  }
}
