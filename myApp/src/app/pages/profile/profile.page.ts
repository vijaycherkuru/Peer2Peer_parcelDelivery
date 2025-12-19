import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Location } from '@angular/common';
import { UserService, UserProfile } from '../../core/services/user.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ProfilePage implements OnInit {
  userProfile: UserProfile | null = null;

  constructor(
    private userService: UserService,
    private location: Location
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    this.userProfile = this.userService.getStoredProfile();
  }

  goBack() {
    this.location.back();
  }
}
