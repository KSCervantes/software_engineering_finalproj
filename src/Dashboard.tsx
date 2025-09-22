import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import app from './firebaseConfig';
import { getFirestore, collection, addDoc, getDocs, query, where, doc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { getAuth, signOut } from 'firebase/auth';
import { ShoppingCart, Search, Filter, Package, Truck, CheckCircle, Clock, User, LogOut, Star, Heart, Plus, Minus, Trash2, Bell,} from 'lucide-react';
// User info interface
interface UserInfo {
  name: string;
  email: string;
  contact: string;
  address: string;
}

// Product interface
interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  description: string;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  discount?: number;
  tags: string[];
}

// Order interface
interface Order {
  id: string;
  products: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'Delivered' | 'received' | 'Received' | 'cancelled' | string;
  orderDate: Date;
  estimatedDelivery?: Date;
  trackingNumber?: string;
}

// Cart item interface
interface CartItem extends Product {
  quantity: number;
}

// Expanded product catalog with 25 food products across multiple categories
const products: Product[] = [
  // Fruits
  {
    id: 1,
    name: 'Fresh Strawberries',
    price: 279,
    originalPrice: 335,
    description: 'Juicy, sweet strawberries picked at peak ripeness.',
    image: 'https://images.unsplash.com/photo-1464306076886-debca5e8a6b0?w=300&h=300&fit=crop',
    category: 'Fruits',
    rating: 4.8,
    reviews: 320,
    inStock: true,
    discount: 17,
    tags: ['strawberry', 'fruit', 'fresh']
  },
  {
    id: 2,
    name: 'Organic Bananas',
    price: 139,
    description: 'Naturally ripened organic bananas, perfect for snacking.',
    image: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=300&h=300&fit=crop',
    category: 'Fruits',
    rating: 4.7,
    reviews: 210,
    inStock: true,
    tags: ['banana', 'organic', 'fruit']
  },
  {
    id: 3,
    name: 'Seedless Watermelon',
    price: 391,
    originalPrice: 503,
    description: 'Large, juicy watermelon with no seeds.',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&h=300&fit=crop',
    category: 'Fruits',
    rating: 4.6,
    reviews: 180,
    inStock: true,
    discount: 22,
    tags: ['watermelon', 'fruit', 'summer']
  },
  {
    id: 4,
    name: 'Blueberries (Pint)',
    price: 223,
    description: 'Sweet and antioxidant-rich blueberries.',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=300&h=300&fit=crop',
    category: 'Fruits',
    rating: 4.9,
    reviews: 150,
    inStock: true,
    tags: ['blueberry', 'fruit', 'antioxidant']
  },
  {
    id: 5,
    name: 'Red Apples (6-pack)',
    price: 251,
    description: 'Crisp, sweet red apples, perfect for lunchboxes.',
    image: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=300&h=300&fit=crop',
    category: 'Fruits',
    rating: 4.7,
    reviews: 200,
    inStock: true,
    tags: ['apple', 'fruit', 'fresh']
  },

  // Vegetables
  {
    id: 6,
    name: 'Organic Broccoli',
    price: 167,
    originalPrice: 195,
    description: 'Fresh, organic broccoli crowns.',
    image: 'https://images.unsplash.com/photo-1506089676908-3592f7389d4d?w=300&h=300&fit=crop',
    category: 'Vegetables',
    rating: 4.5,
    reviews: 110,
    inStock: true,
    discount: 14,
    tags: ['broccoli', 'vegetable', 'organic']
  },
  {
    id: 7,
    name: 'Baby Carrots (Bag)',
    price: 111,
    description: 'Crunchy, sweet baby carrots, ready to eat.',
    image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?w=300&h=300&fit=crop',
    category: 'Vegetables',
    rating: 4.6,
    reviews: 95,
    inStock: true,
    tags: ['carrot', 'vegetable', 'snack']
  },
  {
    id: 8,
    name: 'Spinach (Bunch)',
    price: 139,
    description: 'Fresh spinach, great for salads and smoothies.',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3c8b?w=300&h=300&fit=crop',
    category: 'Vegetables',
    rating: 4.8,
    reviews: 80,
    inStock: true,
    tags: ['spinach', 'vegetable', 'leafy']
  },
  {
    id: 9,
    name: 'Sweet Corn (2 ears)',
    price: 100,
    description: 'Sweet, tender corn on the cob.',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&h=300&fit=crop',
    category: 'Vegetables',
    rating: 4.7,
    reviews: 70,
    inStock: true,
    tags: ['corn', 'vegetable', 'sweet']
  },
  {
    id: 10,
    name: 'Cherry Tomatoes (Pint)',
    price: 167,
    description: 'Juicy, sweet cherry tomatoes.',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=300&h=300&fit=crop',
    category: 'Vegetables',
    rating: 4.9,
    reviews: 60,
    inStock: true,
    tags: ['tomato', 'vegetable', 'fresh']
  },

  // Dairy
  {
    id: 11,
    name: 'Whole Milk (1L)',
    price: 83,
    description: 'Fresh, creamy whole milk from local farms.',
    image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?w=300&h=300&fit=crop',
    category: 'Dairy',
    rating: 4.8,
    reviews: 120,
    inStock: true,
    tags: ['milk', 'dairy', 'fresh']
  },
  {
    id: 12,
    name: 'Cheddar Cheese (200g)',
    price: 223,
    originalPrice: 251,
    description: 'Sharp, aged cheddar cheese.',
    image: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=300&h=300&fit=crop',
    category: 'Dairy',
    rating: 4.7,
    reviews: 90,
    inStock: true,
    discount: 11,
    tags: ['cheese', 'dairy', 'cheddar']
  },
  {
    id: 13,
    name: 'Greek Yogurt (4-pack)',
    price: 279,
    description: 'Thick, creamy Greek yogurt, assorted flavors.',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3c8b?w=300&h=300&fit=crop',
    category: 'Dairy',
    rating: 4.9,
    reviews: 85,
    inStock: true,
    tags: ['yogurt', 'dairy', 'greek']
  },
  {
    id: 14,
    name: 'Salted Butter (250g)',
    price: 156,
    description: 'Rich, creamy salted butter.',
    image: 'https://images.unsplash.com/photo-1506089676908-3592f7389d4d?w=300&h=300&fit=crop',
    category: 'Dairy',
    rating: 4.8,
    reviews: 70,
    inStock: true,
    tags: ['butter', 'dairy', 'salted']
  },
  {
    id: 15,
    name: 'Eggs (Dozen)',
    price: 139,
    description: 'Farm-fresh large eggs, dozen pack.',
    image: 'https://images.unsplash.com/photo-1464306076886-debca5e8a6b0?w=300&h=300&fit=crop',
    category: 'Dairy',
    rating: 4.9,
    reviews: 100,
    inStock: true,
    tags: ['eggs', 'dairy', 'fresh']
  },

  // Bakery
  {
    id: 16,
    name: 'Whole Wheat Bread',
    price: 167,
    originalPrice: 195,
    description: 'Freshly baked whole wheat bread loaf.',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=300&h=300&fit=crop',
    category: 'Bakery',
    rating: 4.7,
    reviews: 80,
    inStock: true,
    discount: 14,
    tags: ['bread', 'bakery', 'whole wheat']
  },
  {
    id: 17,
    name: 'Chocolate Croissants (4-pack)',
    price: 251,
    description: 'Flaky, buttery croissants filled with chocolate.',
    image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?w=300&h=300&fit=crop',
    category: 'Bakery',
    rating: 4.8,
    reviews: 60,
    inStock: true,
    tags: ['croissant', 'bakery', 'chocolate']
  },
  {
    id: 18,
    name: 'Blueberry Muffins (6-pack)',
    price: 335,
    originalPrice: 391,
    description: 'Moist muffins loaded with blueberries.',
    image: 'https://images.unsplash.com/photo-1464306076886-debca5e8a6b0?w=300&h=300&fit=crop',
    category: 'Bakery',
    rating: 4.9,
    reviews: 70,
    inStock: true,
    discount: 14,
    tags: ['muffin', 'bakery', 'blueberry']
  },
  {
    id: 19,
    name: 'Cinnamon Rolls (4-pack)',
    price: 279,
    description: 'Soft, gooey cinnamon rolls with icing.',
    image: 'https://images.unsplash.com/photo-1506089676908-3592f7389d4d?w=300&h=300&fit=crop',
    category: 'Bakery',
    rating: 4.8,
    reviews: 65,
    inStock: true,
    tags: ['cinnamon', 'bakery', 'roll']
  },
  {
    id: 20,
    name: 'French Baguette',
    price: 139,
    description: 'Classic French baguette, crusty outside, soft inside.',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3c8b?w=300&h=300&fit=crop',
    category: 'Bakery',
    rating: 4.7,
    reviews: 90,
    inStock: true,
    tags: ['baguette', 'bakery', 'french']
  },

  // Snacks & Beverages
  {
    id: 21,
    name: 'Potato Chips (Family Pack)',
    price: 195,
    originalPrice: 223,
    description: 'Crispy, salted potato chips, family size.',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&h=300&fit=crop',
    category: 'Snacks & Beverages',
    rating: 4.6,
    reviews: 110,
    inStock: true,
    discount: 13,
    tags: ['chips', 'snack', 'potato']
  },
  {
    id: 22,
    name: 'Orange Juice (1L)',
    price: 167,
    description: '100% pure squeezed orange juice.',
    image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?w=300&h=300&fit=crop',
    category: 'Snacks & Beverages',
    rating: 4.8,
    reviews: 120,
    inStock: true,
    tags: ['juice', 'beverage', 'orange']
  },
  {
    id: 23,
    name: 'Granola Bars (6-pack)',
    price: 251,
    description: 'Healthy granola bars with oats and honey.',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=300&h=300&fit=crop',
    category: 'Snacks & Beverages',
    rating: 4.7,
    reviews: 100,
    inStock: true,
    tags: ['granola', 'snack', 'bar']
  },
  {
    id: 24,
    name: 'Sparkling Water (6-pack)',
    price: 335,
    description: 'Refreshing sparkling water, assorted flavors.',
    image: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3c8b?w=300&h=300&fit=crop',
    category: 'Snacks & Beverages',
    rating: 4.8,
    reviews: 90,
    inStock: true,
    tags: ['water', 'beverage', 'sparkling']
  },
  {
    id: 25,
    name: 'Mixed Nuts (200g)',
    price: 279,
    originalPrice: 335,
    description: 'Roasted, salted mixed nuts.',
    image: 'https://images.unsplash.com/photo-1464306076886-debca5e8a6b0?w=300&h=300&fit=crop',
    category: 'Snacks & Beverages',
    rating: 4.9,
    reviews: 130,
    inStock: true,
    discount: 17,
    tags: ['nuts', 'snack', 'mixed']
  }
];

