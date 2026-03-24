import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createAdminClient();
    
    // First try to create the products table
    // Note: This uses raw SQL which requires the service role key with sufficient permissions
    const { error: createError } = await supabase.rpc('create_products_table', {
      sql_query: `
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          price TEXT NOT NULL,
          image TEXT,
          description TEXT,
          category TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `
    });
    
    // If RPC doesn't work, try direct table creation via REST API
    if (createError) {
      console.log('RPC create failed, trying alternative method');
    }
    
    // Try to fetch products
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .limit(1);
    
    // If table doesn't exist, we need to inform the user
    if (error && error.code === '42P01') { // table doesn't exist
      return NextResponse.json({ 
        error: 'Products table does not exist. Please create it in Supabase.',
        setup_needed: true
      }, { status: 404 });
    }
    
    // If table exists but is empty, seed it
    if (!products || products.length === 0) {
      // Seed with sample products
      const sampleProducts = [
        { name: "Diamond Engagement Ring", price: "$8,500", image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg", description: "Elegant diamond engagement ring with exceptional craftsmanship.", category: "rings" },
        { name: "Gold Band Ring", price: "$1,800", image: "/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg", description: "Classic gold band for everyday wear.", category: "rings" },
        { name: "Platinum Eternity Ring", price: "$4,500", image: "/banner/RINGS/2ceb6bff6c01341be5c2f651374f3cde.jpg", description: "Timeless platinum eternity ring with diamonds.", category: "rings" },
        { name: "Ruby Statement Ring", price: "$5,200", image: "/banner/RINGS/7ebcdf626ba9b309c6b8a50c2b93a92a.jpg", description: "Vibrant ruby statement ring with gold setting.", category: "rings" },
        { name: "Emerald Solitaire Ring", price: "$7,500", image: "/banner/RINGS/9eed7c4f9a2f90a04b1987049b14bf18.jpg", description: "Stunning emerald solitaire in 18k gold.", category: "rings" },
        { name: "Pearl Strand Necklace", price: "$3,200", image: "/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg", description: "Elegant freshwater pearl strand necklace.", category: "necklaces" },
        { name: "Diamond Pendant Necklace", price: "$5,800", image: "/banner/NECKLACES/8a284c94a3b9e0a289faa4ceaecb115c.jpg", description: "Stunning diamond pendant on platinum chain.", category: "necklaces" },
        { name: "Gold Chain Necklace", price: "$2,400", image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg", description: "18k gold chain necklace with classic link design.", category: "necklaces" },
        { name: "Diamond Stud Earrings", price: "$4,200", image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg", description: "Classic diamond stud earrings in platinum.", category: "earrings" },
        { name: "Gold Hoop Earrings", price: "$1,600", image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg", description: "14k gold hoop earrings with modern design.", category: "earrings" },
        { name: "Emerald Drop Earrings", price: "$6,400", image: "/banner/EARRINGS/66be4e341ad3ac865210c12e36cfa0de.jpg", description: "Emerald drop earrings with diamond accents.", category: "earrings" },
        { name: "Tennis Bracelet", price: "$7,200", image: "/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg", description: "Diamond tennis bracelet in platinum.", category: "bracelets" },
        { name: "Gold Bangle Set", price: "$1,200", image: "/banner/BRACELETES/8ac174bf6a469130ca48467a5bf34b2d.jpg", description: "Set of three 18k gold bangles.", category: "bracelets" },
        { name: "Traditional Mangalsutra", price: "$3,800", image: "/banner/EARRINGS/b87581a9ed3651220ce7e646edb3dd48.jpg", description: "Traditional gold mangalsutra with black beads.", category: "mangalsutra" },
        { name: "Diamond Mangalsutra", price: "$8,500", image: "/banner/EARRINGS/ccf1f625262a71e49cc2a056d77967f3.jpg", description: "Modern diamond mangalsutra with contemporary design.", category: "mangalsutra" },
      ];
      
      const { error: insertError } = await supabase
        .from('products')
        .insert(sampleProducts);
        
      if (insertError) {
        console.error('Error seeding products:', insertError);
      }
    }
    
    // Fetch all products
    const { data: allProducts, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('Error fetching products:', fetchError);
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    return NextResponse.json({ products: allProducts || [] });
  } catch (error: unknown) {
    console.error('Error in setup-products API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
