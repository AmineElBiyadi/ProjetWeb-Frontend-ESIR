export interface User {
  id: number;
  lastname: string;
  firstname: string;
  age: number;
  password?: string;
}

export interface UserInput {
  firstname: string;
  lastname: string;
  age: number;
  password?: string;
}