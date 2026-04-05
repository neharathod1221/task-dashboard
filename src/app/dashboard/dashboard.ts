import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskStatus } from '../models/task';
import { TaskService } from '../services/task';
import { TaskFormComponent } from '../components/task-form/task-form';
import { TaskListComponent } from '../components/task-list/task-list';
import { AnalyticsComponent } from '../components/analytics/analytics';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskFormComponent, TaskListComponent, AnalyticsComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  groupedTasks: Array<{ status: TaskStatus; tasks: Task[] }> = [];

  isFormOpen = false;
  editingTask: Task | undefined;
  isDarkMode = false;
  currentTab: 'tasks' | 'analytics' = 'tasks';
  viewMode: 'listView' | 'groupedView' = 'listView';
  filterPriority: 'all' | 'high' | 'medium' | 'low' = 'all';
  searchTerm = '';

  viewModeOptions: ('listView' | 'groupedView')[] = ['listView', 'groupedView'];
  priorityOptions: ('all' | 'high' | 'medium' | 'low')[] = ['all', 'high', 'medium', 'low'];

  constructor(private taskService: TaskService, private router: Router) {}

  ngOnInit(): void {
    this.loadTasks();
    this.loadThemePreference();
  }

  private loadTasks(): void {
    this.taskService.getTasks().subscribe(tasks => {
      this.tasks = tasks;
      this.applyFiltersAndSearch();
    });
  }

  private applyFiltersAndSearch(): void {
    let filtered = [...this.tasks];

    // Apply search
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(
        t => t.title.toLowerCase().includes(term) ||
             t.description.toLowerCase().includes(term)
      );
    }

    // Apply priority filter
    if (this.filterPriority !== 'all') {
      filtered = filtered.filter(t => t.priority === this.filterPriority);
    }

    this.filteredTasks = filtered;
    this.groupTasksByStatus();
  }

  private groupTasksByStatus(): void {
    const statuses: TaskStatus[] = ['todo', 'in-progress', 'completed'];
    this.groupedTasks = statuses.map(status => ({
      status,
      tasks: this.filteredTasks.filter(t => t.status === status)
    }));
  }

  onSearch(): void {
    this.applyFiltersAndSearch();
  }

  setViewMode(mode: 'listView' | 'groupedView'): void {
    this.viewMode = mode;
  }

  setFilterPriority(priority: 'all' | 'high' | 'medium' | 'low'): void {
    this.filterPriority = priority;
    this.applyFiltersAndSearch();
  }

  onTaskSubmit(taskData: any): void {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, taskData);
    } else {
      this.taskService.addTask(taskData);
    }
    this.closeForm();
    this.loadTasks();
  }

  editTask(task: Task): void {
    this.editingTask = task;
    this.isFormOpen = true;
  }

  deleteTask(id: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id);
      this.loadTasks();
    }
  }

  updateTaskStatus(event: { task: Task; newStatus: TaskStatus }): void {
    this.taskService.updateTaskStatus(event.task.id, event.newStatus);
    this.loadTasks();
  }

  closeForm(): void {
    this.isFormOpen = false;
    this.editingTask = undefined;
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    }
  }

  private loadThemePreference(): void {
    if (typeof localStorage !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      this.isDarkMode = savedTheme === 'dark';
    }
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(date));
  }

  formatStatus(status: TaskStatus): string {
    const statusMap: Record<TaskStatus, string> = {
      'todo': 'To Do',
      'in-progress': 'In Progress',
      'completed': 'Completed'
    };
    return statusMap[status];
  }

  onLogout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('user');
    }
    this.router.navigate(['/login']);
  }
}
