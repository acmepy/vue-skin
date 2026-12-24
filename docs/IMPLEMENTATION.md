# Vue Skin — IMPLEMENTATION.md

## 1. Objetivo

**Vue Skin** es una capa de abstracción de interfaz para **Vue 3** que permite que una aplicación utilice una API común de componentes Vue mientras distintas implementaciones ("skins" o adapters) generan su propio HTML, CSS y JavaScript.

La aplicación consumidora no debe depender directamente de Basecoat, Bootstrap ni de ningún otro framework visual.

Ejemplo de código de aplicación:

```vue
<UiInput
  v-model="name"
  label="Nombre"
  help="Ingrese el nombre completo"
  :error="errors.name"
/>

<UiButton variant="primary">
  Guardar
</UiButton>
```

La misma aplicación debe funcionar usando distintos adapters sin modificar las vistas de negocio.

Adapters iniciales:

- Basecoat
- Bootstrap

Adapters adicionales implementados por solicitud del proyecto: Terminal.css (`@vue-skin/terminal`) y Konsta UI (`@vue-skin/konsta`). Mantienen el mismo contrato público; core y layouts no dependen de ninguno de los cuatro frameworks.

Slate (`@vue-skin/slate`) es un quinto adapter de diseño propio, sin framework CSS. Implementa el mismo contrato completo, con CSS local y clases `sl-*`, sin importar componentes, estilos ni temas de los otros adapters. Su dirección visual combina fondos gris azulados, cards diferenciadas, acentos azules, bordes suaves, controles compactos y tipografía de sistema; no requiere fuentes remotas ni herramientas adicionales de CSS.

Su paleta convierte las preferencias de core a tokens para fondo, cards, navegación, campos, acento y estados semánticos. Claro/oscuro/sistema, ocho colores, Vibrant y Monochrome conservan la persistencia compartida. Las pruebas verifican contraste mínimo 4.5:1 para texto, texto secundario, labels primarios/semánticos, enlaces y selección en todas las combinaciones de preferencias. El tema admite target local y restaura atributos/estilos al desmontar. Las composiciones de layouts se utilizan sin cambios.

El playground incorpora `/slate.html` al selector de adapters y al guard de aislamiento. `npm run dev:slate`, `npm run build:slate` y `VITE_UI_SKIN=slate` lo seleccionan como entrada inicial. Los adapters comparten ejemplos y vistas independientes de layouts.

WebTUI (`@vue-skin/webtui`) es un sexto adapter independiente con el contrato completo. Su build delimita los módulos oficiales a `[data-ui-webtui]` y distribuye el CSS generado con su licencia MIT. El input con etiqueta usa la caja redondeada de WebTUI, conserva la semántica del formulario y mantiene el comportamiento explícito de `floating`. El adapter se ofrece en `/webtui.html`, en los layouts compartidos y como `vue-skin/webtui` en la distribución de GitHub.

Estos dos adapters se eligen deliberadamente porque sus estructuras y convenciones son suficientemente distintas para validar que el contrato común no está acoplado a un framework específico.

---

## 2. Stack y decisiones base

- Vue 3.
- JavaScript, no TypeScript.
- Composition API.
- Monorepo.
- npm workspaces.
- Vite para desarrollo/build donde corresponda.
- El adapter se selecciona durante el arranque de la aplicación.
- No es requisito cambiar de adapter dinámicamente después de montar la aplicación.
- Los adapters pueden incluir HTML, CSS y JavaScript propios.
- `core` no debe depender de Basecoat, Bootstrap ni de otro framework visual.

---

## 3. Principio arquitectónico principal

El contrato común es la **API Vue**, no el HTML ni las clases CSS.

Cada adapter tiene libertad para:

- generar un DOM diferente;
- utilizar clases diferentes;
- importar su framework CSS;
- inicializar JavaScript requerido por su framework;
- implementar internamente comportamientos de manera distinta.

Siempre debe respetar el contrato público del componente:

- props;
- `v-model`;
- eventos;
- slots;
- comportamiento observable.

Ejemplo:

```vue
<UiInput
  v-model="email"
  label="Correo"
  help="Utilice su correo corporativo"
  tooltip="Este correo se utilizará para las notificaciones"
  :error="emailError"
/>
```

Basecoat y Bootstrap pueden generar estructuras HTML completamente distintas. La aplicación no debe conocer esas diferencias.

---

## 4. Estructura del monorepo

Estructura inicial recomendada:

```text
vue-skin/
├── package.json
├── README.md
├── IMPLEMENTATION.md
├── AGENTS.md
│
├── packages/
│   ├── core/
│   │   ├── package.json
│   │   └── src/
│   │       ├── index.js
│   │       ├── plugin.js
│   │       └── contracts/
│   │
│   ├── basecoat/
│   │   ├── package.json
│   │   └── src/
│   │       ├── index.js
│   │       ├── components/
│   │       ├── styles/
│   │       └── js/
│   │
│   └── bootstrap/
│       ├── package.json
│       └── src/
│           ├── index.js
│           ├── components/
│           ├── styles/
│           └── js/
│
├── playground/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│
└── tests/
```

Nombres conceptuales de paquetes:

```text
@vue-skin/core
@vue-skin/basecoat
@vue-skin/bootstrap
@vue-skin/layouts
```

El nombre/scoping npm definitivo puede cambiar si no está disponible públicamente. Esto no debe afectar la arquitectura.

`@vue-skin/layouts` es opcional e independiente de los adapters. Contiene composiciones reutilizables que usan slots y componentes públicos de Vue Skin, sin importar Bootstrap ni Basecoat.

`UiDashboard` organiza el contenido principal de un dashboard con CSS Grid responsivo agnóstico y componentes públicos `UiCard`, `UiBadge`, `UiChart` y `UiDataTable`. Se puede componer dentro de `UiAppLayout` para integrar navegación, navbar y tema, o utilizar por separado. No duplica el shell ni trae dependencias de gráficos propias.

Props: `title` (por defecto `Dashboard`), `description`, `summary`, `charts` y `tables` (arrays vacíos por defecto). Cada entrada debe tener un `id` único en su colección. `summary` recibe `{ id, label, value, description?, trend?, variant? }`; `charts` recibe `{ id, title?, label?, type?, data, options?, height? }` con el contrato de `UiChart` (altura 280 por defecto); `tables` recibe `{ id, title?, data, header?, footer?, filter?, striped?, scroll?, showId?, verticalBorders?, horizontalBorders?, detailLabel? }` con el contrato de `UiDataTable`.

Slots: `actions` en el encabezado, `summary` con `{ item }` para personalizar indicadores, `table-detail` con `{ table, row, index }` para acciones por fila y `default` para contenido adicional al final. No consulta servidores, calcula métricas ni modifica los datos recibidos; esa responsabilidad es de la aplicación. El playground incluye cuatro indicadores, gráficos de barras/línea/dona y tablas de pedidos/productos, además de una vista independiente `?layout=dashboard`.

La navegación lateral de `UiAppLayout` incluye el buscador de `UiList` para filtrar sus secciones y layouts por nombre.

`UiAppLayout` admite `sidebarWidth` (string CSS, por defecto `15rem`), que se pasa a la prop `width` de `UiSidebar` tanto en escritorio como en el offcanvas móvil. Ejemplo: `<UiAppLayout sidebar-width="18rem" />`. Se puede cambiar reactivamente sin alterar la API de navegación.

El slot `header` de `UiAppLayout` se pasa al encabezado de `UiSidebar` y tiene prioridad sobre la prop de texto `header`. Admite templates Vue con imágenes, logos, texto en varias líneas y componentes interactivos. Sin el slot, se conserva el encabezado de texto. La altura mínima coincide con el navbar, pero puede crecer según el contenido personalizado.

Su primer componente, `UiAppLayout`, recibe `title`, `header`, `sections` y `v-model` para la sección activa. Integra `UiSidebar`, `UiNavbar`, el switcher lateral y `UiThemeSwitcher`; las vistas de la aplicación aportan únicamente el contenido principal. Cada entrada de `sections` puede ser un par `[id, título]` o un objeto; un objeto con `groupTitle: true` se renderiza como encabezado no interactivo. `UiLogin` es otra composición reutilizable: integra los controles de formulario del adapter activo y emite las credenciales al enviar el formulario.

---

## 5. npm workspaces

La instalación mediante una referencia Git activa la preparación de npm cuando el manifiesto contiene `workspaces` o `build`, aun con `dist/library` ya generado. Para evitar esa preparación en el consumidor, se puede adjuntar al GitHub Release el `.tgz` producido por `npm pack` después de `npm run build:library`.

La raíz también ofrece una distribución unificada para instalar desde GitHub como `vue-skin`. Sus subpaths `core`, `bootstrap`, `basecoat`, `terminal`, `konsta`, `slate` y `layouts` conservan los módulos de cada paquete. `npm run build` genera los estilos y copia exclusivamente fuentes/tipos a `dist/library`, reescribiendo los imports internos a rutas relativas. Esta distribución se versiona en Git y se debe subir junto con cada versión; no hay hooks de instalación ni `prepare` en la raíz. El `dist` del playground permanece ignorado. No modifica los paquetes originales ni requiere referencias `file:` en la aplicación consumidora. Los estilos siguen aislados por entrada; las dependencias de runtime del paquete unificado incluyen los frameworks que necesitan sus adapters. Los paquetes independientes conservan sus dependencias aisladas.

El `package.json` raíz debe administrar los paquetes mediante npm workspaces.

Ejemplo conceptual:

```json
{
  "private": true,
  "workspaces": [
    "packages/*",
    "playground"
  ]
}
```

Cada adapter debe ser un paquete independiente dentro del mismo repositorio.

Durante esta etapa, los paquetes de `packages/` tienen versiones sincronizadas con el `package.json` raíz. `npm run version:sync` copia esa versión a sus manifiestos y a los metadatos correspondientes del lockfile, sin modificar dependencias ni la versión privada del playground. Es una política de releases conjuntos; el script no incrementa versiones ni publica paquetes.

Una aplicación debe poder instalar solamente:

```text
@vue-skin/core
@vue-skin/basecoat
```

sin necesitar Bootstrap, o viceversa.

---

## 6. Responsabilidad de `@vue-skin/core`

`core` define:

- mecanismo de instalación;
- contrato de adapters;
- nombres públicos de componentes;
- validaciones de adapter;
- utilidades verdaderamente agnósticas;
- documentación de props, slots y eventos;
- API común de Vue Skin.

### 6.1 Contratos y primitives

`core` centraliza los nombres públicos de componentes, props, eventos y slots en contratos reutilizables. Los adapters deben implementar esos nombres, pero conservan libertad total sobre su DOM y estilos.

Las `primitives` contienen únicamente lógica Vue agnóstica que haya demostrado ser común entre adapters, como IDs estables y asociaciones accesibles entre un control, su ayuda y su error. No renderizan HTML, no incluyen CSS y no conocen frameworks visuales.

