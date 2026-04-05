import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css',
})
export class AnalyticsComponent implements OnInit {
  @Input() tasks: Task[] = [];

  stats = {
    total: 0,
    completed: 0,
    inProgress: 0,
    todo: 0,
    highPriority: 0,
    completionRate: 0
  };

  highPriorityTasks = 0;
  mediumPriorityTasks = 0;
  lowPriorityTasks = 0;

  ngOnInit(): void {
    this.calculateStats();
  }

  ngOnChanges(): void {
    this.calculateStats();
  }

  private calculateStats(): void {
    this.stats.total = this.tasks.length;
    this.stats.completed = this.tasks.filter(t => t.status === 'completed').length;
    this.stats.inProgress = this.tasks.filter(t => t.status === 'in-progress').length;
    this.stats.todo = this.tasks.filter(t => t.status === 'todo').length;
    this.stats.highPriority = this.tasks.filter(t => t.priority === 'high').length;
    this.stats.completionRate = this.stats.total > 0
      ? Math.round((this.stats.completed / this.stats.total) * 100)
      : 0;

    this.highPriorityTasks = this.tasks.filter(t => t.priority === 'high').length;
    this.mediumPriorityTasks = this.tasks.filter(t => t.priority === 'medium').length;
    this.lowPriorityTasks = this.tasks.filter(t => t.priority === 'low').length;
  }

  getPercentage(value: number, total: number): number {
    return total > 0 ? (value / total) * 100 : 0;
  }
}
