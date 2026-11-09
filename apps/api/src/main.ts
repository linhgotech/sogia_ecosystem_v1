import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app';

const PORT = process.env.PORT || 4000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 SOGIA ECOSYSTEM CORE API BACKEND ONLINE`);
  console.log(`📡 Listening on http://localhost:${PORT}`);
  console.log(`🛡️  B2B ValDex & B2C SoiDeal Ready`);
  console.log(`💰 SePAY VietQR Webhook: http://localhost:${PORT}/api/v1/webhooks/sepay-payment`);
  console.log(`=======================================================`);
});
