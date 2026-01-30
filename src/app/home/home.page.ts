import { Component, OnInit, OnDestroy } from '@angular/core';
import { AlertController, ActionSheetController, ToastController, SegmentCustomEvent } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { addIcons } from 'ionicons';
import {
  add,
  addOutline,
  folderOutline,
  checkmarkDoneCircleOutline,
  createOutline,
  trashOutline,
  listOutline,
  closeOutline,
  ellipsisVertical
} from 'ionicons/icons';
import { Task, Category } from '../models';
import { TaskService, CategoryService, FirebaseService } from '../services';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit, OnDestroy {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  categories: Category[] = [];
  selectedCategoryId: string | null = null;
  categoriesEnabled = true;

  private destroy$ = new Subject<void>();

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private firebaseService: FirebaseService,
    private alertController: AlertController,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController
  ) {
    addIcons({
      add,
      addOutline,
      folderOutline,
      checkmarkDoneCircleOutline,
      createOutline,
      trashOutline,
      listOutline,
      closeOutline,
      ellipsisVertical
    });
  }

  ngOnInit(): void {
    this.taskService.getTasks()
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => {
        this.tasks = tasks;
        this.filterTasks();
      });

    this.categoryService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe(categories => {
        this.categories = categories;
      });

    this.firebaseService.getFeatureFlags()
      .pipe(takeUntil(this.destroy$))
      .subscribe(flags => {
        this.categoriesEnabled = flags.enableCategories;
        if (!this.categoriesEnabled) {
          this.selectedCategoryId = null;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  filterTasks(): void {
    if (!this.selectedCategoryId) {
      this.filteredTasks = [...this.tasks];
    } else {
      this.filteredTasks = this.tasks.filter(t => t.categoryId === this.selectedCategoryId);
    }
  }

  onSegmentChange(event: SegmentCustomEvent): void {
    const value = event.detail.value as string;
    this.selectedCategoryId = value === 'all' ? null : value;
    this.filterTasks();
  }

  onCategoryChange(categoryId: string | null): void {
    this.selectedCategoryId = categoryId;
    this.filterTasks();
  }

  async addTask(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Nueva Tarea',
      inputs: [
        {
          name: 'title',
          type: 'text',
          placeholder: 'Titulo de la tarea'
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Descripcion (opcional)'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: this.categoriesEnabled && this.categories.length > 0 ? 'Siguiente' : 'Guardar',
          handler: (data) => {
            if (!data.title?.trim()) {
              this.showToast('El titulo es requerido', 'warning');
              return false;
            }

            if (this.categoriesEnabled && this.categories.length > 0) {
              this.selectCategoryForTask(data.title.trim(), data.description?.trim());
              return true;
            } else {
              this.saveTask(data.title.trim(), data.description?.trim());
              return true;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  private async saveTask(title: string, description?: string, categoryId?: string): Promise<void> {
    try {
      await this.taskService.addTask({
        title,
        description,
        completed: false,
        categoryId
      });
      this.showToast('Tarea creada', 'success');
    } catch (error) {
      this.showToast('Error al crear la tarea', 'danger');
    }
  }

  private async selectCategoryForTask(title: string, description?: string): Promise<void> {
    const buttons: any[] = this.categories.map(cat => ({
      text: cat.name,
      icon: cat.icon,
      handler: () => {
        this.saveTask(title, description, cat.id);
      }
    }));

    buttons.push({
      text: 'Sin categoria',
      icon: 'list-outline',
      handler: () => {
        this.saveTask(title, description);
      }
    });

    buttons.push({
      text: 'Cancelar',
      icon: 'close-outline',
      role: 'cancel'
    });

    const actionSheet = await this.actionSheetController.create({
      header: 'Seleccionar Categoria',
      buttons
    });

    await actionSheet.present();
  }

  async toggleTask(task: Task): Promise<void> {
    try {
      await this.taskService.toggleComplete(task.id);
      const status = task.completed ? 'pendiente' : 'completada';
      this.showToast(`Tarea marcada como ${status}`, 'success');
    } catch (error) {
      this.showToast('Error al actualizar la tarea', 'danger');
    }
  }

  async showTaskOptions(task: Task): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: task.title,
      buttons: [
        {
          text: 'Editar',
          icon: 'create-outline',
          handler: () => {
            this.editTask(task);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteTask(task);
          }
        },
        {
          text: 'Cancelar',
          icon: 'close-outline',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  async editTask(task: Task): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Editar Tarea',
      inputs: [
        {
          name: 'title',
          type: 'text',
          value: task.title,
          placeholder: 'Titulo de la tarea'
        },
        {
          name: 'description',
          type: 'textarea',
          value: task.description || '',
          placeholder: 'Descripcion (opcional)'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: (data) => {
            if (!data.title?.trim()) {
              this.showToast('El titulo es requerido', 'warning');
              return false;
            }
            this.updateTask(task.id, data.title.trim(), data.description?.trim());
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  private async updateTask(id: string, title: string, description?: string): Promise<void> {
    try {
      await this.taskService.updateTask(id, { title, description });
      this.showToast('Tarea actualizada', 'success');
    } catch (error) {
      this.showToast('Error al actualizar la tarea', 'danger');
    }
  }

  async deleteTask(task: Task): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar Tarea',
      message: `¿Estas seguro de eliminar "${task.title}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.confirmDeleteTask(task.id);
          }
        }
      ]
    });

    await alert.present();
  }

  private async confirmDeleteTask(id: string): Promise<void> {
    try {
      await this.taskService.deleteTask(id);
      this.showToast('Tarea eliminada', 'success');
    } catch (error) {
      this.showToast('Error al eliminar la tarea', 'danger');
    }
  }

  getCategoryById(id?: string): Category | undefined {
    if (!id) return undefined;
    return this.categoryService.getCategoryById(id);
  }

  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}
