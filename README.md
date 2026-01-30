# Todo App - Aplicación de Lista de Tareas con Ionic

Aplicación móvil híbrida para gestionar tareas con categorías, construida con Ionic Framework y Angular.

## Características

- **CRUD de Tareas**: Crear, leer, actualizar y eliminar tareas
- **CRUD de Categorías**: Gestionar categorías personalizadas con colores e iconos
- **Filtrado por Categoría**: Ver tareas filtradas por categoría
- **Feature Flag**: Habilitar/deshabilitar categorías mediante Firebase Remote Config
- **Almacenamiento Local**: Persistencia de datos usando Ionic Storage
- **Multiplataforma**: Soporte para Android e iOS mediante Cordova

## Requisitos Previos

- Node.js 18.13+ o 20.9+ (recomendado: Node 20 LTS)
- npm 8+
- Ionic CLI: `npm install -g @ionic/cli`
- Cordova CLI: `npm install -g cordova`
- Android Studio (para compilar APK)
- Xcode (para compilar IPA, solo macOS)

## Instalación

1. Clonar el repositorio:
```bash
git clone https://github.com/tu-usuario/todo-app.git
cd todo-app
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar Firebase (opcional para Remote Config):
   - Crear proyecto en [Firebase Console](https://console.firebase.google.com)
   - Obtener configuración del proyecto
   - Actualizar `src/environments/environment.ts` con tus credenciales

## Ejecución en Desarrollo

### Navegador Web
```bash
ionic serve
```
La aplicación estará disponible en `http://localhost:8100`

### Android (Emulador/Dispositivo)
```bash
# Agregar plataforma Android
ionic cordova platform add android

# Ejecutar en emulador
ionic cordova emulate android

# Ejecutar en dispositivo conectado
ionic cordova run android
```

### iOS (Simulador/Dispositivo)
```bash
# Agregar plataforma iOS
ionic cordova platform add ios

# Ejecutar en simulador
ionic cordova emulate ios

# Ejecutar en dispositivo
ionic cordova run ios
```

## Compilación para Producción

### Generar APK (Android)
```bash
# Build de producción
ionic cordova build android --prod --release

# El APK se genera en:
# platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk

# Para firmar el APK:
# 1. Generar keystore (solo una vez)
keytool -genkey -v -keystore my-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias my-alias

# 2. Firmar APK
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore my-release-key.jks platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk my-alias

# 3. Alinear APK
zipalign -v 4 platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk todo-app.apk
```

### Generar IPA (iOS)
```bash
# Build de producción
ionic cordova build ios --prod --release

# Abrir en Xcode
open platforms/ios/Todo\ App.xcworkspace

# En Xcode:
# 1. Seleccionar el target del dispositivo
# 2. Product > Archive
# 3. Distribute App > Ad Hoc o App Store Connect
```

## Configuración de Firebase Remote Config

