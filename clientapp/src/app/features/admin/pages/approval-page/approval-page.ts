import { FormsModule } from '@angular/forms';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../../booking/services/booking.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-approval-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './approval-page.html'
})
export class ApprovalPageComponent implements OnInit {

  bookings: any[] = [];
  filteredBookings: any[] = [];

  isLoading = false;
  isActionLoading = false;
  errorMessage = '';

  filterStatus: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' = 'ALL';

  constructor(
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  // 🔥 LOAD DATA (robust)
  load() {
    this.isLoading = true;
    this.errorMessage = '';

    this.bookingService.getBookings().subscribe({
      next: (res: any[]) => {
        console.log('DATA:', res);

        this.bookings = Array.isArray(res) ? res : [];
        this.applyFilter();

        this.isLoading = false;

        this.cdr.detectChanges(); // 🔥 memastikan UI update
      },
      error: (err) => {
        console.error(err);
        let errorMsg = 'Failed to load bookings. Please verify your connection.';
        if (err.status === 403 || err.status === 401) {
          errorMsg = 'Session Expired: You are unauthorized to view booking approvals. Please log in as an administrator.';
        } else if (err.status >= 500) {
          errorMsg = 'Internal Server Error (500) from backend. Please check database status.';
        } else if (err.error && err.error.message) {
          errorMsg = err.error.message;
        } else if (err.message) {
          errorMsg = err.message;
        }
        this.errorMessage = errorMsg;
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // 🔥 FILTER
  applyFilter() {
    if (this.filterStatus === 'ALL') {
      this.filteredBookings = [...this.bookings];
    } else {
      this.filteredBookings = this.bookings.filter(
        b => b?.status === this.filterStatus
      );
    }
  }

  // 🔥 APPROVE
  approve(id: number) {
    if (this.isActionLoading) return;

    this.isActionLoading = true;
    this.errorMessage = '';

    this.bookingService.approveBooking(id).subscribe({
      next: () => {
        this.updateLocal(id, 'APPROVED');
        this.isActionLoading = false;
        this.toastService.success('Booking Approved', 'The booking request has been successfully approved.');
      },
      error: (err) => {
        console.error(err);
        let errorMsg = 'Failed to approve booking. Please verify your connection.';
        if (err.status === 403 || err.status === 401) {
          errorMsg = 'Session Expired: You are unauthorized to approve reservations. Please log in as an administrator.';
        } else if (err.error && err.error.message) {
          errorMsg = err.error.message;
        } else if (err.message) {
          errorMsg = err.message;
        }
        this.errorMessage = errorMsg;
        this.isActionLoading = false;
        this.toastService.error('Action Failed', errorMsg);
      }
    });
  }

  // 🔥 REJECT
  reject(id: number) {
    if (this.isActionLoading) return;

    this.isActionLoading = true;
    this.errorMessage = '';

    this.bookingService.rejectBooking(id).subscribe({
      next: () => {
        this.updateLocal(id, 'REJECTED');
        this.isActionLoading = false;
        this.toastService.success('Booking Rejected', 'The booking request has been rejected.');
      },
      error: (err) => {
        console.error(err);
        let errorMsg = 'Failed to reject booking. Please verify your connection.';
        if (err.status === 403 || err.status === 401) {
          errorMsg = 'Session Expired: You are unauthorized to reject reservations. Please log in as an administrator.';
        } else if (err.error && err.error.message) {
          errorMsg = err.error.message;
        } else if (err.message) {
          errorMsg = err.message;
        }
        this.errorMessage = errorMsg;
        this.isActionLoading = false;
        this.toastService.error('Action Failed', errorMsg);
      }
    });
  }

  getLinkedProject(bookingId: number): any {
    const data = localStorage.getItem(`booking_project_${bookingId}`);
    return data ? JSON.parse(data) : null;
  }

  // 🔥 UPDATE LOCAL (tanpa reload)
  updateLocal(id: number, status: string) {
    this.bookings = this.bookings.map(b =>
      b.id === id ? { ...b, status } : b
    );

    this.applyFilter();
  }

  // 🔥 PERFORMANCE
  trackById(index: number, item: any) {
    return item.id;
  }
}