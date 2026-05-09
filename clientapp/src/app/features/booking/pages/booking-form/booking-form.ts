import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './booking-form.html'
})
export class BookingFormComponent implements OnInit {

  form = {
    roomId: '',
    startTime: '',
    endTime: '',
    purpose: ''
  };

  rooms: any[] = [];
  isSubmitting = false;
  errorMessage = '';
  userEmail = '';

  constructor(
    private bookingService: BookingService,
    private http: HttpClient,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.userEmail = this.authService.getUserEmail() || 'User';
    this.loadRooms();
  }

  loadRooms() {
    this.http.get<any[]>('http://localhost:9000/api/rooms')
      .subscribe({
        next: res => this.rooms = res,
        error: () => this.errorMessage = 'Failed to load rooms'
      });
  }

  validate(): boolean {
    if (!this.form.roomId || !this.form.startTime || !this.form.endTime) {
      this.errorMessage = 'Please fill all required fields';
      return false;
    }

    const start = new Date(this.form.startTime);
    const end = new Date(this.form.endTime);

    if (end <= start) {
      this.errorMessage = 'End time must be after start time';
      return false;
    }
    if (this.form.endTime <= this.form.startTime) {
      this.errorMessage = 'End time must be after start time';
      return false;
    }

    this.errorMessage = '';
    return true;
  }

  submit() {
    if (!this.validate()) return;

    this.isSubmitting = true;

    const payload = {
      roomId: Number(this.form.roomId),
      startTime: this.form.startTime,
      endTime: this.form.endTime,
      purpose: this.form.purpose
    };

    this.bookingService.createBooking(payload).subscribe({
      next: () => {
        alert('Booking success');
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage =
          err?.error?.message || 'Failed to create booking';
        this.isSubmitting = false;
      }
    });
  }
}