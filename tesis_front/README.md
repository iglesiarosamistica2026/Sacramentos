# Sistema de Gestión de Sacramentos — Frontend Web (Angular)

Frontend del **Sistema de Gestión de Sacramentos**, desarrollado con **Angular 15.0.4** y organizado por módulos y features para facilitar el mantenimiento y escalabilidad.

---

## Tecnologías y versiones

- **Angular:** 15.0.4
- **Node.js:** 18+
- **TypeScript** 
- **Angular Material:** UI Components
- **RxJS:** Observables y programación reactiva

> Nota: Las dependencias exactas se encuentran en `package.json`.

---

## Requisitos

- Node.js **18 o superior**
- npm (recomendado: npm 8+)
- Angular CLI 

Instalar Angular CLI (si no lo tienes):
```bash
npm install 
```

- Ejecutar el proyecto

```bash
ng serve -o
```

## Estructura del proyecto

Estructura principal observada en `src/app`:

### auth/
Módulo encargado de la autenticación y autorización del sistema.

- **models/**  
  Modelos y DTOs de autenticación (login, register, token, etc.)

- **pages/**  
  Pantallas relacionadas con autenticación (login, registro)

- **services/**  
  Servicios de autenticación (AuthService, manejo de sesión, etc.)

- **auth-routing.module.ts**  
  Definición de rutas del módulo de autenticación

- **auth.module.ts**  
  Módulo de autenticación

---

### core/
Contiene funcionalidades globales reutilizables en toda la aplicación.

- Servicios globales (alertas, utilidades)
- Guards (AuthGuard)
- Interceptors (JWT Token)
- Modelos globales (por ejemplo `AuthTokenData`)

---
### features/principal

Pantalla de panel principal

### features/GSM
Módulos funcionales del sistema organizados por dominio de negocio.

- **avisos/**
- **eventos/**
- **feligres/**
- **firmar-pdf/**
- **informes/**
- **intenciones/**
- **mantenimientos/**
- **ministro/**
- **permisos/**
- **sacramentos/**
- **tramites/**
- **usuarios/**

### gsm-routing.module.ts
Define las rutas del área privada del sistema y carga los módulos funcionales mediante **lazy loading**.


### layout/
Componentes responsables de la estructura visual de la aplicación autenticada.

- Sidebar
- Estructura general de la aplicación

---

### shared/
Componentes y utilidades reutilizables entre módulos.

- Componentes reutilizables (por ejemplo `tabla-registros`)
- Configuración centralizada de Angular Material
- Servicios y plantillas para generación de documentos PDF
- Recursos compartidos utilizados por distintos módulos

