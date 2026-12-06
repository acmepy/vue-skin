# Personalizar los colores de Vue Skin

Vue Skin permite elegir un acento con la configuración de tema y personalizar colores concretos mediante variables CSS. Esta guía reúne los tokens de los seis adapters, con ejemplos para WebTUI y Bootstrap.

## Elegir el acento desde Vue

```js
const skin = createVueSkin({
  adapter: WebTUI,
  theme: { mode: 'system', color: 'teal', vibrant: false, monochrome: true }
})

app.use(skin)
```

`mode` admite `light`, `dark` y `system`. Los acentos disponibles son `blue`, `indigo`, `purple`, `pink`, `red`, `orange`, `teal` y `green`. `vibrant` modifica la intensidad y `monochrome` mantiene neutros los fondos. Para elegir valores hexadecimales propios, usa el CSS de la aplicación.

## Variables compartidas

Basecoat, Konsta, Slate, Terminal y WebTUI usan estos tokens en sus componentes de Vue Skin. Si cambias un fondo con texto encima, ajusta ambos colores juntos.

| Qué quieres cambiar | Variables |
| --- | --- |
| Fondo y texto de la página | `--background`, `--foreground` |
| Fondo y texto de tarjetas | `--card`, `--card-foreground` |
| Menús desplegables y otras superficies flotantes | `--popover`, `--popover-foreground` |
| Acento principal y texto encima | `--primary`, `--primary-foreground` |
| Controles secundarios y su texto | `--secondary`, `--secondary-foreground` |
| Resaltado de opciones, según el componente | `--accent`, `--accent-foreground` |
| Texto secundario | `--muted-foreground` |
| Bordes y foco | `--border`, `--input`, `--ring` |
| Fondo de navegación y texto del sidebar | `--sidebar`, `--sidebar-foreground`, `--ui-layout-surface` |
| Borde y barra de desplazamiento del sidebar | `--border`, `--ui-sidebar-scroll-thumb` |
| Error y acciones destructivas | `--destructive` |

La aplicación del token depende del componente. Por ejemplo, algunos campos usan `--border` para su borde. Para ajustar un único control, aplica variables o CSS mediante una clase de tu aplicación.

| Adapter | Selector del tema en HTML | Tokens adicionales |
| --- | --- | --- |
| Basecoat | `html[data-ui-basecoat]` | `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border` |
| Konsta | `html[data-ui-konsta]` | Algunos controles nativos de Material leen `--k-color-primary`, `--k-color-md-light-primary`, `--k-color-md-dark-primary` y sus pares `--k-color-md-light-on-primary`, `--k-color-md-dark-on-primary`. |
| Slate | `html[data-ui-slate]` | `--sl-field-bg` para el fondo de campos y `--sl-chrome` para algunas superficies secundarias. Los estados usan `--sl-success`, `--sl-warning`, `--sl-info`, `--sl-danger` y sus pares con sufijo `-foreground`. |
| Terminal | `html[data-ui-terminal]` | `--surface` para navbar y algunas otras superficies. Define `--muted` como color de texto atenuado. |
| WebTUI | `html[data-ui-webtui]` | `--surface` para navbar y superficies alternas. Sus componentes nativos usan alias como `--background0`, `--background1`, `--foreground0` y `--foreground2`. |

Para éxito, advertencia e información, los adapters pueden definir el tono directamente en el componente. Fuera de Slate y Bootstrap, esos estados requieren revisar el estilo de la variante concreta antes de sobrescribirla.

## Ejemplo de WebTUI en claro y oscuro

Agrega este ejemplo a una hoja global de la aplicación, como `theme-overrides.css`. El selector incluye el elemento `html` para que sus variables tengan prioridad sobre las que el servicio de Vue Skin genera en el mismo nodo. Los modos oscuros de estos cinco adapters usan la clase `.dark` en el destino del tema.

```css
html[data-ui-webtui] {
  --background: #f4f5f6;
  --foreground: #18212b;
  --card: #ffffff;
  --card-foreground: var(--foreground);
  --popover: var(--card);
  --popover-foreground: var(--foreground);
  --primary: #075a56;
  --primary-foreground: #ffffff;
  --ring: var(--primary);
  --border: #768393;
  --muted-foreground: #4b5766;
  --surface: #e8ecef;
  --sidebar: var(--surface);
  --ui-layout-surface: var(--surface);
}

html[data-ui-webtui].dark {
  --background: #10151b;
  --foreground: #e8edf2;
  --card: #182029;
  --primary: #79ded3;
  --primary-foreground: #112321;
  --border: #667685;
  --muted-foreground: #aebac7;
  --surface: #202b35;
}
```

Importa la hoja global en la entrada de tu aplicación. Si configuraste `theme.target` en un contenedor, sustituye `html` por su selector, por ejemplo `.mi-app[data-ui-webtui]`. Una variable sobrescrita con CSS conserva el valor que le das aunque se cambie el acento desde el selector de tema. Para mantener ese cambio dinámico, deja que el servicio controle esa variable.

## Variables de Bootstrap

Bootstrap genera varios estados por componente. Cambiar `--bs-primary` afecta a los elementos que la leen. Los botones primarios usan además `--bs-btn-*` en el botón.

| Qué quieres cambiar | Variables |
| --- | --- |
| Fondo y texto de la página | `--bs-body-bg`, `--bs-body-color` |
| Texto secundario | `--bs-secondary-color` |
| Superficies alternativas | `--bs-secondary-bg`, `--bs-tertiary-bg` |
| Navegación del layout | `--ui-layout-surface`, `--bs-tertiary-bg` |
| Primario y utilidades de color | `--bs-primary`, `--bs-primary-rgb` |
| Enlaces | `--bs-link-color`, `--bs-link-hover-color` y sus pares `-rgb` |
| Bordes | `--bs-border-color` |
| Botón primario | `--bs-btn-bg`, `--bs-btn-color`, `--bs-btn-border-color`, `--bs-btn-hover-*`, `--bs-btn-active-*`, `--bs-btn-disabled-*` y `--bs-btn-focus-shadow-rgb` |
| Variantes semánticas | `--bs-success`, `--bs-warning`, `--bs-danger`, `--bs-info`. Los fondos suaves usan `--bs-*-bg-subtle` y sus textos usan `--bs-*-text-emphasis`. |

```css
html[data-ui-theme][data-bs-theme="light"] {
  --bs-body-bg: #f4f5f6;
  --bs-body-bg-rgb: 244, 245, 246;
  --bs-body-color: #18212b;
  --bs-body-color-rgb: 24, 33, 43;
  --bs-primary: #075a56;
  --bs-primary-rgb: 7, 90, 86;
}

html[data-ui-theme][data-bs-theme="light"] .btn-primary {
  --bs-btn-bg: #075a56;
  --bs-btn-color: #ffffff;
  --bs-btn-border-color: var(--bs-btn-bg);
  --bs-btn-hover-bg: #064844;
  --bs-btn-hover-color: #ffffff;
  --bs-btn-hover-border-color: var(--bs-btn-hover-bg);
  --bs-btn-active-bg: #053936;
  --bs-btn-active-color: #ffffff;
  --bs-btn-active-border-color: var(--bs-btn-active-bg);
  --bs-btn-focus-shadow-rgb: 7, 90, 86;
}
```

Para oscuro, utiliza `[data-bs-theme="dark"]` con sus propios colores. Mantén los tokens `-rgb` sincronizados con su color base cuando existan, ya que las utilidades de opacidad los usan. Revisa contraste de texto y foco en ambos modos.
