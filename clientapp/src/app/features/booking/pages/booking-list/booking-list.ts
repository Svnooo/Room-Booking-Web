import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BookingService, Booking } from '../../services/booking.service';
import { Observable, catchError, of } from 'rxjs';

@Component({
  selector: 'app-booking-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './booking-list.html'
})
export class BookingList {

  bookings$: Observable<Booking[]> = of([]);
  errorMessage = '';

  constructor(private bookingService: BookingService) {
    this.load();
  }

  load() {
    this.bookings$ = this.bookingService.getBookings().pipe(
      catchError(err => {
        console.error(err);
        this.errorMessage = 'Failed to load bookings';
        return of([]);
      })
    );
  }

  cancel(id: number) {
    if (!confirm('Cancel this booking?')) return;

    this.bookingService.cancelBooking(id).subscribe({
      next: () => this.load(),
      error: err => console.error(err)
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
      next: () => this.load(),
      error: err => console.error(err)
    });
  }

  trackById(index: number, item: Booking) {
    return item.id;
  }

}