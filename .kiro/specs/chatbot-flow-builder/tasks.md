|# Plan de Implementación

- [x] 1. Configurar dependencias y estructura base
  - Instalar ReactFlow y Zustand en el frontend
  - Instalar OpenAI SDK en el backend
  - Configurar variables de entorno para API key de OpenAI
  - _Requerimientos: 11.1_

- [x] 2. Extender modelos de base de datos en el backend
  - [x] 2.1 Crear modelo Session con relación a User
    - Agregar tabla sessions con campos: id (UUID), user_id (FK), name, created_at, updated_at, is_active
    - Agregar relationship en User model para sessions
    - _Requerimientos: 8.1, 8.5_
  
  - [x] 2.2 Crear modelo Diagram con relación a User y Session
    - Agregar tabla diagrams con campos: id (UUID), user_id (FK), name, nodes (JSON), edges (JSON), version, created_at, updated_at
    - Agregar relationship en User model para diagrams
    - Agregar relationship en Session model para diagram
    - _Requerimientos: 7.1, 7.3, 7.4_
  
  - [x] 2.3 Crear modelo Message con relación a Session
    - Agregar tabla messages con campos: id (UUID), session_id (FK), role, content, timestamp, metadata (JSON)
    - Agregar relationship en Session model para messages
    - _Requerimientos: 3.2, 9.1, 9.2_
  
  - [x] 2.4 Crear modelo DiagramVersion para historial
    - Agregar tabla diagram_versions con campos: id (UUID), diagram_id (FK), version, nodes (JSON), edges (JSON), created_at, change_description
    - Agregar relationship en Diagram model para versions
    - _Requerimientos: 7.4_

- [x] 3. Crear schemas Pydantic para validación de datos
  - [x] 3.1 Crear schemas para diagramas (NodeSchema, EdgeSchema, DiagramSchema)
    - Definir NodeSchema con tipos: start, end, action, decision, custom
    - Definir EdgeSchema con source, target, label, type
    - Definir DiagramSchema completo
    - _Requerimientos: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 3.2 Crear schemas para chat (ChatRequest, ChatResponse, DiagramUpdate)
    - Definir ChatRequest con session_id, message, current_diagram
    - Definir DiagramUpdate con arrays de nodos/edges a agregar/actualizar/eliminar
    - Definir ChatResponse con message, diagram_updates, action
    - _Requerimientos: 4.2, 4.3, 4.4_
  
  - [x] 3.3 Crear schemas para sesiones (SessionSchema, SessionCreate)
    - Definir SessionSchema con todos los campos
    - Definir SessionCreate para crear nuevas sesiones
    - _Requerimientos: 8.1, 8.2_

- [x] 4. Implementar servicio LLM en el backend
  - [x] 4.1 Crear LLMService con integración de OpenAI
    - Implementar inicialización del cliente OpenAI
    - Crear método process_user_message que recibe mensaje, historial y diagrama actual
    - _Requerimientos: 11.1, 11.2_
  
  - [x] 4.2 Implementar construcción de prompts con contexto
    - Crear _build_system_prompt con instrucciones del asistente
    - Crear _build_context_prompt con estado actual del diagrama
    - Incluir últimos 10 mensajes del historial para contexto
    - _Requerimientos: 9.1, 9.2, 11.2, 11.5_
  
  - [x] 4.3 Configurar function calling para respuestas estructuradas
    - Crear _get_diagram_function_schema con estructura JSON esperada
    - Implementar _parse_llm_response para convertir respuesta a ChatResponse
    - Manejar casos de aclaración cuando instrucción es ambigua
    - _Requerimientos: 4.2, 4.5, 11.3_
  
  - [x] 4.4 Implementar manejo de errores del servicio LLM
    - Crear excepciones personalizadas (LLMServiceError)
    - Implementar reintentos automáticos
    - Proporcionar respuestas de fallback cuando LLM no está disponible
    - _Requerimientos: 11.4_