### Paso 1: Crear Proyecto en Firebase
1. Ir a [Firebase Console](https://console.firebase.google.com)
2. Crear nuevo proyecto
3. Agregar aplicación Android (com.example.todoapp)
4. Agregar aplicación iOS (com.example.todoapp)
5. Descargar `google-services.json` y `GoogleService-Info.plist`

### Paso 2: Configurar Remote Config
1. En Firebase Console > Remote Config
2. Crear parámetro: `enable_categories` (boolean, valor: true)
3. Publicar cambios

### Paso 3: Integrar en la App
1. Colocar `google-services.json` en `platforms/android/app/`
2. Colocar `GoogleService-Info.plist` en `platforms/ios/Todo App/`
3. Actualizar credenciales en `src/environments/environment.ts`

### Demo del Feature Flag
- **enable_categories = true**: Muestra el botón de categorías, filtro y selector de categoría al crear tareas
- **enable_categories = false**: Oculta toda la funcionalidad de categorías

## Estructura del Proyecto

```
src/
├── app/
│   ├── models/
│   │   ├── task.model.ts       # Modelo de tarea
│   │   ├── category.model.ts   # Modelo de categoría
│   │   └── index.ts
│   ├── services/
│   │   ├── storage.service.ts  # Wrapper de Ionic Storage
│   │   ├── task.service.ts     # CRUD de tareas
│   │   ├── category.service.ts # CRUD de categorías
│   │   ├── firebase.service.ts # Remote Config y Feature Flags
│   │   └── index.ts
│   ├── home/                   # Página principal (lista de tareas)
│   ├── categories/             # Página de gestión de categorías
│   ├── app.module.ts
│   ├── app.component.ts
│   └── app-routing.module.ts
├── environments/
│   ├── environment.ts          # Configuración desarrollo
│   └── environment.prod.ts     # Configuración producción
└── theme/
    └── variables.scss          # Variables de tema Ionic
```

---

## Respuestas a Preguntas de Evaluación

### 1. ¿Cuáles fueron los principales desafíos que enfrentaste al implementar las nuevas funcionalidades?

Los principales desafíos fueron:

1. **Compatibilidad de versiones**: Angular 17+ requiere Node 18+, pero el entorno tenía Node 16. Se resolvió usando Angular 15 compatible con Node 16.

2. **Configuración del registry de npm**: El entorno tenía configurado un registry corporativo que bloqueaba algunos paquetes. Se solucionó creando un `.npmrc` local para usar el registry público de npm.

3. **Template de Ionic desactualizado**: El template blank de Ionic incluía referencias a CSS de Ionic 8 que no existían en Ionic 7. Se corrigió actualizando `global.scss`.

4. **TypeScript strict mode**: Los tipos estrictos de Angular 15 requerían manejar explícitamente tipos nullable en eventos de Ionic como `SegmentCustomEvent`.

5. **Arquitectura de Feature Flags**: Diseñar un servicio que funcione tanto en web como en dispositivos nativos, con valores por defecto mientras Firebase no está disponible.

### 2. ¿Qué técnicas de optimización de rendimiento aplicaste y por qué?

1. **Lazy Loading de Módulos**: Las páginas (Home, Categories) se cargan bajo demanda usando `loadChildren()` en el routing. Esto reduce el tamaño del bundle inicial y mejora el Time to Interactive.

2. **TrackBy en ngFor**: Implementado `trackByTaskId` y `trackByCategoryId` para optimizar el renderizado de listas. Angular puede identificar elementos específicos y solo actualizar los que cambiaron.

3. **OnPush-ready Services**: Los servicios usan `BehaviorSubject` con `Observable`, preparando la arquitectura para usar `ChangeDetectionStrategy.OnPush` en componentes.

4. **Unsubscribe Pattern**: Uso de `Subject` con `takeUntil` para evitar memory leaks al destruir componentes.

5. **Almacenamiento Eficiente**: Uso de `@ionic/storage-angular` que internamente usa IndexedDB, más eficiente que localStorage para grandes cantidades de datos.

6. **Preloading Strategy**: Configurado `PreloadAllModules` para pre-cargar módulos lazy después de la carga inicial.

### 3. ¿Cómo aseguraste la calidad y mantenibilidad del código?

1. **Arquitectura en Capas**:
   - **Models**: Interfaces TypeScript para tipado estricto
   - **Services**: Lógica de negocio separada y reutilizable
   - **Pages/Components**: Solo presentación y manejo de eventos

2. **TypeScript Strict Mode**: Habilitado para detectar errores en tiempo de compilación.

3. **Principio de Responsabilidad Única**: Cada servicio tiene una responsabilidad específica (TaskService, CategoryService, StorageService, FirebaseService).

4. **Inyección de Dependencias**: Servicios inyectables con `providedIn: 'root'` para singleton automático.

5. **Reactive Programming**: Uso de RxJS con Observables para manejo de estado reactivo.

6. **Código Autodocumentado**: Nombres descriptivos de métodos y variables. Interfaces bien definidas.

7. **Separación de Environments**: Configuración separada para desarrollo y producción.

8. **Exportaciones Centralizadas**: Archivos `index.ts` en carpetas de models y services para imports limpios.

---

## Tecnologías Utilizadas

- **Framework**: Ionic 7 + Angular 15
- **Lenguaje**: TypeScript 4.9
- **Almacenamiento**: Ionic Storage (IndexedDB)
- **State Management**: RxJS BehaviorSubject
- **Backend**: Firebase Remote Config
- **Build Tools**: Angular CLI, Cordova

## Licencia

MIT License

## Autor

Dignory Jimena Perez. Desarrollado para prueba técnica de Desarrollador Mobile.
