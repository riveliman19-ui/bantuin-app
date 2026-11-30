import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';
import { calculateCommission } from '@/lib/commission';

const FORBIDDEN_KEYWORDS = [
  'tegangan tinggi', 'gardu', 'gas elpiji bocor tabung', 'bongkar atap tinggi 3 lantai',
  'peledak', 'konstruksi berat', 'panjat tiang listrik'
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const area = searchParams.get('area');
    const q = searchParams.get('q');
    const status = searchParams.get('status') || 'OPEN';
    const minFee = searchParams.get('minFee') ? parseInt(searchParams.get('minFee')!) : undefined;
    const maxFee = searchParams.get('maxFee') ? parseInt(searchParams.get('maxFee')!) : undefined;

    const whereClause: any = {};

    if (status !== 'ALL') {
      whereClause.status = status;
    }

    if (category && category !== 'Semua') {
      whereClause.category = category;
    }

    if (area && area !== 'Semua') {
      whereClause.area = { contains: area };
    }

    if (q) {
      whereClause.OR = [
        { title: { contains: q } },
        { description: { contains: q } }
      ];
    }

    if (minFee !== undefined || maxFee !== undefined) {
      whereClause.fee = {};
      if (minFee !== undefined) whereClause.fee.gte = minFee;
      if (maxFee !== undefined) whereClause.fee.lte = maxFee;
    }

    const requests = await prisma.request.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            area: true,
            avatarUrl: true,
            avgRating: true,
            tasksCompleted: true
          }
        },
        assignedHelper: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            avgRating: true
          }
        },
        _count: {
          select: { offers: true }
        }
      }
    });

    return NextResponse.json({ requests });
  } catch (error: any) {
    console.error('Fetch requests error:', error);
    return NextResponse.json({ error: 'Gagal memuat request bantuan.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Harap login terlebih dahulu untuk membuat request.' }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, category, area, targetDate, fee, photos } = body;

    if (!title || !description || !category || !area || !targetDate || !fee) {
      return NextResponse.json({ error: 'Semua kolom wajib diisi dengan lengkap.' }, { status: 400 });
    }

    // Validasi keselamatan: larang pekerjaan berisiko tinggi
    const fullText = `${title} ${description}`.toLowerCase();
    for (const keyword of FORBIDDEN_KEYWORDS) {
      if (fullText.includes(keyword)) {
        return NextResponse.json({
          error: `Pekerjaan yang melibatkan "${keyword}" dilarang di platform demi keselamatan. Silakan gunakan jasa kontraktor/profesional bersertifikat.`
        }, { status: 400 });
      }
    }

    // Hitung komisi di server
    const feeNumber = Number(fee);
    const commCalc = calculateCommission(feeNumber);
    if (!commCalc.isValid) {
      return NextResponse.json({ error: commCalc.errorMessage }, { status: 400 });
    }

    const newRequest = await prisma.request.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        category,
        area: area.trim(),
        targetDate: targetDate.trim(),
        fee: commCalc.fee,
        commissionFee: commCalc.commissionFee,
        helperEarnings: commCalc.helperEarnings,
        status: 'OPEN',
        escrowStatus: 'UNPAID',
        requesterId: auth.userId,
        photos: photos ? JSON.stringify(photos) : null
      }
    });

    return NextResponse.json({ success: true, request: newRequest });
  } catch (error: any) {
    console.error('Create request error:', error);
    return NextResponse.json({ error: 'Gagal membuat request.' }, { status: 500 });
  }
}
