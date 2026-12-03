FROM python:3.11-slim

WORKDIR /app

# Create non-root user for Hugging Face Spaces compatibility
RUN useradd -m -u 1000 user

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=user:user . .

USER user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PORT=7860 \
    RAIL_DB_PATH=/tmp/rail_madad.db \
    PYTHONUNBUFFERED=1

EXPOSE 7860

CMD ["python", "app.py"]
