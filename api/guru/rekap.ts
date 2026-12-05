import type { IncomingMessage, ServerResponse } from 'http';
import { handleTeacherRekap } from '../_lib/teacherPortal';

export default function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  return handleTeacherRekap(req, res);
}
