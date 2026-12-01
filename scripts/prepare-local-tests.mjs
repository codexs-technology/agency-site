import { randomBytes } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
const secret = randomBytes(32).toString('hex');
// Opt-in (E2E_PAYMENTS=sandbox): local-only sandbox configuration with random dummy
// values so the checkout UI renders its payment form. These are not provider
// credentials; e2e specs never submit payment, so no provider call is made.
const payments = process.env.E2E_PAYMENTS === 'sandbox'
  ? `PAYMENTS_ENABLED=true\nPAYMEGATE_MODE=sandbox\nPAYMEGATE_API_BASE_URL=https://api.codesboxs.com/v1\nPAYMEGATE_CHECKOUT_ORIGIN=https://pay.codesboxs.com\nPAYMEGATE_WORKSPACE=codesboxs-llc\nPAYMEGATE_PAYMENT_METHODS=*\nPAYMEGATE_API_KEY=pmg_test_local_dummy_${randomBytes(12).toString('hex')}\nPAYMEGATE_WEBHOOK_SECRET=${randomBytes(24).toString('hex')}\n`
  : '';
await writeFile('.dev.vars', `ENVIRONMENT=development\nLOCAL_TEST_MODE=true\nSEND_CONFIRMATIONS=true\nADMIN_BOOTSTRAP_SECRET=${secret}\nPUBLIC_SITE_URL=http://localhost:8787\n${payments}`);
await writeFile('.test-bootstrap-secret', secret);
console.log('Generated private local-only bootstrap secret and development configuration. No remote secrets changed.');