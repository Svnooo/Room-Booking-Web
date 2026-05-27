import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BookingService, Booking } from '../../services/booking.service';
import { Observable, catchError, of } from 'rxjs';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-booking-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './booking-list.html'
})
export class BookingList {

  bookings$: Observable<Booking[]> = of([]);
  errorMessage = '';

  constructor(
    private bookingService: BookingService,
    private toastService: ToastService
  ) {
    this.load();
  }

  load() {
    this.bookings$ = this.bookingService.getBookings().pipe(
      catchError(err => {
        console.error(err);
        let errorMsg = 'Failed to load bookings. Please check your network connection.';
        if (err.status === 403 || err.status === 401) {
          errorMsg = 'Session Expired: You are unauthorized to access reservations. Please sign in.';
        } else if (err.status >= 500) {
          errorMsg = 'Internal Server Error (500) from backend server. Please verify database status.';
        } else if (err.error && err.error.message) {
          errorMsg = err.error.message;
        } else if (err.message) {
          errorMsg = err.message;
        }
        this.errorMessage = errorMsg;
        return of([]);
      })
    );
  }

  getLinkedProject(bookingId: number): any {
    const data = localStorage.getItem(`booking_project_${bookingId}`);
    return data ? JSON.parse(data) : null;
  }

  cancel(id: number) {
    if (!confirm('Cancel this booking?')) return;

    this.bookingService.cancelBooking(id).subscribe({
      next: () => {
        this.load();
        this.toastService.success('Success', 'Booking was successfully cancelled.');
      },
      error: err => {
        console.error(err);
        let errorMsg = 'Failed to cancel booking. Please try again.';
        if (err.status === 403 || err.status === 401) {
          errorMsg = 'Session Expired: Unauthorized to cancel this booking.';
        } else if (err.error && err.error.message) {
          errorMsg = err.error.message;
        }
        this.toastService.error('Cancellation Failed', errorMsg);
      }
    });
  }

  edit(b: Booking) {
    const newPurpose = prompt('Edit purpose:', b.purpose);
    if (!newPurpose) return;

    const payload = {
      roomId: b.roomId,
      startTime: b.startTime,
      endTime: b.endTime,
      purpose: newPurpose
    };

    this.bookingService.updateBooking(b.id, payload).subscribe({
      next: () => {
        this.load();
        this.toastService.success('Success', 'Booking purpose was successfully updated.');
      },
      error: err => {
        console.error(err);
        let errorMsg = 'Failed to update booking.';
        if (err.status === 400) {
          errorMsg = err.error?.message || 'Invalid booking details provided.';
        } else if (err.error && err.error.message) {
          errorMsg = err.error.message;
        }
        this.toastService.error('Update Failed', errorMsg);
      }
    });
  }

  trackById(index: number, item: Booking) {
    return item.id;
  }

}