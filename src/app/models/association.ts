import { User } from './user';

export interface Member {
  id: number;
  name: string;       
  firstname: string;
  age: number;
  role: string;       
}

export interface Association {
  id: number;
  name: string;
  members: Member[];
}

export interface AssociationInput {
  name: string;
  idUsers: number[];
}

export interface Minute {
  id: number;
  content: string;
  date: string;          // "dd/mm/yyyy"
  associationId: number;
  voters: User[];
}