import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';

export const metadata = {
  title: "Men's Jewelry | TipashLuxuries",
  description: "Explore our stunning collection of premium men's jewelry",
};

const mensCollection = [
  {
    id: 701,
    name: "Diamond Mens Ring",
    price: "₹4,56,500",
    image: "/banner/pexels-ishhaara-jewellery-2151367824-33154633.jpg",
    description: "Elegant diamond ring for men with exceptional craftsmanship",
  },
  {
    id: 702,
    name: "Gold Chain",
    price: "₹3,15,400",
    image: "/banner/pexels-martabranco-1395306.jpg",
    description: "Classic gold chain for men",
  },
  {
    id: 703,
    name: "Platinum Mens Band",
    price: "₹3,73,500",
    image: "/banner/pexels-sonam22-1430956.jpg",
    description: "Timeless platinum band with sophisticated design",
  },
  {
    id: 704,
    name: "Ruby Mens Cufflink",
    price: "₹1,82,600",
    image: "/banner/pexels-ishhaara-jewellery-2151367824-33154633.jpg",
    description: "Vibrant ruby cufflinks with gold setting",
  },
  {
    id: 705,
    name: "Sapphire Mens Pendant",
    price: "₹5,39,500",
    image: "/banner/pexels-martabranco-1395306.jpg",
    description: "Stunning sapphire pendant in 18k gold",
  },
  {
    id: 706,
    name: "Diamond Bracelet",
    price: "₹3,98,400",
    image: "/banner/pexels-sonam22-1430956.jpg",
    description: "Elegant diamond bracelet for men",
  },
];

export default function MensPage() {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Hero Banner */}
      <div className="relative min-h-screen">
        <Image
          src="/banner/pexels-castorlystock-3641059.jpg"
          alt="Men's Collection"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-headline text-white uppercase tracking-widest">
            Mens Collection
          </h1>
        </div>
      </div>

      {/* Collection Title */}
      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-headline text-foreground mb-4">
            Our Men&apos;s Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our exquisite range of men&apos;s jewelry, from classic chains to statement rings. 
            Each piece is crafted with the finest materials and exceptional attention to detail.
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="py-8 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {mensCollection.map((item) => (
              <Link href={`/product?id=${item.id}`} key={item.id}>
                <div
                  className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                  {/* Product Image */}
                  <div className="relative h-72 overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                    
                    {/* Quick Action Buttons */}
                    <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors" title="Add to Wishlist">
                        <Heart className="w-4 h-4 text-[#723c1a]" />
                      </button>
                      <button className="px-4 py-2 bg-[#723c1a] text-white text-xs uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart
                      </button>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-6">
                    <h3 className="text-xl font-headline text-foreground mb-2">
                      {item.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-primary">
                        {item.price}
                      </p>
                      <button className="px-4 py-2 bg-[#723c1a] text-white text-sm uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors">
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
