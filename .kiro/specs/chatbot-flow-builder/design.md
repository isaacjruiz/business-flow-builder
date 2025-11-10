# Documento de Diseño

## Overview

El Chatbot Flow Builder es una aplicación web full-stack que combina Next.js 15 en el frontend con FastAPI en el backend, integrando un servicio de IA (LLM) para interpretar lenguaje natural y construir diagramas de flujo de negocio en tiempo real. La arquitectura está diseñada para ser escalable, mantenible y proporcionar una experiencia de usuario fluida.

## Arquitectura

### Arquitectura General

```mermaid
graph TB
    User[Usuario] --> Frontend[Next.js 15 Frontend]
    Frontend --> Backend[FastAPI Backend]
    Backend --> DB[(PostgreSQL/SQLite)]
    Backend --> LLM[Servicio LLM API]
    Backend --> Auth[Sistema de Autenticación]
    
    subgraph "Frontend Components"
        Frontend --> Canvas[Canvas Component]
        Frontend --> Chat[Chat Component]
        Frontend --> Layout[Layout Manager]
    end
    
    subgraph "Backend Services"
        Backend --> SessionMgr[Session Manager]
        Backend --> DiagramSvc[Diagram Service]
        Backend --> LLMSvc[LLM Service]
    end
```

### Stack Tecnológico

**Frontend (web/):**
- Next.js 16.0.1 (App Router) ✅ Ya configurado
- React 19.2.0 ✅ Ya configurado
- TypeScript ✅ Ya configurado
- Tailwind CSS 4 ✅ Ya configurado
- ReactFlow (a instalar) para renderizado de diagramas
- Zustand (a instalar) para estado global
- fetch nativo para llamadas HTTP

**Backend (api/):**
- FastAPI 0.115.4 ✅ Ya configurado
- SQLAlchemy 2.0.36 ✅ Ya configurado
- SQLite (dev.db) ✅ Ya configurado
- Pydantic 2.9.2 ✅ Ya configurado
- JWT (PyJWT 2.9.0) ✅ Ya configurado
- OpenAI SDK (a instalar) para integración LLM

**Estructura Existente:**
- Scripts de inicio: `scripts/run_backend.sh` y `scripts/run_frontend.sh`
- Autenticación básica ya implementada (User model, login endpoint)
- Base de datos SQLite en `api/dev.db`
- CORS ya configurado
- Variables de entorno ya configuradas

## Componentes y Interfaces

### Frontend Components

#### 1. Layout Principal (`app/layout.tsx`)

```typescript
interface MainLayoutProps {
  children: React.ReactNode;
}

// Layout raíz con providers globales
```

#### 2. Página de Login (`app/login/page.tsx`) ✅ YA EXISTE

```typescript
// Ya implementado en web/app/login/page.tsx
interface LoginFormData {
  email: string;
  password: string;
}

interface AuthResponse {
  token: string;
  user: UserPublic;
}

// Usa localStorage para guardar el token
// Redirige a "/" después del login
```

#### 3. Página Principal (`app/page.tsx`) - A IMPLEMENTAR

Actualmente es una página vacía. Necesita convertirse en el dashboard con layout dividido.

```typescript
// Reemplazar web/app/page.tsx con:
interface DashboardLayoutProps {
  canvasWidth: number; // Porcentaje del ancho
  onResize: (newWidth: number) => void;
}

// Layout dividido: Canvas (izquierda) + Chat (derecha)
// Verificar autenticación (token en localStorage)
// Redirigir a /login si no está autenticado
```

#### 4. Canvas Component (`components/Canvas.tsx`)

```typescript
interface Node {
  id: string;
  type: 'start' | 'end' | 'action' | 'decision' | 'custom';
  label: string;
  position: { x: number; y: number };
  data: Record<string, any>;
}

interface Edge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: 'default' | 'conditional';
}

interface CanvasProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
}
```

#### 5. Chat Component (`components/Chat.tsx`)

```typescript
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatProps {
  messages: Message[];
  onSendMessage: (content: string) => Promise<void>;
  isLoading: boolean;
}
```

