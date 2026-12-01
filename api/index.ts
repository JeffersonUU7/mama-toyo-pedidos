// Punto de entrada para Vercel (funciones serverless). El clúster con Docker usa src/server.ts.
import type { IncomingMessage, ServerResponse } from 'http';
import { app } from '../src/app';
import { inicializarPedidos } from '../src/pedidos';

let listo: Promise<void> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    listo ??= inicializarPedidos(); // crea la tabla una sola vez por instancia
    await listo;
  } catch (error) {
    listo = null;
    console.error('No se pudo inicializar la base de datos:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'No se pudo conectar con la base de datos' }));
    return;
  }
  return app(req as never, res as never);
}
