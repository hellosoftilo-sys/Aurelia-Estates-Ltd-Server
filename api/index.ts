import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { createNestApp } from '../dist/main';

let app: NestExpressApplication | undefined;

export default async function handler(
  req: Request,
  res: Response,
): Promise<void> {
  app ??= await createNestApp();
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp(req, res);
}
