import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';
import { Association, Minute } from '../models/association';
import { AssociationService } from '../services/association';
import { ConfirmDialog, ConfirmDialogData } from '../shared/confirm-dialog/confirm-dialog';

@Component({
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
  ],
  selector: 'app-association-detail',
  styleUrl: './association-detail.scss',
  templateUrl: './association-detail.html',
})
export class AssociationDetail implements OnInit {
  private readonly associationService = inject(AssociationService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  readonly association = signal<Association | null>(null);
  readonly minutes = signal<Minute[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  readonly memberColumns = ['name', 'firstname', 'age', 'role'];

  readonly sortedMembers = computed(() =>
    [...(this.association()?.members ?? [])].sort(
      (a, b) => Number(!a.role) - Number(!b.role) || a.name.localeCompare(b.name),
    ),
  );

  async ngOnInit(): Promise<void> {
    const associationId = Number(this.id());
    try {
      const [association, minutes] = await Promise.all([
        this.associationService.getById(associationId),
        this.associationService.getMinutes(associationId),
      ]);
      this.association.set(association);
      this.minutes.set(minutes);
    } catch {
      this.errorMessage.set(`Association #${this.id()} could not be found.`);
    } finally {
      this.loading.set(false);
    }
  }

  async deleteAssociation(association: Association): Promise<void> {
    const dialogRef = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Delete association',
        message: `Delete "${association.name}"? This cannot be undone.`,
        confirmLabel: 'Delete',
      },
    });

    if (!(await firstValueFrom(dialogRef.afterClosed()))) {
      return;
    }

    try {
      await this.associationService.delete(association.id);
      this.snackBar.open('Association deleted', 'OK', { duration: 3000 });
      this.router.navigateByUrl('/associations');
    } catch {
      this.errorMessage.set(
        'Could not delete this association. Remove its roles and minutes first.',
      );
    }
  }
}