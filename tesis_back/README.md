# Sistema de Gestión de Sacramentos — Backend API

Backend del **Sistema de Gestión de Sacramentos**, desarrollado con **NestJS**, aplicando los principios de **Clean Architecture** para garantizar una arquitectura escalable, mantenible y desacoplada de tecnologías externas.

El sistema incluye autenticación con **JWT**, documentación automática con **Swagger**, persistencia con **MariaDB** y un módulo para **firma electrónica de documentos PDF** mediante certificados **.p12**.

---

---

## Arquitectura (Clean Architecture)

El proyecto está organizado siguiendo los principios de **Clean Architecture**, separando responsabilidades en capas claramente definidas y reflejadas en la estructura de carpetas:

- **Presentation (`presentation/`)**
  - Controladores REST (API)
  - Recepción y validación de solicitudes HTTP
  - Delegación de la ejecución a la capa de aplicación

- **Application (`application/`)**
  - DTOs para entrada y salida de datos
  - Casos de uso (Use Cases)
  - Orquestación de la lógica de aplicación, independiente de frameworks

- **Domain (`domain/`)**
  - Entidades del dominio
  - Contratos de repositorios (interfaces/tokens)
  - Reglas de negocio centrales

- **Infrastructure (`infrastructure/`)**
  - Persistencia con TypeORM
  - Implementaciones concretas de repositorios
  - Adaptadores y servicios externos 
---


## Tecnologías utilizadas

- NestJS
- TypeORM
- MariaDB
- JWT (Autenticación y autorización)
- Swagger (Documentación de la API)
- class-validator / class-transformer
- Firma electrónica con certificado `.p12`

---

## Requisitos

- Node.js >= 18
- npm
- MariaDB
- Certificado de firma electrónica `.p12`

---

## Variables de entorno (`.env`)

Crear un archivo `.env` en la raíz del proyecto con la siguiente configuración:

```env
# Base de datos (MariaDB)
DB_HOST=
DB_PORT=
DB_USERNAME=
DB_PASSWORD=
DB_NAME=

# Seguridad (JWT) debe ser la misma que la de catequesis
JWT_SECRET=

# Firma electrónica (contraseña del certificado .p12)
P12_PASSWORD_ENC=
P12_PASSWORD_KEY=

# Puerto de la aplicación (opcional)
OVERRIDE_PORT=3000
```



## Firma electrónica (PDF)

Ejecuta el script (una sola vez)

En la terminal, en la raíz del proyecto:

node tools/encrypt.js "TU_PASSWORD_REAL_DEL_P12"

Te va a imprimir 2 líneas:

P12_PASSWORD_ENC=...

P12_PASSWORD_KEY=...

### Ubicación del certificado

El certificado de firma electrónica debe colocarse en la siguiente ruta:

```
src/modules/pdf/certs/
```

## Ejecutar la aplicación
```bash
npm run start:dev
```
## Endpoints del sistema

**Base URL:**  
`http://localhost:3000/api-docs`

> Los endpoints protegidos requieren JWT en el header:
>
> `Authorization: Bearer <access_token>`

---

## Autenticación

### Registrar usuario (genera token)
**POST** `/auth/register`

Este endpoint permite registrar usuarios y devuelve un **JWT**.  
Para registrar un **ADMIN**, se debe enviar el rol explícitamente.

**Ejemplo (registro ADMIN):**
## api-sacramentos/auth/register
```json
{
  "nombre": "",
  "correo": "@gmail.com",
  "contrasena": "",
  "rol": "ADMIN"
}
```
## api-sacramentos/auth/login
```json
{
  "username": "el nombre que ingresaste o correo",
  "contrasena": ""
}
```

## Funcionalidades de Swagger

Desde la interfaz de Swagger es posible:

- Visualizar **todos los endpoints** del sistema
- Consultar los **DTOs** utilizados en cada operación
- Revisar ejemplos de **request y response**
- Probar los endpoints directamente desde el navegador
- Autenticarse mediante **JWT Bearer Token**

---

## Autenticación en Swagger (JWT)

Para consumir endpoints protegidos desde Swagger:

1. Acceder a `http://localhost:3000/api/docs`
2. Hacer clic en el botón **Authorize**
3. Ingresar el token JWT en el siguiente formato:


4. Confirmar la autorización

Una vez autorizado, Swagger enviará automáticamente el token en cada solicitud protegida.

---

## Endpoints documentados

Swagger documenta automáticamente:

- Autenticación (`/auth`)
- Usuarios (`/usuarios`)
- Carta de confirmación
- Charla de bautizo
- Eventos
- Feligreses
- Historial sacramental
- Intenciones
- Ministros
- Parámetros
- Permisos
- Pre-sacramentos
- Solicitudes de proclamas
- Avisos
- Firma electrónica de PDF

---


## Autores

**Inicio del desarrollo:**  
- Bajaña Galarza, Joel Bryan  
- Bajaña Galarza, Ricardo Oswaldo  

Desarrollado con mucho esfuerzo y dedicación para la  
**Parroquia Eclesiástica María Rosa Mística**.

> *“Tú puedes. El «no puedo» es inadmisible.”*
  