Implementá en vue-skin un sistema compartido de manejo de teclado para aplicaciones de gestión con interacción similar a un sistema DOS/legacy.

La primera integración en core comparte un listener por documento entre `UiMenu` y `UiInputLookup`. Los contextos y el registro declarativo se describen en [IMPLEMENTATION.md](IMPLEMENTATION.md#administrador-de-atajos). La navegación entre campos ya tiene una primera implementación con `key-next-item` en `UiInput`, `UiInputGroup` y `UiInputLookup` (ver [UiInput](IMPLEMENTATION.md#uiinput)): la tecla declarada valida y avanza al siguiente campo que la declare. El orden explícito de campos, la fecha segmentada y la barra de ayuda contextual forman parte del alcance posterior de este documento.

Primero inspeccioná la arquitectura, el contrato de componentes y los adapters existentes. Integrá la solución siguiendo sus convenciones. El adapter WebTUI está en desarrollo: el comportamiento debe ser independiente del adapter y reutilizable por todos.

OBJETIVO

Cada pantalla debe poder declarar:
- Sus acciones y atajos.
- El orden de navegación de sus campos.
- El contexto en el que se habilita cada acción.
- La consulta de valores disponible para cada campo.

Separar el comportamiento de teclado de la presentación y de la lógica de negocio.

ARQUITECTURA

Crear un administrador común de teclado y mecanismos de registro declarativos para pantallas, ventanas y controles.

Los nombres concretos de componentes, composables y propiedades deben respetar las convenciones actuales de vue-skin.

Debe existir una jerarquía de contextos:
aplicación → pantalla → ventana/modal → selector o lista de valores.

El contexto activo más específico tiene prioridad. Una tecla debe producir una sola acción.

No registrar un manejador global independiente por cada campo. Limpiar registros y listeners al desmontar o desactivar componentes.

FOCO Y NAVEGACIÓN

- Permitir declarar explícitamente el orden de los campos.
- Tab avanza y Shift+Tab retrocede.
- Enter confirma el ingreso y avanza cuando el control y la pantalla lo permitan.
- Validar antes de avanzar. Si falla, conservar el foco y mostrar el error.
- Admitir validaciones asíncronas y evitar acciones duplicadas mientras se resuelven.
- Considerar campos ocultos, deshabilitados y condicionales.
- Permitir configurar si un campo de solo lectura participa de la navegación.
- Al abrir una ventana, enfocar el control inicial correspondiente.
- Al cerrarla, devolver el foco al control que la abrió.
- Mantener el foco dentro del modal activo cuando corresponda.
- Mostrar el foco de forma consistente en todos los adapters.

Enter no debe interferir con áreas de texto multilínea, composición de texto ni controles que tengan su propio comportamiento de confirmación.

ESC POR CAPAS

Esc debe cerrar o cancelar solamente la instancia activa:
1. Selector o lista de valores.
2. Ventana secundaria.
3. Pantalla.

No debe cerrar varias capas con una sola pulsación.

La pantalla debe poder interceptar la salida para resolver cambios pendientes. El administrador emite la intención; la aplicación decide si necesita confirmación.

ATAJOS DECLARABLES

Los atajos deben poder configurarse por pantalla, ventana o control. Cada contexto puede elegir la tecla o combinación de una acción y desactivar el atajo cuando corresponda. La barra de ayuda debe mostrar el atajo configurado.

Contemplar estas convenciones, sin habilitarlas automáticamente en todas las pantallas:

- Esc: salir o cancelar la instancia activa.
- /: abrir las opciones de listado de la pantalla.
- *: abrir Memo o lista de valores del campo activo.
- ↑ / ↓: mover la selección en una consulta o grilla.
- −: solicitar borrar el registro o renglón seleccionado.
- +: solicitar agregar un registro o renglón.
- F9: abrir el menú de operaciones.
- F1: ayuda contextual.
- F2: calculadora.
- F10: grabar todo, únicamente en pantallas que declaren esa acción.
- Alt+B: búsqueda por texto dentro de una consulta.
- Alt+S: siguiente coincidencia dentro de esa consulta.

Los atajos pertenecen al contexto. Por ejemplo, Alt+S puede tener otra función fuera de una consulta.

También debe ser posible declarar navegación adicional para listados, como primera/última fila y avance por página, sin imponer combinaciones globales.

LISTA DE VALORES / MEMO

- El atajo configurado abre la consulta asociada al campo enfocado, si existe. `*` es una opción que se habilita explícitamente.
- `UiInputLookup` ya admite `key-lov="F9"` (la tecla de función F9), `key-lov="*"` y `:key-lov="false"` para desactivar el atajo. `key-lov` tiene prioridad sobre `values.shortcut`. Si se omiten ambos, se usa `Alt + ↓`.
- La pantalla proporciona la consulta y recibe el valor seleccionado.
- Enter confirma y devuelve el valor al campo de origen.
- Esc cancela la selección.
- Al cerrar, recuperar el foco del campo de origen.
- Las flechas deben actuar sobre la lista mientras esté abierta.
- No permitir que el atajo atraviese una ventana activa y opere sobre un campo del fondo.

CAMPOS DE FECHA

Implementar navegación por segmentos, respetando la máscara configurada; por ejemplo DD/MM/AAAA:

- Flecha izquierda: segmento anterior.
- Flecha derecha: segmento siguiente.
- Flecha arriba: decrementar el segmento activo.
- Flecha abajo: incrementar el segmento activo.
- Enter: validar y avanzar.
- Tab y Shift+Tab: navegar entre campos.

Usar operaciones de calendario: contemplar meses de distinta duración y años bisiestos. Si se cambia mes o año y el día deja de existir, ajustar al último día válido.

Distinguir entre texto parcialmente ingresado y una fecha confirmada. No completar silenciosamente una fecha inválida al abandonar el campo.

Si hay un calendario o selector abierto, sus teclas tienen prioridad sobre la edición por segmentos.

EDICIÓN FRENTE A OPERACIONES

Distinguir escribir un carácter de ejecutar un atajo:

- / dentro de una fecha puede ser un separador.
- − dentro de un importe puede ser el signo.
- + puede formar parte de una entrada permitida.
- * puede tener significado dentro de una calculadora o expresión.
- Retroceso y Suprimir editan el campo; no deben borrar un registro por defecto.

Las acciones de agregar y borrar deben activarse en el modo o contexto adecuado, como navegación de registros o selección de una fila.

Normalizar las teclas equivalentes del teclado numérico y del teclado principal. Respetar la distribución del teclado.

Respetar event.defaultPrevented, la composición de texto y las teclas ya consumidas por el control. Usar preventDefault solamente cuando se gestione efectivamente la tecla.

Permitir repetición para navegación e incremento de fechas, pero evitar que mantener una tecla presionada dispare múltiples altas, borrados, guardados o aperturas.

ACCIONES Y AYUDA

El administrador debe emitir acciones o ejecutar callbacks registrados. No debe implementar guardado, borrado ni consultas de negocio.

Usar la misma declaración de acciones para generar la barra de ayuda contextual, por ejemplo:

[ESC] Sale [/] Lista [*] Memo [↑↓] Mueve [-] Borra [+] Agrega [F9] Menú

Mostrar solamente las acciones aplicables al contexto activo, evitando mantener por separado el texto de ayuda y los atajos reales.

ENTREGABLES

- Implementación integrada al contrato común de vue-skin.
- Documentación de la API y de la resolución de prioridades.
- Ejemplo funcional con formulario, fecha segmentada, grilla editable, modal y lista de valores.
- Pruebas de prioridades, recuperación del foco, validación, edición de caracteres, fechas y limpieza de registros.
- Verificación con los adapters disponibles, sin depender de que WebTUI esté terminado.

No agregar dependencias grandes si Vue y las utilidades existentes permiten resolverlo. Documentar las decisiones y cualquier limitación encontrada.
