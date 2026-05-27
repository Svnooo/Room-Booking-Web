import { Component, OnInit, ElementRef, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BookingService, Booking } from '../../services/booking.service';
import { AuthService } from '../../../auth/services/auth.service';
import { AssignmentProjectService } from '../../services/assignment-project.service';
import { AssignmentProject } from '../../services/assignment-project.model';
import { ToastService } from '../../../../core/services/toast.service';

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

  // Distributed Architecture Integration State
  projects: AssignmentProject[] = [];
  filteredProjects: AssignmentProject[] = [];
  selectedProject: AssignmentProject | null = null;
  isLoadingProjects = false;
  projectFetchError = false;
  searchTerm = '';
  isDropdownOpen = false;
  assignmentServiceStatus: 'connected' | 'error' | 'loading' = 'loading';
  assignmentServiceErrorMessage = '';

  constructor(
    private bookingService: BookingService,
    private http: HttpClient,
    private authService: AuthService,
    private assignmentProjectService: AssignmentProjectService,
    private elementRef: ElementRef,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.userEmail = this.authService.getUserEmail() || 'User';
    this.loadRooms();
    this.loadExternalProjects();
  }

  loadRooms() {
    this.http.get<any[]>('http://localhost:9000/api/rooms')
      .subscribe({
        next: res => this.rooms = res,
        error: () => this.errorMessage = 'Failed to load rooms'
      });
  }

  loadExternalProjects() {
    this.isLoadingProjects = true;
    this.assignmentServiceStatus = 'loading';
    this.projectFetchError = false;
    this.assignmentServiceErrorMessage = '';

    this.assignmentProjectService.getExternalProjects().subscribe({
      next: (res) => {
        this.projects = res;
        this.filteredProjects = res;
        this.isLoadingProjects = false;
        this.projectFetchError = false;
        this.assignmentServiceStatus = 'connected';
      },
      error: (err) => {
        console.error('Failed to connect to external Assignment Service:', err);
        this.isLoadingProjects = false;
        this.projectFetchError = true;
        this.assignmentServiceStatus = 'error';
        this.assignmentServiceErrorMessage = err.message || 'Assignment Service is currently offline.';
      }
    });
  }

  filterProjects() {
    this.isDropdownOpen = true;
    if (!this.searchTerm.trim()) {
      this.filteredProjects = this.projects;
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredProjects = this.projects.filter(p => 
        p.name.toLowerCase().includes(term) || 
        (p.pdfName && p.pdfName.toLowerCase().includes(term))
      );
    }
  }

  selectProject(project: AssignmentProject) {
    this.selectedProject = project;
    this.searchTerm = project.name;
    this.isDropdownOpen = false;
  }

  clearSelection() {
    this.selectedProject = null;
    this.searchTerm = '';
    this.filteredProjects = this.projects;
  }

  toggleDropdown() {
    if (this.assignmentServiceStatus !== 'connected') return;
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      this.filterProjects();
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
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
      next: (res: Booking) => {
        let msg = 'Booking created successfully!';
        if (this.selectedProject) {
          if (res && res.id) {
            localStorage.setItem(`booking_project_${res.id}`, JSON.stringify(this.selectedProject));
          }
          msg = `Booking successfully created and linked with Assignment Project: ${this.selectedProject.name}`;
          console.log('Successfully linked booking with project frontend state:', this.selectedProject);
        }
        this.toastService.success('Booking Successful', msg);
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error(err);
        let customMsg = 'Failed to create booking. Please check your network connection.';
        if (err.status === 400) {
          customMsg = err.error?.message || 'Validation failed: Please ensure all required fields are correctly completed.';
        } else if (err.status === 409) {
          customMsg = err.error?.message || 'Room conflict: The selected meeting room is already reserved for this time slot.';
        } else if (err.status === 403 || err.status === 401) {
          customMsg = 'Access Denied: You are not authorized or your session has expired. Please log in again.';
        } else if (err.error && err.error.message) {
          customMsg = err.error.message;
        } else if (err.message) {
          customMsg = err.message;
        }
        this.errorMessage = customMsg;
        this.toastService.error('Booking Failed', customMsg);
        this.isSubmitting = false;
      }
    });
  }
}