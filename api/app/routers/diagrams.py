from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import models
from ..database import get_session
from ..dependencies import get_current_user
from ..schemas import DiagramSchema, NodeSchema, EdgeSchema, DiagramUpdateRequest, DiagramVersionSchema

router = APIRouter(prefix="/api/diagrams", tags=["diagrams"])


@router.get("/{diagram_id}", response_model=DiagramSchema)
async def get_diagram(
    diagram_id: str,
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session)
):
    """
    Get a diagram by ID with nodes and edges.
    Verifies authentication and ownership.
    
    Requirements: 7.2
    """
    # Query diagram
    result = db.execute(
        select(models.Diagram).where(models.Diagram.id == diagram_id)
    )
    diagram = result.scalar_one_or_none()
    
    if not diagram:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagram not found"
        )
    
    # Verify ownership
    if diagram.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this diagram"
        )
    
    return DiagramSchema.model_validate(diagram)



@router.put("/{diagram_id}", response_model=DiagramSchema)
async def update_diagram(
    diagram_id: str,
    update_data: DiagramUpdateRequest,
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session)
):
    """
    Update a diagram with new nodes and edges.
    Verifies authentication and ownership.
    Creates a new version in the history.
    
    Requirements: 7.1
    """
    # Query diagram
    result = db.execute(
        select(models.Diagram).where(models.Diagram.id == diagram_id)
    )
    diagram = result.scalar_one_or_none()
    
    if not diagram:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagram not found"
        )
    
    # Verify ownership
    if diagram.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this diagram"
        )
    
    # Validate structure of nodes and edges
    try:
        # Convert Pydantic models to dict for JSON storage
        nodes_data = [node.model_dump() for node in update_data.nodes]
        edges_data = [edge.model_dump() for edge in update_data.edges]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid diagram structure: {str(e)}"
        )
    
    # Create a version record before updating
    version_record = models.DiagramVersion(
        diagram_id=diagram.id,
        version=diagram.version,
        nodes=diagram.nodes,
        edges=diagram.edges,
        change_description=update_data.change_description or "Manual update"
    )
    db.add(version_record)
    
    # Update diagram
    diagram.nodes = nodes_data
    diagram.edges = edges_data
    diagram.version += 1
    
    db.commit()
    db.refresh(diagram)
    
    return DiagramSchema.model_validate(diagram)



@router.get("/{diagram_id}/versions", response_model=List[DiagramVersionSchema])
async def get_diagram_versions(
    diagram_id: str,
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session)
):
    """
    Get version history for a diagram.
    Verifies authentication and ownership.
    
    Requirements: 7.4
    """
    # Query diagram to verify ownership
    result = db.execute(
        select(models.Diagram).where(models.Diagram.id == diagram_id)
    )
    diagram = result.scalar_one_or_none()
    
    if not diagram:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagram not found"
        )
    
    # Verify ownership
    if diagram.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this diagram's versions"
        )
    
    # Query versions ordered by version number descending (newest first)
    versions_result = db.execute(
        select(models.DiagramVersion)
        .where(models.DiagramVersion.diagram_id == diagram_id)
        .order_by(models.DiagramVersion.version.desc())
    )
    versions = versions_result.scalars().all()
    
    return [DiagramVersionSchema.model_validate(v) for v in versions]
