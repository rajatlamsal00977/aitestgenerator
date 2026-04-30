# Build from repository root: docker build -t ai-qa-api .
FROM python:3.11-slim-bookworm

WORKDIR /app/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .
COPY prompts/ /app/prompts/

ENV PROMPTS_DIR=/app/prompts
ENV PYTHONUNBUFFERED=1

EXPOSE 8000
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
