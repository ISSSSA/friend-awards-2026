# Развёртывание Cult Slay

Нужны сервер с Docker Compose, домен с DNS-записью на адрес сервера и доступные порты 80 и 443. Caddy выдаёт HTTPS-сертификат, раздаёт React и передаёт `/api/*` в FastAPI. PostgreSQL и API доступны внутри Compose.

## Настройка

1. Создайте на сервере `deploy/.env` по [шаблону](.env.example). Укажите `AWARDS_DOMAIN` без протокола и слеша. Для `POSTGRES_PASSWORD` и `AWARDS_ADMIN_TOKEN` сгенерируйте два отдельных значения командой `openssl rand -hex 32`.
2. В BotFather зарегистрируйте `https://<домен>/api/auth/telegram/callback` и заполните `AWARDS_TELEGRAM_CLIENT_ID` и `AWARDS_TELEGRAM_CLIENT_SECRET`. [Telegram Login](https://core.telegram.org/bots/telegram-login)
3. Для генерации иконок и цитат задайте `AWARDS_OPENROUTER_API_KEY`. Медиа по умолчанию хранятся в томе `media`. Для приватного S3-бакета заполните `AWARDS_STORAGE_BUCKET`, регион и учётные данные AWS. Если используете S3-совместимый сервис, укажите в `AWARDS_STORAGE_ENDPOINT` адрес, доступный браузеру.

## Запуск

Выполните из корня репозитория.

```sh
docker compose --env-file deploy/.env -f deploy/compose.yaml config --quiet
docker compose --env-file deploy/.env -f deploy/compose.yaml up -d --build --wait
```

API применит миграции Alembic и запустит обработчик иконок. Проверьте `https://<домен>/api/health`, затем откройте `https://<домен>/admin/login` и войдите с токеном организатора. Заполните расписание и добавьте номинации.

Перед обновлением сделайте резервную копию PostgreSQL и медиа. Храните тома между релизами. Для существующей базы сохраняйте её пароль до отдельной ротации.
