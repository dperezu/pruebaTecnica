import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task } from '../models';
import { StorageService } from './storage.service';

const TASKS_KEY = 'todo_tasks';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasks$ = new BehaviorSubject<Task[]>([]);

  constructor(private storageService: StorageService) {
    this.loadTasks();
  }

  getTasks(): Observable<Task[]> {
    return this.tasks$.asObservable();
  }

  getTasksValue(): Task[] {
    return this.tasks$.getValue();
  }

  async loadTasks(): Promise<void> {
    const tasks = await this.storageService.get<Task[]>(TASKS_KEY);
    this.tasks$.next(tasks || []);
  }

  async addTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const newTask: Task = {
      ...task,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const tasks = [...this.tasks$.getValue(), newTask];
    await this.saveTasks(tasks);
    return newTask;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
    const tasks = this.tasks$.getValue();
    const index = tasks.findIndex(t => t.id === id);

    if (index === -1) return null;

    const updatedTask: Task = {
      ...tasks[index],
      ...updates,
      updatedAt: new Date()
    };

    tasks[index] = updatedTask;
    await this.saveTasks([...tasks]);
    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    const tasks = this.tasks$.getValue();
    const filteredTasks = tasks.filter(t => t.id !== id);

    if (filteredTasks.length === tasks.length) return false;

    await this.saveTasks(filteredTasks);
    return true;
  }

  async toggleComplete(id: string): Promise<Task | null> {
    const tasks = this.tasks$.getValue();
    const task = tasks.find(t => t.id === id);

    if (!task) return null;

    return this.updateTask(id, { completed: !task.completed });
  }

  getTasksByCategory(categoryId: string | null): Task[] {
    const tasks = this.tasks$.getValue();
    if (!categoryId) return tasks;
    return tasks.filter(t => t.categoryId === categoryId);
  }

  private async saveTasks(tasks: Task[]): Promise<void> {
    await this.storageService.set(TASKS_KEY, tasks);
    this.tasks$.next(tasks);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
