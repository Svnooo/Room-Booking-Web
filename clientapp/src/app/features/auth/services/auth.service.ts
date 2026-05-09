import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

    private baseUrl = 'http://localhost:9000/api/auth';

    constructor(private http: HttpClient) { }

    login(data: { email: string; password: string }) {
        return this.http.post<any>(`${this.baseUrl}/login`, data).pipe(
            tap(res => {
                localStorage.setItem('token', res.token);
                localStorage.setItem('role', res.role);
                localStorage.setItem('email', res.email); // 🔥 tambah ini
            })
        );
    }

    getUserEmail() {
        return localStorage.getItem('email');
    }
    getRole() {
        return localStorage.getItem('role');
    }

    isAdmin() {
        return this.getRole() === 'ADMIN';
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
    }

    getToken() {
        return localStorage.getItem('token');
    }

    isLoggedIn() {
        return !!this.getToken();
    }
}