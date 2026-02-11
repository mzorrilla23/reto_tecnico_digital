export interface Task {
    id: number;
    title: string;
    completed: boolean;
  }
  
  export interface Course {
    id: number;
    title: string;
    description: string;
    enrolled: boolean;
    tasks: Task[];
  }
  
  export interface User {
    username: string;
    token: string;
  }