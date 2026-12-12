import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ConfirmDialog, ConfirmDialogData } from '../shared/confirm-dialog/confirm-dialog';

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
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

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
  
  async deleteUser(user: User): Promise<void> {
    const dialogRef = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Delete user',
        message: `Delete ${user.firstname} ${user.lastname}? This cannot be undone.`,
        confirmLabel: 'Delete',
      },
    });

    const confirmed = await firstValueFrom(dialogRef.afterClosed());
    if (!confirmed) {
      return;
    }

    try {
      await this.userService.delete(user.id);
      this.snackBar.open('User deleted', 'OK', { duration: 3000 });
      this.router.navigateByUrl('/users');
    } catch (error) {
      const message = error instanceof HttpErrorResponse ? error.error?.message : undefined;
      this.errorMessage.set(typeof message === 'string' ? message : 'Could not delete this user.');
    }
  }

  roleIn(association: Association): string {
    const userId = Number(this.id());
    return association.members.find((member) => member.id === userId)?.role || 'Member';
  }
}