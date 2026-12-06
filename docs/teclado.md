# Implementar adapter WebTUI para Vue Skin

## Objetivo

Implementar un nuevo adapter `@vue-skin/webtui` basado en WebTUI, manteniendo la arquitectura, el contrato público y las convenciones existentes de Vue Skin.

Referencias oficiales:

- https://webtui.ironclad.sh/
- https://webtui.ironclad.sh/installation/vite/
- https://github.com/webtui/webtui

WebTUI debe incorporarse como un sexto adapter independiente, sin reemplazar ni modificar el comportamiento de los adapters existentes.

## 1. Análisis previo

Antes de implementar:

- Leer `AGENTS.md`, `IMPLEMENTATION.md`, `DESIGN-GUIDANCE.md` y `README.md`.
- Revisar el contrato actual de componentes en `packages/core`.
- Analizar `packages/terminal` como referencia funcional.
- Revisar `packages/basecoat` y `packages/bootstrap` como referencia para la preparación y distribución del CSS.
- Consultar la documentación oficial de WebTUI para identificar sus componentes, atributos, utilidades, variables y temas.
- Identificar qué componentes tienen soporte nativo en WebTUI y cuáles necesitan una implementación complementaria.

Presentar un plan breve de implementación antes de realizar cambios. No asumir APIs, atributos ni variables CSS que no estén documentados.

## 2. Estructura del adapter

Crear una estructura consistente con los demás adapters:

```text
packages/webtui/
├── package.json
├── README.md
├── index.d.ts
└── src/
    ├── index.js
    ├── theme.js
    ├── components/
    └── styles/
        ├── index.css
        └── integration.css
```

Adaptar esta estructura si las convenciones actuales del repositorio lo requieren.

El adapter debe poder utilizarse de ambas formas:

```js
import WebTUI from '@vue-skin/webtui'
```

```js
import WebTUI from 'vue-skin/webtui'
```

Su instalación debe mantener la API existente:

```js
app.use(createVueSkin({
  adapter: WebTUI
}))
```

## 3. Integración de WebTUI

Utilizar el paquete oficial `@webtui/css`.

- Aprovechar sus estilos, atributos HTML, utilidades y variables CSS nativas.
- Utilizar la importación modular de CSS por componente cuando esté disponible.
- Respetar el orden de las capas CSS (`@layer`) definido por WebTUI.
- Preparar el CSS durante el proceso de construcción de Vue Skin.
- Distribuir los estilos necesarios junto con el adapter.
- No requerir configuración adicional de Vite en la aplicación consumidora.
- No requerir Tailwind CSS.
- No incorporar dependencias innecesarias.
- No utilizar CDN ni fuentes remotas.
- Garantizar el funcionamiento sin conexión a Internet.

El CSS personalizado debe limitarse a completar las funcionalidades que WebTUI no proporciona y a resolver necesidades de integración con Vue Skin.

No recrear componentes visuales que WebTUI ya proporciona.

## 4. Componentes

Implementar todos los componentes definidos en el contrato público actual de Vue Skin.

Utilizar `packages/terminal` como referencia para el comportamiento, pero no como dependencia ni como fuente de estilos visuales.

Priorizar los componentes y utilidades nativas de WebTUI para:

- Botones y grupos de botones.
- Inputs y formularios.
- Checkbox, radio y switch.
- Select y textarea.
- Badges y alertas.
- Cards y paneles.
- Tablas y listas.
- Tipografía y enlaces.
- Contenedores y bordes.

Para los componentes sin equivalente nativo, implementar la funcionalidad necesaria utilizando Vue, HTML semántico y las utilidades visuales de WebTUI.

Esto incluye, según corresponda:

- Autocomplete.
- Input OTP.
- Modal y Dialog.
- Dropdown.
- Tabs y Accordion.
- Sidebar, Navbar y Toolbar.
- Stepper.
- Toast y Spinner.
- DataTable.
- Chart.
- Selector de apariencia.

Mantener exactamente el contrato existente:

- Props.
- Eventos.
- Slots.
- `v-model`.
- Métodos expuestos.
- Validaciones.
- Estados de carga.
- Accesibilidad.
- Navegación mediante teclado.
- Comportamiento responsivo.

No modificar el contrato común para acomodar particularidades de WebTUI.

## 5. Diseño visual

El adapter debe conservar la identidad visual original de WebTUI.

Priorizar:

- Tipografía monoespaciada.
- Bordes y cajas de estilo terminal.
- Interfaces compactas.
- Alineación consistente con la cuadrícula tipográfica.
- Separadores y paneles.
- Jerarquía visual mediante colores y contraste.
- Estados de foco claramente visibles.

Evitar convertir WebTUI en una imitación de Bootstrap, Basecoat o Terminal.css.

Prestar especial atención a las unidades tipográficas utilizadas por WebTUI, la altura de línea y el comportamiento de los componentes en pantallas pequeñas.

Los layouts compartidos deben funcionar sin modificaciones específicas para este adapter.

## 6. Sistema de temas

Integrar WebTUI con el sistema de apariencia existente de Vue Skin.

Mantener soporte para:

