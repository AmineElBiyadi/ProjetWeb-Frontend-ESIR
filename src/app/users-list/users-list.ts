import { Component, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { User } from '../models/user';

const users: User[] = [
  { id: 0, password: 'mdp1', lastname: 'Doe', firstname: 'John', age: 23 },
  { id: 1, password: 'mdp2', lastname: 'Doe', firstname: 'Jane', age: 32 },
];

@Component({
  imports: [MatTableModule],
  selector: 'app-users-list',
  styleUrl: './users-list.scss',
  templateUrl: './users-list.html',
})
export class UsersList {
  readonly displayedColumns: string[] = ['id', 'lastname', 'firstname', 'age'];
  readonly dataSource = signal<User[]>(users);
}