#### 6. Node Components (`components/nodes/`)

Componentes personalizados para cada tipo de nodo:

```typescript
// StartNode.tsx
interface StartNodeProps {
  data: {
    label: string;
  };
}

// DecisionNode.tsx
interface DecisionNodeProps {
  data: {
    label: string;
    condition: string;
  };
}

// ActionNode.tsx
interface ActionNodeProps {
  data: {
    label: string;
    description?: string;
  };
}
```

### Backend API Endpoints

#### Autenticación

```python
POST /auth/login ✅ YA EXISTE
Request: { email: str, password: str }
Response: { token: str, user: UserPublic }

# A IMPLEMENTAR (opcional):
POST /auth/register
Request: { name: str, email: str, password: str }
Response: { message: str, user: UserPublic }
```

#### Sesiones

```python
GET /api/sessions
Headers: { Authorization: "Bearer <token>" }
Response: { sessions: List[Session] }

POST /api/sessions
Headers: { Authorization: "Bearer <token>" }
Request: { name: str }
Response: { session: Session }

GET /api/sessions/{session_id}
Headers: { Authorization: "Bearer <token>" }
Response: { session: Session, messages: List[Message], diagram: Diagram }

DELETE /api/sessions/{session_id}
Headers: { Authorization: "Bearer <token>" }
Response: { message: str }
```

#### Chat y Procesamiento

```python
POST /api/chat
Headers: { Authorization: "Bearer <token>" }
Request: {
  session_id: str,
  message: str,
  current_diagram: DiagramState
}
Response: {
  message: str,
  diagram_updates: DiagramUpdate,
  action: 'create' | 'update' | 'delete' | 'clarify'
}
```

#### Diagramas

```python
GET /api/diagrams/{diagram_id}
Headers: { Authorization: "Bearer <token>" }
Response: { diagram: Diagram }

PUT /api/diagrams/{diagram_id}
Headers: { Authorization: "Bearer <token>" }
Request: { nodes: List[Node], edges: List[Edge] }
Response: { diagram: Diagram }

GET /api/diagrams/{diagram_id}/versions
Headers: { Authorization: "Bearer <token>" }
Response: { versions: List[DiagramVersion] }
```

## Data Models

### Base de Datos (SQLAlchemy Models)

```python
# models/user.py (YA EXISTE - api/app/models.py)
class User(Base):
    __tablename__ = "users"
    
    id: int (PK) ✅
    email: str (unique, indexed) ✅
    name: str ✅
    password_hash: str ✅
    created_at: datetime ✅
    updated_at: datetime ✅
    
    # Relationships (A AGREGAR)
    sessions: List[Session]
    diagrams: List[Diagram]

# models/session.py
class Session(Base):
    __tablename__ = "sessions"
    
    id: str (PK, UUID)
    user_id: int (FK -> users.id)
    name: str
    created_at: datetime
    updated_at: datetime
    is_active: bool
    
    # Relationships
    messages: List[Message]
    diagram_id: str (FK -> diagrams.id)

# models/message.py
class Message(Base):
    __tablename__ = "messages"
    
    id: str (PK, UUID)
    session_id: str (FK -> sessions.id)
    role: str  # 'user' | 'assistant'
    content: str
    timestamp: datetime
    metadata: JSON  # Información adicional del LLM

# models/diagram.py
class Diagram(Base):
    __tablename__ = "diagrams"
    
    id: str (PK, UUID)
    user_id: int (FK -> users.id)
    name: str
    nodes: JSON  # Array de nodos
    edges: JSON  # Array de conexiones
    created_at: datetime
    updated_at: datetime
    version: int
    
    # Relationships
    versions: List[DiagramVersion]

# models/diagram_version.py
class DiagramVersion(Base):
    __tablename__ = "diagram_versions"
    
    id: str (PK, UUID)
    diagram_id: str (FK -> diagrams.id)
    version: int
    nodes: JSON
    edges: JSON
    created_at: datetime
    change_description: str
```

