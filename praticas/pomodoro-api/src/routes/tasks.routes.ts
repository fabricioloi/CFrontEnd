import { Router, type Request, type Response } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware } from '../middlewares/auth.middleware';

export const tasksRouter = Router();

// Todas as rotas de tarefas exigem autenticação
tasksRouter.use(authMiddleware);

// Mapeia os valores do frontend (hifenizados) para o enum do banco (underscore)
function toTaskType(raw: string): 'work' | 'short_break' | 'long_break' | null {
  const map: Record<string, 'work' | 'short_break' | 'long_break'> = {
    work: 'work',
    workTime: 'work',
    'short-break': 'short_break',
    shortBreak: 'short_break',
    short_break: 'short_break',
    'long-break': 'long_break',
    longBreak: 'long_break',
    long_break: 'long_break',
  };
  return map[raw] ?? null;
}

// GET /tasks — lista tarefas do usuário autenticado
tasksRouter.get('/', async (req: Request, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tarefas', details: String(error) });
  }
});

// POST /tasks — cria uma nova tarefa para o usuário autenticado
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

  const mappedType = toTaskType(type);
  if (!mappedType) {
    res.status(400).json({ error: `Tipo inválido: "${type}". Use: work, short-break, long-break` });
    return;
  }

  try {
    const task = await prisma.task.create({
      data: {
        name,
        duration,
        type: mappedType,
        startDate: new Date(startDate),
        userId: req.user!.userId,
      },
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar tarefa', details: String(error) });
  }
});

// PATCH /tasks/:id/complete — marca tarefa como concluída
tasksRouter.patch('/:id/complete', async (req: Request, res: Response) => {
  const id = parseInt(String(req.params['id'] ?? ''));

  if (isNaN(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }

  try {
    const task = await prisma.task.update({
      where: { id, userId: req.user!.userId },
      data: { completeDate: new Date() },
    });
    res.json(task);
  } catch (error) {
    res.status(404).json({ error: 'Tarefa não encontrada', details: String(error) });
  }
});

// PATCH /tasks/:id/interrupt — marca tarefa como interrompida
tasksRouter.patch('/:id/interrupt', async (req: Request, res: Response) => {
  const id = parseInt(String(req.params['id'] ?? ''));

  if (isNaN(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }

  try {
    const task = await prisma.task.update({
      where: { id, userId: req.user!.userId },
      data: { interruptDate: new Date() },
    });
    res.json(task);
  } catch (error) {
    res.status(404).json({ error: 'Tarefa não encontrada', details: String(error) });
  }
});

// DELETE /tasks — remove todas as tarefas do usuário autenticado
tasksRouter.delete('/', async (req: Request, res: Response) => {
  try {
    const { count } = await prisma.task.deleteMany({ where: { userId: req.user!.userId } });
    res.json({ message: `${count} tarefa(s) removida(s)` });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar tarefas', details: String(error) });
  }
});