`core` NO debe:

- importar Basecoat;
- importar Bootstrap;
- contener clases CSS específicas de un framework;
- contener HTML copiado de un framework;
- conocer detalles internos de un adapter;
- intentar convertir clases de un framework a otro.

`core` debe mantenerse deliberadamente pequeño.

---

## 7. Contrato de adapter

### Toolbar

`UiToolbar` es un componente requerido de los cinco adapters y representa navegación, sin crear paneles ni usar roles de tabs. Props: `items` (array `{ id, label, icon?, href?, to?, target?, disabled? }`, IDs únicos string/number), `modelValue` opcional, `position` (`bottom` por defecto, o `top`), `fixed` (false), `icons` y `labels` (true), `label` (nombre accesible de la barra). `label` de cada item es obligatorio incluso al ocultar texto; si se desactivan icons y labels se conserva texto para evitar controles vacíos. Eventos: `update:modelValue(id)` y `select(item,event)` en clicks primarios sin modificadores ni destino de nueva ventana. Slots `default` para contenido propio, `icon` e `item` con `{ item, active }`.

Los items sin enlace son botones. `href` genera enlaces normales; `to` utiliza el `RouterLink` registrado por `app.use(router)`, sin dependencia obligatoria de Vue Router. Las rutas con nombre/objetos requieren Vue Router; un `to` string sin router funciona como enlace normal. `to` tiene prioridad sobre `href` cuando hay RouterLink. Con Vue Router se deriva el activo de la ruta completa salvo que se controle mediante modelValue. Fuera del router se conserva selección local si no se proporciona modelValue. Ctrl/Cmd/click medio y target de nueva ventana conservan el comportamiento nativo y no cambian selección. Los deshabilitados no tienen href, se excluyen del foco y no emiten.

`position` configura el borde y, junto con `fixed`, el borde de la ventana. Sin fixed, el consumidor coloca la barra en su flujo. Con fixed, se respetan safe areas; la aplicación debe reservar espacio para no tapar contenido y puede ajustar top/bottom con style si existe navbar. Konsta utiliza Tabbar/TabbarLink nativos; Bootstrap los estilos oficiales Navs; Basecoat, Terminal y Slate HTML semántico y CSS local del adapter. La primitive useToolbar comparte solo estado y atributos de navegación. El playground incluye iconos/texto, variantes de visibilidad, arriba/abajo, enlaces externos y código completo.

### Stepper y Wizard

`Stepper` es un componente público requerido de cada adapter. Props: `modelValue` (ID string/number), `items` (array `{ id, label, description?, disabled?, completed? }` con IDs únicos), `orientation` (`horizontal` por defecto o `vertical`), `linear` (false), `readonly` (false), `disabled` y `label` (`Etapas`). Eventos: `update:modelValue` y `change(item)`. Slots: `item` y `marker`, con `{ item, index, active, completed }`. Marca las etapas anteriores habilitadas como completadas, admite completado explícito y usa `aria-current="step"`. Flechas/Home/End mueven el foco sin activar, Enter/Espacio seleccionan. `linear` bloquea seleccionar etapas posteriores a la activa; `readonly` impide selección. Cada adapter posee su DOM/CSS local, y el estado de orden/etapa actual se comparte en la primitive agnóstica `useStepState`.

`UiWizard` pertenece a `@vue-skin/layouts`, como composición agnóstica que utiliza `UiStepper` y `UiButton`. No requiere una implementación adicional por adapter ni contiene clases de un framework. Comparte `items`, `modelValue` y `orientation`, y añade `title`, `linear` (true), `disabled`, `beforeChange`, `cancelable` (true), `cancelText`, `backText`, `nextText` y `finishText`. Avanza/salta etapas deshabilitadas y permite volver a las anteriores. En vertical presenta el indicador al lado del panel, con adaptación a una columna en pantallas estrechas.

`beforeChange({ from, to, fromIndex, toIndex, direction })` valida navegación y finalización; `direction` es next/back/step/finish, y finalizar utiliza `to`/`toIndex` null. Un boolean false bloquea; un string o excepción se muestra como error; true/void permiten continuar. Se admite Promise y se bloquea interacción durante su resolución. Cambios externos de etapa/items, reset o desmontaje invalidan el resultado de validaciones pendientes. El wizard no consulta servicios ni valida datos de negocio sin el callback de la aplicación.

Eventos: update:modelValue(id), change(context), finish(context), cancel({ item,index }) e invalid({ ...context,message }). Cancelar emite intención sin cerrar el layout. Métodos expuestos: next/back/goTo(id)/finish devuelven Promise<boolean>; reset vuelve al primer elemento habilitado. Slots: panel/default y actions reciben `{ item,index,busy,isFirst,isLast,next,back,goTo,finish,cancel,reset }`; complete recibe el mismo contexto al finalizar, y step se pasa al slot item de Stepper. Al avanzar se enfoca el panel para anunciar la nueva etapa. La finalización marca etapas habilitadas completas, muestra el slot complete y evita solicitudes repetidas hasta reset.

El playground incorpora secciones Stepper y Wizard con ejemplos horizontal/vertical, validación, estado final y fuente completa. Ambos utilizan los temas de cada adapter y las APIs normalizadas.

Cada adapter debe exportar una estructura común.

Ejemplo conceptual:

```js
export default {
  name: 'basecoat',

  components: {
    Button,
    Input,
    Select,
    Checkbox,
    Textarea,
    Navbar,
    Sidebar,
    Card,
    Modal,
    Alert,
    Spinner
  },

  install(app, options) {
    // Inicialización opcional específica del adapter.
  }
}
```

La forma definitiva puede evolucionar durante la implementación, pero Basecoat y Bootstrap deben implementar exactamente el mismo contrato público.

El plugin de `core` será responsable de registrar los componentes con sus nombres públicos:

```text
UiButton
UiButtonGroup
UiBadge
UiIcon
UiList
UiListItem
UiInput
UiSelect
UiCheckbox
UiSwitch
UiTextarea
UiNavbar
UiSidebar
UiCard
UiAccordion
UiModal
UiDialog
UiDropdown
UiAlert
UiToast
UiSpinner
```

---

## 8. Instalación

API objetivo aproximada:

```js
import { createVueSkin } from '@vue-skin/core'
import BasecoatSkin from '@vue-skin/basecoat'

const skin = createVueSkin({
  adapter: BasecoatSkin
})

app.use(skin)
app.mount('#app')
```

Para Bootstrap:

```js
import { createVueSkin } from '@vue-skin/core'
import BootstrapSkin from '@vue-skin/bootstrap'

const skin = createVueSkin({
  adapter: BootstrapSkin
})

app.use(skin)
app.mount('#app')
```

El adapter se decide antes de montar la aplicación.

No se requiere hot-swap de adapter en runtime.

---

## 9. Componentes de la primera versión

La primera versión debe implementar:

### Formulario

- `UiInput`
- `UiSelect`
- `UiCheckbox`
- `UiTextarea`
- `UiButton`

### Layout / navegación

- `UiNavbar`
- `UiSidebar`

### Contenido / feedback

- `UiCard`
- `UiBlock`
- `UiModal`
- `UiDialog`
- `UiAlert`
- `UiSpinner`

No agregar una gran cantidad de componentes antes de validar correctamente estos contratos en ambos adapters.

---

## 10. Convenciones comunes

Las APIs públicas deben utilizar nombres semánticos propios de Vue Skin.

Ejemplo:

```vue
<UiButton
  variant="primary"
  size="sm"
  :disabled="false"
  :loading="saving"
>
  Guardar
</UiButton>
```

Evitar props que sean simplemente nombres de clases de Basecoat o Bootstrap.

Incorrecto:

```vue
<UiButton bootstrap-class="btn-outline-primary" />
```

Incorrecto:

```vue
<UiButton basecoat-variant="..." />
```

El código de negocio nunca debe conocer esas diferencias.

---

## 11. Campos de formulario

`UiInput`, `UiSelect` y `UiTextarea` deben compartir, cuando sea aplicable, una experiencia consistente para:

- `label`;
- ayuda descriptiva;
- tooltip;
- error de validación;
- `validator`, una función síncrona o asíncrona que devuelve vacío/`true` si es válido, y `false` o un mensaje si no lo es;
- estado disabled;
- estado readonly cuando corresponda;
- required;
- identificación accesible del campo.

API orientativa:

```vue
<UiInput
  v-model="username"
  label="Usuario"
  placeholder="Ingrese el usuario"
  help="Debe coincidir con el usuario corporativo"
  tooltip="Este valor será visible para los administradores"
  :error="errors.username"
  required
/>
```

### 11.1 Mensaje de ayuda

Prop sugerida:

```text
help
```

Debe mostrar información persistente o contextual debajo/cerca del campo según las convenciones visuales del adapter.

### 11.2 Tooltip

Prop sugerida:

```text
tooltip
```

Debe proporcionar ayuda adicional no intrusiva.

Cada adapter decide cómo renderizarla. Puede usar capacidades nativas, componentes propios del framework o una implementación interna.

La presencia del tooltip no debe modificar la API de la aplicación.

### 11.3 Error

Prop sugerida:

```text
error
```

Casos mínimos:

```vue
<UiInput :error="'El usuario es obligatorio'" />
```

y:

```vue
<UiInput :error="null" />
```

Cuando existe un error:

- debe mostrarse visualmente;
- el campo debe adquirir el estado inválido correspondiente al adapter;
- deben aplicarse atributos ARIA apropiados cuando sea posible;
- el mensaje debe quedar asociado al control.

La ayuda normal y el error son conceptos distintos.

### 11.4 Floating labels

En Terminal y WebTUI, el foco de los campos cambia únicamente el color del borde existente, sin agregar outline o sombra ni modificar su grosor. En las cajas de WebTUI se colorea el borde de la caja mediante `--box-border-color`. Los estados de error conservan su color de validación.

`UiInput`, `UiInputGroup` y `UiInputLookup` admiten `labelPosition`: `top` por defecto o `inline`. Con `label-position="inline"`, la etiqueta y el control completo comparten fila; ayuda y error ocupan la columna del campo debajo del control. La etiqueta puede envolver texto largo y el control utiliza el ancho restante. Respeta la dirección de lectura (RTL), conserva el label asociado al input, atributos, eventos y validación. Sin label no se reserva una columna. `inline` tiene prioridad sobre `floating`; al volver a `top` se recupera el comportamiento flotante solicitado. En WebTUI la etiqueta inline queda fuera de la caja. InputGroup hereda la opción de Input, y el lookup la pasa al grupo que contiene código, botón y descripción.

