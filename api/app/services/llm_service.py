"""LLM Service for processing user messages and generating diagram updates"""

import json
import logging
from typing import List, Dict, Any, Optional
from openai import OpenAI, OpenAIError, APIError, APIConnectionError, RateLimitError
import time

from ..schemas import ChatResponse, DiagramUpdate, NodeSchema, EdgeSchema, DiagramSchema
from ..models import Message
from ..exceptions import LLMServiceError

logger = logging.getLogger(__name__)


class LLMService:
    """Service for interacting with OpenAI LLM to process diagram creation requests"""
    
    def __init__(self, api_key: str, model: str = "gpt-4o-mini", max_retries: int = 3):
        """
        Initialize the LLM service
        
        Args:
            api_key: OpenAI API key
            model: Model to use (default: gpt-4o-mini for cost efficiency)
            max_retries: Maximum number of retry attempts for failed requests
        """
        if not api_key:
            raise ValueError("OpenAI API key is required")
        
        self.client = OpenAI(api_key=api_key)
        self.model = model
        self.max_retries = max_retries
        logger.info(f"LLMService initialized with model: {model}")
    
    async def process_user_message(
        self,
        user_message: str,
        conversation_history: List[Message],
        current_diagram: Dict[str, Any]
    ) -> ChatResponse:
        """
        Process user message and generate diagram updates
        
        Args:
            user_message: The user's message/instruction
            conversation_history: List of previous messages in the session
            current_diagram: Current state of the diagram
            
        Returns:
            ChatResponse with assistant message and diagram updates
            
        Raises:
            LLMServiceError: If LLM service fails after retries
        """
        logger.info(f"Processing user message: {user_message[:50]}...")
        
        # Build the messages for the LLM
        system_prompt = self._build_system_prompt()
        context_prompt = self._build_context_prompt(current_diagram)
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "system", "content": context_prompt},
        ]
        
        # Add last 10 messages from conversation history for context
        for msg in conversation_history[-10:]:
            messages.append({
                "role": msg.role,
                "content": msg.content
            })
        
        # Add current user message
        messages.append({
            "role": "user",
            "content": user_message
        })
        
        # Call LLM with retries
        for attempt in range(self.max_retries):
            try:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    tools=[{
                        "type": "function",
                        "function": self._get_diagram_function_schema()
                    }],
                    tool_choice="auto",
                    temperature=0.7,
                )
                
                # Parse and return the response
                return self._parse_llm_response(response)
                
            except RateLimitError as e:
                logger.warning(f"Rate limit error on attempt {attempt + 1}: {e}")
                if attempt < self.max_retries - 1:
                    time.sleep(2 ** attempt)  # Exponential backoff
                    continue
                raise LLMServiceError("Rate limit exceeded. Please try again later.", e)
                
            except APIConnectionError as e:
                logger.warning(f"Connection error on attempt {attempt + 1}: {e}")
                if attempt < self.max_retries - 1:
                    time.sleep(2 ** attempt)
                    continue
                raise LLMServiceError("Unable to connect to LLM service. Please try again later.", e)
                
            except APIError as e:
                logger.error(f"API error on attempt {attempt + 1}: {e}")
                if attempt < self.max_retries - 1:
                    time.sleep(2 ** attempt)
                    continue
                raise LLMServiceError(f"LLM service error: {str(e)}", e)
                
            except OpenAIError as e:
                logger.error(f"OpenAI error: {e}")
                raise LLMServiceError(f"Unexpected LLM error: {str(e)}", e)
                
            except Exception as e:
                logger.error(f"Unexpected error: {e}")
                raise LLMServiceError(f"Unexpected error processing message: {str(e)}", e)
        
        # If we exhausted all retries
        raise LLMServiceError("Failed to process message after multiple attempts")
    
    def _build_system_prompt(self) -> str:
        """
        Build the system prompt with instructions for the assistant
        
        Returns:
            System prompt string
        """
        return """Eres un asistente experto en crear diagramas de flujo de negocio.
Tu trabajo es interpretar las instrucciones del usuario y generar la estructura JSON necesaria 
para crear o modificar nodos y conexiones en un diagrama de flujo.

Tipos de nodos disponibles:
- start: Nodo de inicio del flujo (debe haber solo uno)
- end: Nodo de fin del flujo (puede haber múltiples)
- action: Representa una acción o tarea específica
- decision: Representa una decisión o bifurcación (debe tener múltiples salidas)
- custom: Cualquier otro tipo personalizado

Reglas importantes:
1. Siempre mantén la coherencia del flujo
2. Los nodos deben tener IDs únicos (usa formato: node-1, node-2, etc.)
3. Las conexiones (edges) deben tener IDs únicos (usa formato: edge-1, edge-2, etc.)
4. **SIEMPRE crea conexiones (edges) cuando agregues nodos nuevos** - conecta los nodos al flujo existente
5. Si agregas un nodo, DEBES agregar al menos una conexión en edges_to_add
6. Si algo no está claro, usa la acción 'clarify' para pedir aclaración
7. Posiciona los nodos de forma lógica (de arriba hacia abajo, izquierda a derecha)
8. Cuando agregues nodos, calcula posiciones que eviten superposiciones (usa incrementos de 200-300 en Y)
9. Para nodos de decisión, crea múltiples conexiones de salida con labels descriptivos (ej: "Sí", "No")

Cuando el usuario pida:
- "Agregar/crear nodo": Usa nodes_to_add Y edges_to_add (SIEMPRE conecta el nuevo nodo)
- "Modificar/actualizar nodo": Usa nodes_to_update
- "Eliminar/borrar nodo": Usa nodes_to_delete Y edges_to_delete (elimina las conexiones asociadas)
- "Conectar nodos": Usa edges_to_add
- "Eliminar todo/limpiar": Usa nodes_to_delete con TODOS los IDs Y edges_to_delete con TODOS los IDs
- Si no entiendes: Usa action='clarify' y pregunta

IMPORTANTE: 
1. Cuando agregues nodos, SIEMPRE incluye edges_to_add para conectarlos al flujo.
   Ejemplo: Si agregas "node-2", crea una conexión de "node-1" a "node-2".

2. Cuando elimines nodos, SIEMPRE incluye edges_to_delete con las conexiones que usan esos nodos.
   Ejemplo: Si eliminas "node-2" y existe "edge-1" que conecta "node-1" → "node-2",
   debes incluir:
   - nodes_to_delete: ["node-2"]
   - edges_to_delete: ["edge-1"]

3. Si el usuario dice "elimina todo" o "limpia el diagrama", debes:
   - Agregar TODOS los IDs de nodos a nodes_to_delete
   - Agregar TODOS los IDs de conexiones a edges_to_delete
   Ejemplo: Si hay node-1, node-2, edge-1, edge-2:
   - nodes_to_delete: ["node-1", "node-2"]
   - edges_to_delete: ["edge-1", "edge-2"]

4. Revisa el contexto del diagrama para identificar qué conexiones están asociadas a los nodos que vas a eliminar.

Siempre responde en español de forma amigable y profesional."""
    
    def _build_context_prompt(self, current_diagram: Dict[str, Any]) -> str:
        """
        Build context prompt with current diagram state
        
        Args:
            current_diagram: Current state of the diagram
            
        Returns:
            Context prompt string
        """
        nodes = current_diagram.get("nodes", [])
        edges = current_diagram.get("edges", [])
        
        if not nodes:
            return """Estado actual del diagrama:
- El diagrama está vacío (sin nodos ni conexiones)
- Esta es una buena oportunidad para empezar con un nodo de inicio"""
        
        # Build a summary of existing nodes
        nodes_summary = []
        for node in nodes:
            node_info = f"  - {node.get('id')}: tipo '{node.get('type')}', etiqueta '{node.get('label')}'"
            nodes_summary.append(node_info)
        
        # Build a summary of connections
        edges_summary = []
        edge_ids = []
        for edge in edges:
            edge_id = edge.get('id', 'unknown')
            edge_ids.append(edge_id)
            edge_info = f"  - ID: {edge_id}, {edge.get('source')} → {edge.get('target')}"
            if edge.get('label'):
                edge_info += f" ('{edge.get('label')}')"
            edges_summary.append(edge_info)
        
        context = f"""Estado actual del diagrama:
- Total de nodos: {len(nodes)}
- Total de conexiones: {len(edges)}

Nodos existentes:
{chr(10).join(nodes_summary)}
"""
        
        if edges_summary:
            context += f"""
Conexiones existentes:
{chr(10).join(edges_summary)}

IMPORTANTE: Si eliminas nodos, también debes eliminar sus conexiones.
IDs de conexiones actuales: {', '.join(edge_ids)}
"""
        
        return context
    
    def _get_diagram_function_schema(self) -> Dict[str, Any]:
        """
        Get the function schema for diagram updates
        
        Returns:
            Function schema dictionary for OpenAI function calling
        """
        return {
            "name": "update_diagram",
            "description": "Actualiza el diagrama con nuevos nodos, conexiones o modificaciones",
            "parameters": {
                "type": "object",
                "properties": {
                    "action": {
                        "type": "string",
                        "enum": ["create", "update", "delete", "clarify"],
                        "description": "Tipo de acción: create (crear nuevos elementos), update (modificar existentes), delete (eliminar), clarify (pedir aclaración)"
                    },
                    "message": {
                        "type": "string",
                        "description": "Mensaje de respuesta al usuario en español, explicando qué se hizo o qué se necesita aclarar"
                    },
                    "nodes_to_add": {
                        "type": "array",
                        "description": "Nodos a agregar al diagrama",
                        "items": {
                            "type": "object",
                            "properties": {
                                "id": {"type": "string", "description": "ID único del nodo (ej: node-1)"},
                                "type": {"type": "string", "enum": ["start", "end", "action", "decision", "custom"]},
                                "label": {"type": "string", "description": "Etiqueta visible del nodo"},
                                "position": {
                                    "type": "object",
                                    "properties": {
                                        "x": {"type": "number"},
                                        "y": {"type": "number"}
                                    },
                                    "required": ["x", "y"]
                                },
                                "data": {
                                    "type": "object",
                                    "description": "Datos adicionales del nodo",
                                    "additionalProperties": True
                                }
                            },
                            "required": ["id", "type", "label", "position"]
                        }
                    },
                    "nodes_to_update": {
                        "type": "array",
                        "description": "Nodos existentes a modificar",
                        "items": {
                            "type": "object",
                            "properties": {
                                "id": {"type": "string"},
                                "type": {"type": "string", "enum": ["start", "end", "action", "decision", "custom"]},
                                "label": {"type": "string"},
                                "position": {
                                    "type": "object",
                                    "properties": {
                                        "x": {"type": "number"},
                                        "y": {"type": "number"}
                                    }
                                },
                                "data": {"type": "object", "additionalProperties": True}
                            },
                            "required": ["id"]
                        }
                    },
                    "nodes_to_delete": {
                        "type": "array",
                        "description": "IDs de nodos a eliminar",
                        "items": {"type": "string"}
                    },
                    "edges_to_add": {
                        "type": "array",
                        "description": "Conexiones a agregar",
                        "items": {
                            "type": "object",
                            "properties": {
                                "id": {"type": "string", "description": "ID único de la conexión (ej: edge-1)"},
                                "source": {"type": "string", "description": "ID del nodo origen"},
                                "target": {"type": "string", "description": "ID del nodo destino"},
                                "label": {"type": "string", "description": "Etiqueta opcional de la conexión"},
                                "type": {"type": "string", "description": "Tipo de conexión (default, conditional, etc.)"}
                            },
                            "required": ["id", "source", "target"]
                        }
                    },
                    "edges_to_update": {
                        "type": "array",
                        "description": "Conexiones existentes a modificar",
                        "items": {
                            "type": "object",
                            "properties": {
                                "id": {"type": "string"},
                                "source": {"type": "string"},
                                "target": {"type": "string"},
                                "label": {"type": "string"},
                                "type": {"type": "string"}
                            },
                            "required": ["id"]
                        }
                    },
                    "edges_to_delete": {
                        "type": "array",
                        "description": "IDs de conexiones a eliminar. IMPORTANTE: Si eliminas nodos, DEBES incluir aquí los IDs de todas las conexiones que usan esos nodos como source o target.",
                        "items": {"type": "string"}
                    }
                },
                "required": ["action", "message"]
            }
        }
    
    def _parse_llm_response(self, response) -> ChatResponse:
        """
        Parse LLM response and convert to ChatResponse
        
        Args:
            response: OpenAI API response
            
        Returns:
            ChatResponse object
            
        Raises:
            LLMServiceError: If response cannot be parsed
        """
        try:
            choice = response.choices[0]
            message = choice.message
            
            # Check if the model used a tool call
            if message.tool_calls:
                tool_call = message.tool_calls[0]
                function_args = json.loads(tool_call.function.arguments)
                
                # Extract action and message
                action = function_args.get("action", "clarify")
                response_message = function_args.get("message", "")
                
                # Build DiagramUpdate from function arguments
                diagram_update = DiagramUpdate(
                    nodes_to_add=[
                        NodeSchema(**node) for node in function_args.get("nodes_to_add", [])
                    ],
                    nodes_to_update=[
                        NodeSchema(**node) for node in function_args.get("nodes_to_update", [])
                    ],
                    nodes_to_delete=function_args.get("nodes_to_delete", []),
                    edges_to_add=[
                        EdgeSchema(**edge) for edge in function_args.get("edges_to_add", [])
                    ],
                    edges_to_update=[
                        EdgeSchema(**edge) for edge in function_args.get("edges_to_update", [])
                    ],
                    edges_to_delete=function_args.get("edges_to_delete", [])
                )
                
                return ChatResponse(
                    message=response_message,
                    diagram_updates=diagram_update,
                    action=action
                )
            
            # If no tool call, treat as clarification
            else:
                return ChatResponse(
                    message=message.content or "No pude procesar tu solicitud. ¿Podrías ser más específico?",
                    diagram_updates=DiagramUpdate(),
                    action="clarify"
                )
                
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse LLM response JSON: {e}")
            raise LLMServiceError("Failed to parse LLM response", e)
        except Exception as e:
            logger.error(f"Failed to parse LLM response: {e}")
            raise LLMServiceError(f"Failed to parse LLM response: {str(e)}", e)
    
    def get_fallback_response(self, error_message: str = None) -> ChatResponse:
        """
        Get a fallback response when LLM service is unavailable
        
        Args:
            error_message: Optional error message to include
            
        Returns:
            ChatResponse with error message and no updates
        """
        message = "Lo siento, el servicio de IA no está disponible en este momento. "
        if error_message:
            message += f"Error: {error_message}. "
        message += "Por favor, intenta de nuevo en unos momentos."
        
        return ChatResponse(
            message=message,
            diagram_updates=DiagramUpdate(),
            action="clarify"
        )
