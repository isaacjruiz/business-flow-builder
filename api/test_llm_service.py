"""Script de prueba para el LLM Service"""

import asyncio
import os
import sys
from pathlib import Path
import pytest

# Cambiar al directorio api para que encuentre el .env
script_dir = Path(__file__).parent
os.chdir(script_dir)

from app.config import settings
from app.services.llm_service import LLMService
from app.models import Message


@pytest.mark.asyncio
async def test_llm_service():
    """Prueba básica del servicio LLM"""
    
    print("=" * 60)
    print("Probando LLM Service")
    print("=" * 60)
    
    # Verificar que tenemos API key
    if not settings.openai_api_key:
        print("❌ ERROR: No se encontró OPENAI_API_KEY en la configuración")
        return
    
    print(f"✅ API Key cargada: {settings.openai_api_key[:20]}...")
    
    # Inicializar el servicio
    try:
        llm_service = LLMService(api_key=settings.openai_api_key)
        print("✅ LLMService inicializado correctamente")
    except Exception as e:
        print(f"❌ Error al inicializar LLMService: {e}")
        return
    
    # Preparar datos de prueba
    user_message = "Agrega un nodo de inicio"
    conversation_history = []
    current_diagram = {
        "nodes": [],
        "edges": []
    }
    
    print("\n" + "=" * 60)
    print("Prueba 1: Crear nodo de inicio en diagrama vacío")
    print("=" * 60)
    print(f"Mensaje del usuario: '{user_message}'")
    print(f"Diagrama actual: {current_diagram}")
    
    try:
        response = await llm_service.process_user_message(
            user_message=user_message,
            conversation_history=conversation_history,
            current_diagram=current_diagram
        )
        
        print("\n✅ Respuesta recibida:")
        print(f"  Acción: {response.action}")
        print(f"  Mensaje: {response.message}")
        print(f"  Nodos a agregar: {len(response.diagram_updates.nodes_to_add)}")
        
        if response.diagram_updates.nodes_to_add:
            for node in response.diagram_updates.nodes_to_add:
                print(f"    - {node.id}: tipo='{node.type}', label='{node.label}', pos=({node.position['x']}, {node.position['y']})")
        
        print(f"  Conexiones a agregar: {len(response.diagram_updates.edges_to_add)}")
        
    except Exception as e:
        print(f"❌ Error al procesar mensaje: {e}")
        import traceback
        traceback.print_exc()
        return
    
    # Prueba 2: Agregar más nodos
    print("\n" + "=" * 60)
    print("Prueba 2: Agregar nodo de acción después del inicio")
    print("=" * 60)
    
    # Actualizar el diagrama con el nodo anterior
    if response.diagram_updates.nodes_to_add:
        current_diagram["nodes"] = [node.model_dump() for node in response.diagram_updates.nodes_to_add]
    
    user_message_2 = "Agrega un nodo de acción llamado 'Procesar solicitud' y conéctalo con el inicio"
    print(f"Mensaje del usuario: '{user_message_2}'")
    print(f"Diagrama actual: {len(current_diagram['nodes'])} nodos")
    
    try:
        response_2 = await llm_service.process_user_message(
            user_message=user_message_2,
            conversation_history=conversation_history,
            current_diagram=current_diagram
        )
        
        print("\n✅ Respuesta recibida:")
        print(f"  Acción: {response_2.action}")
        print(f"  Mensaje: {response_2.message}")
        print(f"  Nodos a agregar: {len(response_2.diagram_updates.nodes_to_add)}")
        
        if response_2.diagram_updates.nodes_to_add:
            for node in response_2.diagram_updates.nodes_to_add:
                print(f"    - {node.id}: tipo='{node.type}', label='{node.label}'")
        
        print(f"  Conexiones a agregar: {len(response_2.diagram_updates.edges_to_add)}")
        
        if response_2.diagram_updates.edges_to_add:
            for edge in response_2.diagram_updates.edges_to_add:
                print(f"    - {edge.id}: {edge.source} → {edge.target}")
        
    except Exception as e:
        print(f"❌ Error al procesar mensaje: {e}")
        import traceback
        traceback.print_exc()
        return
    
    # Prueba 3: Caso de aclaración
    print("\n" + "=" * 60)
    print("Prueba 3: Mensaje ambiguo (debería pedir aclaración)")
    print("=" * 60)
    
    user_message_3 = "Cambia eso"
    print(f"Mensaje del usuario: '{user_message_3}'")
    
    try:
        response_3 = await llm_service.process_user_message(
            user_message=user_message_3,
            conversation_history=conversation_history,
            current_diagram=current_diagram
        )
        
        print("\n✅ Respuesta recibida:")
        print(f"  Acción: {response_3.action}")
        print(f"  Mensaje: {response_3.message}")
        
    except Exception as e:
        print(f"❌ Error al procesar mensaje: {e}")
        import traceback
        traceback.print_exc()
    
    print("\n" + "=" * 60)
    print("✅ Pruebas completadas")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(test_llm_service())