La columna de la etiqueta tiene un ancho fijo compartido (`min(12rem, 35%)` por defecto) y el label usa `text-align: end`, de modo que en un mismo contenedor las etiquetas quedan alineadas a la derecha (a la izquierda en RTL) y los controles tienen el mismo tamaño. La variable CSS `--ui-inline-label-width` sobrescribe ese ancho en cualquier ancestro y se hereda, sin añadir props ni modificar el contrato de adapters; la ayuda y el error siguen la columna del control. Cada campo inline define su propia rejilla, así que dentro de `row`/`col` la alineación se da por pares cuando las columnas tienen el mismo ancho; para alinear todos los campos entre sí se colocan en un único contenedor sin columnas intermedias. El playground muestra la versión inline de `UiInputGroup` apilada y dentro de un `row`, con la fuente completa.

`UiInput` y `UiSelect` admiten la prop booleana `floating` (false por defecto). Requiere `label`; sin él se conserva el control normal. En Bootstrap, `form-floating` contiene directamente el control y luego su label asociado; ayuda y error quedan fuera de ese wrapper. No cambia `v-model`, eventos, validación, atributos o estados disabled/readonly.

En WebTUI, `UiInput` y `UiInputGroup` usan la misma caja redondeada para sus campos con etiqueta. Con `floating`, la etiqueta se ubica sobre el borde al recibir el foco o al mostrar un valor. Si el grupo incluye un prefijo, la etiqueta queda en el borde para dejar espacio al prefijo.

Para `UiInput`, se admite con `text`, `password`, `email`, `search`, `tel`, `url`, `number`, `date`, `time` y `datetime-local`; otros tipos conservan el label normal. En Bootstrap se usa el label como placeholder de respaldo, ya que el CSS oficial depende de `:placeholder-shown`. Los campos de fecha/hora que no muestran placeholder nativo mantienen el label elevado. Para `UiSelect`, el label siempre está elevado; con atributos `multiple` o `size` se conserva el label normal, conforme a las limitaciones oficiales de Bootstrap.

### 11.5 Slots auxiliares

Evaluar slots opcionales como:

```text
label
help
error
prefix
suffix
```

No agregar slots sin una necesidad clara.

---

## 12. `UiButton`

`shortcut?: string | false` permite activar el mismo `click` del botón desde el teclado. Ejemplo: `<UiButton shortcut="Ctrl+S" @click="guardar">Guardar</UiButton>`. `false` desactiva el atajo y el cambio de prop se aplica sin remontar. Los seis adapters comparten `useButtonShortcut` de core y el registro declarativo de teclado: no actúa con `disabled`, `loading`, botones ocultos o dentro de un fieldset deshabilitado; tampoco en campos editables ni sobre un modal de fondo. Se limpia al desmontar. No agrega texto al botón: la aplicación decide cómo presentar el atajo. Con `type="submit"`, el clic conserva el envío y la validación nativa del formulario. `UiLink` declara la misma prop `shortcut` y comparte el comportamiento por teclado (sin `loading`): se activa el clic del enlace con `useLinkShortcut` de core, respetando `disabled`, enlaces ocultos, campos editables y la prioridad del modal activo.

La altura predeterminada de `UiButton` coincide con la de un campo `UiInput` de tamaño normal. Los tamaños explícitos `sm` y `lg` permiten variar la altura.

Contrato inicial sugerido:

```text
Props:
- variant
- size
- disabled
- loading
- type
- shortcut

Events:
- click

Slots:
- default
- icon (opcional)
```

Variantes comunes iniciales:

```text
primary
secondary
success
danger
warning
info
ghost
```

Un adapter puede degradar razonablemente una variante si su framework no tiene equivalencia exacta.

La API no debe exponer nombres internos del framework.

---

### 12.1 `UiButtonGroup`

Agrupa botones relacionados sin exponer la estructura interna del framework.

```text
Props: size, vertical, label
Slots: default
```

### 12.2 `UiBadge`

```text
Props: variant, pill
Slots: default
```

---

## 13. `UiInput`

### `UiInputOtp` y `UiOtpVerification`

