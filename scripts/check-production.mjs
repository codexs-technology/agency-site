import { readFile } from 'node:fs/promises';
import ts from 'typescript';
// wrangler.jsonc is JSONC (comments, trailing commas): parse it with TypeScript's JSONC reader.
const { config: configuration, error } = ts.parseConfigFileTextToJson('wrangler.jsonc', await readFile('wrangler.jsonc','utf8'));
if (error) {
  console.error(`Production blocked: wrangler.jsonc could not be parsed: ${ts.flattenDiagnosticMessageText(error.messageText, '\n')}`);
  process.exit(1);
}
const production = configuration.env?.production;
if (!production || production.vars?.ENVIRONMENT !== 'production' || !production.vars?.PUBLIC_SITE_URL?.startsWith('https://') || !production.d1_databases?.[0]?.database_id || production.d1_databases[0].database_id.startsWith('00000000')) {
  console.error('Production blocked: configure a separate verified production environment, HTTPS site URL and real D1 binding first.');
  process.exit(1);
}
console.log('Production target configuration present; credentials, migrations, legal approval and runtime checks still require verification.');
