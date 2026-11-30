import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, area, bio } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Nama, email, dan password wajib diisi.' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password minimal 6 karakter.' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Email sudah terdaftar. Silakan gunakan email lain atau login.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        area: area || 'Jakarta Selatan',
        bio: bio || 'Pengguna baru BantuIn.',
        wallet: {
          create: {
            balance: 50000 // Bonus saldo awal Rp50.000 simulasi untuk langsung coba buat request!
          }
        }
      },
      include: {
        wallet: true
      }
    });

    const token = signToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      name: newUser.name
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        area: newUser.area,
        avatarUrl: newUser.avatarUrl,
        avgRating: newUser.avgRating,
        tasksCompleted: newUser.tasksCompleted,
        wallet: newUser.wallet
      }
    });

    response.cookies.set('bantuin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60
    });

    return response;
  } catch (error: any) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Gagal mendaftar akun baru.' }, { status: 500 });
  }
}
