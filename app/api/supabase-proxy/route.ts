import { NextRequest, NextResponse } from 'next/server'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export async function GET(request: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      console.error('Supabase proxy missing environment variables', { SUPABASE_URL, SUPABASE_KEY: Boolean(SUPABASE_KEY) })
      return NextResponse.json(
        { error: 'Server configuration error: missing Supabase environment variables' },
        { status: 500 }
      )
    }

    const apiKey = SUPABASE_KEY;

    const { searchParams } = new URL(request.url)
    const table = searchParams.get('table')
    const query = searchParams.toString().replace('table=', '')

    if (!table) {
      return NextResponse.json({ error: 'Table is required' }, { status: 400 })
    }

    const supabaseQuery = query.replace(`table=${table}&`, '')

    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/${table}?${supabaseQuery}`,
      {
        headers: {
          'apikey': apiKey,
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        }
      }
    )

    if (!response.ok) {
      const error = await response.text()
      console.error('Supabase proxy error:', response.status, error)
      return NextResponse.json(
        { error: `Supabase error: ${response.status}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Proxy error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch from Supabase' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      console.error('Supabase proxy missing environment variables', { SUPABASE_URL, SUPABASE_KEY: Boolean(SUPABASE_KEY) })
      return NextResponse.json(
        { error: 'Server configuration error: missing Supabase environment variables' },
        { status: 500 }
      )
    }

    const apiKey = SUPABASE_KEY;

    const body = await request.json()
    const { table, data: insertData } = body

    if (!table || !insertData) {
      return NextResponse.json(
        { error: 'Table and data are required' },
        { status: 400 }
      )
    }

    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/${table}`,
      {
        method: 'POST',
        headers: {
          'apikey': apiKey,
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(insertData)
      }
    )

    if (!response.ok) {
      const error = await response.text()
      console.error('Supabase proxy error:', response.status, error)
      return NextResponse.json(
        { error: `Supabase error: ${response.status}` },
        { status: response.status }
      )
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error('Proxy error:', error)
    return NextResponse.json(
      { error: 'Failed to insert to Supabase' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      console.error('Supabase proxy missing environment variables', { SUPABASE_URL, SUPABASE_KEY: Boolean(SUPABASE_KEY) })
      return NextResponse.json(
        { error: 'Server configuration error: missing Supabase environment variables' },
        { status: 500 }
      )
    }

    const apiKey = SUPABASE_KEY;

    const body = await request.json()
    const { table, data: updateData, filters } = body

    if (!table || !updateData || !filters) {
      return NextResponse.json(
        { error: 'Table, data, and filters are required' },
        { status: 400 }
      )
    }

    // Build filter string
    const filterStr = Object.entries(filters)
      .map(([key, value]) => `${key}=eq.${value}`)
      .join('&')

    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/${table}?${filterStr}`,
      {
        method: 'PATCH',
        headers: {
          'apikey': apiKey,
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(updateData)
      }
    )

    if (!response.ok) {
      const error = await response.text()
      console.error('Supabase proxy error:', response.status, error)
      return NextResponse.json(
        { error: `Supabase error: ${response.status}` },
        { status: response.status }
      )
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error('Proxy error:', error)
    return NextResponse.json(
      { error: 'Failed to update Supabase' },
      { status: 500 }
    )
  }
}
