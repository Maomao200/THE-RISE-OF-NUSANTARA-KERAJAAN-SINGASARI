import type { IncomingMessage, ServerResponse } from 'http';
import { handleTeacherLogin } from '../_lib/teacherPortal';

export default function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  return handleTeacherLogin(req, res);
}
