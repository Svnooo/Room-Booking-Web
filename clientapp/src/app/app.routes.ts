import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { BookingList } from './features/booking/pages/booking-list/booking-list';
import { BookingFormComponent } from './features/booking/pages/booking-form/booking-form';
import { ApprovalPageComponent } from './features/admin/pages/approval-page/approval-page';
import { LoginComponent } from './features/auth/pages/login/login';
import { authGuard } from './core/guards/auth.guard';
import { RoomPageComponent } from './features/admin/pages/room-page/room-page';




export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: '',
        component: MainLayoutComponent,
        children: [
            { path: '', component: BookingList },
            { path: 'create', component: BookingFormComponent },
            { path: 'admin', component: ApprovalPageComponent },
            { path: 'admin', component: ApprovalPageComponent, canActivate: [authGuard] },
            { path: 'rooms', component: RoomPageComponent, canActivate: [authGuard] }
        ]
    }
];