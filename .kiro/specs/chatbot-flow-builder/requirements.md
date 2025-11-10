# Documento de Requerimientos

## Introducción

El Chatbot Flow Builder es una aplicación web que permite a los usuarios crear diagramas de flujos de negocio mediante conversación natural con un chatbot. El sistema interpreta las instrucciones del usuario y construye visualmente el diagrama en tiempo real, facilitando la creación de procesos de negocio sin necesidad de herramientas complejas de diagramación.

## Glosario

- **Sistema**: El Chatbot Flow Builder completo (frontend + backend)
- **Usuario**: Persona autenticada que utiliza la aplicación para crear diagramas
- **Chatbot**: Interfaz conversacional que interpreta lenguaje natural y construye diagramas
- **Canvas**: Área visual donde se renderiza el diagrama de flujo
- **Diagrama**: Representación visual del flujo de negocio construido
- **Nodo**: Elemento individual del diagrama (acción, decisión, inicio, fin, etc.)
- **Sesión**: Contexto de conversación activo entre el usuario y el chatbot
- **Backend**: API FastAPI que gestiona autenticación, sesiones y persistencia
- **Frontend**: Aplicación Next.js 15 que proporciona la interfaz de usuario
- **Motor de IA**: Servicio de procesamiento de lenguaje natural (LLM) que interpreta instrucciones y genera estructura de diagramas
- **Prompt Engineering**: Técnica para estructurar las peticiones al LLM para obtener respuestas consistentes en formato JSON

## Requerimientos

### Requerimiento 1

**User Story:** Como usuario, quiero autenticarme en la aplicación para acceder a mis diagramas guardados y crear nuevos flujos de negocio.

#### Acceptance Criteria

1. THE Sistema SHALL proporcionar una pantalla de login con campos de usuario y contraseña
2. WHEN el Usuario envía credenciales válidas, THE Sistema SHALL autenticar al usuario y redirigir a la aplicación principal
3. IF las credenciales son inválidas, THEN THE Sistema SHALL mostrar un mensaje de error específico
4. THE Sistema SHALL mantener la sesión del usuario activa durante su uso
5. THE Sistema SHALL permitir al usuario cerrar sesión de forma explícita

### Requerimiento 2

**User Story:** Como usuario, quiero ver una interfaz dividida con el chatbot a la derecha y el canvas a la izquierda para interactuar y visualizar simultáneamente.

#### Acceptance Criteria

1. THE Sistema SHALL mostrar un layout dividido con el canvas ocupando el lado izquierdo de la pantalla
2. THE Sistema SHALL mostrar la interfaz del chatbot ocupando el lado derecho de la pantalla
3. THE Sistema SHALL mantener ambos paneles visibles simultáneamente en todo momento
4. THE Sistema SHALL hacer responsive el layout para adaptarse a diferentes tamaños de pantalla
5. THE Sistema SHALL permitir redimensionar la proporción entre canvas y chatbot

### Requerimiento 3

**User Story:** Como usuario, quiero escribir mensajes en lenguaje natural al chatbot para describir el flujo de negocio que deseo crear.

#### Acceptance Criteria

1. THE Sistema SHALL proporcionar un campo de entrada de texto en la interfaz del chatbot
2. WHEN el Usuario escribe un mensaje, THE Sistema SHALL mostrar el mensaje en el historial de conversación
3. THE Sistema SHALL enviar el mensaje al backend para su procesamiento
4. THE Sistema SHALL mostrar un indicador de carga mientras procesa la solicitud
5. WHEN el backend responde, THE Sistema SHALL mostrar la respuesta del chatbot en el historial

### Requerimiento 4

**User Story:** Como usuario, quiero que el chatbot interprete mis instrucciones en lenguaje natural y construya automáticamente el diagrama correspondiente.

#### Acceptance Criteria

1. WHEN el Usuario describe un elemento del flujo, THE Backend SHALL enviar el mensaje al Motor de IA para interpretación
2. THE Motor de IA SHALL retornar una estructura JSON con los nodos y conexiones a crear o modificar
3. THE Backend SHALL validar y procesar la respuesta del Motor de IA
4. THE Frontend SHALL actualizar el diagrama en el canvas basándose en la estructura recibida
5. IF la instrucción es ambigua, THEN THE Motor de IA SHALL generar una pregunta de aclaración que el chatbot mostrará al usuario

### Requerimiento 5

**User Story:** Como usuario, quiero ver el diagrama construirse en tiempo real en el canvas mientras converso con el chatbot.

