# Task Manager — Client

React + TypeScript (Vite) client for the FastAPI server in [`../server`](../server).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build
npm run lint
```

## Environment (`.env`, optional)

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://127.0.0.1:8000` | Base URL of the API server |
| `VITE_IDLE_TIMEOUT_MINUTES` | `15` | Minutes of inactivity before automatic logout |

See the [root README](../README.md) for features and project structure.