const db = getFirestore(app);
const auth = getAuth(app);

// Firestore functions
const firebaseService = {
  // Create order in Firestore
  createOrder: async (order: Omit<Order, 'id'>, userInfo: UserInfo) => {
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const newOrder = {
      ...order,
      id: orderId,
      userInfo,
      orderDate: order.orderDate.toISOString(),
      estimatedDelivery: order.estimatedDelivery ? order.estimatedDelivery.toISOString() : null
    };
    await addDoc(collection(db, 'orders'), newOrder);
    return newOrder;
  },
  // Get user orders from Firestore
  getUserOrders: async (userEmail: string) => {
    const q = query(collection(db, 'orders'), where('userInfo.email', '==', userEmail));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(docSnap => {
      const order = docSnap.data();
      return {
        id: order.id,
        products: order.products,
        total: order.total,
        status: order.status,
        orderDate: order.orderDate ? new Date(order.orderDate) : new Date(),
        estimatedDelivery: order.estimatedDelivery ? new Date(order.estimatedDelivery) : undefined,
        trackingNumber: order.trackingNumber
      };
    });
  },
  // Store user info in Firestore
  saveUserInfo: async (userInfo: UserInfo) => {
    await setDoc(doc(db, 'users', userInfo.email), userInfo);
  },
  // Get user info from Firestore
  getUserInfo: async (email: string) => {
    const userDoc = await getDocs(query(collection(db, 'users'), where('email', '==', email)));
    if (!userDoc.empty) {
      return userDoc.docs[0].data();
    }
    return null;
  },
  // Update order status in Firestore
  updateOrderStatus: async (orderId: string, status: string) => {
    const q = query(collection(db, 'orders'), where('id', '==', orderId));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const docRef = doc(db, 'orders', snapshot.docs[0].id);
      await updateDoc(docRef, {
        status: status,
        receivedDate: status === 'received' ? new Date().toISOString() : null
      });
    }
  },
};

