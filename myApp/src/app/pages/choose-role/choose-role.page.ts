import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { RoleService } from '../../core/services/role.service';

@Component({
  selector: 'app-choose-role',
  templateUrl: './choose-role.page.html',
  styleUrls: ['./choose-role.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ChooseRolePage {
  constructor(
    private router: Router,
    private roleService: RoleService
  ) {}

  selectRole(role: string) {
    // Save role using RoleService
    this.roleService.setRole(role);
    
    if (role === 'customer') {
      this.router.navigate(['/customer-dashboard']);
    } else if (role === 'haulmate') {
      this.router.navigate(['/haulmate-dashboard']);
    }
  }
}
