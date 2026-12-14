import { z } from "zod";

// The SPA is served under a CSP without 'unsafe-eval' (server/app.ts). zod 4
// probes `new Function` when it builds an object schema; the probe is caught,
// but the browser still logs and reports it as a CSP violation on every load.
// jitless skips the probe. Must run before any module that builds a schema,
// so main.tsx imports this file first.
z.config({ jitless: true });