import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  // State management
  const [currentUser, setCurrentUser] = useState<{ name?: string; email: string } | null>(null);
  const [isAuthChecked, setIsAuthChecked] = useState<boolean>(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [showUserInfoModal, setShowUserInfoModal] = useState<boolean>(false);
  const [userInfoForm, setUserInfoForm] = useState<UserInfo>({
    name: '',
    email: 'john@example.com',
    contact: '',
    address: ''
  });
  // State management
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [completedOrders, setCompletedOrders] = useState<Order[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState<boolean>(false);
  const [isCompletedOrdersOpen, setIsCompletedOrdersOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('name');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // Sale/Discount products (user can only avail ONE discounted product in total)
  const [availedAnySale, setAvailedAnySale] = useState<boolean>(false);
  // Helper: check if user has availed any sale product
  const getAvailedAnySale = (orders: Order[]) => {
    for (const order of orders) {
      for (const prod of order.products) {
        if (prod.id && products.find(p => p.id === prod.id && p.originalPrice !== undefined)) {
          return true;
        }
      }
    }
    return false;
  };
  // Sale products: only show if user has not availed any sale product
  const saleProducts = !availedAnySale
    ? products.filter(product => product.originalPrice !== undefined)
    : [];

  // Helper: can avail discount if user has not availed any sale product
  const canAvailDiscount = (product: Product) => {
    return product.originalPrice !== undefined && !availedAnySale;
  };
  // Filter and sort products
  const filteredProducts = products
    .filter(product => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      return matchesCategory && matchesSearch && matchesPrice;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low': return a.price - b.price;
        case 'price-high': return b.price - a.price;
        case 'rating': return b.rating - a.rating;
        case 'reviews': return b.reviews - a.reviews;
        default: return a.name.localeCompare(b.name);
      }
    });



  // Load orders on component mount
  useEffect(() => {
    let ordersUnsubscribe: (() => void) | null = null;

    // Listen for auth state changes
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user && user.email) {
        setCurrentUser({ name: user.displayName || '', email: user.email });
        // Load user info from Firestore
        const info = await firebaseService.getUserInfo(user.email);
        if (info) {
          setUserInfo({
            name: info.name || '',
            email: info.email || user.email,
            contact: info.contact || '',
            address: info.address || ''
          });
          setUserInfoForm({
            name: info.name || '',
            email: info.email || user.email,
            contact: info.contact || '',
            address: info.address || ''
          });
        } else {
          setUserInfoForm(form => ({ ...form, email: user.email || '' }));
        }

        // Set up real-time listener for orders
        const q = query(collection(db, 'orders'), where('userInfo.email', '==', user.email));
        ordersUnsubscribe = onSnapshot(q, (snapshot) => {
          const userOrders = snapshot.docs.map(docSnap => {
            const order = docSnap.data();
            return {
              id: order.id,
              products: order.products,
              total: order.total,
              status: order.status,
              orderDate: order.orderDate ? new Date(order.orderDate) : new Date(),
              estimatedDelivery: order.estimatedDelivery ? new Date(order.estimatedDelivery) : undefined,
              trackingNumber: order.trackingNumber
            };
          });

          // Separate active and completed orders
          const activeOrders = userOrders.filter(order => order.status?.toLowerCase() !== 'received');
          const completedOrdersFromDb = userOrders.filter(order => order.status?.toLowerCase() === 'received');

          setOrders(activeOrders);
          setCompletedOrders(completedOrdersFromDb);

          // Update availedAnySale - check both active and completed orders
          setAvailedAnySale(getAvailedAnySale(userOrders));
        });
      } else {
        setCurrentUser(null);
        setUserInfo(null);
        setOrders([]);
        setCompletedOrders([]);
        if (ordersUnsubscribe) {
          ordersUnsubscribe();
          ordersUnsubscribe = null;
        }
      }
      setIsAuthChecked(true);
    });

    return () => {
      unsubscribe();
      if (ordersUnsubscribe) {
        ordersUnsubscribe();
      }
    };
  }, []);

  // Redirect to login if not authenticated
  // Redirect to login if not authenticated, but only after auth check
  useEffect(() => {
    if (isAuthChecked && currentUser === null) {
      navigate('/');
    }
  }, [isAuthChecked, currentUser, navigate]);

  // Close completed orders dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.completed-orders-dropdown') && isCompletedOrdersOpen) {
        setIsCompletedOrdersOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCompletedOrdersOpen]);



  // Cart functions
  const handleRequireUserInfo = async (callback: () => void) => {
    if (!userInfo) {
      setShowUserInfoModal(true);
    } else {
      callback();
    }
  };

  const addToCart = (product: Product) => {
    // If user already availed any sale product, do not allow adding any more discounted products
    if (product.originalPrice !== undefined && availedAnySale) {
      Swal.fire({
        icon: 'info',
        title: 'Discount Limit Reached',
        text: 'You have already availed a discounted product. Only one discounted product is allowed per user.',
        confirmButtonColor: '#1e3a8a'
      });
      return;
    }
    handleRequireUserInfo(() => {
      setCart(prev => {
        const existing = prev.find(item => item.id === product.id);
        if (existing) {
          return prev.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          return [...prev, { ...product, quantity: 1 }];
        }
      });
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: number, change: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.id === productId
            ? { ...item, quantity: Math.max(1, item.quantity + change) }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist functions
  const toggleWishlist = (productId: number) => {
    setWishlist(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  // Order functions
  const placeOrder = async () => {
    if (cart.length === 0) return;
    if (!userInfo) {
      setShowUserInfoModal(true);
      return;
    }
    setIsLoading(true);
    try {
      const orderData: Omit<Order, 'id'> = {
        products: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        })),
        total: cartTotal,
        status: 'pending',
        orderDate: new Date(),
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        trackingNumber: `TRK${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      };
      const newOrder = await firebaseService.createOrder(orderData, userInfo);
      // Real-time listener will automatically update the orders state
      clearCart();
      setIsCartOpen(false);
      Swal.fire({
        icon: 'success',
        title: 'Order Placed!',
        text: `Order ${newOrder.id} placed successfully!`,
        confirmButtonColor: '#16a34a'
      });
    } catch (error) {
      console.error('Failed to place order:', error);
      Swal.fire({
        icon: 'error',
        title: 'Order Failed',
        text: 'Failed to place order. Please try again.',
        confirmButtonColor: '#dc2626'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Order Receive function
  const receiveOrder = async (orderId: string) => {
    const result = await Swal.fire({
      title: 'Confirm Order Receipt',
      text: 'Are you sure you have received this order?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, I received it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#dc2626',
    });

    if (result.isConfirmed) {
      try {
        // Update order status to 'received' in Firestore
        await firebaseService.updateOrderStatus(orderId, 'received');

        // Real-time listener will automatically update the local state
        Swal.fire({
          icon: 'success',
          title: 'Order Received!',
          text: 'Thank you for confirming receipt of your order.',
          confirmButtonColor: '#16a34a'
        });
      } catch (error) {
        console.error('Failed to update order status:', error);
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: 'Failed to update order status. Please try again.',
          confirmButtonColor: '#dc2626'
        });
      }
    }
  };

  // Calculate totals
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Status colors for orders
  const getStatusColor = (status: Order['status']) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'received': return 'bg-emerald-100 text-emerald-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Status icons
  const getStatusIcon = (status: Order['status']) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'pending': return <Clock size={16} />;
      case 'processing': return <Package size={16} />;
      case 'shipped': return <Truck size={16} />;
      case 'delivered': return <CheckCircle size={16} />;
      case 'received': return <CheckCircle size={16} />;
      default: return <Package size={16} />;
    }
  };

  // Logout function
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to logout?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#1e3a8a',
      cancelButtonColor: '#dc2626',
    });
    if (result.isConfirmed) {
      // Show loading SweetAlert
      Swal.fire({
        title: 'Logging out...',
        html: 'Please wait while we log you out.',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });
      // Wait 5-10 seconds (randomized for realism)
      const waitTime = Math.floor(Math.random() * 5000) + 5000; // 5000-10000 ms
      await new Promise(resolve => setTimeout(resolve, waitTime));
      // Clear local storage
      localStorage.clear();
      // Sign out from Firebase Auth to destroy credentials
      await signOut(auth);
      // Optionally, sign out from Firebase if using auth
      // import { getAuth, signOut } from 'firebase/auth';
      // signOut(getAuth());
      // Show success SweetAlert
      await Swal.fire({
        icon: 'success',
        title: 'Logged out',
        text: 'Logged out successfully!',
        confirmButtonColor: '#1e3a8a',
        timer: 1500,
        showConfirmButton: false
      });
      navigate('/'); // Assuming LoginForm is at route '/'
    }
    // If cancelled, do nothing
  };

  // Show loading spinner while checking authentication
  if (!isAuthChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <svg className="animate-spin h-10 w-10 text-blue-900 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
          </svg>
          <span className="text-lg text-blue-900 font-semibold">Checking authentication...</span>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50">
      {/* User Info Modal */}
      {showUserInfoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
            <h2 className="text-xl font-bold mb-4">Enter Your Information</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!userInfoForm.name || !userInfoForm.contact || !userInfoForm.address) {
                  alert('Please fill all fields.');
                  return;
                }
                await firebaseService.saveUserInfo(userInfoForm);
                setUserInfo(userInfoForm);
                setShowUserInfoModal(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={userInfoForm.name}
                  onChange={e => setUserInfoForm({ ...userInfoForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={userInfoForm.email}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                <input
                  type="text"
                  value={userInfoForm.contact}
                  onChange={e => setUserInfoForm({ ...userInfoForm, contact: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Shipping Address</label>
                <textarea
                  value={userInfoForm.address}
                  onChange={e => setUserInfoForm({ ...userInfoForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full mt-2 px-4 py-2 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-950 transition-colors"
              >
                Save Info
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Header (always at the top) */}
      <header className="bg-blue-900 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-white">HM-Store</h1>
              <div className="hidden md:block">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300" size={20} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-80 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-transparent bg-blue-800 text-white placeholder:text-gray-300"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="p-2 text-gray-200 hover:text-yellow-300 relative">
                <Bell size={24} />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>
              {/* Orders */}
              <button
                onClick={() => setIsOrdersOpen(true)}
                className="flex items-center space-x-2 px-3 py-2 text-gray-200 hover:text-yellow-300 rounded-lg hover:bg-blue-800"
              >
                <Package size={20} />
                <span className="hidden sm:block">Orders ({orders.length})</span>
              </button>
              {/* Completed Orders */}
              <div className="relative">
                <button
                  onClick={() => setIsCompletedOrdersOpen(!isCompletedOrdersOpen)}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-200 hover:text-green-300 rounded-lg hover:bg-blue-800"
                >
                  <CheckCircle size={20} />
                  <span className="hidden sm:block">Completed ({completedOrders.length})</span>
                </button>
                {/* Completed Orders Dropdown */}
                {isCompletedOrdersOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto completed-orders-dropdown">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <CheckCircle className="mr-2 text-green-600" size={20} />
                        Completed Orders
                      </h3>
                    </div>
                    <div className="p-4">
                      {completedOrders.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <CheckCircle className="mx-auto mb-2 text-gray-300" size={32} />
                          <p className="text-sm">No completed orders yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {completedOrders.map((order) => (
                            <div
                              key={order.id}
                              className="bg-green-50 border border-green-200 rounded-lg p-3 hover:bg-green-100 transition-colors"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="text-xs font-medium text-green-800">
                                  Order #{order.id.split('-')[1]}
                                </div>
                                <div className="text-xs text-green-600 font-semibold">
                                  ${order.total.toFixed(2)}
                                </div>
                              </div>
                              <div className="text-xs text-gray-600 mb-1">
                                {order.products.length} item{order.products.length !== 1 ? 's' : ''}
                              </div>
                              <div className="text-xs text-gray-500">
                                {order.orderDate instanceof Date
                                  ? order.orderDate.toLocaleDateString()
                                  : new Date(order.orderDate).toLocaleDateString()
                                }
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {/* Cart */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-gray-200 hover:text-yellow-300"
              >
                <ShoppingCart size={24} />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-medium text-white">{currentUser?.name}</div>
                  <div className="text-xs text-blue-200">{currentUser?.email}</div>
                </div>
                <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center">
                  <User className="text-white" size={18} />
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-200 hover:text-red-400 rounded-lg hover:bg-blue-800"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      {/* Mobile Search */}
      <div className="md:hidden bg-blue-900 border-b px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300" size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-transparent bg-blue-800 text-white placeholder:text-gray-300"
          />
        </div>
      </div>

      {/* Sidebar and Product Grid at the same level */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters (sticky below header) */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-20 z-40">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden p-1 text-gray-500 hover:text-gray-700"
                >
                  <Filter size={20} />
                </button>
              </div>

              <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                {/* Categories */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Categories</h4>
                  <div className="space-y-2">
                    {categories.map(category => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`block w-full text-left px-3 py-2 rounded-md transition-colors ${
                          selectedCategory === category
                            ? 'bg-blue-900 text-white font-medium'
                            : 'text-gray-700 hover:bg-blue-900 hover:text-white'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Sort By</h4>
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="name">Name (A-Z)</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Rating</option>
                    <option value="reviews">Reviews</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min={0}
                      max={priceRange[1]}
                      value={priceRange[0]}
                      onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])}
                      className="w-20 px-2 py-1 border border-gray-300 rounded-md"
                    />
                    <span>-</span>
                    <input
                      type="number"
                      min={priceRange[0]}
                      max={2000}
                      value={priceRange[1]}
                      onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="w-20 px-2 py-1 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="lg:w-3/4">
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filteredProducts.length === 0 ? (
                <div className="col-span-full text-center text-gray-500 py-12">
                  No products found.
                </div>
              ) : (
                filteredProducts.map(product => (
                  <div key={product.id} className="bg-white rounded-lg shadow-md p-4 flex flex-col">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-48 object-cover rounded-md mb-4"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{product.name}</h3>
                      <div className="flex items-center mb-2">
                        <span className="text-black font-bold text-xl mr-2">₱{product.price.toFixed(2)}</span>
                        {product.originalPrice && (
                          <span className="text-gray-400 line-through mr-2">₱{product.originalPrice.toFixed(2)}</span>
                        )}
                        {product.discount && (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">-{product.discount}%</span>
                        )}
                      </div>
                      <p className="text-gray-700 text-sm mb-2">{product.description}</p>
                      <div className="flex items-center space-x-2 mb-2">
                        <Star className="text-yellow-400" size={16} />
                        <span className="text-sm font-medium text-gray-800">{product.rating}</span>
                        <span className="text-xs text-gray-500">({product.reviews} reviews)</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {product.tags.map(tag => (
                          <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        onClick={() => addToCart(product)}
                        disabled={!product.inStock}
                        className={`px-4 py-2 rounded-md font-medium transition-colors ${
                          product.inStock
                            ? 'bg-blue-900 text-white hover:bg-blue-950'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className={`p-2 rounded-full border ${
                          wishlist.includes(product.id)
                            ? 'bg-pink-100 text-pink-600 border-pink-300'
                            : 'text-gray-400 hover:text-pink-500 border-gray-200'
                        }`}
                        title={wishlist.includes(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      >
                        <Heart size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sale/Discount Products Section (below sidebar and product grid) */}
      {saleProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-pink-600 mb-2">Hot Deals & Discounts</h2>
            <p className="text-lg text-gray-600">Save more on our best-selling menu foods!</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {saleProducts.map(product => (
              <div key={product.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-2 border-pink-200">
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-semibold animate-bounce">
                    SALE
                  </div>
                  <div className="absolute top-4 right-4 bg-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse shadow-lg">
                    {product.discount ? `${product.discount}% OFF` : 'Discount'}
                  </div>
                </div>
                <div className="p-6">
                  <div className="text-sm text-gray-500 mb-2">{product.category}</div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{product.name}</h3>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">{product.description}</p>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl font-bold text-gray-800">₱{product.price.toFixed(2)}</span>
                    <span className="text-lg text-gray-500 line-through">₱{product.originalPrice?.toFixed(2)}</span>
                  </div>
                  <button
                    className="bg-gradient-to-r from-pink-500 to-yellow-400 text-white px-6 py-2 rounded-full font-semibold hover:from-yellow-400 hover:to-pink-500 transform hover:scale-110 transition-all duration-300 shadow-lg w-full"
                    onClick={() => addToCart(product)}
                    disabled={!canAvailDiscount(product)}
                  >
                    {canAvailDiscount(product) ? 'Add to Cart' : 'Discount Availed'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
            <button
              onClick={() => setIsCartOpen(false)}
              className="absolute top-3 right-3 p-2 text-gray-500 hover:text-gray-700"
            >
              <Trash2 size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4">Shopping Cart</h2>
            {cart.length === 0 ? (
              <div className="text-gray-500 text-center py-8">Your cart is empty.</div>
            ) : (
              <div>
                {cart.map(item => (
                  <div key={item.id} className="flex items-center justify-between mb-4">
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded" />
                    <div className="flex-1 ml-3">
                      <div className="font-medium text-gray-900">{item.name}</div>
                      <div className="text-sm text-gray-500">₱{item.price.toFixed(2)} x {item.quantity}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="px-2">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        <Plus size={16} />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 rounded-full bg-red-100 hover:bg-red-200 text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="font-bold text-lg text-right mt-4">Total: ₱{cartTotal.toFixed(2)}</div>
                <button
                  onClick={placeOrder}
                  disabled={isLoading}
                  className="w-full mt-6 px-4 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 transition-colors"
                >
                  {isLoading ? 'Placing Order...' : 'Place Order'}
                </button>
                <button
                  onClick={clearCart}
                  className="w-full mt-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-md font-medium hover:bg-gray-300 transition-colors"
                >
                  Clear Cart
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Orders Modal */}
      {isOrdersOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] relative overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Package className="text-white" size={28} />
                <h2 className="text-2xl font-bold text-white">Your Orders</h2>
              </div>
              <button
                onClick={() => setIsOrdersOpen(false)}
                className="p-2 text-white hover:text-gray-200 rounded-full hover:bg-white hover:bg-opacity-20 transition-all duration-200"
              >
                <Trash2 size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 max-h-[calc(90vh-80px)] overflow-y-auto">
              {orders.length === 0 ? (
                <div className="text-center py-16">
                  <Package className="mx-auto text-gray-300 mb-4" size={64} />
                  <h3 className="text-xl font-semibold text-gray-500 mb-2">No orders found</h3>
                  <p className="text-gray-400">Start shopping to see your orders here!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order, index) => (
                    <div
                      key={order.id}
                      className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 pb-4 border-b border-gray-100">
                        <div className="flex items-center space-x-3 mb-2 sm:mb-0">
                          <div className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-2 ${getStatusColor(order.status)}`}>
                            {getStatusIcon(order.status)}
                            <span>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Order ID</div>
                          <div className="text-sm font-mono text-gray-700">{order.id}</div>
                        </div>
                      </div>

                      {/* Order Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="flex items-center space-x-2">
                          <Clock className="text-blue-500" size={18} />
                          <div>
                            <div className="text-sm text-gray-500">Order Date</div>
                            <div className="text-sm font-medium text-gray-700">{order.orderDate.toLocaleDateString()}</div>
                          </div>
                        </div>
                        {order.estimatedDelivery && (
                          <div className="flex items-center space-x-2">
                            <Truck className="text-green-500" size={18} />
                            <div>
                              <div className="text-sm text-gray-500">Estimated Delivery</div>
                              <div className="text-sm font-medium text-gray-700">{order.estimatedDelivery.toLocaleDateString()}</div>
                            </div>
                          </div>
                        )}
                        {order.trackingNumber && (
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="text-purple-500" size={18} />
                            <div>
                              <div className="text-sm text-gray-500">Tracking Number</div>
                              <div className="text-sm font-medium text-gray-700 font-mono">{order.trackingNumber}</div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Products */}
                      <div className="mb-6">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <ShoppingCart className="mr-2 text-blue-600" size={20} />
                          Products ({order.products.length})
                        </h4>
                        <div className="space-y-3">
                          {order.products.map(prod => (
                            <div key={prod.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                              <div className="flex items-center space-x-3">
                                <img src={prod.image} alt={prod.name} className="w-12 h-12 object-cover rounded-lg shadow-sm" />
                                <div>
                                  <div className="font-medium text-gray-900">{prod.name}</div>
                                  <div className="text-sm text-gray-500">Quantity: {prod.quantity}</div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-blue-600">₱{prod.price.toFixed(2)}</div>
                                <div className="text-sm text-gray-500">per item</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Order Total */}
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-medium text-gray-700">Order Total</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl font-bold text-gray-900">${order.total.toFixed(2)}</div>
                          {/* Debug info */}
                          <div className="text-xs text-gray-500">Status: {order.status}</div>
                          {order.status?.toLowerCase() === 'delivered' && (
                            <button
                              onClick={() => receiveOrder(order.id)}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg"
                            >
                              <CheckCircle size={16} />
                              <span>Order Received</span>
                            </button>
                          )}
                          {order.status?.toLowerCase() === 'received' && (
                            <div className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium flex items-center space-x-2">
                              <CheckCircle size={16} />
                              <span>Order Confirmed</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;