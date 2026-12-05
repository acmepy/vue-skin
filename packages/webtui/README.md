# @vue-skin/webtui

Adapter de Vue Skin con componentes monoespaciados de [WebTUI](https://webtui.ironclad.sh/). En el playground, `/webtui.html?section=input` muestra los inputs y `/webtui.html?layout=login` abre el login independiente.

Si instalaste Vue Skin desde GitHub, registra el adapter en Vue:

```js
import { createVueSkin } from 'vue-skin/core'
import WebTUI from 'vue-skin/webtui'

app.use(createVueSkin({ adapter: WebTUI }))
```

Al pasar `label`, `UiInput`, `UiSelect`, `UiAutocomplete` y `UiTextarea` muestran la etiqueta sobre el borde de la caja. `UiInput` y `UiSelect` también admiten `floating`. [Documentación de Input de WebTUI](https://webtui.ironclad.sh/components/input/)

```vue
<UiInput v-model="username" label="Username" placeholder="johndoe123" />
```

El tema usa las preferencias compartidas de Vue Skin. Los estilos oficiales se delimitan a `[data-ui-webtui]` durante el build y se distribuyen con su licencia MIT. `@webtui/css` y PostCSS son dependencias de desarrollo. Para regenerar el CSS, ejecuta `npm run build --workspace @vue-skin/webtui`.

`UiCheckbox` usa el CSS oficial de WebTUI para mostrar la casilla entre corchetes. Conserva la etiqueta y la interacción de un checkbox nativo. [Documentación de Checkbox de WebTUI](https://webtui.ironclad.sh/components/checkbox/)

`UiSwitch` aplica el estilo oficial de WebTUI y conserva el rol accesible de interruptor. [Documentación de Switch de WebTUI](https://webtui.ironclad.sh/components/switch/)

`UiRadio` usa los indicadores de texto de WebTUI y conserva el agrupamiento nativo mediante `name`. [Documentación de Radio de WebTUI](https://webtui.ironclad.sh/components/radio/)