- Light.
- Dark.
- System.
- Color de acento.
- Vibrant.
- Monochrome.
- Persistencia de preferencias.
- `theme.target`.

Implementar el mapeo de las preferencias comunes a las variables CSS oficiales de WebTUI mediante `theme.js`.

Mantener compatibilidad con:

```vue
<UiThemeSelector />
<UiThemeSwitcher />
```

Y con:

```js
const theme = useTheme()

theme.setMode('dark')
theme.setColor('green')
theme.setVibrant(true)
theme.setMonochrome(false)
```

Evaluar los temas oficiales de WebTUI, como Catppuccin, Nord y Gruvbox, siempre que estén disponibles y sean compatibles.

En esta primera implementación, no modificar la API pública del sistema de temas ni agregar todos los paquetes de temas como dependencias obligatorias.

Documentar cómo podrían incorporarse posteriormente como temas opcionales.

## 7. Aislamiento

El adapter debe ser completamente independiente.

- No importar componentes de otros adapters.
- No importar Terminal.css.
- No depender de Bootstrap, Konsta o Basecoat.
- Evitar duplicación de lógica cuando existan utilidades reutilizables en `core`.
- Revisar el alcance de los estilos globales y resets de WebTUI.
- Mantener las garantías de aislamiento que proporciona actualmente Vue Skin.
- No cargar estilos de otros adapters en la entrada WebTUI.

## 8. Playground

Integrar WebTUI en el playground existente.

Agregar:

- Opción WebTUI al selector de adapters.
- Entrada `webtui.html`.
- Soporte para `VITE_UI_SKIN=webtui`.
- Script `npm run dev:webtui`.
- Script `npm run build:webtui`.

Reutilizar todos los ejemplos existentes de componentes y layouts.

Verificar especialmente:

- Formularios.
- Tablas de datos.
- Dashboard.
- Login.
- Wizard.
- OTP Verification.
- Sidebar.
- Diálogos.
- Selector de apariencia.
- Gráficos.

No crear un playground separado ni duplicar los ejemplos existentes.

## 9. Build y distribución

Integrar el nuevo adapter en los mecanismos actuales del monorepo:

- Workspaces.
- Exports del paquete raíz.
- Sincronización de versiones.
- Build de librería.
- Empaquetado para GitHub.
- Generación de `dist/library`.
- Declaraciones de tipos.
- Verificación de aislamiento por página.

Los comandos existentes deben continuar funcionando:

```bash
npm run build
npm run build:library
npm run test
```

El consumidor debe poder instalar Vue Skin y utilizar WebTUI sin pasos adicionales de preparación del CSS.

## 10. Pruebas

Incorporar WebTUI a las pruebas compartidas del contrato de componentes.

Verificar:

- Registro de todos los componentes.
- Props, eventos y slots.
- `v-model`.
- Validaciones.
- Estados disabled, readonly y loading.
- Modales y diálogos.
- Navegación mediante teclado.
- Cambios de tema.
- Persistencia de preferencias.
- Compatibilidad con layouts.
- Aislamiento de estilos y dependencias.
- Build y distribución.

Realizar una revisión visual en resoluciones de escritorio, tablet y móvil.

Ejecutar las pruebas existentes para detectar regresiones en los demás adapters.

No modificar las pruebas existentes únicamente para ocultar incompatibilidades.

## 11. Orden de implementación

### Fase 1: Base

- Crear el paquete.
- Integrar el CSS oficial.
- Implementar el sistema de temas.
- Implementar Button, Input, Card, DataTable y Modal.
- Incorporar una entrada funcional al playground.

Validar el resultado visual y funcional antes de continuar.

### Fase 2: Contrato completo

- Implementar los componentes restantes.
- Integrar los layouts compartidos.
- Completar accesibilidad y comportamiento responsivo.

### Fase 3: Distribución y validación

- Completar exports y build.
- Ejecutar las pruebas.
- Verificar el aislamiento.
- Actualizar la documentación.

## 12. Restricciones

- No reemplazar el adapter Terminal.
- No modificar innecesariamente `core`.
- No introducir nuevas abstracciones sin una necesidad concreta.
- No cambiar la API pública.
- No incorporar librerías adicionales para resolver funcionalidades que Vue Skin ya implementa.
- No inventar APIs de WebTUI.
- No realizar refactorizaciones ajenas al objetivo.
- Mantener las convenciones JavaScript, Vue y CSS existentes.
- Respetar las licencias de las dependencias.

## Criterios de aceptación

La implementación se considera completa cuando:

- WebTUI puede seleccionarse como cualquier otro adapter.
- Implementa la totalidad del contrato público vigente.
- Conserva la identidad visual de WebTUI.
- Los layouts existentes funcionan sin cambios.
- El sistema de temas funciona correctamente.
- El consumidor no necesita configuración adicional.
- Los builds y las pruebas finalizan correctamente.
- Los cinco adapters existentes mantienen su funcionamiento.

Al finalizar, presentar un resumen de los cambios, dependencias incorporadas, pruebas ejecutadas, limitaciones detectadas y decisiones técnicas relevantes.