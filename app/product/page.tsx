'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import { ShoppingCart, Heart, Star, Trash2, Upload, User } from 'lucide-react';
import { supabase, Review, ProductData } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';
import { showToast } from '../components/Toast';
import { createAdminClient } from '@/lib/supabase/server';
import ConfirmModal from '../components/ConfirmModal';

// Fetch product from API by ID
const fetchProductById = async (id: string): Promise<ProductData | null> => {
  try {
    const response = await fetch(`/api/products?id=${id}`);
    const data = await response.json();
    
    if (data.error || !data.product) {
      console.error('Error fetching product:', data.error);
      return null;
    }
    
    return data.product;
  } catch (err) {
    console.error('Error fetching product:', err);
    return null;
  }
};

function ProductContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get('id') || '';
  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [reviewImage, setReviewImage] = useState<File | null>(null);
  const [reviewImagePreview, setReviewImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingBreakdown, setRatingBreakdown] = useState<Record<number, number>>({});
  const [inCart, setInCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);

  useEffect(() => {
    const loadProduct = async () => {
      if (productId) {
        setLoading(true);
        const fetchedProduct = await fetchProductById(productId);
        setProduct(fetchedProduct);
        setLoading(false);
      }
    };
    
    loadProduct();
  }, [productId]);

  useEffect(() => {
    if (productId) {
      console.log('useEffect triggered, fetching reviews for:', productId);
      fetchReviews();
      if (user) {
        checkCartAndWishlist();
      }
    }
  }, [productId, user]);

  const checkCartAndWishlist = async () => {
    if (!user || !product) return;
    
    // Check cart
    const { data: cartData } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', user.id)
      .eq('product_id', product.id)
      .single();
    setInCart(!!cartData);

    // Check wishlist
    const { data: wishlistData } = await supabase
      .from('wishlist_items')
      .select('*')
      .eq('user_id', user.id)
      .eq('product_id', product.id)
      .single();
    setInWishlist(!!wishlistData);
  };

  const addToCart = async () => {
    if (!user) {
      router.push('/signin');
      return;
    }
    
    if (!product) return;
    
    setAddingToCart(true);
    try {
      if (inCart) {
        router.push('/cart');
        return;
      }

      const { error } = await supabase.from('cart_items').insert({
        user_id: user.id,
        product_id: product.id,
        product_name: product.name,
        product_price: product.price,
        product_image: product.image,
        quantity: 1,
      });

      if (error) {
        console.error('Supabase error:', error);
        showToast('Table not found. Please create cart_items table in Supabase.', 'error');
        return;
      }
      setInCart(true);
      showToast('Added to cart!', 'success');
    } catch (error) {
      console.error('Error adding to cart:', error);
      showToast('Failed to add to cart. Please create the cart_items table in Supabase.', 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  const addToWishlist = async () => {
    if (!user) {
      router.push('/signin');
      return;
    }
    
    if (!product) return;
    
    setAddingToWishlist(true);
    try {
      if (inWishlist) {
        router.push('/wishlist');
        return;
      }

      const { error } = await supabase.from('wishlist_items').insert({
        user_id: user.id,
        product_id: product.id,
        product_name: product.name,
        product_price: product.price,
        product_image: product.image,
      });

      if (error) {
        console.error('Supabase error:', error);
        showToast('Table not found. Please create wishlist_items table in Supabase.', 'error');
        return;
      }
      setInWishlist(true);
      showToast('Added to wishlist!', 'success');
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      showToast('Failed to add to wishlist. Please create the wishlist_items table in Supabase.', 'error');
    } finally {
      setAddingToWishlist(false);
    }
  };

  const fetchReviews = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    try {
      console.log('Fetching reviews for productId:', productId);
      
      // Use API route to bypass RLS issues
      const response = await fetch(`/api/reviews?productId=${productId}`);
      const data = await response.json();
      
      if (data.error) {
        console.error('Error fetching reviews:', data.error);
        return;
      }
      
      console.log('Fetched reviews:', data.reviews);
      setReviews(data.reviews || []);
      
      // Calculate average rating
      if (data.reviews && data.reviews.length > 0) {
        const avg = data.reviews.reduce((sum: number, r: Review) => sum + r.rating, 0) / data.reviews.length;
        setAverageRating(Math.round(avg * 10) / 10);
        
        // Calculate rating breakdown
        const breakdown: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        data.reviews.forEach((review: Review) => {
          if (review.rating >= 1 && review.rating <= 5) {
            breakdown[review.rating] = (breakdown[review.rating] || 0) + 1;
          }
        });
        setRatingBreakdown(breakdown);
      } else {
        setAverageRating(0);
        setRatingBreakdown({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReviewImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReviewImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitReview = async () => {
    if (!user) {
      showToast('Please sign in to leave a review', 'info');
      return;
    }

    if (!newReview.comment.trim()) {
      showToast('Please write a comment', 'info');
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = null;

      // Upload image if exists via server API
      if (reviewImage) {
        try {
          const formData = new FormData();
          formData.append('file', reviewImage);
          formData.append('userId', user.id);
          
          console.log('Uploading image via API...');
          
          const uploadResponse = await fetch('/api/upload-review-image', {
            method: 'POST',
            body: formData
          });
          
          const uploadResult = await uploadResponse.json();
          console.log('Upload result:', uploadResult);
          
          if (uploadResult.success && uploadResult.publicUrl) {
            imageUrl = uploadResult.publicUrl;
          } else {
            console.warn('Image upload failed:', uploadResult.error);
          }
        } catch (uploadError) {
          console.warn('Image upload failed, continuing without image:', uploadError);
        }
      }

      // Use API route to bypass RLS issues
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          user_id: user.id,
          user_name: user.user_metadata?.name || user.email?.split('@')[0] || 'Anonymous',
          rating: newReview.rating,
          comment: newReview.comment,
          image_url: imageUrl
        })
      });
      
      const data = await response.json();
      
      console.log('Review insert result:', { productId, userId: user.id, error: data.error });

      if (data.error) {
        console.error('Review insert error:', data.error);
        showToast(`Failed to submit review: ${data.error}. Make sure the reviews table exists in Supabase.`, 'error');
        setSubmitting(false);
        return;
      }

      // Reset form
      setNewReview({ rating: 5, comment: '' });
      setReviewImage(null);
      setReviewImagePreview(null);
      
      // Refresh reviews after a short delay to ensure data is committed
      console.log('Calling fetchReviews after review submission');
      setTimeout(() => {
        fetchReviews(false);
      }, 500);
      showToast('Review submitted successfully!', 'success');
    } catch (error) {
      console.error('Error submitting review:', error);
      showToast(`Failed to submit review: ${(error as Error).message || 'Please try again.'}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Show delete confirmation modal
  const handleDeleteClick = (reviewId: string) => {
    setReviewToDelete(reviewId);
    setShowDeleteConfirm(true);
  };

  // Confirm delete handler
  const confirmDelete = async () => {
    if (!reviewToDelete) return;

    try {
      // Use API route to bypass RLS issues
      const response = await fetch(`/api/reviews?id=${reviewToDelete}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.error) {
        console.error('Error deleting review:', data.error);
        showToast('Failed to delete review', 'error');
        return;
      }
      
      // Refresh reviews
      fetchReviews();
      showToast('Review deleted successfully!', 'success');
    } catch (error) {
      console.error('Error deleting review:', error);
      showToast('Failed to delete review', 'error');
    } finally {
      setShowDeleteConfirm(false);
      setReviewToDelete(null);
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen pt-[70px] flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4" style={{ color: '#723c1a' }}>Product Not Found</h1>
          <p className="text-gray-600">The product you are looking for does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-[70px]" style={{ backgroundColor: '#f6f3e5' }}>
      <Navbar />
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Image */}
          <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full">
              <span className="text-sm font-medium" style={{ color: '#723c1a' }}>{product.category}</span>
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-center">
            <div className="mb-2">
              <span className="text-sm uppercase tracking-widest" style={{ color: '#723c1a' }}>{product.category}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6" style={{ color: '#723c1a' }}>
              {product.name}
            </h1>
            
            {/* Rating Display */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-6 h-6 ${star <= Math.round(averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              <span className="text-lg" style={{ color: '#723c1a' }}>
                {averageRating > 0 ? `${averageRating}` : 'No ratings yet'}
              </span>
              <span className="text-gray-500">({reviews.length} reviews)</span>
            </div>

            {/* Rating Breakdown */}
            {reviews.length > 0 && (
              <div className="mb-6 p-4 rounded-xl" style={{ backgroundColor: '#f6f3e5' }}>
                <h3 className="font-semibold mb-3" style={{ color: '#723c1a' }}>Rating Breakdown</h3>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = ratingBreakdown[star] || 0;
                    const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-2">
                        <span className="text-sm w-8" style={{ color: '#723c1a' }}>{star} star{star !== 1 ? 's' : ''}</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full" 
                            style={{ width: `${percentage}%`, backgroundColor: '#723c1a' }}
                          />
                        </div>
                        <span className="text-xs w-16 text-right" style={{ color: '#723c1a' }}>
                          {count} {count === 1 ? 'user' : 'users'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-4xl font-bold mb-8" style={{ color: '#723c1a' }}>
              {product.price}
            </p>

            <p className="text-lg leading-relaxed mb-8" style={{ color: '#723c1a', opacity: 0.85 }}>
              {product.description}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
              <button 
                onClick={addToCart}
                disabled={addingToCart}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-8 py-3 sm:py-4 rounded-full font-semibold text-white transition-all hover:scale-105 hover:shadow-lg disabled:opacity-50"
                style={{ backgroundColor: '#723c1a' }}>
                <ShoppingCart className="w-5 h-5" />
                <span className="text-sm sm:text-base">{inCart ? 'Go to Cart' : 'Add to Cart'}</span>
              </button>
              <div className="flex gap-3 sm:gap-4">
                <button 
                  onClick={addToWishlist}
                  disabled={addingToWishlist}
                  className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 transition-all hover:scale-105 hover:shadow-lg disabled:opacity-50 flex-shrink-0"
                  style={{ borderColor: '#723c1a', color: inWishlist ? '#723c1a' : '#723c1a', backgroundColor: inWishlist ? '#f6f3e5' : 'transparent' }}>
                  <Heart className={`w-5 h-5 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
                </button>
                <button 
                  onClick={async () => {
                    if (!user) {
                      router.push('/signin');
                      return;
                    }
                    
                    if (!product) return;
                    
                    // Add to cart first
                    try {
                      const { error } = await supabase.from('cart_items').insert({
                        user_id: user.id,
                        product_id: product.id,
                        product_name: product.name,
                        product_price: product.price,
                        product_image: product.image,
                        quantity: 1,
                      });

                      if (error && error.code !== '23505') {
                        console.error('Supabase error:', error);
                        showToast('Adding to cart failed', 'error');
                        return;
                      }
                      
                      // Navigate to checkout
                      router.push('/checkout');
                    } catch (error) {
                      console.error('Error:', error);
                      showToast('Failed to proceed', 'error');
                    }
                  }}
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-8 py-3 sm:py-4 rounded-full font-semibold text-white transition-all hover:scale-105 hover:shadow-lg"
                  style={{ backgroundColor: '#723c1a' }}>
                  <span className="text-sm sm:text-base">Buy Now</span>
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="mt-12 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/50 backdrop-blur-sm" style={{ border: '1px solid rgba(114, 60, 26, 0.2)' }}>
                <p className="font-semibold" style={{ color: '#723c1a' }}>Free Shipping</p>
                <p className="text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>On orders over $500</p>
              </div>
              <div className="p-4 rounded-xl bg-white/50 backdrop-blur-sm" style={{ border: '1px solid rgba(114, 60, 26, 0.2)' }}>
                <p className="font-semibold" style={{ color: '#723c1a' }}>Lifetime Warranty</p>
                <p className="text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>On all jewelry</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-12 shadow-xl" style={{ border: '1px solid rgba(114, 60, 26, 0.15)' }}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold" style={{ color: '#723c1a' }}>Customer Reviews</h2>
            <div className="flex items-center gap-2">
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
              <span className="text-xl font-semibold" style={{ color: '#723c1a' }}>{averageRating}</span>
            </div>
          </div>

          {/* Add Review Form */}
          {user ? (
            <div className="mb-12 p-6 rounded-2xl" style={{ backgroundColor: '#f6f3e5', border: '1px solid rgba(114, 60, 26, 0.2)' }}>
              <h3 className="text-xl font-semibold mb-4" style={{ color: '#723c1a' }}>Write a Review</h3>
              
              {/* Rating Selection */}
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${star <= newReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                  </button>
                ))}
              </div>

              {/* Comment Input */}
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                placeholder="Share your experience with this product..."
                className="w-full p-4 rounded-xl border resize-none mb-4 focus:outline-none focus:ring-2"
                style={{ 
                  borderColor: 'rgba(114, 60, 26, 0.3)', 
                  backgroundColor: 'white',
                  color: '#723c1a'
                }}
                rows={4}
              />

              {/* Image Upload */}
              <div className="mb-4">
                <label className="flex items-center gap-2 cursor-pointer" style={{ color: '#723c1a' }}>
                  <Upload className="w-5 h-5" />
                  <span>Add a photo (optional)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                {reviewImagePreview && (
                  <div className="mt-3 relative inline-block">
                    <Image
                      src={reviewImagePreview}
                      alt="Preview"
                      width={120}
                      height={120}
                      className="rounded-lg object-cover"
                    />
                    <button
                      onClick={() => { setReviewImage(null); setReviewImagePreview(null); }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={submitReview}
                disabled={submitting}
                className="px-6 py-3 rounded-full font-semibold text-white transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#723c1a' }}
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          ) : (
            <div className="mb-12 p-6 rounded-2xl text-center" style={{ backgroundColor: '#f6f3e5', border: '1px solid rgba(114, 60, 26, 0.2)' }}>
              <User className="w-12 h-12 mx-auto mb-3" style={{ color: '#723c1a' }} />
              <p style={{ color: '#723c1a' }}>Please sign in to write a review</p>
            </div>
          )}

          {/* Reviews List */}
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-[#723c1a] border-t-transparent rounded-full mx-auto"></div>
              <p className="mt-2" style={{ color: '#723c1a' }}>Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg" style={{ color: '#723c1a', opacity: 0.7 }}>No reviews yet. Be the first to review this product!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-6 rounded-2xl transition-all hover:shadow-md"
                  style={{ backgroundColor: '#faf8f3', border: '1px solid rgba(114, 60, 26, 0.1)' }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#723c1a' }}>
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold" style={{ color: '#723c1a' }}>{review.user_name}</p>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm" style={{ color: '#723c1a', opacity: 0.6 }}>
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                      {user && review.user_id === user.id && (
                        <button
                          onClick={() => handleDeleteClick(review.id)}
                          className="p-2 rounded-full hover:bg-red-100 transition-colors"
                          title="Delete review"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <p className="mb-4" style={{ color: '#723c1a', lineHeight: 1.7 }}>{review.comment}</p>
                  
                  {review.image_url && (
                    <div className="relative w-32 h-32 rounded-lg overflow-hidden">
                      <Image
                        src={review.image_url}
                        alt="Review image"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete Review"
        message="Are you sure you want to delete this review? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteConfirm(false); setReviewToDelete(null); }}
        type="danger"
      />
    </div>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-[70px] flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
        <div className="animate-spin w-8 h-8 border-4 border-[#723c1a] border-t-transparent rounded-full"></div>
      </div>
    }>
      <ProductContent />
    </Suspense>
  );
}