- [x] 5. Crear endpoints de API para sesiones
  - [x] 5.1 Implementar GET /api/sessions para listar sesiones del usuario
    - Verificar autenticación con JWT
    - Filtrar sesiones por user_id
    - Retornar lista de sesiones
    - _Requerimientos: 8.3_
  
  - [x] 5.2 Implementar POST /api/sessions para crear nueva sesión
    - Verificar autenticación
    - Crear nueva sesión asociada al usuario
    - Crear diagrama vacío inicial
    - Retornar sesión creada
    - _Requerimientos: 8.1_
  
  - [x] 5.3 Implementar GET /api/sessions/{session_id} para obtener sesión completa
    - Verificar autenticación y ownership
    - Cargar sesión con mensajes y diagrama
    - Retornar datos completos
    - _Requerimientos: 8.4_
  
  - [x] 5.4 Implementar DELETE /api/sessions/{session_id} para eliminar sesión
    - Verificar autenticación y ownership
    - Eliminar sesión y datos relacionados
    - _Requerimientos: 8.3_

- [x] 6. Crear endpoint de API para chat
  - [x] 6.1 Implementar POST /api/chat para procesar mensajes
    - Verificar autenticación con JWT
    - Validar ChatRequest con Pydantic
    - Obtener historial de mensajes de la sesión
    - _Requerimientos: 3.3, 4.1_
  
  - [x] 6.2 Integrar LLMService en el endpoint de chat
    - Llamar a LLMService.process_user_message con contexto completo
    - Validar respuesta del LLM
    - Manejar errores y proporcionar fallbacks
    - _Requerimientos: 4.1, 4.3, 11.4_
  
  - [x] 6.3 Guardar mensaje del usuario y respuesta del asistente
    - Crear registro de Message para mensaje del usuario
    - Crear registro de Message para respuesta del asistente
    - Actualizar timestamp de la sesión
    - _Requerimientos: 3.2, 9.1_
  
  - [x] 6.4 Actualizar diagrama con cambios del LLM
    - Aplicar diagram_updates al diagrama actual
    - Guardar nueva versión del diagrama
    - Crear registro en DiagramVersion
    - Retornar ChatResponse con actualizaciones
    - _Requerimientos: 4.4, 7.1, 7.4_

- [x] 7. Crear endpoints de API para diagramas
  - [x] 7.1 Implementar GET /api/diagrams/{diagram_id} para obtener diagrama
    - Verificar autenticación y ownership
    - Retornar diagrama con nodos y edges
    - _Requerimientos: 7.2_
  
  - [x] 7.2 Implementar PUT /api/diagrams/{diagram_id} para actualizar diagrama
    - Verificar autenticación y ownership
    - Validar estructura de nodos y edges
    - Actualizar diagrama y crear versión
    - _Requerimientos: 7.1_
  
  - [x] 7.3 Implementar GET /api/diagrams/{diagram_id}/versions para historial
    - Verificar autenticación y ownership
    - Retornar lista de versiones del diagrama
    - _Requerimientos: 7.4_

- [x] 8. Configurar store de Zustand en el frontend
  - [x] 8.1 Crear store para estado de autenticación
    - Definir estado: user, token, isAuthenticated
    - Crear acciones: login, logout, checkAuth
    - Implementar persistencia en localStorage
    - _Requerimientos: 1.4_
  
  - [x] 8.2 Crear store para estado del diagrama
    - Definir estado: nodes, edges, selectedNode
    - Crear acciones: addNode, updateNode, deleteNode, addEdge, updateEdge, deleteEdge
    - Implementar lógica de actualización optimista
    - _Requerimientos: 5.1, 5.5_
  
  - [x] 8.3 Crear store para estado del chat
    - Definir estado: messages, isLoading, currentSessionId
    - Crear acciones: sendMessage, loadMessages, setSession
    - _Requerimientos: 3.2, 3.4, 8.4_

- [x] 9. Implementar componentes de nodos personalizados
  - [x] 9.1 Crear StartNode component
    - Diseñar estilo visual distintivo (círculo verde)
    - Mostrar label del nodo
    - Configurar handles de conexión
    - _Requerimientos: 6.1, 10.1, 10.4_
  
  - [x] 9.2 Crear EndNode component
    - Diseñar estilo visual distintivo (círculo rojo)
    - Mostrar label del nodo
    - Configurar handles de conexión
    - _Requerimientos: 6.2, 10.1, 10.4_
  
  - [x] 9.3 Crear ActionNode component
    - Diseñar estilo visual distintivo (rectángulo azul)
    - Mostrar label y descripción opcional
    - Configurar handles de conexión
    - _Requerimientos: 6.3, 10.1, 10.2, 10.4_
  
  - [x] 9.4 Crear DecisionNode component
    - Diseñar estilo visual distintivo (rombo amarillo)
    - Mostrar label y condición
    - Configurar múltiples handles de salida
    - _Requerimientos: 6.4, 10.1, 10.2, 10.4_
  
  - [x] 9.5 Crear CustomNode component genérico
    - Diseñar estilo visual adaptable
    - Soportar diferentes configuraciones
    - _Requerimientos: 6.5, 10.1_