### Schemas Pydantic (API Contracts)

```python
# schemas/diagram.py
class NodeSchema(BaseModel):
    id: str
    type: Literal['start', 'end', 'action', 'decision', 'custom']
    label: str
    position: dict[str, float]  # {x: float, y: float}
    data: dict[str, Any]

class EdgeSchema(BaseModel):
    id: str
    source: str
    target: str
    label: Optional[str] = None
    type: Optional[str] = 'default'

class DiagramSchema(BaseModel):
    id: str
    name: str
    nodes: List[NodeSchema]
    edges: List[EdgeSchema]
    version: int
    created_at: datetime
    updated_at: datetime

# schemas/chat.py
class ChatRequest(BaseModel):
    session_id: str
    message: str
    current_diagram: dict[str, Any]

class DiagramUpdate(BaseModel):
    nodes_to_add: List[NodeSchema] = []
    nodes_to_update: List[NodeSchema] = []
    nodes_to_delete: List[str] = []
    edges_to_add: List[EdgeSchema] = []
    edges_to_update: List[EdgeSchema] = []
    edges_to_delete: List[str] = []

class ChatResponse(BaseModel):
    message: str
    diagram_updates: DiagramUpdate
    action: Literal['create', 'update', 'delete', 'clarify']
```

## LLM Integration

### Servicio LLM (`services/llm_service.py`)

```python
class LLMService:
    def __init__(self, api_key: str, model: str = "gpt-4"):
        self.client = OpenAI(api_key=api_key)
        self.model = model
    
    async def process_user_message(
        self,
        user_message: str,
        conversation_history: List[Message],
        current_diagram: DiagramSchema
    ) -> ChatResponse:
        """
        Procesa el mensaje del usuario y genera actualizaciones del diagrama
        """
        # Construir el prompt con contexto
        system_prompt = self._build_system_prompt()
        context_prompt = self._build_context_prompt(current_diagram)
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "system", "content": context_prompt},
            *[{"role": msg.role, "content": msg.content} 
              for msg in conversation_history[-10:]],  # Últimos 10 mensajes
            {"role": "user", "content": user_message}
        ]
        
        # Llamar al LLM con function calling
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            functions=[self._get_diagram_function_schema()],
            function_call="auto"
        )
        
        # Parsear respuesta
        return self._parse_llm_response(response)
    
    def _build_system_prompt(self) -> str:
        return """
        Eres un asistente experto en crear diagramas de flujo de negocio.
        Tu trabajo es interpretar las instrucciones del usuario y generar
        la estructura JSON necesaria para crear o modificar nodos y conexiones.
        
        Tipos de nodos disponibles:
        - start: Nodo de inicio del flujo
        - end: Nodo de fin del flujo
        - action: Representa una acción o tarea
        - decision: Representa una decisión o bifurcación
        - custom: Cualquier otro tipo personalizado
        
        Siempre mantén la coherencia del flujo y sugiere conexiones lógicas.
        Si algo no está claro, pregunta al usuario antes de hacer cambios.
        """
    
    def _build_context_prompt(self, diagram: DiagramSchema) -> str:
        return f"""
        Estado actual del diagrama:
        - Nodos existentes: {len(diagram.nodes)}
        - Conexiones: {len(diagram.edges)}
        
        Nodos actuales:
        {json.dumps([{"id": n.id, "type": n.type, "label": n.label} 
                     for n in diagram.nodes], indent=2)}
        """
    
    def _get_diagram_function_schema(self) -> dict:
        return {
            "name": "update_diagram",
            "description": "Actualiza el diagrama con nuevos nodos o conexiones",
            "parameters": {
                "type": "object",
                "properties": {
                    "action": {
                        "type": "string",
                        "enum": ["create", "update", "delete", "clarify"]
                    },
                    "message": {
                        "type": "string",
                        "description": "Mensaje de respuesta al usuario"
                    },
                    "nodes_to_add": {"type": "array"},
                    "nodes_to_update": {"type": "array"},
                    "nodes_to_delete": {"type": "array"},
                    "edges_to_add": {"type": "array"},
                    "edges_to_update": {"type": "array"},
                    "edges_to_delete": {"type": "array"}
                },
                "required": ["action", "message"]
            }
        }
```