#### Acceptance Criteria

1. WHEN se crea un nuevo nodo, THE Sistema SHALL renderizar el nodo en el canvas inmediatamente
2. THE Sistema SHALL mostrar conexiones visuales entre nodos relacionados
3. THE Sistema SHALL organizar automáticamente el layout del diagrama para mantener legibilidad
4. THE Sistema SHALL permitir zoom y paneo en el canvas para navegar diagramas grandes
5. THE Sistema SHALL actualizar el canvas sin recargar la página completa

### Requerimiento 6

**User Story:** Como usuario, quiero que el sistema soporte diferentes tipos de nodos según las necesidades de mi flujo de negocio.

#### Acceptance Criteria

1. THE Sistema SHALL soportar nodos de tipo inicio para marcar el comienzo del flujo
2. THE Sistema SHALL soportar nodos de tipo fin para marcar la conclusión del flujo
3. THE Sistema SHALL soportar nodos de tipo acción para representar tareas o procesos
4. THE Sistema SHALL soportar nodos de tipo decisión para representar bifurcaciones condicionales
5. THE Sistema SHALL permitir agregar tipos de nodos adicionales según las instrucciones del usuario

### Requerimiento 7

**User Story:** Como usuario, quiero que mis diagramas se guarden automáticamente para poder acceder a ellos en futuras sesiones.

#### Acceptance Criteria

1. THE Sistema SHALL guardar automáticamente el estado del diagrama en el backend
2. WHEN el Usuario cierra y reabre la aplicación, THE Sistema SHALL cargar el último diagrama trabajado
3. THE Sistema SHALL asociar cada diagrama con el usuario autenticado
4. THE Sistema SHALL mantener un historial de versiones del diagrama
5. THE Sistema SHALL permitir al usuario crear múltiples diagramas independientes

### Requerimiento 8

**User Story:** Como usuario, quiero gestionar múltiples sesiones de conversación para trabajar en diferentes diagramas.

#### Acceptance Criteria

1. THE Sistema SHALL crear una nueva sesión cuando el usuario inicia un nuevo diagrama
2. THE Sistema SHALL mantener el contexto de conversación dentro de cada sesión
3. THE Sistema SHALL permitir al usuario cambiar entre sesiones existentes
4. WHEN el Usuario cambia de sesión, THE Sistema SHALL cargar el diagrama y conversación correspondientes
5. THE Sistema SHALL persistir las sesiones en el backend

### Requerimiento 9

**User Story:** Como usuario, quiero que el chatbot mantenga el contexto de la conversación para construir el diagrama de forma coherente.

#### Acceptance Criteria

1. THE Sistema SHALL recordar los nodos previamente creados durante la conversación
2. WHEN el Usuario hace referencia a elementos anteriores, THE Sistema SHALL identificar correctamente el contexto
3. THE Sistema SHALL mantener la coherencia lógica del flujo durante toda la conversación
4. THE Sistema SHALL permitir al usuario modificar o eliminar elementos previamente creados mediante instrucciones
5. THE Sistema SHALL confirmar cambios significativos antes de aplicarlos al diagrama

### Requerimiento 10

**User Story:** Como usuario, quiero una experiencia visual clara y profesional en el canvas para entender fácilmente mi flujo de negocio.

#### Acceptance Criteria

1. THE Sistema SHALL renderizar nodos con estilos visuales diferenciados según su tipo
2. THE Sistema SHALL mostrar etiquetas descriptivas en cada nodo
3. THE Sistema SHALL usar flechas direccionales para indicar el flujo entre nodos
4. THE Sistema SHALL aplicar colores y formas consistentes para cada tipo de elemento
5. THE Sistema SHALL mantener un diseño limpio y profesional en todo el canvas

### Requerimiento 11

**User Story:** Como desarrollador del sistema, quiero integrar un servicio de IA para procesar lenguaje natural y generar estructuras de diagramas de forma consistente.

#### Acceptance Criteria

1. THE Backend SHALL integrar un Motor de IA mediante API (OpenAI, Anthropic, u otro proveedor)
2. THE Backend SHALL enviar prompts estructurados que incluyan el contexto del diagrama actual y la instrucción del usuario
3. THE Motor de IA SHALL retornar respuestas en formato JSON estructurado con nodos, conexiones y metadatos
4. THE Backend SHALL manejar errores de la API del Motor de IA y proporcionar respuestas alternativas
5. THE Backend SHALL mantener el historial de conversación para proporcionar contexto al Motor de IA
