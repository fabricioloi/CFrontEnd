import { Router, type Request, type Response } from 'express';
import { prisma } from '../lib/prisma';

export const settingsRouter = Router();

// GET /settings — retorna as configurações (cria registro padrão se não existir)
settingsRouter.get('/', async (_req: Request, res: Response) => {
  try {
    let settings = await prisma.settings.findFirst();
    if (!settings) {
      settings = await prisma.settings.create({
        data: { workTime: 25, shortBreakTime: 5, longBreakTime: 15 },
      });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar configurações', details: String(error) });
  }
});

// PUT /settings — atualiza as configurações
settingsRouter.put('/', async (req: Request, res: Response) => {
  const { workTime, shortBreakTime, longBreakTime } = req.body as {
    workTime?: number;
    shortBreakTime?: number;
    longBreakTime?: number;
  };

  try {
    let settings = await prisma.settings.findFirst();

    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          workTime: workTime ?? 25,
          shortBreakTime: shortBreakTime ?? 5,
          longBreakTime: longBreakTime ?? 15,
        },
      });
    } else {
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: {
          ...(workTime !== undefined && { workTime }),
          ...(shortBreakTime !== undefined && { shortBreakTime }),
          ...(longBreakTime !== undefined && { longBreakTime }),
        },
      });
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar configurações', details: String(error) });
  }
});