### Estrategia de Prompts

**System Prompt:** Define el rol y capacidades del asistente
**Context Prompt:** Proporciona el estado actual del diagrama
**Conversation History:** Últimos 10 mensajes para mantener contexto
**Function Calling:** Estructura la respuesta en formato JSON consistente

## Error Handling

### Frontend Error Handling

```typescript
// utils/errorHandler.ts
class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public details?: any
  ) {
    super(message);
  }
}

async function handleAPICall<T>(
  apiCall: () => Promise<T>
): Promise<T> {
  try {
    return await apiCall();
  } catch (error) {
    if (error.response) {
      // Error de respuesta del servidor
      throw new APIError(
        error.response.data.message,
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      // Error de red
      throw new APIError('Error de conexión', 0);
    } else {
      // Error desconocido
      throw new APIError('Error inesperado', 500);
    }
  }
}
```

### Backend Error Handling

```python
# exceptions.py
class LLMServiceError(Exception):
    """Error al comunicarse con el servicio LLM"""
    pass

class DiagramValidationError(Exception):
    """Error de validación del diagrama"""
    pass

# middleware/error_handler.py
@app.exception_handler(LLMServiceError)
async def llm_error_handler(request: Request, exc: LLMServiceError):
    return JSONResponse(
        status_code=503,
        content={
            "message": "El servicio de IA no está disponible",
            "fallback": "Por favor, intenta de nuevo en unos momentos"
        }
    )

@app.exception_handler(DiagramValidationError)
async def diagram_validation_handler(request: Request, exc: DiagramValidationError):
    return JSONResponse(
        status_code=400,
        content={
            "message": "Error en la estructura del diagrama",
            "details": str(exc)
        }
    )
```

### Estrategias de Fallback

1. **LLM no disponible:** Mostrar mensaje al usuario y permitir reintentos
2. **Respuesta LLM inválida:** Solicitar aclaración al usuario
3. **Error de red:** Guardar mensaje localmente y reintentar
4. **Timeout:** Cancelar operación y notificar al usuario

## Testing Strategy

### Frontend Testing

**Unit Tests (Jest + React Testing Library):**
- Componentes individuales (Canvas, Chat, Nodes)
- Hooks personalizados
- Utilidades y helpers
- Validación de formularios

**Integration Tests:**
- Flujo completo de login
- Interacción Canvas + Chat
- Actualización de estado global
- Llamadas API con mocks

**E2E Tests (Playwright):**
- Flujo completo: Login → Crear diagrama → Guardar
- Múltiples sesiones
- Responsive design

### Backend Testing

**Unit Tests (pytest):**
- Modelos y schemas
- Servicios individuales (LLMService, DiagramService)
- Validaciones
- Utilidades

**Integration Tests:**
- Endpoints API completos
- Integración con base de datos
- Autenticación y autorización
- Mock del servicio LLM

**Load Tests (opcional):**
- Múltiples usuarios concurrentes
- Rendimiento de queries a BD
- Límites de rate limiting

### Testing del LLM

**Prompt Testing:**
- Casos de uso comunes con respuestas esperadas
- Manejo de ambigüedades
- Validación de formato JSON
- Casos edge (diagramas vacíos, muy grandes)

**Mock Responses:**
- Crear respuestas mock para tests sin consumir API
- Validar parsing de diferentes formatos de respuesta

## Decisiones de Diseño

### 1. ReactFlow para Canvas

**Decisión:** Usar ReactFlow para el renderizado del diagrama

**Razones:**
- Librería madura y bien mantenida
- Soporte nativo para drag & drop, zoom, pan
- Componentes personalizables
- Auto-layout algorithms disponibles
- Excelente performance con muchos nodos

**Instalación:** `npm install reactflow` en el directorio `web/`

### 2. Function Calling para LLM

