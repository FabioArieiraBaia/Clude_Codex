/**
 * Stub for zod/v4 - includes polyfills for properties used by MCP SDK that might be missing in our Zod version.
 */

import * as zod from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';

// Polyfill ZodObject.prototype.loose to call passthrough, which is likely what zod/v4 provides.
const ZodObjectPrototype = (zod.ZodObject as any).prototype;
if (ZodObjectPrototype && !ZodObjectPrototype.loose) {
  ZodObjectPrototype.loose = function() {
    return this.passthrough();
  };
}

export * from 'zod';
export const toJSONSchema = (schema: any) => zodToJsonSchema(schema);

export const looseObject = (shape: any) => zod.z.object(shape).passthrough();
export const iso = {
  datetime: (opts?: any) => zod.z.string().datetime(opts)
};
export const url = () => zod.z.string().url();

export const z = {
  ...zod.z,
  looseObject,
  iso,
  url,
};

export default {
  ...zod,
  z,
  looseObject,
  iso,
  url,
};
