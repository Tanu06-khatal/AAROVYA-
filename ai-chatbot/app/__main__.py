from .config import settings

import uvicorn

uvicorn.run("app.main:app", host=settings.host, port=settings.port, reload=settings.environment == "development")
