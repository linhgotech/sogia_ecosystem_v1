import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { valuationController } from './controllers/valuation.controller';
import { webhookController } from './controllers/webhook.controller';
import { soidealController } from './controllers/soideal.controller';
import { assistantController } from './controllers/assistant.controller';

export function createApp(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Healthcheck
  app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'UP',
      timestamp: new Date().toISOString(),
      service: 'Nexus-Val: Valuation Intelligence & Intent-Exchange Platform',
      version: '1.0.0'
    });
  });

  // B2B Valuation (ValDex) Endpoints
  app.get('/api/v1/valuation/assets/:model', (req, res) => valuationController.getAssetByModel(req, res));
  app.post('/api/v1/valuation/dossier-orders', (req, res) => valuationController.createDossierOrder(req, res));
  app.get('/api/v1/valuation/orders/:orderCode', (req, res) => valuationController.getOrderStatus(req, res));
  app.get('/api/v1/valuation/orders/:orderCode/download', (req, res) => valuationController.downloadDossier(req, res));

  // Payment Webhook (SePAY VietQR)
  app.post('/api/v1/webhooks/sepay-payment', (req, res) => webhookController.handleSepayWebhook(req, res));

  // B2C Shopping Intent & Affiliate (SoiDeal)
  app.post('/api/v1/soideal/analyze-link', (req, res) => soidealController.analyzeLink(req, res));
  app.get('/api/v1/soideal/redirect', (req, res) => soidealController.redirectAffiliate(req, res));

  // AI Valuation Assistant (RAG Chat)
  app.post('/api/v1/assistant/chat', (req, res) => assistantController.chat(req, res));

  return app;
}
