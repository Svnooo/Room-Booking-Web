import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common'; 
import { AuthService } from '../../features/auth/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterModule, CommonModule], 
  templateUrl: './main-layout.html'
})
export class MainLayoutComponent {

  userEmail = '';

  constructor(
    public authService: AuthService,
    public router: Router 
  ) {
    this.userEmail = this.authService.getUserEmail() || 'User';
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}