- [x] 10. Implementar Canvas component con ReactFlow
  - [x] 10.1 Crear componente Canvas básico
    - Configurar ReactFlow con nodos y edges del store
    - Implementar zoom y pan
    - Configurar estilos base
    - _Requerimientos: 5.4, 10.5_
  
  - [x] 10.2 Registrar tipos de nodos personalizados
    - Mapear tipos de nodos a componentes personalizados
    - Configurar nodeTypes para ReactFlow
    - _Requerimientos: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 10.3 Implementar auto-layout del diagrama
    - Configurar algoritmo de layout automático (dagre o similar)
    - Aplicar layout cuando se agregan nodos
    - Mantener posiciones manuales si el usuario las ajusta
    - _Requerimientos: 5.3_
  
  - [x] 10.4 Configurar estilos de edges con flechas direccionales
    - Usar animated edges para mejor visualización
    - Configurar markers para flechas
    - Aplicar estilos según tipo de conexión
    - _Requerimientos: 10.3, 10.4_
  
  - [x] 10.5 Conectar Canvas con store de Zustand
    - Suscribirse a cambios en nodes y edges
    - Actualizar ReactFlow cuando cambia el estado
    - Implementar actualizaciones sin recargar página
    - _Requerimientos: 5.1, 5.5_

- [x] 11. Implementar Chat component
  - [x] 11.1 Crear componente Chat básico con UI
    - Diseñar layout del chat (historial + input)
    - Implementar scroll automático a último mensaje
    - Aplicar estilos consistentes con el diseño
    - _Requerimientos: 3.1, 10.5_
  
  - [x] 11.2 Implementar lista de mensajes con roles diferenciados
    - Mostrar mensajes del usuario alineados a la derecha
    - Mostrar mensajes del asistente alineados a la izquierda
    - Aplicar estilos diferentes según el rol
    - _Requerimientos: 3.2_
  
  - [x] 11.3 Crear input de texto con manejo de envío
    - Implementar textarea con auto-resize
    - Manejar envío con Enter (Shift+Enter para nueva línea)
    - Deshabilitar input mientras está cargando
    - _Requerimientos: 3.1_
  
  - [x] 11.4 Implementar indicador de carga
    - Mostrar spinner o animación mientras procesa
    - Deshabilitar input durante carga
    - Mostrar mensaje de "escribiendo..." del asistente
    - _Requerimientos: 3.4_
  
  - [x] 11.5 Conectar Chat con API y store
    - Implementar función sendMessage que llama a POST /api/chat
    - Actualizar store de chat con nuevos mensajes
    - Actualizar store de diagrama con diagram_updates de la respuesta
    - Manejar errores y mostrar mensajes al usuario
    - _Requerimientos: 3.3, 3.5, 4.4_

- [x] 12. Implementar página principal (Dashboard)
  - [x] 12.1 Crear layout dividido con resizable panels
    - Implementar división 60/40 (Canvas/Chat) por defecto
    - Agregar divisor arrastrable para ajustar proporción
    - Hacer responsive para pantallas pequeñas
    - _Requerimientos: 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [x] 12.2 Implementar verificación de autenticación
    - Verificar token en localStorage al cargar
    - Redirigir a /login si no está autenticado
    - Cargar datos del usuario desde el token
    - _Requerimientos: 1.2, 1.4_
  
  - [x] 12.3 Integrar Canvas y Chat components
    - Renderizar Canvas en panel izquierdo
    - Renderizar Chat en panel derecho
    - Asegurar que ambos estén visibles simultáneamente
    - _Requerimientos: 2.1, 2.2, 2.3_
  
  - [x] 12.4 Implementar carga inicial de sesión
    - Cargar última sesión activa del usuario al iniciar
    - Si no hay sesión, crear una nueva automáticamente
    - Cargar mensajes y diagrama de la sesión
    - _Requerimientos: 7.2, 8.4_
  
  - [x] 12.5 Agregar header con información de usuario y acciones
    - Mostrar nombre del usuario autenticado
    - Agregar botón de logout
    - Agregar selector de sesiones (dropdown)
    - Agregar botón para crear nueva sesión
    - _Requerimientos: 1.5, 8.3_

