import { AfterViewInit, Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Association } from '../models/association';
import { AssociationService } from '../services/association';
import { TokenStorageService } from '../services/token-storage.service';

@Component({
  imports: [
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatChipsModule,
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
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);
  private readonly sort = viewChild.required(MatSort);

  readonly isAdmin = this.tokenStorage.isAdmin();
  readonly userId = this.tokenStorage.getUserId();
  readonly displayedColumns = this.isAdmin
    ? ['id', 'name', 'president', 'members']
    : ['id', 'name', 'president', 'members', 'myRole'];
  readonly dataSource = new MatTableDataSource<Association>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly filter = signal('');
  readonly onlyMine = signal(false);

  private allAssociations: Association[] = [];

  constructor() {
    this.dataSource.filterPredicate = (association, filter) =>
      `${association.id} ${association.name} ${this.presidentName(association)}`
        .toLowerCase()
        .includes(filter);
    this.dataSource.sortingDataAccessor = (association, column) => {
      switch (column) {
        case 'members':
          return association.members.length;
        case 'president':
          return this.presidentName(association).toLowerCase();
        case 'myRole':
          return this.myRole(association);
        default:
          return association[column as 'id' | 'name'];
      }
    };
  }

  async ngOnInit(): Promise<void> {
    try {
      this.allAssociations = await this.associationService.getAll();
      this.refreshData();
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

  showOnlyMine(onlyMine: boolean): void {
    this.onlyMine.set(onlyMine);
    this.refreshData();
  }

  openAssociation(association: Association): void {
    this.router.navigate(['/associations', association.id]);
  }

  presidentName(association: Association): string {
    return association.owner ? `${association.owner.firstname} ${association.owner.name}` : '';
  }

  myRole(association: Association): string {
    const me = association.members.find((member) => member.id === this.userId);
    return me ? me.role || 'Member' : '';
  }

  private refreshData(): void {
    this.dataSource.data = this.onlyMine()
      ? this.allAssociations.filter((association) => this.myRole(association) !== '')
      : this.allAssociations;
  }
}
