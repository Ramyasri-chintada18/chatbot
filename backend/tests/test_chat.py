import pytest
from httpx import AsyncClient
from unittest.mock import AsyncMock, patch
from app.main import app

@pytest.fixture
def anyio_backend():
    return "asyncio"

@pytest.mark.anyio
@patch("app.api.routes.chat.repo")
async def test_get_sessions(mock_repo):
    mock_conv = AsyncMock()
    mock_conv.id = "mockconvid123"
    mock_conv.title = "Mock Session"
    mock_conv.created_at = "2026-07-07T21:52:52"
    mock_conv.updated_at = "2026-07-07T21:52:52"
    mock_repo.list_conversations = AsyncMock(return_value=[mock_conv])

    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/api/sessions")
    
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["id"] == "mockconvid123"
    assert data[0]["title"] == "Mock Session"

@pytest.mark.anyio
@patch("app.api.routes.chat.repo")
async def test_create_session(mock_repo):
    mock_conv = AsyncMock()
    mock_conv.id = "mockconvid123"
    mock_conv.title = "Created Session"
    mock_conv.created_at = "2026-07-07T21:52:52"
    mock_conv.updated_at = "2026-07-07T21:52:52"
    mock_repo.create_conversation = AsyncMock(return_value=mock_conv)

    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.post("/api/sessions", json={"title": "Created Session"})

    assert response.status_code == 200
    data = response.json()
    assert data["id"] == "mockconvid123"
    assert data["title"] == "Created Session"
