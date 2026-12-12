import { AfterViewInit, Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Association } from '../models/association';
import { AssociationService } from '../services/association';

@Component({
  imports: [
    MatTableModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  selector: 'app-associations-list',
  styleUrl: './associations-list.scss',
  templateUrl: './associations-list.html',
})
export class AssociationsList implements OnInit, AfterViewInit {
  private readonly associationService = inject(AssociationService);
  private readonly router = inject(Router);
  private readonly sort = viewChild.required(MatSort);

  readonly displayedColumns: string[] = ['id', 'name', 'members'];
  readonly dataSource = new MatTableDataSource<Association>([]);

  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly filter = signal('');

  constructor() {
    this.dataSource.filterPredicate = (association, filter) =>
      `${association.id} ${association.name}`.toLowerCase().includes(filter);

    this.dataSource.sortingDataAccessor = (association, column) =>
      column === 'members'
        ? association.members.length
        : (association[column as keyof Association] as string | number);
  }

  async ngOnInit(): Promise<void> {
    try {
      this.dataSource.data = await this.associationService.getAll();
    } catch {
      this.errorMessage.set('Could not load associations. Please try again later.');
    } finally {
      this.loading.set(false);
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort();
  }

  applyFilter(value: string): void {
    this.filter.set(value);
    this.dataSource.filter = value.trim().toLowerCase();
  }

  openAssociation(association: Association): void {
    this.router.navigate(['/associations', association.id]);
  }
}