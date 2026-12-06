import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')
    const categoryId = searchParams.get('categoryId')
    const search = searchParams.get('search')

    const products = await prisma.product.findMany({
      where: {
        active: true,
        ...(type && { type }),
        ...(categoryId && { categoryId: parseInt(categoryId) }),
        ...(search && {
          name: { contains: search, mode: 'insensitive' },
        }),
      },
      include: { category: true },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(products)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}