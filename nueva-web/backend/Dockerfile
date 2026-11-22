# syntax=docker/dockerfile:1
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY nueva-web/backend/requirements.txt /tmp/requirements.txt
RUN --mount=type=secret,id=pip_ca,required=false \
    if [ -s /run/secrets/pip_ca ]; then export PIP_CERT=/run/secrets/pip_ca; fi; \
    pip install --no-cache-dir -r /tmp/requirements.txt && useradd --uid 10001 --create-home romiluz && mkdir /data && chown romiluz:romiluz /data
COPY --chown=romiluz:romiluz nueva-web /app/nueva-web
COPY --chown=romiluz:romiluz fotos /app/fotos
USER romiluz
WORKDIR /app/nueva-web/backend
ENV ROMILUZ_PRIVATE_ROOT=/data/romiluz
RUN DJANGO_DEBUG=1 ROMILUZ_PRIVATE_ROOT=/tmp/romiluz-build-private python manage.py collectstatic --noinput && rm -rf /tmp/romiluz-build-private
EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "1", "--threads", "4", "--timeout", "120", "--access-logfile", "/dev/null"]
