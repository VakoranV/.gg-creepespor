# CREEP Invite Bot

Komut kullanmayan, sadece davet kodunu ve sunucudaki yaklasik aktif kisi sayisini gosteren mini bot.

## Kurulum

```powershell
npm install
Copy-Item .env.example .env
notepad .env
npm start
```

`.env`:

```env
DISCORD_TOKEN=BOT_TOKENI
GUILD_ID=SUNUCU_ID
INVITE_CODE=davet-kodu
BOT_NICKNAME=davet-kodu
UPDATE_INTERVAL_SECONDS=60
```

Botun activity satiri ornek olarak sunu gosterir:

```text
42 aktif | 310 uye | discord.gg/davet-kodu
```

Bot komut kaydetmez ve komut dinlemez.

