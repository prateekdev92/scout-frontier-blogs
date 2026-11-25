import { z } from 'zod';
const optionalString = z.preprocess((value) => value === '' ? undefined : value, z.string().optional());
const optionalUrl = z.preprocess((value) => value === '' ? undefined : value, z.string().url().optional());
const schema = z.object({
  OPENAI_API_KEY: optionalString, SUPABASE_URL: optionalUrl, SUPABASE_SERVICE_ROLE_KEY: optionalString,
  SLACK_BOT_TOKEN: optionalString, SLACK_SIGNING_SECRET: optionalString, SLACK_APP_TOKEN: optionalString, SLACK_BOT_USER_ID: optionalString,
  PHOENIX_COLLECTOR_ENDPOINT: optionalUrl, PHOENIX_API_KEY: optionalString,
  ARIZE_API_KEY: optionalString, ARIZE_SPACE_ID: optionalString,
});
export const env = schema.parse(process.env);
export const hasSupabase = Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
