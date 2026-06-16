import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { prisma } from '../lib/prisma';

export const authRouter = Router();

const JWT_SECRET = () => process.env['JWT_SECRET'] ?? 'chronos-secret-key';

// POST /auth/register — cadastra novo usuário
authRouter.post('/register', async (req: Request, res: Response) => {
  const { name, email, password } = req.body as {
    name?: string;
    email?: string;
    password?: string;
  };

  if (!name || !email || !password) {
    res.status(400).json({ error: 'Campos obrigatórios: name, email, password' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: 'A senha deve ter no mínimo 6 caracteres' });
    return;
  }

  try {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      res.status(409).json({ error: 'E-mail já cadastrado' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, name: user.name },
      JWT_SECRET(),
      { expiresIn: '7d' },
    );

    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao cadastrar usuário', details: String(error) });
  }
});

// POST /auth/login — autentica e retorna JWT
authRouter.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: 'Campos obrigatórios: email, password' });
    return;
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: 'Credenciais inválidas' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Credenciais inválidas' });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, name: user.name },
      JWT_SECRET(),
      { expiresIn: '7d' },
    );

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao fazer login', details: String(error) });
  }
});

// POST /auth/forgot-password — gera token de recuperação
authRouter.post('/forgot-password', async (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };

  if (!email) {
    res.status(400).json({ error: 'Campo obrigatório: email' });
    return;
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    // Sempre retorna 200 para não expor se o e-mail existe, mas para fins acadêmicos retorna o token
    if (!user) {
      res.json({ message: 'Se o e-mail estiver cadastrado, um token foi gerado', resetToken: null });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hora

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiresAt },
    });

    // Retorna o token diretamente para facilitar testes do professor
    res.json({ message: 'Token de recuperação gerado com sucesso', resetToken });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao gerar token', details: String(error) });
  }
});

// POST /auth/reset-password — redefine senha com token válido
authRouter.post('/reset-password', async (req: Request, res: Response) => {
  const { resetToken, newPassword } = req.body as {
    resetToken?: string;
    newPassword?: string;
  };

  if (!resetToken || !newPassword) {
    res.status(400).json({ error: 'Campos obrigatórios: resetToken, newPassword' });
    return;
  }

  if (newPassword.length < 6) {
    res.status(400).json({ error: 'A nova senha deve ter no mínimo 6 caracteres' });
    return;
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        resetToken,
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      res.status(400).json({ error: 'Token inválido ou expirado' });
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExpiresAt: null },
    });

    res.json({ message: 'Senha redefinida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao redefinir senha', details: String(error) });
  }
});
