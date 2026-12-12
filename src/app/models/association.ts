import { User } from './user';

export interface Member {
  id: number;
  name: string;       
  firstname: string;
  age: number;
  role: string;       
}

export interface AssociationOwner {
  id: number;
  name: string;
  firstname: string;
}

export interface Association {
  id: number;
  name: string;
  owner: AssociationOwner | null;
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

export interface MinuteInput {
  content: string;
  date: string;          // "dd/mm/yyyy"
  idAssociation: number;
  idVoters: number[];
}