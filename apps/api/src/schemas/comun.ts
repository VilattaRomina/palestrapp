import { z } from 'zod';

export const idParamSchema = z.uuid();

export const passwordSchema = z.string().min(8).max(200);
