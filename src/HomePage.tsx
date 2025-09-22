// Add state for carousel index
import React, { useState, useEffect } from 'react';
import adsVideo from './assets/ads1.mp4';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, MapPin, Phone, Mail, Trash2, Plus, Minus, CheckCircle } from 'lucide-react';

// Define types for products and reservations
interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  rating: number;
  originalPrice?: number;
}

interface CartItem extends Product {
  quantity: number;
}

interface Reservation {
  checkIn: string;
  checkOut: string;
  guests: number;
  roomType: string;
  specialRequests: string;
  addOns: string[];
}

// Food products for homepage
const products: Product[] = [
  {
    id: 1,
    name: 'Fresh Strawberries',
    price: 279,
    originalPrice: 335,
    description: 'Juicy, sweet strawberries picked at peak ripeness.',
    image: 'https://s.hdnux.com/photos/01/17/32/35/20817729/4/rawImage.jpg',
    category: 'Fruits',
    rating: 4.8,
  },
  {
    id: 2,
    name: 'Organic Bananas',
    price: 139,
    originalPrice: 167,
    description: 'Naturally ripened organic bananas, perfect for snacking.',
    image: 'https://assets.farmjournal.com/dims4/default/c2ccbb2/2147483647/strip/true/crop/840x561+0+20/resize/800x534!/quality/90/?url=https%3A%2F%2Ffj-corp-pub.s3.us-east-2.amazonaws.com%2Fs3fs-public%2F2023-05%2Fbananas.jpg',
    category: 'Fruits',
    rating: 4.7,
  },
  {
    id: 3,
    name: 'Seedless Watermelon',
    price: 391,
    originalPrice: 503,
    description: 'Large, juicy watermelon with no seeds.',
    image: 'https://www.foodrepublic.com/img/gallery/why-the-term-seedless-watermelon-is-a-bit-misleading/l-intro-1692699403.jpg',
    category: 'Fruits',
    rating: 4.6,
  },
  {
    id: 4,
    name: 'Organic Broccoli',
    price: 167,
    originalPrice: 195,
    description: 'Fresh, organic broccoli crowns.',
    image: 'data:image/jpeg;base64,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',
    category: 'Vegetables',
    rating: 4.5,
  },
  {
    id: 5,
    name: 'Whole Milk (1L)',
    price: 83,
    originalPrice: 111,
    description: 'Fresh, creamy whole milk from local farms.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuI9JZOMp_sAg8u2X7SQwq8SZ_Ge9VAj2t1g&s',
    category: 'Dairy',
    rating: 4.8,
  },
  {
    id: 6,
    name: 'Whole Wheat Bread',
    price: 167,
    originalPrice: 195,
    description: 'Freshly baked whole wheat bread loaf.',
    image: 'https://images.getrecipekit.com/20230728144103-md-100-whole-wheat-bread-11-1-of-1-scaled.jpg?aspect_ratio=4:3&quality=90&',
    category: 'Bakery',
    rating: 4.7,
  },
];

