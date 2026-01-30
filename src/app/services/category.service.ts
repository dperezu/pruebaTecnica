import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Category } from '../models';
import { StorageService } from './storage.service';

const CATEGORIES_KEY = 'todo_categories';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: 'Trabajo', color: '#3880ff', icon: 'briefcase' },
  { id: 'personal', name: 'Personal', color: '#2dd36f', icon: 'person' },
  { id: 'shopping', name: 'Compras', color: '#ffc409', icon: 'cart' },
  { id: 'health', name: 'Salud', color: '#eb445a', icon: 'fitness' }
];

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private categories$ = new BehaviorSubject<Category[]>([]);

  constructor(private storageService: StorageService) {
    this.loadCategories();
  }

  getCategories(): Observable<Category[]> {
    return this.categories$.asObservable();
  }

  getCategoriesValue(): Category[] {
    return this.categories$.getValue();
  }

  async loadCategories(): Promise<void> {
    let categories = await this.storageService.get<Category[]>(CATEGORIES_KEY);

    if (!categories || categories.length === 0) {
      categories = DEFAULT_CATEGORIES;
      await this.saveCategories(categories);
    }

    this.categories$.next(categories);
  }

  async addCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const newCategory: Category = {
      ...category,
      id: this.generateId()
    };

    const categories = [...this.categories$.getValue(), newCategory];
    await this.saveCategories(categories);
    return newCategory;
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    const categories = this.categories$.getValue();
    const index = categories.findIndex(c => c.id === id);

    if (index === -1) return null;

    const updatedCategory: Category = {
      ...categories[index],
      ...updates
    };

    categories[index] = updatedCategory;
    await this.saveCategories([...categories]);
    return updatedCategory;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const categories = this.categories$.getValue();
    const filteredCategories = categories.filter(c => c.id !== id);

    if (filteredCategories.length === categories.length) return false;

    await this.saveCategories(filteredCategories);
    return true;
  }

  getCategoryById(id: string): Category | undefined {
    return this.categories$.getValue().find(c => c.id === id);
  }

  private async saveCategories(categories: Category[]): Promise<void> {
    await this.storageService.set(CATEGORIES_KEY, categories);
    this.categories$.next(categories);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
