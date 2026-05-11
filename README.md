# SIGR - Sistema Integral de Gestión de Restaurante

Aplicación web para la gestión operativa de restaurantes. Desarrollada como proyecto de línea base para el curso de Gestión de Configuración y Control de Versiones.

## Módulos

- **Autenticación** — Registro e inicio de sesión con roles (admin, mesero, cliente)
- **Menú Digital** — CRUD completo de platos y categorías de menú
- **Pedidos** — Registro, seguimiento en tiempo real y cambio de estados
- **Reservas** — Gestión de reservas por fecha, hora y número de personas
- **Reportes** — Dashboard con estadísticas, ventas por categoría y cierre de caja

## Tecnologías

- HTML5 + CSS3 + JavaScript (ES6+)
- localStorage para persistencia de datos
- Diseño responsivo (mobile-first)
- Sin dependencias externas

## Requisitos

- Navegador web moderno (Chrome, Firefox, Edge, Safari)

## Instalación y Ejecución

1. Clonar el repositorio:
   ```
   git clone https://github.com/tu-usuario/sigr.git
   ```
2. Abrir el archivo `index.html` en el navegador:
   ```
   cd sigr
   start index.html
   ```

## Credenciales de Demo

| Rol | Correo | Contraseña |
|-----|--------|-----------|
| Administrador | admin@sigr.com | admin123 |
| Mesero | mesero@sigr.com | mesero123 |
| Cliente | cliente@sigr.com | cliente123 |

## Estructura del Proyecto

```
sigr/
├── index.html      # Interfaz de usuario (SPA)
├── styles.css      # Estilos y diseño responsivo
├── script.js       # Lógica de la aplicación
├── README.md       # Documentación del proyecto
├── CHANGELOG.md    # Historial de versiones
└── LICENSE.txt     # Licencia del software
```

## Convenciones de Código

- Nomenclatura: camelCase para variables y funciones
- Identación: 2 espacios
- Comentarios en español para documentación de módulos
- Almacenamiento en localStorage con prefijo `sigr_`

## Colaboradores

- Guillermo Camacho
- Brayan Acosta
- Santiago 
- Diego Ramirez

## Licencia

MIT — Ver archivo [LICENSE.txt](LICENSE.txt)
