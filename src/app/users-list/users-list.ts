import { AfterViewInit, Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { User } from '../models/user';
import { UserService } from '../services/user';   
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';


@Component({
  imports: [
    RouterLink,
    MatButtonModule,
    MatTableModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  selector: 'app-users-list',
  styleUrl: './users-list.scss',
  templateUrl: './users-list.html',
})
export class UsersList implements OnInit, AfterViewInit {
  private readonly userService = inject(UserService);
  private readonly sort = viewChild.required(MatSort);
  private readonly router = inject(Router);

  readonly displayedColumns: string[] = ['id', 'lastname', 'firstname', 'age'];
  readonly dataSource = new MatTableDataSource<User>([]);

  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly filter = signal('');

  openUser(user: User): void {
    this.router.navigate(['/users', user.id]);
  }
  
  async ngOnInit(): Promise<void> {
    try {
      this.dataSource.data = await this.userService.getAll();
    } catch {
      this.errorMessage.set('Could not load users. Please try again later.');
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
}