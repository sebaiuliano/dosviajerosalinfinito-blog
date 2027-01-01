// Solo los horarios pendientes (sin títulos ni links), para el cron del Worker (worker/index.js).
import { scheduledTimes } from '../lib';
export async function GET() {
  return new Response(JSON.stringify(await scheduledTimes()), { headers: { 'Content-Type': 'application/json' } });
}
