# CREEP Invite Bot

English: A small Discord bot with no commands. It shows an invite code and a rough count of people online. Node.js 22 and Discord.js 14.

Komut kullanmayan mini bot. Durum satırında davet kodunu ve sunucudaki yaklaşık aktif kişi sayısını gösterir.

## Çalıştırma

```bash
npm install
cp .env.example .env
npm start
```

`.env` içinde bot tokeni, sunucu ID'si ve davet kodu olur. Bu dosya git'e girmez.

Bot komut kaydetmez ve komut dinlemez. pm2 için `ecosystem.config.cjs` duruyor: `npm run pm2:start`.

## Lisans

MIT. Metin `LICENSE` dosyasında.
