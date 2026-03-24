import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    const supabase = await createAdminClient();
    
    // If ID is provided, fetch single product
    if (id) {
      const productId = parseInt(id);
      const { data: product, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (error) {
        console.error('Error fetching product:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ product });
    }
    
    // Try to fetch all products from products table
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      // Check if it's a table not found error
      if (error.code === '42P01') {
        return NextResponse.json({ 
          error: 'Products table does not exist',
          products: [],
          setup_needed: true
        }, { status: 200 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // If no products, try to seed some sample data
    if (!products || products.length === 0) {
      console.log('No products found, attempting to seed...');
      
      const sampleProducts = [
        { name: "Diamond Engagement Ring", price: "$8,500", image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg", description: "Elegant diamond engagement ring", category: "rings" },
        { name: "Gold Band Ring", price: "$1,800", image: "/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg", description: "Classic gold band", category: "rings" },
        { name: "Platinum Eternity Ring", price: "$4,500", image: "/banner/RINGS/2ceb6bff6c01341be5c2f651374f3cde.jpg", description: "Timeless platinum eternity ring", category: "rings" },
        { name: "Pearl Strand Necklace", price: "$3,200", image: "/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg", description: "Elegant pearl necklace", category: "necklaces" },
        { name: "Diamond Pendant Necklace", price: "$5,800", image: "/banner/NECKLACES/8a284c94a3b9e0a289faa4ceaecb115c.jpg", description: "Diamond pendant", category: "necklaces" },
        { name: "Gold Chain Necklace", price: "$2,400", image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg", description: "Gold chain", category: "necklaces" },
        { name: "Diamond Stud Earrings", price: "$4,200", image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg", description: "Classic diamond studs", category: "earrings" },
        { name: "Gold Hoop Earrings", price: "$1,600", image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg", description: "Gold hoops", category: "earrings" },
        { name: "Emerald Drop Earrings", price: "$6,400", image: "/banner/EARRINGS/66be4e341ad3ac865210c12e36cfa0de.jpg", description: "Emerald drops", category: "earrings" },
        { name: "Tennis Bracelet", price: "$7,200", image: "/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg", description: "Diamond tennis bracelet", category: "bracelets" },
        { name: "Gold Bangle Set", price: "$1,200", image: "/banner/BRACELETES/8ac174bf6a469130ca48467a5bf34b2d.jpg", description: "Gold bangles", category: "bracelets" },
        { name: "Traditional Mangalsutra", price: "$3,800", image: "/banner/EARRINGS/b87581a9ed3651220ce7e646edb3dd48.jpg", description: "Traditional mangalsutra", category: "mangalsutra" },
        { name: "Diamond Mangalsutra", price: "$8,500", image: "/banner/EARRINGS/ccf1f625262a71e49cc2a056d77967f3.jpg", description: "Diamond mangalsutra", category: "mangalsutra" },
      ];
      
      const { error: insertError } = await supabase
        .from('products')
        .insert(sampleProducts);
        
      if (insertError) {
        console.error('Error seeding products:', insertError);
      } else {
        // Fetch again after seeding
        const { data: newProducts } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });
        
        return NextResponse.json({ products: newProducts || [], seeded: true });
      }
    }

    return NextResponse.json({ products: products || [] });
  } catch (error: unknown) {
    console.error('Error in products API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createAdminClient();
    const body = await request.json();
    
    const { data, error } = await supabase
      .from('products')
      .insert([body])
      .select();

    if (error) {
      console.error('Error creating product:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ product: data });
  } catch (error: unknown) {
    console.error('Error in products POST API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createAdminClient();
    const body = await request.json();
    
    const { id, ...updateData } = body;
    
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }
    
    const { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating product:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ product: data });
  } catch (error: unknown) {
    console.error('Error in products PUT API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createAdminClient();
    const body = await request.json();
    
    const { id } = body;
    
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }
    
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting product:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Error in products DELETE API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
