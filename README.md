# Sistema de Recomendación de Docentes Evaluadores para Trabajos de Grado

**Autores:**
* Karol Dayanna Hernandez Herreño
* Julieth Alexandra León Hernández
* **Director:** Ing. Diego Álvarez Zárate

**Institución:** Universitaria Tecnológicas de Santander (UTS) - Tecnología en Desarrollo de Sistemas Informáticos.

---

## Descripción del Proyecto
Este sistema de software permite al Comité de Trabajos de Grado gestionar la asignación de directores y evaluadores de manera equitativa y automatizada. Utiliza un algoritmo de recomendación basado en el perfil académico del docente y su carga laboral (créditos).

## Requisitos Previos
Antes de ejecutar el proyecto, asegúrese de tener instalado:
*   **Java JDK** (versión 17 o superior).
*   **Node.js** (versión 18 o superior) y `npm`.
*   **PostgreSQL** (versión 14 o superior) en su computadora.
*   Un IDE para el backend (IntelliJ, Eclipse o Spring Tool Suite).
*   Un editor de código para el frontend (Visual Studio Code).
*   **DBeaver** o pgAdmin (para gestionar la base de datos).

---

## 🛠️ Guía de Instalación y Ejecución

### 1. Configurar la Base de Datos Local
1.  Abra **DBeaver** (o pgAdmin) y conéctese a su servidor local de PostgreSQL.
2.  Cree una nueva base de datos llamada **`recomendador_local`**.
3.  Abra el archivo **`respaldo_recomendador.sql`** (que se encuentra en la raíz de este repositorio).
4.  Ejecute el script SQL completo en la base de datos `recomendador_local` para crear las tablas e insertar los datos de prueba (docentes y trabajos de grado).

### 2. Ejecutar el Backend (Spring Boot)
1.  Abra la carpeta `backend` en su IDE (Eclipse, IntelliJ, etc.).
2.  Abra el archivo `src/main/resources/application.properties`.
3.  **Muy importante:** Modifique las credenciales de la base de datos para que coincidan con las de su computadora:
    ```properties
    spring.datasource.url=jdbc:postgresql://localhost:5432/recomendador_local
    spring.datasource.username=postgres
    spring.datasource.password=SU_CONTRASEÑA_LOCAL  <-- CAMBIE ESTO
