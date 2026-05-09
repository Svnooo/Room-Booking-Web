import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../../services/room.service';

@Component({
  selector: 'app-room-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './room-page.html'
})
export class RoomPageComponent implements OnInit {

  rooms: any[] = [];

  form = {
    name: '',
    location: '',
    capacity: 0
  };

  constructor(
    private roomService: RoomService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms() {
    this.roomService.getRooms().subscribe({
      next: (res) => {
        console.log('ROOM RESPONSE:', res);
        this.rooms = res;

        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('Gagal mengambil data ruangan:', err);
      }
    });
  }

  submit() {
    this.roomService.createRoom(this.form).subscribe({
      next: () => {
        alert('Room created successfully! ✅');
        this.form = { name: '', location: '', capacity: 0 };
        this.loadRooms();
      },
      error: (err) => console.error('Gagal membuat ruangan:', err)
    });
  }
}