**Decisión:** Usar Function Calling de OpenAI en lugar de parsing manual

**Razones:**
- Respuestas más consistentes y estructuradas
- Menos errores de parsing
- Validación automática del esquema
- Mejor manejo de casos edge

**Instalación:** `pip install openai` en el directorio `api/`

### 3. Autosave Incremental

**Decisión:** Guardar cambios automáticamente después de cada actualización del diagrama

**Razones:**
- Mejor UX (no perder trabajo)
- Reduce carga cognitiva del usuario
- Permite historial de versiones granular
- Simplifica la implementación inicial

### 4. HTTP Request/Response (No WebSockets)

**Decisión:** Usar HTTP request/response estándar, sin WebSockets

**Razones:**
- Más simple para MVP
- La estructura existente ya usa fetch
- No hay necesidad de actualizaciones en tiempo real entre múltiples usuarios
- Reduce complejidad de infraestructura

### 5. Zustand para Estado Global

**Decisión:** Usar Zustand en lugar de Redux o Context API

**Razones:**
- API más simple y menos boilerplate
- Excelente performance
- TypeScript first
- Fácil de testear
- Se integra bien con Next.js App Router

**Instalación:** `npm install zustand` en el directorio `web/`

### 6. Aprovechar Estructura Existente

**Decisión:** Extender la autenticación y modelos existentes en lugar de reescribir

**Razones:**
- Ya existe User model funcional
- Login ya implementado y probado
- Scripts de inicio ya configurados
- Base de datos SQLite ya funcionando
- Reduce tiempo de desarrollo

### 7. Fetch Nativo en lugar de Axios

**Decisión:** Usar fetch nativo de JavaScript

**Razones:**
- Ya está siendo usado en el login existente
- No requiere dependencias adicionales
- Suficiente para las necesidades del proyecto
- Consistencia con código existente

## Diagramas de Flujo

### Flujo de Creación de Diagrama

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant B as Backend
    participant L as LLM Service
    participant DB as Database
    
    U->>F: Escribe mensaje
    F->>F: Muestra mensaje en chat
    F->>B: POST /api/chat
    B->>DB: Obtener historial
    DB-->>B: Mensajes previos
    B->>L: Procesar con contexto
    L-->>B: JSON con updates
    B->>B: Validar respuesta
    B->>DB: Guardar mensaje + updates
    B-->>F: Respuesta + diagram_updates
    F->>F: Actualizar canvas
    F->>F: Mostrar respuesta en chat
    F-->>U: Diagrama actualizado
```

### Flujo de Autenticación

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    
    U->>F: Ingresa credenciales
    F->>B: POST /api/auth/login
    B->>DB: Verificar usuario
    DB-->>B: Usuario válido
    B->>B: Generar JWT
    B-->>F: Token + user data
    F->>F: Guardar token (localStorage)
    F->>F: Redirigir a dashboard
    F-->>U: Mostrar aplicación
```

## Consideraciones de Seguridad

1. **Autenticación:** JWT con expiración de 24 horas
2. **Autorización:** Verificar ownership de diagramas y sesiones
3. **Rate Limiting:** Limitar requests al LLM (ej: 30 por minuto)
4. **Validación:** Validar todos los inputs con Pydantic
5. **CORS:** Configurar origins permitidos
6. **Secrets:** API keys en variables de entorno
7. **SQL Injection:** Usar ORM (SQLAlchemy) para prevenir
8. **XSS:** Sanitizar contenido del chat antes de renderizar

## Performance Considerations

1. **Lazy Loading:** Cargar sesiones y diagramas bajo demanda
2. **Pagination:** Limitar mensajes de chat mostrados (últimos 50)
3. **Debouncing:** Debounce en autosave (5 segundos)
4. **Caching:** Cache de respuestas LLM para queries similares
5. **Optimistic Updates:** Actualizar UI antes de confirmar con backend
6. **Code Splitting:** Split por rutas en Next.js
7. **Image Optimization:** Usar Next.js Image component
8. **Database Indexing:** Índices en user_id, session_id, created_at