`UiInputOtp` es requerido en los cinco adapters. Sigue la interacción de [Input OTP de Basecoat](https://basecoatui.com/components/input-otp/): un único input nativo, un único valor enviado por formulario y casillas decorativas con `aria-hidden`. Vue controla el comportamiento; no requiere actualizar Basecoat ni cargar su runtime global. Cada adapter posee su DOM y estilos locales; core comparte únicamente props y lógica mediante `useInputOtp`.

Props: `modelValue` (string, conserva ceros iniciales), `id`, `name`, `label`, `help`, `tooltip`, `error`, `validator`, `length` (6, entero limitado a 1–64), `groupSize` (0: secuencia continua), `separator` (`-`), `mode` (`numeric` o `alphanumeric`, caracteres ASCII), `password`, `disabled`, `readonly`, `required`, `autocomplete` (`one-time-code`). Los grupos separan visualmente cada `groupSize` caracteres; el modelo no contiene delimitadores. El pegado admite secuencias continuas o separadas por el delimitador configurado; se rechaza la inserción completa si incluye caracteres ajenos al modo y se limita a `length`. Al escribir se reemplaza el carácter en la posición del cursor y se avanza. Se mantienen selección, flechas, eliminación, copiar/pegar y composición nativa. Password utiliza input password y puntos decorativos; no muestra el código en las casillas.

Eventos: `update:modelValue`, `input`, `change`, `focus`, `blur`. Expone `focus()` y `validate(): Promise<boolean>`. Valida en blur: un valor presente o requerido debe estar completo y respetar el modo; luego ejecuta `validator`. `error` externo tiene prioridad visual. Edición limpia errores internos; las validaciones pendientes se invalidan al editar o cambiar el modelo. Los atributos adicionales se aplican al input; ayuda y error quedan asociados por ARIA. Reset del formulario recupera el valor inicial. El autocompletado SMS depende del dispositivo y del navegador.

`UiOtpVerification`, de `@vue-skin/layouts`, compone `UiCard`, `UiInputOtp` y `UiButton`, siguiendo el pequeño formulario de la referencia. Props: `modelValue`, `title`, `description`, `label`, `submitLabel`, `resendLabel`, `length`, `groupSize` (3), `separator`, `mode`, `password`, `error`, `validator`, `disabled`, `loading`, `fullHeight` (true). Eventos: `update:modelValue`, `submit(code)` tras validación completa y `resend` por acción explícita. Slot `footer` para recuperación, soporte o resultados. Bloquea envíos simultáneos durante validación y carga; no autentica, genera códigos ni consulta servicios. El playground ofrece todos los estados y la pantalla independiente `?layout=otp-verification` en cada adapter.

Contrato inicial sugerido:

```text
Props:
- modelValue
- label
- type
- name
- placeholder
- help
- tooltip
- error
- validator
- disabled
- readonly
- required
- autocomplete

Events:
- update:modelValue
- input
- change
- focus
- blur
```

El componente expone `validate()`: ejecuta `validator`, muestra el error resultante y devuelve `Promise<boolean>`. También se ejecuta al perder foco.

La prop `keyNextItem?: string | boolean` declara la tecla que pasa el foco al siguiente campo, sin alterar Tab ni Shift+Tab. `UiInput`, `UiInputGroup` y `UiInputLookup` la comparten desde `Input.vue` mediante `useInputNextKey` de core. El atributo sin valor (`true` o `''`) equivale a `Enter`; acepta otra tecla o combinación (`F4`, `Ctrl+ArrowDown`) y `false` la desactiva. La cadena de navegación se forma, en orden del documento, con los campos que declaran la prop; se omiten deshabilitados, ocultos y los de un modal distinto al activo. El atajo se registra con `focusOnly` y `allowEditable`, por lo que solo actúa sobre el control enfocado y tiene prioridad sobre los atajos de pantalla. Valida antes de avanzar: si `validate()` falla, conserva el foco y muestra el error; si no hay siguiente campo, no consume la tecla. Las validaciones asíncronas se protegen contra acciones duplicadas y los registros se limpian al desmontar. Quedan fuera de esta primera integración `UiAutocomplete`, `UiSelect`, `UiTextarea` y la configuración explícita de orden o de campos `readonly`. Las librerías externas se adaptan desde la aplicación; por ejemplo, una función puede llamar `schema.validateAt('nombre', { nombre: value })`.

Con `type="password"`, `UiInput` y `UiInputGroup` incluyen automáticamente un botón de ojo para mostrar u ocultar la contraseña en los cinco adapters. El campo empieza oculto; el botón alterna el tipo HTML entre `password` y `text` sin cambiar el valor ni emitir eventos de edición o enviar el formulario. Tiene un nombre accesible de acción («Mostrar contraseña» / «Ocultar contraseña») y `aria-controls` asociado al input. Funciona con teclado y conserva el foco del campo al pulsarlo con el ratón. Se deshabilita con `disabled`; con `readonly` permite consultar el valor. Cambiar `type` o `disabled` restablece la visibilidad a oculta. Conserva etiquetas flotantes, ayuda, errores, atributos HTML y complementos de `UiInputGroup`; `UiLogin` hereda este comportamiento al usar `UiInput`.

### `UiLov` (WebTUI)

Las divisiones horizontales y verticales de DataTable están habilitadas por defecto en Lov (`horizontalBorders` y `verticalBorders`, booleanas configurables). La fila activa o seleccionada utiliza el fondo primario y su texto contrastante. El clic en cualquier celda actualiza la selección local y emite `update:selected(id)` además de `select(item)`; `v-model:selected` permite controlarla desde la aplicación y restaurarla al abrir. Las filas deshabilitadas no se pueden seleccionar.

Consulta independiente disponible solo en WebTUI. El adapter registra `UiLov` mediante `install`, siguiendo la convención de componentes específicos (TreeView en Bootstrap); no se exige a los demás adapters. Exporta también `Lov` y el subpath `components/Lov`. Compone `Modal.vue`, `Input.vue` para el filtro y `DataTable.vue` para las columnas código/nombre. Conserva el tema y los controles del adapter. En WebTUI, DataTable ofrece los slots opcionales `row({ row, index, columns })` y `empty`; sin ellos mantiene su representación original. Lov utiliza estos slots para conservar selección por fila y mensajes configurables, con el filtro interno de DataTable desactivado.

`v-model` controla la apertura. Props: `items` (registros con IDs únicos y estables), `selected`, `title`, `valueKey` (`id`), `codeKey` (`codigo`), `labelKey` (`nombre`), `codeLabel`, `nameLabel`, `query`, `filterPosition` (`top`, `bottom`, `external`). Cada registro puede tener `disabled`. La búsqueda por código/nombre ignora acentos y mayúsculas desde el primer carácter. `v-model:query` sincroniza la consulta. Arriba/abajo colocan el input fuera del scroll de resultados; external omite el filtro y permite controlarlo desde la aplicación. Los controles fuera de un diálogo nativo no son interactivos mientras está abierto.

Más props: `filterLabel`, `emptyText`, `noResultsText`, `cancelLabel`, `closable` (false), `disabled`, `closeOnSelect` (true), `width` (`40rem`), `height` (`28rem`), `codeWidth` (`8rem`). Ancho/alto admiten string CSS o píxeles numéricos y se limitan al viewport. Slots: `item({ item, active })` para el nombre y `footer` antes de Cancelar. Eventos: `select(item)` entrega el registro original; `cancel`, `open`, `closed`, `update:modelValue`, `update:query`. Elegir cierra por defecto. Escape y Cancelar cierran incluso sin botón de cierre en el header; el backdrop no cierra. Modal devuelve el foco al disparador.

Al abrir se enfoca filtro o primera fila habilitada. Desde el filtro, ↓/↑ van al primer/último resultado; Enter enfoca el primero. En resultados, flechas/Home/End saltan deshabilitados; Enter/Espacio seleccionan con el botón nativo. No modifica registros ni consulta endpoints. El playground ofrece `UiLov` solo en WebTUI.

### `UiInputLookup`

`UiInputLookup` reúne el código, el botón y la descripción en el `InputGroup` del adapter. `codeWidth` ajusta el ancho del código y su valor predeterminado es `20%`. Acepta medidas CSS o números en píxeles. El campo deshabilitado de descripción ocupa el espacio restante y muestra la etiqueta cuando el código coincide con los datos locales o con los valores ya cargados del endpoint.

`UiInputLookup` es un campo con lista de valores. Su prop `values` admite un array de objetos `{ label, value, disabled? }`, un endpoint GET que devuelva ese array o un objeto con `data` o `endpoint` y las opciones `title`, `width`, `height`, `showButton` y `shortcut`. El modal muestra la etiqueta y el valor de cada opción. Al elegirla, el valor (string o número) se aplica a `v-model`. El evento `select` entrega el objeto original y se valida el valor aplicado. El endpoint se consulta al abrir, muestra estados de carga, vacío y error, y se cancela al cerrar.

La lista reutiliza el modal del adapter en los seis paquetes incluidos. Los adapters externos pueden registrar su propia implementación como `components.InputLookup`. Por debajo de 768 px ocupa toda la pantalla. Desde ese ancho es un modal centrado y admite medidas CSS o números en píxeles. El botón opcional tiene una flecha y el atajo desde el input es `Alt+ArrowDown` por defecto. También admite `F4` o `false`. Dentro del modal, las flechas y Home/End recorren las opciones habilitadas, Enter elige y Escape cierra. Al cerrar vuelve el foco al control desde el que se abrió. Los campos deshabilitados, de solo lectura y de contraseña no abren el selector.

Al abrir, el foco pasa a **Filtrar valores**. La búsqueda encuentra coincidencias parciales en `label` y `value`, sin distinguir acentos ni mayúsculas. Filtra en memoria también cuando las opciones se obtienen de un endpoint. Desde el filtro, **↓** enfoca el primer resultado habilitado.

### `UiAutocomplete`

Campo de texto con sugerencias locales y el mismo aspecto que `UiInput`. Props: `modelValue` (texto), `data`, `minLength` (2 por defecto), `requireMatch` (true por defecto), `id`, `name`, `label`, `placeholder`, `help`, `tooltip`, `error`, `validator`, `disabled`, `readonly`, `required` y `autocomplete` (atributo HTML; por defecto `off`). Eventos: `update:modelValue`, `select`, `input`, `change`, `focus` y `blur`.

`data` acepta strings u objetos `{ label, value }` con campos adicionales opcionales. Filtra por cualquier parte de la etiqueta, ignorando mayúsculas y acentos, desde `minLength` caracteres de texto recortado. `minLength` admite 0 para mostrar todos al enfocar; valores negativos se consideran 0. No modifica `data`. Al elegir, `v-model` recibe la etiqueta y `select` emite el elemento original para acceder a su ID u otros campos. No realiza peticiones remotas.

Las sugerencias se abren al enfocar o escribir si se alcanza el mínimo. Con `requireMatch: true`, una coincidencia única al escribir o pegar se selecciona automáticamente. Al borrar se conserva el texto editado. Las sugerencias se cierran al elegir, perder el foco, pulsar Escape o Tab. Flechas arriba y abajo recorren las opciones. Enter selecciona la opción activa o la única sugerencia visible sin enviar el formulario. Si hay varias y ninguna está activa, Enter conserva su comportamiento normal. Los estados `disabled`, `readonly` y la composición IME impiden mostrar y elegir sugerencias. El campo usa semántica combobox/listbox y conserva el foco al elegir.

Expone `validate()` y valida automáticamente al perder el foco. Por defecto (`requireMatch: true`), el texto no vacío debe coincidir con una etiqueta completa de `data`, ignorando mayúsculas, acentos y espacios externos. Una coincidencia parcial solo sirve para buscar; no es un valor válido. Se puede elegir una sugerencia o escribir su etiqueta completa. `select` solo se emite al elegir una opción, no al validar texto escrito. Para permitir texto libre, utiliza `:require-match="false"`. Un valor vacío es válido salvo con `required`. El mínimo de caracteres controla la búsqueda, no la validación de una etiqueta completa.

Después de las comprobaciones de campo obligatorio y coincidencia, ejecuta el `validator` opcional; muestra sus mensajes y respeta `error` externo. Al editar se limpia el error interno y al perder foco se vuelve a validar. Los atributos HTML, `class` y `style` adicionales se aplican al input. Bootstrap usa `form-control` y los estilos oficiales `dropdown-menu` / `dropdown-item`, con un panel del ancho del campo y scroll propio. La implementación inicial se incluye en el adapter Bootstrap; el contrato permanece en core.

### 13.1 `UiInputGroup`

Reutiliza `UiInput` para el campo, la validación, la etiqueta, la ayuda y los errores. El contenedor del grupo reúne el campo con sus complementos de prefijo y sufijo.

```text
Props: mismas de UiInput, prefix, suffix
Slots: prefix, suffix
```

Los slots permiten usar texto, iconos o botones como complementos del campo.
Los botones que se colocan directamente en el grupo se estiran a la altura del campo.

Tipos HTML razonables deben propagarse cuando sea posible:

```text
text
password
email
number
date
time
search
tel
url
datetime-local
```

Con `type="number"`, el valor no vacío emitido por `v-model` es un número; vacío permanece como cadena vacía. Con `type="date"`, el valor usa el formato nativo `YYYY-MM-DD`.

---

### 13.1 `UiList` y `UiListItem`

Lista de contenido general; los adapters determinan el markup y estilo de cada item.

```text
UiList props: title, divided, bordered, filter, minLength

UiListItem props:
href, target, header, title, subtitle, text, footer, after,
badge, badgeVariant, active, disabled, groupTitle, tooltip, filterText

UiListItem events: click
UiListItem slots: media, default, end

UiLink props: href, target, disabled, shortcut
UiLink events: click

### 13.2 `UiIcon`

```text
Props: name, label, size
```

`name` debe ser una referencia Iconify literal, por ejemplo `mdi:home`. En proyectos Vite, `icon-forge` detecta esas referencias y emite CSS local únicamente para los iconos utilizados; la aplicación desplegada no consulta Iconify en runtime.

`size` acepta los tamaños semánticos `xs` (`.75em`), `sm` (`1em`), `md` (`1.25em`), `lg` (`1.5em`) y `xl` (`2em`), además de una dimensión CSS directa. Los valores numéricos, como `24` o `"24"`, se interpretan como píxeles; también se admiten valores como `"1.25em"` o `"24em"`.
```

La presencia del slot `media` indica que el item contiene contenido multimedia. Las características de router, swipeout, sortable y smart select de Framework7 no son parte de este contrato.

Cuando existe `badge`, ocupa la posición final del item y reemplaza visualmente a `after`.

En Bootstrap, las listas y los items normales tienen fondo transparente para mostrar el fondo del contenedor. Los estados de selección y hover y los encabezados `groupTitle` conservan sus fondos de Bootstrap.

`UiList` tiene el buscador habilitado por defecto (`filter: true`); se puede ocultar y desactivar con `:filter="false"`. La búsqueda se aplica automáticamente al escribir desde `minLength` caracteres (2 por defecto), contando el texto sin espacios externos. No requiere pulsar Buscar ni Enter; ambos siguen disponibles y no envían ni recargan la página. Ignora mayúsculas y acentos. Al vaciar el campo o reducirlo por debajo del mínimo se restaura inmediatamente la lista completa, incluidos sus grupos, sin mostrar «Sin resultados». `minLength` es configurable y admite 0; los valores negativos se consideran 0. Busca en `header`, `title`, `subtitle`, `text`, `footer`, `after`, `badge` y `filterText`. Este último aporta palabras adicionales para contenido personalizado en slots, cuyo texto no se inspecciona automáticamente.

Cada lista mantiene su propio filtro. Los items se mantienen montados al ocultarse, preservando el estado de sus slots. Un `groupTitle` encabeza los items siguientes hasta el próximo `groupTitle`; durante una búsqueda se oculta si ese grupo no tiene coincidencias. Si no hay resultados se muestra un mensaje accesible. Con `:filter="false"` se muestran todos los items y no se renderiza el buscador.

El formulario de búsqueda permanece visible en la parte superior del contenedor de scroll mediante posicionamiento sticky, con fondo opaco adaptado al tema para que los items no se vean a través del buscador.

---

## 14. `UiSelect`

Contrato inicial:

```text
Props:
- modelValue
- label
- options
- placeholder
- help
- tooltip
- error
- disabled
- required
```

Formato inicial recomendado para opciones:

```js
[
  { value: 'A', label: 'Activo' },
  { value: 'I', label: 'Inactivo' }
]
```

Considerar soporte futuro para grupos sin complicar la primera versión.

---

## 15. `UiCheckbox`

Contrato inicial:

```text
Props:
- modelValue
- label
- help
- tooltip
- error
- disabled
- required
- trueValue
- falseValue

Events:
- update:modelValue
- change
```

Debe funcionar correctamente con valores booleanos como caso principal.

---

### 15.1 `UiRadio`

Selecciona un único valor dentro de un grupo de radios que comparten `v-model` y `name`.

```text
Props: modelValue, value, name, label, help, tooltip, error, disabled, required
Events: update:modelValue, change
```

---

### 15.2 `UiSwitch`

Control binario para activar o desactivar una preferencia.

```text
Props: modelValue, label, help, tooltip, error, disabled, required, trueValue, falseValue
Events: update:modelValue, change
```

Los adapters pueden usar su control visual propio, pero deben exponer semántica accesible de switch.

---

## 16. `UiTextarea`

Debe seguir el contrato de campos y agregar, como mínimo:

```text
rows
maxlength
```

Debe soportar:

```text
label
help
tooltip
error
```

---

## 16.1. Componentes de estructura: `UiContainer`, `UiRow`, `UiCol`

La grilla pertenece a los componentes del adapter, no a `@vue-skin/layouts`: define unidades de distribución reutilizables. Core centraliza la API y cada adapter realiza la conversión a su framework. Los layouts son composiciones completas y pueden usar estos componentes o CSS agnóstico interno cuando convenga. La implementación inicial es Bootstrap; Basecoat sigue pendiente, según la política Bootstrap-first.

`UiContainer` tiene la prop `fluid` (false por defecto). Sin ella centra el contenido y limita su ancho progresivamente según el breakpoint; con `fluid` ocupa todo el ancho disponible, conservando padding lateral.

`UiRow` recibe `gap`: `none`, `xs`, `sm`, `md` (por defecto), `lg`, `xl`. Controla la separación horizontal y vertical entre columnas. En Bootstrap se convierte respectivamente a `g-0`, `g-1`, `g-2`, `g-3`, `g-4`, `g-5`, cuyos valores predeterminados son 0, .25rem, .5rem, 1rem, 1.5rem y 3rem. Son valores nominales: personalizar el espaciado del framework modifica sus tamaños físicos.

`UiCol` recibe `span`, `sm`, `md`, `lg`, `xl`, `xxl`. Cada valor admite un entero de 1 a 12 (también como string) o `auto`. `span` es el ancho inicial; sin él, reparte el espacio disponible por igual con las demás columnas flexibles. `auto` utiliza el ancho del contenido. Las props responsive se aplican desde su breakpoint, heredándose hacia arriba hasta otra sobrescritura. Breakpoints comunes mínimos: sm 576px, md 768px, lg 992px, xl 1200px, xxl 1400px. El ancho numérico representa esa fracción de una fila de 12 columnas; las columnas pasan a otra línea cuando no caben. Una columna sin props responsive no se apila automáticamente: utiliza `span="12"` para ocupar una fila completa en móvil.

Los tres componentes reciben el slot `default` y propagan atributos HTML, `class` y `style` a su raíz. La jerarquía de uso es Container → Row → Col; las filas anidadas van dentro de una Col. Bootstrap utiliza únicamente `container` / `container-fluid`, `row`, `g-*` y `col-*` oficiales, sin CSS de grilla a medida. El playground agrupa estos componentes en la sección Grid con ejemplos y su fuente completa.

---

## 17. `UiNavbar`

Debe abstraer comportamiento, no estructura HTML.

Contrato inicial sugerido:

```text
Props:
- title
- fixed
- sticky

Slots:
- brand
- default
- start
- end
```

Evitar modelar el componente según la estructura exacta de `.navbar` de Bootstrap.

---

### 17.1 `UiThemeSwitcher`

Alterna el tema visual global mediante `v-model` con los valores `light` y `dark`.

```text
Props: modelValue, storageKey, persist
Events: update:modelValue, change
```

El switcher utiliza el servicio de apariencia de su aplicación; no mantiene un tema independiente. Su `v-model` sigue representando el modo efectivo (`light` o `dark`). Al pulsarlo elige un modo explícito, dejando el modo sistema. Emite `change` por interacción y sincroniza `update:modelValue` cuando otro control o el sistema cambia el modo efectivo. Se conservan `persist` y `storageKey` para la escritura del modo legado (`themeMode` por defecto); `theme.persist: false` en el plugin desactiva toda lectura/escritura persistente. Las preferencias nuevas se guardan juntas con el servicio.

### 17.2 Apariencia compartida y `UiThemeSelector`

Presentación de `UiThemeSelector`: por defecto un botón cuadrado de paleta abre un `UiModal` pequeño (`sm`) y centrado. El panel se monta al abrir y se desmonta después de terminar el cierre; al cerrar se devuelve el foco al botón, conservando las preferencias. La prop `inline` (false por defecto) muestra el panel sin botón ni modal. `label` (por defecto Apariencia) personaliza título y nombre accesible del disparador. `UiAppLayout` integra este botón junto a `UiThemeSwitcher`. Las muestras de color son botones circulares sin texto visible, con `title`, `aria-label` y `aria-pressed`; la selección tiene un contorno además del color.

`createVueSkin({ adapter, theme? })` expone `skin.theme` y proporciona el mismo servicio mediante `useTheme()` a sus componentes. El estado es por instancia del plugin, no un singleton global. `theme` admite valores iniciales `mode`, `color`, `vibrant`, `monochrome`, además de `persist` (true), `storageKey` (`vue-skin:theme`) y `target` (elemento raíz opcional; Bootstrap utiliza `document.documentElement` por defecto). Para varias aplicaciones simultáneas con apariencias distintas, usar targets separados; sin target el efecto visual es global al documento.

Preferencias: `{ mode: 'system', color: 'blue', vibrant: false, monochrome: true }`. `mode` admite `light`, `dark`, `system`; `resolvedMode` es un computed con el modo efectivo. En modo sistema escucha cambios de `prefers-color-scheme`; elegir claro/oscuro deja de seguirlos hasta volver a sistema. `vibrant: true` usa acentos más vivos/luminosos y false los suaviza; `monochrome: true` conserva fondos neutros del modo actual, false añade un tinte leve del acento. No se aplica un filtro de brillo a la interfaz.

El servicio tiene `state` readonly, `colors`, `setTheme(patch)`, `setMode(mode)`, `setColor(color)`, `setVibrant(boolean)`, `setMonochrome(boolean)` y `reset()`. Los setters validan las opciones y persisten el objeto completo. Inicialización: defaults, preferencias guardadas (o modo legado `themeMode` si no hay JSON nuevo), y valores explícitos de `theme` con prioridad. `persist: false` omite almacenamiento; JSON inválido o storage bloqueado no impiden arrancar. El estado compartido se sincroniza dentro de la aplicación, no entre pestañas. Al desmontar la última app usuaria del plugin se eliminan watchers/listeners y recursos del adapter.

Core solo define el estado, persistencia, inyección y contrato, sin CSS ni conocimiento de Bootstrap. El hook opcional del adapter es `theme: { colors: [{ value, label, color }], create({ target }) }`; `create` devuelve `{ apply(snapshot), dispose() }`. El snapshot contiene las preferencias y `resolvedMode`. Bootstrap genera una hoja CSS identificada y acotada al target, usa `data-bs-theme` y variables Bootstrap para fondos, enlaces, acento y estados de botones, selección y foco. Al desmontar elimina su hoja y restaura los atributos previos del target si sigue siendo su propietario.

La paleta inicial de Bootstrap ofrece `blue`, `indigo`, `purple`, `pink`, `red`, `orange`, `teal`, `green`. Se ajusta el contraste del texto de botones primarios (también hover/active) y enlaces; se conserva la paleta semántica success/warning/danger y los estilos de validación. Colores explícitos de datasets de Chart, estilos inline y overrides propios de la aplicación no se recolorean. Un CSP que bloquee estilos dinámicos requiere autorizar este mecanismo antes de usar el selector.

`UiThemeSelector` tiene la prop opcional `modelValue` (preferencias parciales) y eventos `update:modelValue` (snapshot completo sincronizado) y `change` (interacción). También funciona sin `v-model`, usando directamente el servicio compartido. Incluye tres botones de solo icono para modo: sol (Claro), luna (Oscuro) y círculo de dos mitades (Sistema), con tooltip, nombre accesible y selección exclusiva mediante `aria-pressed`. El acento también usa botones con `aria-pressed`; se mantienen switches Vibrant/Monochrome y restablecer. No requiere un host adicional. Bootstrap se implementa primero; los demás adapters incorporarán la misma API con sus propias paletas. El playground ofrece selector, vista previa y fuente completa bajo `UiThemeSelector`, sincronizado con el switcher del navbar.

---

## 18. `UiSidebar`

Contrato inicial sugerido:

```text
Props:
- modelValue (abierto/cerrado)
- position
- width
- breakpoint (`sm`, `md`, `lg`, `xl` o `xxl`; por defecto `lg`)

Events:
- update:modelValue
- open
- close

Slots:
- header
- default
- list
- footer
```

Métodos internos y animaciones pueden ser diferentes entre adapters.

El slot `header` recibe contenido Vue arbitrario, no una cadena HTML. En Bootstrap, su contenedor ocupa todo el ancho disponible, permite texto multilínea y tiene altura automática sin encogerse cuando el cuerpo hace scroll. El mismo contenido se utiliza en escritorio y en el offcanvas móvil.

En Bootstrap, el sidebar es un offcanvas responsivo: por debajo de `breakpoint` funciona como panel superpuesto; desde ese punto se integra al layout como un `aside` que ocupa espacio junto al contenido principal.

El cuerpo de `UiSidebar` en Bootstrap no tiene padding superior, de modo que el contenido comienza inmediatamente debajo del header, también en el offcanvas móvil. Conserva los márgenes laterales y el scroll propio; un filtro de `UiList` permanece visible al desplazar la navegación. Este ajuste pertenece al sidebar, no a `UiAppLayout`.

---

## 19. `UiCard`

Contrato mínimo:

```text
Props:
- title

Slots:
- header
- default
- footer
```

No replicar toda la API de cards de Bootstrap.

---

### 19.1 `UiAccordion`

Representa una lista de paneles expandibles controlada por `v-model`.

```text
Props: modelValue, items, flush
Events: update:modelValue
```

Cada elemento de `items` debe incluir al menos `id`, `title` y `content`.

### 19.2 `UiTabs`

Conjunto de pestañas controlado por `v-model`.

```text
Props: modelValue, items, justified
Events: update:modelValue, change
Slots: panel ({ item })
```

Cada elemento de `items` incluye `id`, `label`, `content` y opcionalmente `disabled`.

### 19.3 `UiDataTable`

Tabla de datos con búsqueda local, implementada inicialmente en Bootstrap.

Props: `data` (array de objetos JSON), `header`, `title`, `footer`, `detailLabel`, `filter`, `showId`, `verticalBorders`, `horizontalBorders`, `scroll` y `striped`.

`header` es un objeto ordenado por campos: `{ nombre: { label: 'Nombre', align: 'start' }, saldo: { label: 'Saldo', align: 'end' } }`. `align` acepta `start`, `center` y `end` y se aplica al encabezado y sus celdas. Si se omite `header`, las columnas se infieren de las claves de los datos. `showId` controla la columna `id` real (no genera índices), oculta por defecto.

`filter` muestra un input y botón Buscar. Buscar o Enter filtra por los valores de todos los campos, incluidos objetos anidados, sin distinguir mayúsculas ni acentos. Vaciar la búsqueda restaura todas las filas. No modifica `data`.

Los bordes horizontales están activos por defecto; los verticales y las filas rayadas (`striped`) son opcionales. `scroll` admite `true` (altura máxima de `24rem`) o una altura CSS como `"20rem"`; la tabla también permite desplazamiento horizontal en pantallas estrechas. El título y los colores respetan el tema del adapter.

`footer` admite texto, o puede reemplazarse con el slot `footer`, que recibe `{ data, total }`: filas filtradas y cantidad original de filas.

El slot `detail` recibe `{ row, index }` por fila y añade una columna final de contenido personalizado, destinada a acciones CRUD. `detailLabel` permite cambiar su encabezado (por defecto `Acciones`). Sin ese slot no se agrega ninguna columna. El índice corresponde a las filas filtradas; la aplicación debe usar el ID real para identificar registros.

El slot `actions` recibe `{ data, total }` (filas filtradas y cantidad original) y muestra acciones generales junto al filtro, fuera del formulario de búsqueda. También funciona con `filter: false`. La barra se adapta a pantallas estrechas pasando las acciones a otra línea; no agrega columnas ni altera el filtrado. Agregar, exportar o cualquier otra acción se implementa en la aplicación mediante componentes públicos como `UiButton`. El ejemplo permite agregar clientes de demostración y exportar las filas filtradas a JSON.

En Bootstrap, la barra completa (filtro y acciones juntos) ocupa el 50% del ancho de la tabla desde `lg` (992px) y el 100% en pantallas menores, mediante `col-12 col-lg-6` oficiales. El ancho de la tabla y de sus columnas no cambia.

### `UiTreeView` en Bootstrap

El adapter Bootstrap registra `UiTreeView` como componente opcional. Recibe `items` anidados, `modelValue`, `label` y `orientation` (`vertical` por defecto o `horizontal`). Cada hoja emite `update:modelValue` con su ID y `select` con el objeto original. Las ramas usan `details` y `summary` para expandirse. En un menú horizontal, los submenús se despliegan debajo desde 768 px.

### `UiMenu`

La prop `shortcut?: string | false` abre el menú y enfoca su primera opción habilitada. No emite `select` ni alterna el cierre si ya estaba abierto. El atajo se registra en el administrador compartido: respeta `disabled`, los campos editables y la prioridad del modal activo; se actualiza al cambiar la prop y se limpia al desmontar. El atributo `aria-keyshortcuts` del disparador anuncia la combinación. Ejemplo: `<UiMenu label="Operaciones" shortcut="Ctrl+O" :items="operaciones" />`. Los atajos de `items[].shortcut` conservan su función de ejecutar una opción.

Los adapters incluidos registran `UiMenu` como componente opcional del contrato. Comparten la lógica de interacción y usan los botones y colores del adapter. `items` contiene opciones, ramas y separadores con IDs únicos por nivel. Los atajos declarados con `shortcut` se registran en core mientras el menú está montado, incluso cerrado. Se omiten en campos editables y solo se ejecutan dentro del modal activo cuando está abierto. La aplicación recibe la opción original mediante `select`. Escape cierra el nivel activo y restaura el foco en su disparador.

### Administrador de atajos

`provideKeyboardContext(tipo, elemento)` delimita los atajos que registren los componentes descendientes. Los tipos son `application`, `screen`, `modal` y `selector`. El elemento puede ser un ref o una función y debe contener el foco. `useKeyboardShortcut({ key, element, enabled, focusOnly, allowEditable, run })` registra una acción desde `setup` y la limpia al desmontar. `key` admite una tecla, una combinación o `false`. Las combinaciones aceptan los modificadores en cualquier orden y reconocen `Ctrl` y `Control`.

Un control enfocado con `focusOnly` tiene la prioridad más alta. Luego se consideran selector, modal, pantalla y aplicación. Dentro de un nivel, se prioriza el elemento que contiene el foco. Si sigue habiendo empate para la misma combinación, se ejecuta la primera acción registrada. El modal activo bloquea los atajos del fondo. Core respeta las teclas consumidas por los controles, la composición de texto y las preferencias de edición. Mientras una acción devuelve una promesa pendiente, su atajo se consume sin ejecutarla de nuevo.

### 19.4 `UiDataTableColumnButton`

Renombrado desde `UiDataTableButton`; actualizar usos y tipos al nuevo nombre. Es un componente público de acciones por fila, distinto del slot `actions` de la tabla.

Renderiza botones o enlaces para las acciones de una fila. Recibe `items`, un array de objetos `{ label, icon?, link?, value?, variant?, disabled? }`, y las props comunes `size` (por defecto `sm`, con el tamaño normal de `UiButton` en WebTUI) y `variant` (por defecto `outline-secondary`). Cada opción con `link` se renderiza como enlace; las demás como botones. `disabled` impide navegar o ejecutar la acción.

Al pulsar un botón sin `link`, emite `select` con el objeto original. La aplicación vincula la acción a la fila desde el slot: `<template #detail="{ row }"><UiDataTableColumnButton :items="acciones" @select="ejecutar($event, row)" /></template>`. El componente no modifica datos ni realiza peticiones por sí mismo.

Los iconos usan `UiIcon`. Como `icon-forge` detecta referencias estáticas, los nombres dinámicos provenientes del array deben estar incluidos entre las referencias que escanea el proyecto. El playground incluye referencias literales de sus tres iconos junto a las opciones.

Las opciones se renderizan dentro de un `UiButtonGroup` con nombre accesible «Acciones de fila» y el tamaño indicado por `size`; Bootstrap usa su `btn-group` oficial. Si una opción tiene `icon`, muestra únicamente el icono y utiliza `label` como tooltip nativo (`title`) y nombre accesible (`aria-label`). Sin icono, muestra el texto de `label`.

El slot `actions` de la tabla admite un `UiButtonGroup` para agrupar acciones generales. En botones de solo icono se envía `title` y `aria-label` con su descripción, y `UiIcon` como contenido. El playground muestra Agregar/Exportar agrupados con iconos y tooltips, separados de las acciones por fila.

---

### 19.5 `UiChart`

Gráfico responsivo. Contrato: props `type`, `data`, `options`, `title`, `label` y `height`; evento `error` con el error de inicialización o actualización.

`type` admite `bar` (predeterminado), `line`, `doughnut`, `pie`, `radar`, `polarArea`, `scatter` y `bubble`. Un gráfico de área usa `line` con `fill: true` en el dataset. `data` contiene `{ labels, datasets }`; cada dataset contiene `label`, `data` y opciones visuales. `options` permite personalizar la configuración del motor. En Bootstrap se utiliza el formato oficial de Chart.js.

`height` es un número en píxeles (320 por defecto) o una dimensión CSS como `"20rem"`. El ancho se adapta al contenedor. `title` muestra un título; `label` permite un nombre accesible más descriptivo. Se incluye una tabla de datos accesible alternativa al canvas.

La implementación inicial Bootstrap carga Chart.js al montar el componente; la dependencia está aislada en ese paquete, no en core. Los cambios profundos de datos y opciones actualizan el gráfico sin modificar los objetos de la aplicación. Cambiar `type` recrea la instancia. Al desmontar, se destruye la instancia y se desconecta el observer del tema. Textos y grilla siguen el tema Bootstrap; las opciones explícitas del usuario tienen prioridad. Los colores de las series son configurables por dataset y no cambian automáticamente con el tema.

El playground incluye barras, línea, dona, pastel y área, un botón para actualizar datos y el código completo de los ejemplos.

## 20. `UiModal`

Contrato inicial:

```text
Props:
- modelValue
- title
- size
- centered
- closable

Events:
- update:modelValue
- open
- opened
- close
- closed

Slots:
- header
- default
- footer
```

Cada adapter puede utilizar su propio JavaScript para manejar modal, focus trap, backdrop y animaciones.

La aplicación debe controlar visibilidad principalmente mediante `v-model`.

---

## 21. `UiDialog`

`UiDialog` encapsula diálogos semánticos construidos sobre `UiModal`. Un clic fuera del panel mantiene abierto el diálogo. Escape y el botón de cierre se habilitan en los diálogos interactivos.

Props:

```text
- modelValue
- type: alert | info | success | warning | error | confirm | prompt | preloader
- title
- message
- label (prompt)
- inputValue (prompt)
- placeholder (prompt)
- acceptText
- cancelText
- buttons (choice): array de { label, value, variant? }

Eventos:

```text
- update:modelValue
- update:inputValue
- accept
- cancel
- choice (value del botón pulsado en `dialog.choice`)
- closed
```

El modo `preloader` debe bloquear la interacción con la pantalla y no puede cerrarse mediante backdrop o teclado. Además del uso declarativo, el plugin puede exponer un servicio por aplicación para `alert`, `confirm`, `prompt` y `preloader`; no debe ser un singleton global compartido entre aplicaciones.

El preloader muestra el título opcional encima de la animación y el mensaje opcional debajo. Sin título ni mensaje, el panel se ajusta a la animación. Cada adapter conserva su modal y su indicador de carga. El servicio acepta `preloader(title?, { message }?)` y `UiDialog` acepta las props `title` y `message`.

Los tipos `info`, `success`, `warning` y `error` muestran mensajes con un botón Aceptar, icono y color semántico en el header; el body conserva el fondo normal del modal. En Bootstrap, el header usa las variables oficiales `--bs-{info|success|warning|danger}-bg-subtle`, `-text-emphasis` y `-border-subtle`, adaptadas al tema. El icono acompaña al título. Si se omite `title`, muestran Información, Operación realizada, Advertencia o Error respectivamente. No renderizan HTML arbitrario a partir de `message`.

El servicio también expone `uiDialog.info(message, title?, options?)`, `success(...)`, `warning(...)` y `error(...)`, que devuelven `Promise<void>` y se completan después del cierre, respetando la cola por aplicación. `success` confirma una operación realizada; `confirm` solicita una decisión con Aceptar y Cancelar y sigue devolviendo `Promise<boolean>`. `dialog.choice(message, title, { buttons: [{ label, value, variant? }] })` muestra N botones personalizados y resuelve con el `value` del botón pulsado (o `null` si se cierra sin elegir). Los nombres de tipos y métodos son comunes a todos los adapters; iconos y estilos pertenecen a cada implementación.

En Basecoat, el header coloreado de info/success/warning/error cubre todo el ancho y su padding, hasta los bordes superiores redondeados del modal. En estos casos el contenedor exterior no aporta padding: header, cuerpo y pie gestionan su propio espacio. El color semántico se limita al header. Los modales normales usan el espaciado del adapter y el preloader sin texto usa el panel compacto descrito arriba.

---

### 21.1 `UiDropdown`

Menú de acciones basado en una lista de opciones normalizada.

```text
Props: label, items, variant, size, align, disabled
Events: select, show, shown, hide, hidden
```

Cada item puede incluir `label`, `value`, `href` y `disabled`. Si no tiene `href`, el adapter lo trata como una acción de botón.

En Basecoat, Terminal, Konsta y Slate, `UiDropdown` renderiza el menú dentro del componente. CSS lo coloca debajo del disparador con `position: absolute`, aplica `align` y `z-index`, y limita su ancho. Las cards usan `overflow: visible` para permitir que el menú sobresalga; sus hijos conservan las esquinas redondeadas. El menú hereda directamente el tema y permanece en el mismo contexto del modal. El JavaScript gestiona apertura/cierre, opciones deshabilitadas, selección, eventos, flechas, Escape, Tab y pulsación fuera. Basecoat conserva `dropdown-menu` en la raíz para utilizar sus estilos oficiales. La aplicación controla el overflow de sus contenedores personalizados; esta implementación utiliza la colocación CSS normal debajo del botón.

En Terminal, la clase nativa `tabs` se aplica únicamente al `tablist`, no al contenedor que incluye los paneles. Su scroll horizontal queda así limitado a los botones de pestaña y no recorta dropdowns ni otro contenido que sobresalga de los ejemplos. La prueba de regresión carga tanto el CSS oficial como el de integración y comprueba la cadena de contenedores de un dropdown dentro de Tabs y Card.

---

## 22. `UiAlert`

Contrato inicial:

```text
Props:
- variant
- dismissible

Events:
- close

Slots:
- default
```

Variantes semánticas:

```text
info
success
warning
danger
```

---

### 22.1 `UiToast`

Notificación temporal controlada con `v-model`.

```text
Props: modelValue, title, message, variant, position, autohide, delay, closable
Events: update:modelValue, show, shown, hide, hidden
Slots: default
```

`position` usa posiciones semánticas como `top-end` o `bottom-center`; cada adapter decide cómo presentarlas.

En Basecoat, `variant` colorea el elemento visible `.toast-content`, no solo su contenedor. Se admiten primary, secondary, success, danger, warning, info, light y dark. Los fondos son tenues, mezclados con `--background`: 10% del color semántico (14% en danger y dark), igual que los headers de Dialog para success/warning/info/danger. El texto usa el color semántico, con tonos más claros en modo oscuro; primary sigue los tokens del acento seleccionado. Sin variante (o con una no reconocida), se conserva el fondo popover normal de Basecoat. El título, el contenido personalizado y el cierre mantienen el color de texto correspondiente en claro y oscuro.

---

## 22. `UiSpinner`

Contrato inicial:

```text
Props:
- size
- label

Slots:
- opcional, solo si surge una necesidad real
```

Debe incluir una alternativa accesible para indicar carga.

Cada adapter reutiliza su `UiSpinner` en los botones con `loading` y en los diálogos de tipo `preloader`. El spinner del botón usa tamaño `sm` y se oculta a las tecnologías de asistencia para que lean el nombre accesible del botón.

---

## 23. HTML propio por adapter

### Terminal y Konsta

Ambos paquetes implementan todos los componentes de `componentContracts`, incluyendo formularios, validación, listas con búsqueda, autocomplete, grilla, tablas y acciones, Chart.js diferido, diálogos desde JavaScript, temas y sidebar responsivo. Sus componentes y estilos son locales al paquete; no importan ni heredan componentes internos de otro adapter.

Terminal usa el CSS oficial v0.0.4 incluido junto con la licencia MIT. Se retira su importación remota de fuente para evitar peticiones de red; la tipografía utiliza monospace del sistema. Se respetan sus clases nativas (`button`, `is-*`, `tag`, `card`, `list-item`) y se completan los comportamientos con Vue. No se carga su controlador JavaScript global ni Tailwind.

Su pila tipográfica (`--tc-font-family`) prioriza JetBrains Mono, Cascadia Mono/Code y Consolas, con fallbacks monospace. El documento y los controles heredan esa familia desde el target de tema. El playground usa `--ui-font-family` con fallback `system-ui`, para respetar la fuente proporcionada por Terminal sin cambiar la tipografía de los otros adapters.

Konsta declara `konsta` como dependencia y utiliza sus componentes Vue oficiales Button/Card/Badge/ListItem/Preloader. Su contexto se proporciona durante la instalación del adapter, con tema Material (Android), soporte oscuro y sin requerir `k-app` a la aplicación consumidora. Los controles normalizados sin equivalente directo utilizan DOM accesible y estilos propios del adapter. El modal usa `dialog` nativo para el foco, bloqueo e interacción con teclado. La preferencia claro/oscuro/sistema es independiente del tema visual Material (Android) de Konsta.

Konsta compila Tailwind y `konsta/vue/theme.css` en build/prepack, distribuyendo el CSS resultante y su licencia. Tailwind y su CLI son dependencias de desarrollo del paquete, no requisitos del proyecto consumidor; no hay scripts de instalación. El sidebar comparte la política del layout: integrado desde lg (992px) y overlay por debajo, sin limitar el ancho del main a un teléfono. La grilla y el scroll horizontal de tablas permiten uso en tablet y escritorio.

El playground genera `/terminal.html` y `/konsta.html`, además de las entradas existentes. Todas montan las mismas vistas; el selector conserva sección/layout al recargar. El guard del build verifica las dependencias estáticas de cada una contra los demás adapters disponibles. Los modos `terminal` y `konsta` (o `VITE_UI_SKIN`) también seleccionan la entrada inicial. Las utilidades heredadas de los ejemplos se limitan al CSS del playground.

Es requisito explícito que cada adapter pueda escribir su propio HTML.

No crear un componente HTML base del que Basecoat y Bootstrap deban heredar.

Correcto:

```text
UiInput contract
      |
      +-- Basecoat Input.vue -> DOM Basecoat
      |
      +-- Bootstrap Input.vue -> DOM Bootstrap
```

Incorrecto:

```text
GenericInput.vue
      |
      +-- cambiar clases para Basecoat
      +-- cambiar clases para Bootstrap
```

El segundo enfoque solo debe utilizarse para lógica realmente agnóstica, nunca para forzar DOM compartido.

---

## 24. CSS

Cada adapter administra su propio CSS.

El adapter Bootstrap distribuye CSS precompilado por módulo oficial, generado con Sass durante build/prepack. Cada SFC importa `base.css` (variables, reset, tipografía, helpers y utilidades) y los módulos que necesita; Grid, formularios, validación y otros estilos compartidos se compilan una sola vez. Los estilos propios del componente se mantienen en su SFC. Se elimina la importación de `bootstrap.min.css`. Sass es exclusivamente una dependencia de desarrollo del paquete.

`@vue-skin/bootstrap` mantiene la instalación completa del adapter y, por ello, incorpora estilos de todos sus componentes registrados. Las entradas públicas `@vue-skin/bootstrap/components/Nombre` permiten importar cada componente por separado y cargar solo sus dependencias visuales. `Icon` reutiliza la primitive de core. Los componentes internos FormField y ThemeSelectorPanel no son entradas públicas. `@vue-skin/bootstrap/styles/Nombre.css` permite utilizar estilos con HTML propio. La importación individual de controles de apariencia sigue requiriendo el servicio de temas del plugin; no se modifica el contrato de core para admitir adapters incompletos.

Ejemplo:

```text
packages/basecoat/src/styles/
packages/bootstrap/src/styles/
```

Un adapter puede:

- importar CSS oficial del framework;
- agregar CSS de integración;
- definir pequeñas correcciones necesarias para cumplir el contrato.

Evitar CSS global innecesario.

`core` solo puede contener estilos estrictamente agnósticos si existe una razón demostrable. Preferentemente, `core` no tendrá estilos.

---

## 25. JavaScript específico

Un adapter puede ejecutar JavaScript específico del framework.

Ejemplos:

- inicializar modales;
- tooltips;
- dropdowns;
- offcanvas/sidebar;
- limpieza al desmontar componentes.

Todo recurso creado debe limpiarse en los hooks de Vue correspondientes.

No dejar event listeners globales, observers o instancias sin destruir.

---

## 26. Dependencias

Cada adapter declara sus propias dependencias/peerDependencies según corresponda.

Una aplicación que use Basecoat no debe descargar Bootstrap por causa de Vue Skin.

`@vue-skin/core` debe tener Vue como peer dependency, no incluir una segunda copia de Vue.

Evitar dependencias adicionales salvo que aporten un beneficio claro.

---

## 27. Accesibilidad

Los adapters deben preservar semántica y accesibilidad.

Como mínimo:

- labels asociados a inputs;
- `aria-invalid` para errores;
- `aria-describedby` para ayuda/error cuando corresponda;
- controles interactivos accesibles por teclado;
- botones reales para acciones;
- gestión razonable de foco en modal;
- texto accesible para spinner/loading.

No sacrificar accesibilidad para hacer coincidir visualmente dos frameworks.

---

## 28. Playground

Crear una aplicación Vue 3 en:

```text
playground/
```

Debe mostrar todos los componentes de la primera versión.

La pantalla debe utilizar exclusivamente:

```text
UiButton
UiInput
UiSelect
UiCheckbox
UiTextarea
UiNavbar
UiSidebar
UiCard
UiModal
UiAlert
UiSpinner
```

No debe importar componentes internos de Basecoat o Bootstrap.

Debe existir una forma sencilla de arrancar el playground con cualquiera de los adapters.

Puede resolverse mediante variable de entorno, por ejemplo:

```text
VITE_UI_SKIN=basecoat
```

o:

```text
VITE_UI_SKIN=bootstrap
```

La selección ocurre antes de montar Vue.

No es necesario cambiar de skin en caliente.

El playground incluye un dropdown Adapter que navega a `/bootstrap.html` o `/basecoat.html`, recargando el documento completo. Conserva mediante parámetros de URL la sección activa y el layout independiente, si existe. Ambas entradas montan las mismas vistas Vue; cada una importa exclusivamente su adapter y CSS. Se generan juntas en cada build, mientras `/` conserva la selección inicial por modo o `VITE_UI_SKIN`. El guard de build recorre las dependencias estáticas de cada entrada y rechaza módulos del otro framework.

`UiAppLayout` ofrece el slot opcional `navbar-actions`, antes de los controles de tema integrados, para controles de la aplicación. El selector de adapter pertenece al playground y utiliza ese slot; los layouts no conocen los adapters disponibles.

---

## 29. Pantalla de demostración

El playground debe incluir al menos:

- navbar;
- sidebar;
- card;
- formulario;
- input normal;
- input con help;
- input con tooltip;
- input con error;
- select;
- checkbox;
- textarea;
- botones de distintas variantes;
- apertura/cierre de modal;
- alert;
- spinner/loading.

La misma vista Vue debe utilizarse para probar ambos adapters.

No duplicar una página demo para Basecoat y otra para Bootstrap.

---

## 30. Tests

Priorizar tests de **contrato**, no snapshots enormes de HTML.

Los tests deben verificar que ambos adapters:

- registran todos los componentes obligatorios;
- soportan las props requeridas;
- implementan `v-model` correctamente;
- emiten eventos esenciales;
- muestran help;
- muestran tooltip o su mecanismo equivalente;
- muestran error;
- marcan campos inválidos;
- abren/cierran modal;
- abren/cierran sidebar;
- manejan disabled/loading.

Los adapters pueden producir DOM diferente; los tests no deben exigir igualdad estructural entre ellos.

---

## 31. Validación del adapter

`core` debería poder detectar durante desarrollo si un adapter está incompleto.

Ejemplo conceptual:

```js
validateAdapter(adapter)
```

Debe comprobar al menos:

- nombre;
- objeto de componentes;
- presencia de todos los componentes obligatorios.

Los errores deben ser claros:

```text
[VueSkin] Adapter "foo" does not implement required component "Input".
```

No crear un sistema complejo de schemas para la primera versión.

---

## 32. Extensibilidad

La arquitectura debe permitir adapters externos.

Un tercero debería poder crear:

```text
vue-skin-terminal
vue-skin-framework7
vue-skin-custom
```

sin modificar `@vue-skin/core`.

Por lo tanto, no usar comprobaciones como:

```js
if (adapter.name === 'bootstrap') ...
```

dentro de `core`.

---

## 33. Características específicas de un framework

Si Bootstrap posee una característica que Basecoat no tiene:

1. no agregarla automáticamente a `core`;
2. determinar primero si representa un concepto UI genérico;
3. si es genérica, diseñar una API neutral;
4. si es específica del framework, mantenerla dentro del adapter.

El objetivo no es exponer la unión de todas las APIs de todos los frameworks.

---

## 34. Escape hatch

Puede ser útil permitir atributos HTML estándar mediante `$attrs`.

Ejemplo:

```vue
<UiInput
  v-model="value"
  data-test="username"
  aria-label="Usuario"
/>
```

Los adapters deben propagar atributos razonablemente al elemento interactivo principal.

No crear props específicas para cada atributo HTML existente.

---

## 35. Eventos y `$attrs`

Los adapters deben evitar comportamientos inconsistentes debido a fallthrough automático de atributos.

Para componentes con múltiples nodos o wrappers, controlar explícitamente dónde se aplican `$attrs`.

El elemento interactivo principal debe recibir los atributos relevantes siempre que sea razonable.

---

## 36. Identificadores

Los campos deben poder recibir:

```text
id
name
```

Si no existe `id`, el adapter puede generar uno estable para asociar:

- label;
- help;
- error;
- tooltip cuando corresponda.

No generar un nuevo ID en cada render.

---

## 37. Estado y lógica

Vue Skin no debe convertirse en un framework de estado.

No agregar Pinia ni estado global salvo que aparezca una necesidad arquitectónica demostrable.

El estado normal debe permanecer en la aplicación consumidora.

---

## 38. Internacionalización

La primera versión no necesita integrar una librería i18n.

Textos internos inevitables deben ser mínimos y configurables cuando sea necesario.

No codificar mensajes de validación de negocio dentro de los adapters.

---

## 39. Iconos

Los iconos no forman parte obligatoria de la primera implementación.

Diseñar slots como `icon`, `prefix` o `suffix` únicamente donde aporten valor sin acoplar Vue Skin a una librería de iconos.

No imponer Iconify, Bootstrap Icons u otra biblioteca desde `core`.

---

## 40. Build

Cada paquete debe poder construirse de manera independiente.

El build debe generar módulos adecuados para consumo desde aplicaciones Vue/Vite modernas.

No empaquetar Vue dentro de cada paquete.

Mantener sourcemaps si no complican innecesariamente la configuración.

---

## 41. Scripts raíz

Agregar scripts convenientes, por ejemplo:

```text
npm run dev
npm run build
npm run test
npm run lint
```

y scripts para ejecutar el playground con cada skin si resulta práctico:

```text
npm run dev:basecoat
npm run dev:bootstrap
```

Los nombres exactos pueden adaptarse a las limitaciones multiplataforma. Evitar scripts que solo funcionen en Unix si el proyecto debe desarrollarse también en Windows.

---

## 42. README

Crear un README inicial con:

- propósito;
- instalación;
- ejemplo mínimo;
- selección de adapter;
- lista de componentes;
- creación de un adapter;
- estado experimental de la API durante la primera etapa.

---

## 43. Orden recomendado de implementación

> Nota de ejecución: a petición explícita del proyecto, la primera iteración implementará primero el conjunto completo de Bootstrap. Basecoat se implementará inmediatamente después contra el mismo contrato; esta excepción no modifica la API común ni permite que `core` conozca detalles de Bootstrap.

### Fase 1 — Monorepo

- Inicializar npm workspaces.
- Crear `core`.
- Crear paquetes Basecoat y Bootstrap.
- Crear playground.
- Configurar scripts.

### Fase 2 — Contrato mínimo

Implementar:

- adapter interface;
- `createVueSkin`;
- registro de componentes;
- validación básica del adapter.

### Fase 3 — Formularios

Implementar en ambos adapters:

- Button;
- Input;
- Select;
- Checkbox;
- Textarea.

Validar especialmente:

- `v-model`;
- help;
- tooltip;
- error;
- accesibilidad.

### Fase 4 — Layout

Implementar:

- Navbar;
- Sidebar;
- Card.

### Fase 5 — Feedback/interacción

Implementar:

- Modal;
- Alert;
- Spinner.

### Fase 6 — Playground completo

Construir una única pantalla común que pruebe ambos adapters.

### Fase 7 — Tests y documentación

- tests de contrato;
- README;
- documentación de creación de adapters;
- limpieza de APIs inconsistentes detectadas al comparar Basecoat y Bootstrap.

---

## 44. Criterios de aceptación

La primera versión se considera válida cuando:

1. El repositorio utiliza npm workspaces.
2. `@vue-skin/core`, Basecoat y Bootstrap son paquetes separados.
3. Existe un único playground Vue 3.
4. El playground puede arrancar con Basecoat o Bootstrap.
5. La vista del playground no cambia para seleccionar otro adapter.
6. Ningún componente de negocio importa Basecoat o Bootstrap directamente.
7. `core` no contiene HTML/CSS específico de los frameworks.
8. Ambos adapters implementan todos los componentes iniciales.
9. Los campos soportan help, tooltip y error.
10. Los errores tienen asociación accesible con el control.
11. `v-model` funciona en los componentes de formulario.
12. Modal y Sidebar tienen una API común aunque su implementación sea distinta.
13. Cada adapter puede ejecutar y limpiar JavaScript propio.
14. Instalar un adapter no obliga a instalar el otro.
15. Los tests validan contratos y comportamiento, no igualdad de DOM.
16. La arquitectura permite crear un tercer adapter sin modificar `core`.
17. El proyecto construye correctamente desde la raíz.
18. README documenta instalación, uso y creación básica de adapters.

---

## 45. Principio para decisiones futuras

### Estado de la implementación Basecoat

`@vue-skin/basecoat` implementa el contrato completo de `componentContracts` y exporta el adapter por defecto, sin importar código, CSS ni componentes de Bootstrap. Las convenciones nativas de Basecoat incluyen `btn` con `data-variant`/`data-size`, `card` con header/section/footer, controles input/select/textarea, tabs con roles y diálogo nativo `dialog`. Vue gestiona estado, eventos y limpieza de listeners; no se inicializa el bundle JavaScript global de Basecoat para evitar dos controladores sobre el mismo DOM.

En Basecoat, el estilo de texto de `UiLink` se limita a enlaces que no tengan la clase nativa `btn`. Si se presenta como botón, conserva los colores de fondo y texto de Basecoat, sin forzar el texto primario sobre el fondo primario (por ejemplo, en los enlaces de vista independiente de layouts).

La dependencia Basecoat ya existente se mantiene aislada en el paquete. Se distribuye su bundle CSS oficial precompilado y la licencia MIT mediante `scripts/prepare-css.js` (build/prepack), sin scripts de instalación en el consumidor y sin exigirle Tailwind. Los estilos de integración del adapter implementan grilla, floating labels, listas, autocompletado, sidebar responsivo, colores semánticos y demás requisitos sin equivalencia directa. Los tooltips simples son nativos con `title`; la grilla usa CSS Flex/Grid con los mismos spans, gaps y breakpoints públicos. Chart.js se declara en este paquete y se carga diferidamente.

La preparación normaliza únicamente la regla inválida `[data-tooltip]:before:has()` presente en el bundle de Basecoat 1.0.2, eliminándola completa. El navegador ya la descarta y el resto del CSS queda intacto. Esta corrección evita el warning de minificación sin silenciar diagnósticos ni modificar la dependencia instalada; una prueba minifica el CSS normalizado con esbuild y comprueba que no haya advertencias de sintaxis.

La apariencia Basecoat utiliza la clase `dark` y tokens propios (`--background`, `--foreground`, `--primary`, `--ring`, etc.), con la misma API `useTheme`, persistencia y controles de core. Los layouts siguen usando componentes públicos; el header del sidebar comparte una clase de integración para su altura. El playground permite seleccionar el adapter mediante navegación completa entre entradas independientes; la entrada inicial utiliza el alias de build y `VITE_UI_SKIN`/modo `basecoat`. Sus utilidades de presentación heredadas se adaptan en un CSS exclusivo del playground, no en core ni en el paquete Basecoat. Un guard del build rechaza cualquier módulo Bootstrap en las dependencias de la página Basecoat, y viceversa.

Verificación: pruebas del contrato, formularios, validación, autocomplete, listas/filtros, tablas/acciones, diálogos/servicio JS, menús, tabs, accordion, toast, sidebar móvil/escritorio, temas, los ocho tipos Chart y todas las secciones del playground. Se requiere un navegador moderno; las animaciones y apariencia exacta no se igualan artificialmente a Bootstrap. La revisión visual manual sigue siendo necesaria antes de declarar paridad visual de los ejemplos.

Cuando exista duda sobre dónde implementar algo, aplicar esta regla:

> Si describe qué puede hacer un componente desde el punto de vista de una aplicación Vue, probablemente pertenece al contrato de Vue Skin. Si describe cómo un framework concreto consigue ese resultado, pertenece al adapter.

Ejemplo:

```text
"El modal puede cerrarse"
    -> contrato común.

"Bootstrap usa Modal.getOrCreateInstance()"
    -> adapter Bootstrap.

"El input muestra un error"
    -> contrato común.

"El error usa la clase .is-invalid"
    -> adapter Bootstrap.
```

Vue Skin debe abstraer **semántica y comportamiento**, no intentar uniformar internamente tecnologías que deliberadamente son diferentes.

---

## 46. `UiBlock`

Agrupa contenido relacionado dentro de un `<fieldset>` con una `<legend>` opcional.

Contrato:

```text
Props:
- title

Slots:
- legend
- default
```

- `title` establece el texto de la leyenda; el slot `legend` tiene prioridad sobre `title`.
- El slot `default` contiene el contenido del bloque.
- Bordes en `currentColor`, sin fondo propio.
- La leyenda se renderiza en negrita con el color `--muted-foreground`.

Implementación WebTUI: `<fieldset class="wt-block" is="block">` con `<legend class="wt-block-legend">` y un contenedor `<div class="wt-block-content">` para el contenido por defecto.

Ejemplo:

```vue
<UiBlock title="Datos de facturación">
  <UiInput v-model="form.nombre" label="Nombre" />
  <UiInput v-model="form.email" label="Correo" />
</UiBlock>
```

Sin `title` ni slot `legend`, se renderiza únicamente el fieldset con el contenido.
