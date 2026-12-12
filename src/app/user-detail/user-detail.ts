import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { User } from '../models/user';
import { Association } from '../models/association';
import { UserService } from '../services/user';
import { AssociationService } from '../services/association';

@Component({
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
  ],
  selector: 'app-user-detail',
  styleUrl: './user-detail.scss',
  templateUrl: './user-detail.html',
})
export class UserDetail implements OnInit {
  private readonly userService = inject(UserService);
  private readonly associationService = inject(AssociationService);

  readonly id = input.required<string>();

  readonly user = signal<User | null>(null);
  readonly associations = signal<Association[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  async ngOnInit(): Promise<void> {
    const userId = Number(this.id());
    try {
      const [user, associations] = await Promise.all([
        this.userService.getById(userId),
        this.associationService.getByMember(userId),
      ]);
      this.user.set(user);
      this.associations.set(associations);
    } catch {
      this.errorMessage.set(`User #${this.id()} could not be found.`);
    } finally {
      this.loading.set(false);
    }
  }

  roleIn(association: Association): string {
    const userId = Number(this.id());
    return association.members.find((member) => member.id === userId)?.role || 'Member';
  }
}