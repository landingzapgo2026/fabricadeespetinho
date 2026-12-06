import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Supabase URL e Service Role Key devem estar configurados nas variáveis de ambiente')
  }

  return createClient(supabaseUrl, supabaseServiceKey)
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    const bucket = formData.get('bucket') as string || 'produtos'
    const folder = formData.get('folder') as string || 'produtos'

    if (!file) {
      return NextResponse.json({ message: 'Nenhum arquivo enviado' }, { status: 400 })
    }

    // Validar tipo de arquivo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { message: 'Tipo de arquivo não suportado. Use JPEG, PNG ou WebP' },
        { status: 400 }
      )
    }

    // Gerar nome único para o arquivo
    const timestamp = Date.now()
    const randomSuffix = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split('.').pop() || 'jpg'
    const fileName = `${folder}/${timestamp}-${randomSuffix}.${fileExtension}`

    // Converter arquivo para buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Fazer upload para o Supabase Storage
    const supabase = getSupabase()
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, buffer, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      })

    if (error) {
      console.error('Erro no upload do Supabase:', error)
      return NextResponse.json(
        { message: 'Erro ao fazer upload da imagem', detail: error.message },
        { status: 500 }
      )
    }

    // Obter URL pública
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName)

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      path: data.path,
      bucket,
      fileName,
    })
  } catch (err: any) {
    console.error('Erro no upload:', err)
    return NextResponse.json(
      { message: err.message || 'Erro interno no upload de imagem' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const filePath = searchParams.get('path')
    const bucket = searchParams.get('bucket') || 'produtos'

    if (!filePath) {
      return NextResponse.json({ message: 'Caminho do arquivo é obrigatório' }, { status: 400 })
    }

    const supabase = getSupabase()
    const { error } = await supabase.storage.from(bucket).remove([filePath])

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Arquivo removido com sucesso' })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao remover arquivo' }, { status: 500 })
  }
}