// Enhanced room types with detailed information and amenities
const roomTypes = [
  {
    name: 'Deluxe',
    price: 189,
    description: 'Spacious room with premium amenities and partial ocean view',
    size: '450 sq ft',
    capacity: '3 guests',
    beds: '1 King Bed + Sofa',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop',
    amenities: ['Free WiFi', 'Ocean View', 'Premium Mini Bar', 'Balcony', 'Nespresso Machine', 'Smart TV'],
    features: ['Priority Room Service', 'Turndown Service', 'Luxury Amenities', 'Complimentary Newspaper']
  },
  {
    name: 'Suite',
    price: 299,
    description: 'Luxury suite with separate living area and full ocean view',
    size: '680 sq ft',
    capacity: '4 guests',
    beds: '1 King Bed + Living Area',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&h=300&fit=crop',
    amenities: ['Free WiFi', 'Full Ocean View', 'Premium Bar', 'Private Balcony', 'Espresso Machine', '65" Smart TV'],
    features: ['Concierge Service', 'Late Checkout', 'Welcome Amenities', 'Spa Bathroom', 'Separate Living Room']
  },
  {
    name: 'Presidential',
    price: 599,
    description: 'Ultimate luxury with private terrace and personalized service',
    size: '1200 sq ft',
    capacity: '6 guests',
    beds: '2 King Beds + Master Suite',
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400&h=300&fit=crop',
    amenities: ['Free WiFi', 'Panoramic View', 'Full Kitchen', 'Private Terrace', 'Wine Cellar', 'Home Theater'],
    features: ['Personal Butler', 'Private Chef Available', 'Helicopter Transfer', 'Exclusive Spa Access', 'VIP Amenities']
  },
];
// Enhanced Homepage component
const Homepage: React.FC = () => {
  const [currentRoomIndex, setCurrentRoomIndex] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoggedIn] = useState(false); // Track login state
  const navigate = useNavigate();
  const [reservation, setReservation] = useState<Reservation>({
    checkIn: '',
    checkOut: '',
    guests: 1,
    roomType: 'Standard',
    specialRequests: '',
    addOns: [],
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRoom, setSelectedRoom] = useState(roomTypes[0]);
  const [nightCount, setNightCount] = useState(0);

  const [showRoomDetails, setShowRoomDetails] = useState(false);
  // Auto-advance for room carousel (always scrolls, even when hovered)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRoomIndex((prev) => (prev === roomTypes.length - 1 ? 0 : prev + 1));
    }, 4000); // 4 seconds
    return () => clearInterval(interval);
  }, [roomTypes.length]);

  // Get unique categories
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // Filter products by category
  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  // Hero slides
  const heroSlides = [
    {
      title: 'Luxury Redefined',
      subtitle: 'Experience unparalleled comfort and elegance',
      description: 'Indulge in the finest hospitality and world-class amenities designed for discerning guests.',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=600&fit=crop'
    },
    {
      title: 'Premium Shopping Experience',
      subtitle: 'Curated collection of luxury items',
      description: 'Shop exclusive luxury brands and discover timeless pieces for every occasion.',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop'
    },
    {
      title: 'Unforgettable Stays',
      subtitle: 'Where memories are made',
      description: 'Create lasting memories in our elegant suites and personalized service.',
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&h=600&fit=crop'
    }
  ];

  // State for current hero slide (for auto-advance)
  const [currentSlide,setCurrentSlide] = useState(0);

  // Calculate night count when dates change
  useEffect(() => {
    if (reservation.checkIn && reservation.checkOut) {
      const checkIn = new Date(reservation.checkIn);
      const checkOut = new Date(reservation.checkOut);
      const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setNightCount(diffDays);
    } else {
      setNightCount(0);
    }
  }, [reservation.checkIn, reservation.checkOut]);

  // Update selected room when room type changes
  useEffect(() => {
    const room = roomTypes.find(r => r.name === reservation.roomType);
    if (room) setSelectedRoom(room);
  }, [reservation.roomType]);

  // Require login before cart actions
  const requireLogin = () => {
    if (!isLoggedIn) {
      navigate('/login');
      return false;
    }
    return true;
  };


  // Add to cart function
  const addToCart = (product: Product) => {
    if (!requireLogin()) return;
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [...prev, { ...product, quantity: 1 }];
      }
    });
  };

  // Remove from cart
  const removeFromCart = (id: number) => {
    if (!requireLogin()) return;
    setCart(prev => prev.filter(item => item.id !== id));
  };

  // Update quantity in cart
  const updateQuantity = (id: number, change: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.id === id
            ? { ...item, quantity: Math.max(1, item.quantity + change) }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  // Calculate cart totals
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  // Auto-advance hero slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);
    return (
      <div className="min-h-screen bg-gray-50 relative">
        {/* Blurred Background Overlay */}
  {/* Navigation */}
  <nav className="bg-blue-950 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <img
                src="/HM Logo.png"
                alt="HM Logo"
                className="w-10 h-10 rounded-lg object-cover"
              />
              <h1 className="text-xl font-extralight text-white">HM-Operation</h1>
            </div>

            <div className="flex items-center space-x-6">
              <a href="#products" className="text-white hover:text-blue-600 transition-colors">Shop</a>
              <a href="#reservations" className="text-white hover:text-blue-600 transition-colors">Rooms</a>
              <button
                onClick={() => {
                  if (!requireLogin()) return;
                  setIsCartOpen(true);
                }}
                className="relative p-2 text-white hover:text-blue-600 transition-colors"
              >
                <ShoppingCart size={24} />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>
  {/* Enhanced Hero Section: Immersive Luxury Experience */}
      <section
        className="relative min-h-[500px] md:min-h-[700px] overflow-hidden flex flex-col justify-center"
        style={{
          maxHeight: '100vh',
          height: 'auto',
          paddingTop: '4.5rem', // Add space for header (72px)
        }}
      >
        {/* Background Video */}
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src={adsVideo}
          autoPlay
          loop
          muted
          playsInline
          style={{
            minHeight: '500px',
            maxHeight: '100vh',
            objectFit: 'cover',
          }}
        />
        {/* Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />
        {/* Content Container */}
        <div className="relative z-20 w-full flex items-center justify-center h-full py-12 md:py-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="flex flex-col items-end pt-8 space-y-6 text-right ml-0">
              <h1
                className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none"
                style={{
                  textShadow: '0 4px 20px rgba(0,0,0,0.8)',
                  marginBottom: '1.5rem',
                }}
              >
                <span className="bg-white bg-clip-text text-transparent block mt-0 text-8xl font-light mb-2 italic">
                  Hospitality Management
                </span>
                <span className="bg-white bg-clip-text text-transparent italic mb-28 font-extralight text-8xl">Operation Websites</span>
              </h1>
              <div className="space-y-6 max-w-2xl mt-10">
                <blockquote className="text-base md:text-lg  text-gray-200 pl-6 py-2 font-extralight italic"
                            style={{textShadow: '0 1px 8px rgba(0,0,0,0.6)'}}>
                  "At HM, we don't just provide accommodation and exquisite dining – we craft memories that last a lifetime.
                    Every detail, from the Egyptian cotton sheets to the champagne welcome and our gourmet meals, is designed to exceed
                    the expectations of our most discerning guests."
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

  {/* ...existing code... */}
      {/* Auto-scrolling brand/advertisement bar */}
      <section className="py-8 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden">
            <div className="scrolling-bar flex items-center whitespace-nowrap animate-scroll-x">
              {/* Easy Booking */}
              <div className="flex items-center mx-8 min-w-[320px]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mr-4 border border-gray-200">
                  {/* Brand logo for Easy Booking */}
                  <img src="/HM LOGO.jpg" alt="Easy Booking Logo" className="w-12 h-12 rounded-full object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-light mb-1">Bachelor of Science in</h3>
                  <p className="text-gray-600 text-base font-bold">HOSPITALITY MANAGEMENT</p>
                </div>
              </div>
              {/* Luxury Experience */}
              <div className="flex items-center mx-8 min-w-[320px]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mr-4 border border-gray-200">
                  {/* Brand logo for Luxury Experience */}
                  <img src="/cte Logo.jpg" alt="Luxury Experience Logo" className="w-12 h-12 rounded-full object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-light mb-1">College of Teachers Education</h3>
                  <p className="text-gray-600 text-base font-bold">ELEMENTARY & SECONDARY</p>
                </div>
              </div>
              {/* Curated Shopping */}
              <div className="flex items-center mx-8 min-w-[320px]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mr-4 border border-gray-200">
                  {/* Brand logo for Curated Shopping */}
                  <img src="dcs Logo.jpg" alt="Curated Shopping Logo" className="w-12 h-12 rounded-full object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-light mb-1">Bachelor of Science in</h3>
                  <p className="text-gray-600 text-base font-bold">COMPUTER SCIENCE</p>
                </div>
              </div>
              {/* Repeat for seamless scroll */}
              <div className="flex items-center mx-8 min-w-[320px]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mr-4 border border-gray-200">
                  <img src="/Fisheries Logo.jpg" alt="Easy Booking Logo" className="w-12 h-12 rounded-full object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-light mb-1">Bachelor of Science in</h3>
                  <p className="text-gray-600 text-base font-bold">FISHERIES</p>
                </div>
              </div>
              <div className="flex items-center mx-8 min-w-[320px]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mr-4 border border-gray-200">
                  <img src="envi Logo.jpg" alt="Curated Shopping Logo" className="w-12 h-12 rounded-full object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-1">Bachelor of Science in</h3>
                  <p className="text-gray-600 text-base">Environmental Science</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Scrolling animation styles */}
        <style>{`
          @keyframes scroll-x-loop {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-scroll-x {
            display: flex;
            animation: scroll-x-loop 20s linear infinite;
          }
        `}</style>
      </section>

      {/* E-commerce Section */}
      <section id="products" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Engagement Banner */}
          <div className="mb-2 flex flex-col items-center justify-center">
            <div className="text-center mb-4">
                <h2 className="text-5xl font-extrabold text-gray-800 mb-2">HM Food - Menu</h2>
                <p className="text-2xl text-gray-600 font-extralight italic mb-10">Discover Delicious Meals that can satisfy your cravings!</p>
            </div>
            <div className="mb-8 flex flex-col items-center justify-center">
              <div className="bg-blue-950 text-white px-6 py-3 rounded-full shadow-lg animate-pulse font-semibold text-lg mb-4">
                Limited Time: Get 10% OFF on your first order!
                </div>

              <p className="text-base text-blue-950 mt-2 font-medium animate-bounce text-center mb-0 italic font-extralight">Order now and enjoy exclusive deals!</p>
            </div>
            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                    selectedCategory === category
                      ? 'bg-blue-950 text-white shadow-lg scale-110'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                  style={{ boxShadow: selectedCategory === category ? '0 4px 16px rgba(0,0,0,0.12)' : undefined }}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid with Engagement */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map(product => (
              <div
                key={product.id}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 group relative ${product.rating > 4.7 ? 'ring-2 ring-pink-400' : ''}`}
              >
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {product.originalPrice && (
                    <div className="absolute top-4 left-4 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-semibold animate-bounce">
                      SALE
                    </div>
                  )}
                  {product.rating > 4.7 && (
                    <div className="absolute top-4 right-4 bg-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse shadow-lg">
                      Bestseller
                    </div>
                  )}
                  <div className="absolute bottom-4 right-4 flex items-center bg-black/40 rounded-full px-2 py-1">
                    <Star className="text-yellow-400 fill-current" size={16} />
                    <span className="text-white text-sm ml-1">{product.rating}</span>
                  </div>
                  {/* Quick View on Hover */}
                  <button
                    className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center text-lg font-bold transition-opacity duration-300"
                    style={{ pointerEvents: 'auto' }}
                    onClick={() => alert(`Quick View: ${product.name}\n${product.description}`)}
                  >
                    Quick View
                  </button>
                </div>
                <div className="p-6">
                  <div className="text-sm text-gray-500 mb-2">{product.category}</div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2 flex items-center">
                    {product.name}
                    {product.rating > 4.7 && <span className="ml-2 text-pink-500 text-xs font-bold animate-pulse">★</span>}
                  </h3>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-gray-800">₱{product.price.toFixed(2)}</span>
                      {product.originalPrice && (
                        <span className="text-lg text-gray-500 line-through">₱{product.originalPrice.toFixed(2)}</span>
                      )}
                    </div>
                    <button
                      className="bg-blue-950 text-white px-6 py-2 rounded-full font-semibold hover:from-yellow-400 hover:to-pink-500 transform hover:scale-110 transition-all duration-300 shadow-lg"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        </section>
        {/* Customer Reviews Carousel */}
            <div className="w-full max-w-2xl mx-auto mb-6">
              <div className="flex flex-col md:flex-row md:space-x-6 space-y-4 md:space-y-0">
                {/* Left Review */}
                <div className="bg-white rounded-xl shadow p-4 flex items-center space-x-4 animate-fade-in flex-1">
                  <img src="/src/reviews/salar.jpg" alt="Customer" className="w-14 h-14 rounded-full border-2 border-pink-400" />
                  <div>
                    <p className="text-gray-700 italic">“The food was fresh and delicious! Fast delivery and great service. Highly recommended!”</p>
                    <div className="text-yellow-400 flex items-center mt-1">
                      {Array.from({length: 5}).map((_,i) => <span key={i}>★</span>)}
                    </div>
                    <span className="text-sm text-gray-500">— Fritzie Salar, Loyal Customer</span>
                  </div>
                </div>
                {/* Right Review */}
                <div className="bg-white rounded-xl shadow p-4 flex items-center space-x-4 animate-fade-in flex-1">
                  <img src="/src/reviews/jay.jpg" alt="Customer" className="w-14 h-14 rounded-full border-2 border-blue-400" />
                  <div>
                    <p className="text-gray-700 italic">“The food was amazing! I loved the flavors and the presentation. Will order again!”</p>
                    <div className="text-yellow-400 flex items-center mt-1">
                      {Array.from({length: 5}).map((_,i) => <span key={i}>★</span>)}
                    </div>
                    <span className="text-sm text-gray-500">— Jay Plarisan, Regular Customer</span>
                  </div>
                </div>
              </div>
            </div>

      {/* Enhanced Room Reservation Section */}
      <section id="reservations" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-extrabold text-gray-800 mb-6">Book Your Perfect Stay</h2>
            <p className="text-2xl text-gray-600 max-w-3xl mx-auto italic font-extralight">Experience luxury and comfort in our thoughtfully designed rooms with world-class amenities and personalized service</p>
          </div>

          <div className="flex justify-center items-center w-full">
            {/* Centered Room Carousel */}
            <div className="w-full max-w-4xl flex justify-center">
              <div className="w-full">
                <h3 className="text-3xl font-bold text-gray-800 mb-8 text-center">Choose Your Perfect Room</h3>

                <div
                  className="relative"
                  style={{ paddingLeft: '120px', paddingRight: '120px' }}
                >
                  {/* Previous Room Preview - outside left edge, landscape and bigger */}
                  <div
                    className="hidden md:flex z-20"
                    style={{
                      position: 'absolute',
                      left: '-200px', // more space to avoid overlap
                      top: '50%',
                      transform: 'translateY(-50%)',
                      alignItems: 'center',
                    }}
                  >
                    <div className="relative group cursor-pointer" onClick={() => setCurrentRoomIndex((prev) => (prev === 0 ? roomTypes.length - 1 : prev - 1))}>
                      <img
                        src={roomTypes[(currentRoomIndex === 0 ? roomTypes.length - 1 : currentRoomIndex - 1)].image}
                        alt="Previous room"
                        className="w-83 h-120 object-cover rounded-2xl opacity-80 group-hover:opacity-100 transition-all duration-300 border-4 border-white shadow-2xl"
                        style={{ boxShadow: '0 4px 32px rgba(0,0,0,0.18)' }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg width="40" height="40" fill="white" viewBox="0 0 24 24" className="drop-shadow-lg">
                          <path d="M15 19l-7-7 7-7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Next Room Preview - outside right edge, landscape and bigger */}
                  <div
                    className="hidden md:flex z-20"
                    style={{
                      position: 'absolute',
                      right: '-200px', // more space to avoid overlap
                      top: '50%',
                      transform: 'translateY(-50%)',
                      alignItems: 'center',
                    }}
                  >
                    <div className="relative group cursor-pointer" onClick={() => setCurrentRoomIndex((prev) => (prev === roomTypes.length - 1 ? 0 : prev + 1))}>
                      <img
                        src={roomTypes[(currentRoomIndex === roomTypes.length - 1 ? 0 : currentRoomIndex + 1)].image}
                        alt="Next room"
                        className="w-83 h-120 object-cover rounded-2xl opacity-80 group-hover:opacity-100 transition-all duration-300 border-4 border-white shadow-2xl"
                        style={{ boxShadow: '0 4px 32px rgba(0,0,0,0.18)' }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg width="40" height="40" fill="white" viewBox="0 0 24 24" className="drop-shadow-lg">
                          <path d="M9 5l7 7-7 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Main Carousel */}
                  <div className="relative overflow-hidden rounded-3xl">
                    <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${currentRoomIndex * 100}%)` }}>
                      {roomTypes.map((room, idx) => (
                        <div key={room.name} className="w-full flex-shrink-0">
                          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mx-4 border-4 border-blue-950">
                            <div className="flex flex-col lg:flex-row">
                              <div className="lg:w-1/2 flex items-center justify-center">
                                <img
                                  src={room.image}
                                  alt={room.name}
                                  className="w-[700px] h-[280px] object-cover rounded-3xl shadow-xl border-4 border-blue-200"
                                  style={{ aspectRatio: '21/8' }}
                                />
                              </div>
                              <div className="lg:w-1/2 p-8 flex flex-col justify-between">
                                <div>
                                  <h4 className="text-3xl font-bold text-blue-950 mb-4">{room.name}</h4>
                                  <p className="text-gray-700 mb-4 text-lg">{room.description}</p>

                                  <div className="grid grid-cols-3 gap-4 mb-4">
                                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                                      <div className="text-lg font-bold text-blue-950">{room.size}</div>
                                      <div className="text-xs text-gray-600">Room Size</div>
                                    </div>
                                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                                      <div className="text-lg font-bold text-blue-950">{room.capacity}</div>
                                      <div className="text-xs text-gray-600">Max Guests</div>
                                    </div>
                                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                                      <div className="text-lg font-bold text-blue-950">{room.beds}</div>
                                      <div className="text-xs text-gray-600">Bed Type</div>
                                    </div>
                                  </div>

                                  <div className="mb-4">
                                    <h5 className="font-semibold text-gray-800 mb-2">Top Amenities</h5>
                                    <div className="flex flex-wrap gap-2">
                                      {room.amenities.slice(0, 4).map((amenity, i) => (
                                        <span key={i} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">{amenity}</span>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between mt-6">
                                  <div>
                                    <span className="text-3xl font-bold text-blue-950">₱{room.price}</span>
                                    <span className="text-lg text-gray-500 ml-2">/night</span>
                                  </div>
                                  <button
                                    className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${selectedRoom.name === room.name ? 'bg-blue-950 text-white shadow-lg' : 'bg-gray-200 text-blue-950 hover:bg-blue-100 hover:shadow-md'}`}
                                    onClick={() => {
                                      setReservation((prev) => ({ ...prev, roomType: room.name }));
                                      setSelectedRoom(room);
                                    }}
                                    type="button"
                                  >
                                    {selectedRoom.name === room.name ? '✓ Selected' : 'Select Room'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Enhanced Carousel Dots */}
                  <div className="flex justify-center mt-8 space-x-3">
                    {roomTypes.map((room, idx) => (
                      <button
                        key={idx}
                        className={`transition-all duration-300 ${idx === currentRoomIndex ? 'w-8 h-3 bg-blue-950 rounded-full' : 'w-3 h-3 bg-gray-300 rounded-full hover:bg-gray-400'}`}
                        onClick={() => setCurrentRoomIndex(idx)}
                        aria-label={`Go to ${room.name}`}
                        type="button"
                      />
                    ))}
                  </div>

                  {/* Room Counter */}
                  <div className="text-center mt-4">
                    <span className="text-gray-600">
                      {currentRoomIndex + 1} of {roomTypes.length} rooms
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Booking Call-to-Action: full width, centered below grid */}
          <div className="mt-12 flex justify-center w-full">
            <div className="bg-gray-50 p-10 rounded-2xl w-full max-w-3xl flex flex-col items-center justify-center">
              <h3 className="text-3xl font-bold text-gray-800 mb-4">Ready to book your stay?</h3>
              <p className="text-gray-600 mb-6 text-center text-lg">Reserve your perfect room in just a few clicks.</p>
              <button
                className="bg-blue-950 text-white px-10 py-5 rounded-full font-semibold hover:bg-blue-900 transition-all duration-300 text-xl animate-bounce"
                onClick={() => navigate('/bookings/BookingsLogin')}
              >
                Book a Room
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Get in Touch</h2>
            <p className="text-xl text-gray-300">We're here to make your experience unforgettable</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-950 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Location</h3>
              <p className="text-gray-300">Poblacion<br />Lianga, Surigao del Sur 8307</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-950 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Phone</h3>
              <p className="text-gray-300">+1 (555) 123-4567<br />24/7 Concierge</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-950 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Email</h3>
              <p className="text-gray-300">info@HM.com<br />reservations@HM.com</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-blue-950 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">HM</span>
            </div>
            <span className="text-xl font-bold">HM-Operation</span>
          </div>
          <p className="text-gray-400">&copy; 2025 Hospitality Management. All rights reserved.</p>
          <p className="text-sm text-gray-500 mt-2">HM redefined • Premium experiences • Unforgettable memories</p>
        </div>
      </footer>

      {/* Room Details Modal */}
      {showRoomDetails && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowRoomDetails(false)} />
          <div className="absolute inset-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-6 border-b">
                <h3 className="text-2xl font-bold text-gray-800">{selectedRoom.name}</h3>
                <button
                  onClick={() => setShowRoomDetails(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="grid lg:grid-cols-2 gap-8">
                  <div>
                    <img
                      src={selectedRoom.image}
                      alt={selectedRoom.name}
                      className="w-full h-64 object-cover rounded-xl mb-6"
                    />

                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">{selectedRoom.size}</div>
                        <div className="text-sm text-gray-600">Room Size</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">{selectedRoom.capacity}</div>
                        <div className="text-sm text-gray-600">Max Guests</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">${selectedRoom.price}</div>
                        <div className="text-sm text-gray-600">Per Night</div>
                      </div>
                    </div>

                    <p className="text-gray-600 text-lg mb-6">{selectedRoom.description}</p>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-gray-800 mb-4">Room Amenities</h4>
                    <div className="grid grid-cols-2 gap-3 mb-6">
                      {selectedRoom.amenities.map(amenity => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <CheckCircle className="text-blue-500" size={16} />
                          <span className="text-gray-700">{amenity}</span>
                        </div>
                      ))}
                    </div>

                    <h4 className="text-xl font-bold text-gray-800 mb-4">Special Features</h4>
                    <div className="space-y-2 mb-6">
                      {selectedRoom.features.map(feature => (
                        <div key={feature} className="flex items-center space-x-2">
                          <Star className="text-yellow-500" size={16} />
                          <span className="text-gray-700">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl">
                      <h4 className="text-lg font-bold text-gray-800 mb-3">What's Included</h4>
                      <ul className="space-y-2 text-gray-700">
                        <li>• Complimentary breakfast for all guests</li>
                        <li>• 24/7 room service</li>
                        <li>• Daily housekeeping</li>
                        <li>• Access to fitness center and pool</li>
                        <li>• High-speed WiFi throughout</li>
                        <li>• Concierge services</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t bg-gray-50">
                <button
                  onClick={() => {
                    setReservation(prev => ({ ...prev, roomType: selectedRoom.name }));
                    setShowRoomDetails(false);
                  }}
                  className="w-full bg-blue-950 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-800 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  Select This Room
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Cart Sidebar */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsCartOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-6 border-b">
                <h3 className="text-lg font-semibold">Shopping Cart ({cartItemCount})</h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {cart.length === 0 ? (
                  <div className="text-center text-gray-500 mt-8">
                    <ShoppingCart size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                        <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-800 truncate">{item.name}</h4>
                          <p className="text-sm text-gray-500">₱{item.price.toFixed(2)} each</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="p-1 hover:bg-gray-100 rounded"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="w-8 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="p-1 hover:bg-gray-100 rounded"
                            >
                              <Plus size={16} />
                            </button>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="p-1 text-red-500 hover:bg-red-50 rounded ml-2"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">${(item.price * item.quantity).toFixed(2)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t p-6 bg-gray-50">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-blue-600">₱{cartTotal.toFixed(2)}</span>
                  </div>
                  <button
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-300 shadow-lg"
                    onClick={() => {
                      if (!requireLogin()) return;
                      navigate('/checkout');
                    }}
                  >
                    Proceed to Checkout
                  </button>
                  <button
                    onClick={() => setCart([])}
                    className="w-full mt-2 text-gray-600 hover:text-red-600 transition-colors text-sm"
                  >
                    Clear Cart
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Styles */}
      <style>{`
        /* Bounce animation for Book a Room button */
        .animate-bounce {
          animation: bounce 1.2s infinite;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          20% { transform: translateY(-8px); }
          40% { transform: translateY(-16px); }
          60% { transform: translateY(-8px); }
          80% { transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fade-in-delay {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }

        .animate-fade-in-delay {
          animation: fade-in-delay 1s ease-out 0.3s both;
        }

        html {
          scroll-behavior: smooth;
        }

        /* Custom scrollbar for cart */
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }

        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a1a1a1;
        }
      `}</style>
  </div>
  );
};

export default Homepage;