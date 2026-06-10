# Goose Frontend

Next.js frontend for Goose Protocol and the GL1 vault.

## Environment

```env
NEXT_PUBLIC_NETWORK=mainnet
NEXT_PUBLIC_GL1_VAULT_ADDRESS=0x4FD25aF5727862C01354cCAfB52D5501201e6b16
NEXT_PUBLIC_USDC_ADDRESS=0xb88339CB7199b77E23DB6E890353E22632Ba630f
```

## Local Development

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

If port 3000 is busy, Next.js may use 3001.

## Build

```bash
npm run build
```

## Deploy

```bash
npx vercel deploy --prod --yes
```

## Notes

The frontend handles wallet connection, USDC approval, minting, redeem requests, and redeem cancellation. Solver automation is configured from `v2-core`.
