import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const neighborhoods = await prisma.neighborhood.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(neighborhoods)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}