import { Component, OnInit, inject, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { User } from '../models/user';
import { ApiHelperService } from '../services/api-helper.service';

@Component({
  imports: [MatTableModule],
  selector: 'app-users-list',
  styleUrl: './users-list.scss',
  templateUrl: './users-list.html',
})
export class UsersList implements OnInit {
  private readonly api = inject(ApiHelperService);

  readonly displayedColumns: string[] = ['id', 'lastname', 'firstname', 'age'];
  readonly dataSource = signal<User[]>([]);

  ngOnInit(): void {
    this.api.get({ endpoint: '/users' }).then((users) => this.dataSource.set(users));
  }
}