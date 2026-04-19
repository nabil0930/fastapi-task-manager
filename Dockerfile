FROM python:3.11-slim

WORKDIR /app

# Copy requirement list and install
COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy both backend and frontend directories
COPY backend/ backend/
COPY frontend/ frontend/

# Expose port 8000
EXPOSE 8000

# Run Uvicorn server, running FastAPI app on 0.0.0.0
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
