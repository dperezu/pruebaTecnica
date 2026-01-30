import { Component, OnInit, OnDestroy } from '@angular/core';
import { AlertController, ToastController, NavController, ActionSheetController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { addIcons } from 'ionicons';
import {
  add,
  addOutline,
  folderOutline,
  folderOpenOutline,
  createOutline,
  trashOutline,
  closeOutline,
  ellipsisVertical,
  briefcase,
  person,
  cart,
  fitness,
  home,
  school,
  car,
  airplane,
  restaurant,
  gift,
  heart,
  star
} from 'ionicons/icons';
import { Category } from '../models';
import { CategoryService } from '../services';

const AVAILABLE_COLORS = [
  '#3880ff', '#2dd36f', '#ffc409', '#eb445a',
  '#92949c', '#5260ff', '#2fdf75', '#ffd534',
  '#ff4961', '#222428'
];

const AVAILABLE_ICONS = [
  'briefcase', 'person', 'cart', 'fitness',
  'home', 'school', 'car', 'airplane',
  'restaurant', 'gift', 'heart', 'star'
];

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss'],
  standalone: false
})
export class CategoriesPage implements OnInit, OnDestroy {
  categories: Category[] = [];
  availableColors = AVAILABLE_COLORS;
  availableIcons = AVAILABLE_ICONS;

  private destroy$ = new Subject<void>();

  constructor(
    private categoryService: CategoryService,
    private alertController: AlertController,
    private toastController: ToastController,
    private navController: NavController,
    private actionSheetController: ActionSheetController
  ) {
    addIcons({
      add,
      addOutline,
      folderOutline,
      folderOpenOutline,
      createOutline,
      trashOutline,
      closeOutline,
      ellipsisVertical,
      briefcase,
      person,
      cart,
      fitness,
      home,
      school,
      car,
      airplane,
      restaurant,
      gift,
      heart,
      star
    });
  }

  ngOnInit(): void {
    this.categoryService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe(categories => {
        this.categories = categories;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async addCategory(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Nueva Categoria',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Nombre de la categoria'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Siguiente',
          handler: (data) => {
            if (!data.name?.trim()) {
              this.showToast('El nombre es requerido', 'warning');
              return false;
            }
            this.selectColorAndIcon(data.name.trim());
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  private async selectColorAndIcon(name: string, existingCategory?: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Personalizar Categoria',
      message: 'Selecciona un color',
      inputs: [
        ...this.availableColors.map((color, index) => ({
          type: 'radio' as const,
          label: `Color ${index + 1}`,
          value: color,
          checked: existingCategory ? existingCategory.color === color : index === 0,
          cssClass: `color-option color-${index}`
        }))
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Siguiente',
          handler: (selectedColor) => {
            this.selectIcon(name, selectedColor, existingCategory);
          }
        }
      ],
      cssClass: 'color-picker-alert'
    });

    await alert.present();
  }

  private async selectIcon(name: string, color: string, existingCategory?: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Seleccionar Icono',
      inputs: this.availableIcons.map((icon, index) => ({
        type: 'radio' as const,
        label: icon.charAt(0).toUpperCase() + icon.slice(1),
        value: icon,
        checked: existingCategory ? existingCategory.icon === icon : index === 0
      })),
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: existingCategory ? 'Guardar' : 'Crear',
          handler: (selectedIcon) => {
            if (existingCategory) {
              this.updateCategory(existingCategory.id, name, color, selectedIcon);
            } else {
              this.createCategory(name, color, selectedIcon);
            }
          }
        }
      ]
    });

    await alert.present();
  }

  private async createCategory(name: string, color: string, icon: string): Promise<void> {
    try {
      await this.categoryService.addCategory({ name, color, icon });
      this.showToast('Categoria creada', 'success');
    } catch (error) {
      this.showToast('Error al crear la categoria', 'danger');
    }
  }

  private async updateCategory(id: string, name: string, color: string, icon: string): Promise<void> {
    try {
      await this.categoryService.updateCategory(id, { name, color, icon });
      this.showToast('Categoria actualizada', 'success');
    } catch (error) {
      this.showToast('Error al actualizar la categoria', 'danger');
    }
  }

  async showCategoryOptions(category: Category): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: category.name,
      buttons: [
        {
          text: 'Editar',
          icon: 'create-outline',
          handler: () => {
            this.editCategory(category);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteCategory(category);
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

  async editCategory(category: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Editar Categoria',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: category.name,
          placeholder: 'Nombre de la categoria'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Siguiente',
          handler: (data) => {
            if (!data.name?.trim()) {
              this.showToast('El nombre es requerido', 'warning');
              return false;
            }
            this.selectColorAndIcon(data.name.trim(), category);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  async deleteCategory(category: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar Categoria',
      message: `¿Estas seguro de eliminar "${category.name}"? Las tareas asociadas no seran eliminadas.`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.confirmDeleteCategory(category.id);
          }
        }
      ]
    });

    await alert.present();
  }

  private async confirmDeleteCategory(id: string): Promise<void> {
    try {
      await this.categoryService.deleteCategory(id);
      this.showToast('Categoria eliminada', 'success');
    } catch (error) {
      this.showToast('Error al eliminar la categoria', 'danger');
    }
  }

  goBack(): void {
    this.navController.back();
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

  trackByCategoryId(index: number, category: Category): string {
    return category.id;
  }
}
