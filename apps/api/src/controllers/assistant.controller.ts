import { Request, Response } from 'express';
import { assistantService } from '../services/assistant.service';

export class AssistantController {
  async chat(req: Request, res: Response): Promise<void> {
    try {
      const { message, contextSku } = req.body;

      if (!message) {
        res.status(400).json({
          status: 'error',
          message: 'Vui lòng nhập nội dung tin nhắn.'
        });
        return;
      }

      const reply = await assistantService.processChat(message, contextSku);

      res.status(200).json({
        status: 'success',
        reply
      });
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
}

export const assistantController = new AssistantController();
