import { FormsModule } from '@angular/forms';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../../booking/services/booking.service';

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
    private cdr: ChangeDetectorRef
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

        this.errorMessage = 'Failed to load bookings';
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

    this.bookingService.approveBooking(id).subscribe({
      next: () => {
        this.updateLocal(id, 'APPROVED');
        this.isActionLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Failed to approve';
        this.isActionLoading = false;
      }
    });
  }

  // 🔥 REJECT
  reject(id: number) {
    if (this.isActionLoading) return;

    this.isActionLoading = true;

    this.bookingService.rejectBooking(id).subscribe({
      next: () => {
        this.updateLocal(id, 'REJECTED');
        this.isActionLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Failed to reject';
        this.isActionLoading = false;
      }
    });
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