- [x] 13. Implementar gestión de sesiones en el frontend
  - [x] 13.1 Crear componente SessionSelector
    - Mostrar lista de sesiones del usuario
    - Permitir seleccionar sesión activa
    - Mostrar indicador de sesión actual
    - _Requerimientos: 8.3_
  
  - [x] 13.2 Implementar cambio de sesión
    - Cargar mensajes de la nueva sesión
    - Cargar diagrama de la nueva sesión
    - Actualizar stores correspondientes
    - _Requerimientos: 8.4_
  
  - [x] 13.3 Implementar creación de nueva sesión
    - Llamar a POST /api/sessions
    - Cambiar a la nueva sesión automáticamente
    - Limpiar canvas y chat
    - _Requerimientos: 8.1_

- [x] 14. Implementar autosave del diagrama
  - [x] 14.1 Crear función de autosave
    - Implementar debounce de 3 segundos
    - Llamar a PUT /api/diagrams/{diagram_id}
    - Enviar estado actual de nodes y edges
    - _Requerimientos: 7.1_
  
  - [x] 14.2 Conectar autosave con cambios del diagrama
    - Ejecutar autosave cuando el LLM actualiza el diagrama
    - Mostrar indicador de "guardando..." / "guardado"
    - Manejar errores de guardado
    - _Requerimientos: 7.1, 7.2_

- [x] 15. Implementar manejo de errores en el frontend
  - [x] 15.1 Crear utilidad de manejo de errores API
    - Implementar función handleAPICall con try/catch
    - Crear clase APIError personalizada
    - Categorizar errores (red, servidor, validación)
    - _Requerimientos: 4.5_
  
  - [x] 15.2 Crear componente Toast para notificaciones
    - Mostrar mensajes de error al usuario
    - Mostrar mensajes de éxito
    - Auto-dismiss después de 5 segundos
    - _Requerimientos: 1.3_
  
  - [x] 15.3 Implementar manejo de errores del LLM
    - Mostrar mensaje cuando LLM no está disponible
    - Permitir reintentar el último mensaje
    - Mostrar mensaje cuando respuesta es inválida
    - _Requerimientos: 11.4_

- [x] 16. Agregar configuración de variables de entorno
  - [x] 16.1 Configurar OPENAI_API_KEY en backend
    - Agregar variable en api/.env
    - Actualizar config.py para leer la variable
    - Documentar en README cómo obtener API key
    - _Requerimientos: 11.1_
  
  - [x] 16.2 Verificar configuración de CORS
    - Asegurar que CLIENT_ORIGIN esté configurado
    - Verificar que los scripts de inicio actualicen correctamente
    - _Requerimientos: 1.2_

- [x] 17. Mejorar experiencia de usuario
  - [x] 17.1 Agregar mensaje de bienvenida inicial
    - Mostrar mensaje del asistente al crear nueva sesión
    - Explicar brevemente cómo usar el chatbot
    - Dar ejemplos de instrucciones
    - _Requerimientos: 3.1_
  
  - [x] 17.2 Implementar confirmación para cambios significativos
    - Detectar cuando se va a eliminar nodos
    - Mostrar diálogo de confirmación
    - Permitir deshacer cambios
    - _Requerimientos: 9.5_
  
  - [x] 17.3 Agregar indicadores visuales de estado
    - Mostrar badge de "guardando" / "guardado" en header
    - Mostrar indicador de conexión con backend
    - Mostrar número de nodos en el diagrama
    - _Requerimientos: 7.1_

- [ ]* 18. Documentación y pruebas finales
  - [ ]* 18.1 Actualizar README con instrucciones de uso
    - Documentar cómo configurar API key de OpenAI
    - Explicar cómo iniciar backend y frontend
    - Agregar ejemplos de uso del chatbot
  
  - [ ]* 18.2 Crear seed data para desarrollo
    - Agregar usuarios de prueba
    - Crear sesiones de ejemplo
    - Agregar diagramas de ejemplo
  
  - [ ]* 18.3 Realizar pruebas de integración manuales
    - Probar flujo completo: login → crear diagrama → guardar
    - Probar múltiples sesiones
    - Probar diferentes tipos de nodos
    - Verificar persistencia de datos
