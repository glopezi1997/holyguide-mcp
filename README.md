# HolyGuide MCP Server

[![npm version](https://badge.fury.io/js/@gerardlopezdev%2Fholyguide-mcp.svg)](https://www.npmjs.com/package/@gerardlopezdev/holyguide-mcp)

MCP Server para el Design System **HolyGuide** de Massimo Dutti.

Este servidor permite a los asistentes de IA (como GitHub Copilot en VS Code) consultar el Design System en tiempo real para generar código que siga las guías de estilo oficiales.

## 🚀 Instalación

### Instalación global (recomendada)

```bash
npm install -g @massimodutti/holyguide-mcp
```

### O usar directamente con npx

No necesitas instalar nada, solo configurar VS Code.

## 🔧 Configuración en VS Code

Añade esto a tu `settings.json` de VS Code (o en `.vscode/mcp.json` del proyecto):

```json
{
  "mcp": {
    "servers": {
      "holyguide": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "@gerardlopezdev/holyguide-mcp"]
      }
    }
  }
}
```

## 🛠️ Herramientas disponibles

| Herramienta | Descripción |
|-------------|-------------|
| `get_typography` | Obtiene documentación de tipografías |
| `get_spacing` | Obtiene documentación de espaciado (paddings, margins) |
| `get_colors` | Obtiene documentación de colores |
| `get_flexbox` | Obtiene helpers de flexbox |
| `get_buttons` | Obtiene documentación de botones |
| `get_components` | Lista de componentes disponibles |
| `get_templates` | Lista de templates/plantillas |
| `get_page` | Obtiene cualquier página específica de HolyGuide |
| `search_holyguide` | Búsqueda inteligente en toda la documentación |
| `get_all_foundations` | Obtiene toda la documentación de foundations |

## 💬 Ejemplos de uso

Una vez configurado, puedes pedirle al asistente:

- *"¿Cómo hago un botón que ocupe todo el ancho?"*
- *"Usa HolyGuide para darme las clases de padding responsive"*
- *"¿Qué tipografías debo usar según HolyGuide?"*
- *"Genera un card siguiendo el Design System de Massimo Dutti"*

## 🔄 Caché

El servidor cachea las respuestas durante 5 minutos para mejorar el rendimiento. Los datos siempre están actualizados desde https://holyguide.es/

## 📝 Desarrollo local

```bash
# Clonar el repositorio
git clone https://github.com/gerardlopezdev/holyguide-mcp.git
cd holyguide-mcp

# Instalar dependencias
npm install

# Modo desarrollo con recarga automática
npm run dev

# Build para producción
npm run build

# Ejecutar
npm start
```

## 🤝 Contribuir

1. Fork del repositorio
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Añade nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

MIT - Massimo Dutti Web Team
