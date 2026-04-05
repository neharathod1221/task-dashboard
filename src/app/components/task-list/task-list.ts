import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskStatus } from '../../models/task';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskListComponent implements OnInit {
  @Input() tasks: Task[] = [];
  @Output() taskEdit = new EventEmitter<Task>();
  @Output() taskDelete = new EventEmitter<string>();
  @Output() taskStatusChange = new EventEmitter<{ task: Task; newStatus: TaskStatus }>();

  filteredTasks: Task[] = [];
  sortBy: 'createdAt' | 'dueDate' | 'priority' = 'createdAt';
  filterByStatus: TaskStatus | '' = '';

  ngOnInit(): void {
    this.applyFiltersAndSort();
  }

  ngOnChanges(): void {
    this.applyFiltersAndSort();
  }

  onSortChange(): void {
    this.applyFiltersAndSort();
  }

  onFilterChange(): void {
    this.applyFiltersAndSort();
  }

  onStatusChange(task: Task): void {
    const newStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
    this.taskStatusChange.emit({ task, newStatus });
  }

  onEdit(task: Task): void {
    this.taskEdit.emit(task);
  }

  onDelete(taskId: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskDelete.emit(taskId);
    }
  }

  private applyFiltersAndSort(): void {
    let filtered = [...this.tasks];

    if (this.filterByStatus) {
      filtered = filtered.filter(t => t.status === this.filterByStatus);
    }

    filtered = this.sortTasks(filtered);
    this.filteredTasks = filtered;
  }

  private sortTasks(tasks: Task[]): Task[] {
    return tasks.sort((a, b) => {
      if (this.sortBy === 'dueDate') {
        return a.dueDate.getTime() - b.dueDate.getTime();
      } else if (this.sortBy === 'priority') {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      } else {
        return b.createdAt.getTime() - a.createdAt.getTime();
      }
    });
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
}
