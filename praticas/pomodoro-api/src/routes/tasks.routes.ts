import { Router, type Request, type Response } from 'express';
import { prisma } from '../lib/prisma';

export const tasksRouter = Router();

// GET /tasks — lista todas as tarefas ordenadas por data de criação decrescente
tasksRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tarefas', details: String(error) });
  }
});

// POST /tasks — cria uma nova tarefa
tasksRouter.post('/', async (req: Request, res: Response) => {
  const { name, duration, type, startDate } = req.body as {
    name: string;
    duration: number;
    type: string;
    startDate: string;
  };

  if (!name || duration === undefined || !type || !startDate) {
    res.status(400).json({ error: 'Campos obrigatórios: name, duration, type, startDate' });
    return;
  }

  try {
    const task = await prisma.task.create({
      data: {
        name,
        duration,
        type: type as 'work' | 'short_break' | 'long_break',
        startDate: new Date(startDate),
      },
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar tarefa', details: String(error) });
  }
});

// PATCH /tasks/:id/complete — marca tarefa como concluída
tasksRouter.patch('/:id/complete', async (req: Request, res: Response) => {
  const id = parseInt(req.params['id'] ?? '');

  if (isNaN(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }

  try {
    const task = await prisma.task.update({
      where: { id },
      data: { completeDate: new Date() },
    });
    res.json(task);
  } catch (error) {
    res.status(404).json({ error: 'Tarefa não encontrada', details: String(error) });
  }
});

// PATCH /tasks/:id/interrupt — marca tarefa como interrompida
tasksRouter.patch('/:id/interrupt', async (req: Request, res: Response) => {
  const id = parseInt(req.params['id'] ?? '');

  if (isNaN(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }

  try {
    const task = await prisma.task.update({
      where: { id },
      data: { interruptDate: new Date() },
    });
    res.json(task);
  } catch (error) {
    res.status(404).json({ error: 'Tarefa não encontrada', details: String(error) });
  }
});

// DELETE /tasks — remove todas as tarefas
tasksRouter.delete('/', async (_req: Request, res: Response) => {
  try {
    const { count } = await prisma.task.deleteMany();
    res.json({ message: `${count} tarefa(s) removida(s)` });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar tarefas', details: String(error) });
  }
});
