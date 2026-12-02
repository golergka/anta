FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends nginx \
    && rm -rf /var/lib/apt/lists/* \
    && pip install --no-cache-dir inspect-ai==0.3.292 huggingface-hub==2.5.0

COPY start.py /app/start.py
EXPOSE 7860
CMD ["python", "/app/start.py"]
