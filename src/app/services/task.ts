import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task, TaskPriority, TaskStatus } from '../models/task';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private tasks$ = new BehaviorSubject<Task[]>(this.getInitialTasks());
  private filteredTasks$ = new BehaviorSubject<Task[]>(this.getInitialTasks());

  private getInitialTasks(): Task[] {
    const stored = localStorage.getItem('tasks');
    if (stored) {
      return JSON.parse(stored).map((t: any) => ({
        ...t,
        dueDate: new Date(t.dueDate),
        createdAt: new Date(t.createdAt),
        completedAt: t.completedAt ? new Date(t.completedAt) : undefined
      }));
    }
    return this.getMockTasks();
  }

  private getMockTasks(): Task[] {
    return [
      {
        id: '1',
        title: 'Design Dashboard UI',
        description: 'Create mockups and design system',
        status: 'completed',
        priority: 'high',
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        tags: ['design', 'ui']
      },
      {
        id: '2',
        title: 'Implement Authentication',
        description: 'Setup login and signup pages',
        status: 'in-progress',
        priority: 'high',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        tags: ['auth', 'backend']
      },
      {
        id: '3',
        title: 'Setup Database',
        description: 'Configure MongoDB and schemas',
        status: 'todo',
        priority: 'high',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        tags: ['database', 'backend']
      },
      {
        id: '4',
        title: 'Write Unit Tests',
        description: 'Create test cases for core services',
        status: 'todo',
        priority: 'medium',
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        tags: ['testing']
      },
      {
        id: '5',
        title: 'Create API Documentation',
        description: 'Document all endpoints',
        status: 'todo',
        priority: 'low',
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now()),
        tags: ['documentation']
      },
      {
        id: '6',
        title: 'Mobile Optimization',
        description: 'Make dashboard mobile responsive',
        status: 'in-progress',
        priority: 'medium',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        tags: ['responsive', 'mobile']
      }
    ];
  }

  getTasks(): Observable<Task[]> {
    return this.tasks$.asObservable();
  }

  getFilteredTasks(): Observable<Task[]> {
    return this.filteredTasks$.asObservable();
  }

  addTask(task: Omit<Task, 'id' | 'createdAt'>): void {
    const id = Date.now().toString();
    const newTask: Task = {
      ...task,
      id,
      createdAt: new Date()
    };
    const currentTasks = this.tasks$.value;
    this.tasks$.next([...currentTasks, newTask]);
    this.saveTasks();
  }

  updateTask(id: string, updates: Partial<Task>): void {
    const currentTasks = this.tasks$.value;
    const taskIndex = currentTasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
      currentTasks[taskIndex] = { ...currentTasks[taskIndex], ...updates };
      this.tasks$.next([...currentTasks]);
      this.saveTasks();
    }
  }

  deleteTask(id: string): void {
    const currentTasks = this.tasks$.value.filter(t => t.id !== id);
    this.tasks$.next(currentTasks);
    this.saveTasks();
  }

  updateTaskStatus(id: string, status: TaskStatus): void {
    const completedAt = status === 'completed' ? new Date() : undefined;
    this.updateTask(id, { status, completedAt });
  }

  filterTasks(criteria: {
    status?: TaskStatus;
    priority?: TaskPriority;
    searchTerm?: string;
  }): void {
    let filtered = this.tasks$.value;

    if (criteria.status) {
      filtered = filtered.filter(t => t.status === criteria.status);
    }

    if (criteria.priority) {
      filtered = filtered.filter(t => t.priority === criteria.priority);
    }

    if (criteria.searchTerm) {
      const term = criteria.searchTerm.toLowerCase();
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(term) ||
        t.description.toLowerCase().includes(term)
      );
    }

    this.filteredTasks$.next(filtered);
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    return this.tasks$.value.filter(t => t.status === status);
  }

  getTasksByPriority(priority: TaskPriority): Task[] {
    return this.tasks$.value.filter(t => t.priority === priority);
  }

  sortTasks(by: 'dueDate' | 'priority' | 'createdAt'): Task[] {
    const tasks = [...this.tasks$.value];
    return tasks.sort((a, b) => {
      if (by === 'dueDate') {
        return a.dueDate.getTime() - b.dueDate.getTime();
      } else if (by === 'priority') {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (by === 'createdAt') {
        return b.createdAt.getTime() - a.createdAt.getTime();
      }
      return 0;
    });
  }

  getStats() {
    const tasks = this.tasks$.value;
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'completed').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      todo: tasks.filter(t => t.status === 'todo').length,
      highPriority: tasks.filter(t => t.priority === 'high').length,
      completionRate: Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) || 0
    };
  }

  private saveTasks(): void {
    localStorage.setItem('tasks', JSON.stringify(this.tasks$.value));
  }
}
