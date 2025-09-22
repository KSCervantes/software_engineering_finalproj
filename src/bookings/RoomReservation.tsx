import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFirestore, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { getAuth, signOut } from 'firebase/auth';
import app from '../firebaseConfig';

// Dummy data for room types and add-ons (copy or import from HomePage if needed)
const roomTypes = [
  {
    name: 'Standard',
    price: 129,
    description: 'Comfortable room with essential amenities',
    size: '300 sq ft',
    capacity: '2 guests',
    beds: '1 Queen Bed',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
    amenities: ['Free WiFi', 'TV', 'Air Conditioning', 'Mini Fridge'],
    features: ['Daily Housekeeping', 'Complimentary Water']
  },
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
interface Reservation {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomType: string;
  specialRequests: string;
}

const RoomReservation: React.FC = () => {
  // Default profile image
  const defaultProfileImg = 'https://ui-avatars.com/api/?name=Guest&background=0D8ABC&color=fff';
  const [profileImg, setProfileImg] = useState<string>(defaultProfileImg);
  const [reservation, setReservation] = useState<Reservation>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    checkIn: '',
    checkOut: '',
    adults: 1,
    children: 0,
    roomType: 'Standard',
    specialRequests: '',
  });
  const [nightCount, setNightCount] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [recentReservations, setRecentReservations] = useState<any[]>([]);
  const [bookingStats, setBookingStats] = useState({ total: 0, nights: 0 });
  const [sidebarView, setSidebarView] = useState<'home' | 'reservations' | 'profile' | 'logout'>('home');
  const navigate = useNavigate();
  // Store user info for profile
  const [userInfo, setUserInfo] = useState<{ firstName: string; lastName: string; email: string; phone: string }>({ firstName: '', lastName: '', email: '', phone: '' });

  useEffect(() => {
    // Check authentication status
    const auth = getAuth(app);
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        navigate('/login'); // Redirect to login if not authenticated
      } else {
        setLoading(false);
        // Debug log for photoURL
        console.log('Firebase Auth user:', user);
        console.log('photoURL:', user.photoURL);
        // Fetch recent reservations and stats for dashboard
        const db = getFirestore(app);
        const reservationsRef = collection(db, 'reservations');
        try {
          const q = query(reservationsRef, where('email', '==', user.email));
          const snapshot = await getDocs(q);
          let reservations = snapshot.docs.map(doc => doc.data());
          if (!Array.isArray(reservations)) reservations = [];
          // Sort by createdAt desc
          reservations.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setRecentReservations(reservations); // All reservations for My Reservations
          // Stats
          const total = reservations.length;
          const nights = reservations.reduce((acc, r) => {
            const checkIn = new Date(r.checkIn);
            const checkOut = new Date(r.checkOut);
            const diff = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
            return acc + (diff > 0 ? diff : 0);
          }, 0);
          setBookingStats({ total, nights });
          // Sync profile info with latest reservation or Google sign-in
          if (reservations.length > 0) {
            const latest = reservations[0];
            setUserInfo({
              firstName: latest.firstName || '',
              lastName: latest.lastName || '',
              email: latest.email || user.email || '',
              phone: latest.phone || '',
            });
          } else {
            setUserInfo({
              firstName: user.displayName?.split(' ')[0] || '',
              lastName: user.displayName?.split(' ')[1] || '',
              email: user.email || '',
              phone: '',
            });
          }
          // Set profile image: use Google photoURL if available, else default
          if (user.photoURL && typeof user.photoURL === 'string' && user.photoURL.trim() !== '') {
            setProfileImg(user.photoURL);
          } else {
            setProfileImg(defaultProfileImg);
          }
        } catch (err) {
          setRecentReservations([]);
          setBookingStats({ total: 0, nights: 0 });
          setUserInfo({ firstName: '', lastName: '', email: user?.email || '', phone: '' });
          setProfileImg(defaultProfileImg);
        }
      }
    });
    return () => unsubscribe();
  }, [navigate]);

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    const { name, value, type } = target;
    setReservation(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (target as HTMLInputElement).checked : (name === 'adults' || name === 'children' ? parseInt(value, 10) : value),
    }));
  };

  const selectedRoom = roomTypes.find(r => r.name === reservation.roomType) || roomTypes[0];
  const roomCost = selectedRoom.price * nightCount;
  const subtotal = roomCost;
  const taxes = subtotal * 0.12;
  const total = subtotal + taxes;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      reservation.firstName && reservation.lastName && reservation.email && reservation.phone &&
      reservation.checkIn && reservation.checkOut && reservation.adults > 0 && nightCount > 0
    ) {
      try {
        const db = getFirestore(app);
        await addDoc(collection(db, 'reservations'), {
          ...reservation,
          createdAt: new Date().toISOString(),
        });
        setMessage('Reservation submitted! We will contact you soon.');
        setTimeout(() => setMessage(''), 4000);
        setReservation({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          checkIn: '',
          checkOut: '',
          adults: 1,
          children: 0,
          roomType: 'Standard',
          specialRequests: '',
        });
        // Refetch reservations to update My Reservations and Profile
        const auth = getAuth(app);
        const user = auth.currentUser;
        if (user) {
          const reservationsRef = collection(db, 'reservations');
          const q = query(reservationsRef, where('email', '==', user.email));
          const snapshot = await getDocs(q);
          let reservations = snapshot.docs.map(doc => doc.data());
          if (!Array.isArray(reservations)) reservations = [];
          reservations.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setRecentReservations(reservations);
          if (reservations.length > 0) {
            const latest = reservations[0];
            setUserInfo({
              firstName: latest.firstName || '',
              lastName: latest.lastName || '',
              email: latest.email || user.email || '',
              phone: latest.phone || '',
            });
          }
        }
      } catch (error) {
        setMessage('Error submitting reservation. Please try again.');
      }
    } else {
      setMessage('Please fill in all required fields.');
    }
  };

  // Logout handler
  const handleLogout = async () => {
    const auth = getAuth(app);
    await signOut(auth);
    // Clear all local and session storage
    localStorage.clear();
    sessionStorage.clear();
    navigate('/');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Checking authentication...</div>;
  }

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
        <aside className="w-72 bg-transparent text-white flex flex-col py-10 px-7 rounded-xl shadow-xl mr-8 mt-8 mb-8 h-fit sticky top-8">
          <h2 className="text-3xl font-extrabold mb-10 text-center tracking-tight text-gray-900">Booking Dashboard</h2>
          <nav className="flex flex-col gap-3">
            <button
              className={`text-gray-800 text-left px-5 py-3 rounded-lg font-semibold transition-all duration-150 ${sidebarView === 'home' ? 'bg-blue-900 shadow-lg' : 'hover:bg-white hover:shadow'} focus:outline-none`}
              onClick={() => setSidebarView('home')}
            >
              Home
            </button>
            <button
              className={`text-gray-800 text-left px-5 py-3 rounded-lg font-semibold transition-all duration-150 ${sidebarView === 'reservations' ? 'bg-blue-900 shadow-lg' : 'hover:bg-white hover:shadow'} focus:outline-none`}
              onClick={() => setSidebarView('reservations')}
            >
              My Reservations
            </button>
            <button
              className={`text-gray-800 text-left px-5 py-3 rounded-lg font-semibold transition-all duration-150 ${sidebarView === 'profile' ? 'bg-blue-900 shadow-lg' : 'hover:bg-white hover:shadow'} focus:outline-none`}
              onClick={() => setSidebarView('profile')}
            >
              Profile
            </button>
            <button
              className="text-left px-5 py-3 rounded-lg bg-red-600 hover:bg-red-700 font-bold mt-10 transition-all duration-150 focus:outline-none shadow"
              onClick={() => { setSidebarView('logout'); handleLogout(); }}
            >
              Logout
            </button>
          </nav>
          {/* Booking Stats */}
          <div className="mt-12 bg-blue-950 rounded-xl p-5 text-center shadow">
            <div className="text-lg font-bold mb-3 tracking-wide">Booking Stats</div>
            <div className="flex flex-col gap-2 text-base">
              <div>Total Reservations: <span className="font-extrabold">{bookingStats.total}</span></div>
              <div>Total Nights Booked: <span className="font-extrabold">{bookingStats.nights}</span></div>
            </div>
          </div>
        </aside>
      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-start py-12 px-4">
        <div className="w-full max-w-2xl">
          {/* Render content based on sidebarView */}
          {sidebarView === 'home' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Room Reservation</h2>
              </div>
              {/* Recent Reservations Panel removed. My Reservations only in sidebarView === 'reservations' */}
              {/* Room Details Preview */}
              <div className="bg-white rounded-lg shadow p-6 mb-6 flex flex-col md:flex-row gap-6 items-center">
                <img src={selectedRoom.image} alt={selectedRoom.name} className="w-64 h-40 object-cover rounded-lg shadow-md mb-4 md:mb-0" />
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-2">{selectedRoom.name} Room</h3>
                  <div className="text-lg text-gray-900 font-semibold mb-2">${selectedRoom.price} / night</div>
                  <div className="mb-2 text-white italic">{selectedRoom.description}</div>
                  <div className="mb-2 text-sm text-gray-600">Size: {selectedRoom.size} | Capacity: {selectedRoom.capacity} | Beds: {selectedRoom.beds}</div>
                  <div className="mb-2">
                    <span className="font-semibold">Amenities:</span> {selectedRoom.amenities?.join(', ')}
                  </div>
                  <div className="mb-2">
                    <span className="font-semibold">Features:</span> {selectedRoom.features?.join(', ')}
                  </div>
                </div>
              </div>
              {/* Reservation Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Guest Details */}
                <div className="bg-gray-100 rounded p-4 mb-2">
                  <h3 className="text-xl font-semibold mb-2">Guest Details</h3>
                  <div className="space-y-2">
                    <input type="text" name="firstName" value={reservation.firstName} onChange={handleChange} placeholder="First Name" required className="w-full border rounded px-3 py-2" />
                    <input type="text" name="lastName" value={reservation.lastName} onChange={handleChange} placeholder="Last Name" required className="w-full border rounded px-3 py-2" />
                    <input type="email" name="email" value={reservation.email} onChange={handleChange} placeholder="E-mail" required className="w-full border rounded px-3 py-2" />
                    <input type="tel" name="phone" value={reservation.phone} onChange={handleChange} placeholder="Phone" required className="w-full border rounded px-3 py-2" />
                  </div>
                </div>
                {/* Reservation Details */}
                <div className="bg-gray-100 rounded p-4 mb-2">
                  <h3 className="text-xl font-semibold mb-2">Reservation Details</h3>
                  <div className="flex gap-4 mb-2">
                    <div className="flex-1">
                      <label className="block text-sm font-medium mb-1">Check-in Date</label>
                      <input type="date" name="checkIn" value={reservation.checkIn} onChange={handleChange} min={new Date().toISOString().split('T')[0]} required className="w-full border rounded px-3 py-2" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium mb-1">Check-out Date</label>
                      <input type="date" name="checkOut" value={reservation.checkOut} onChange={handleChange} min={reservation.checkIn || new Date().toISOString().split('T')[0]} required className="w-full border rounded px-3 py-2" />
                    </div>
                  </div>
                  <div className="flex gap-4 mb-2">
                    <div className="flex-1">
                      <label className="block text-sm font-medium mb-1">Number of Adults</label>
                      <select name="adults" value={reservation.adults} onChange={handleChange} className="w-full border rounded px-3 py-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium mb-1">Number of Children</label>
                      <select name="children" value={reservation.children} onChange={handleChange} className="w-full border rounded px-3 py-2">
                        {[0, 1, 2, 3, 4, 5].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Room Preference</label>
                    <div className="flex flex-wrap gap-4">
                      {roomTypes.map(room => (
                        <label key={room.name} className="flex items-center gap-1 text-sm">
                          <input type="radio" name="roomType" value={room.name} checked={reservation.roomType === room.name} onChange={handleChange} className="hidden" />
                          <div className={`cursor-pointer border rounded-lg p-3 flex-1 text-center transition ${reservation.roomType === room.name ? 'bg-blue-600 text-white' : 'hover:bg-blue-500'}`}>
                            {room.name} (${room.price})
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Comments</label>
                    <textarea name="specialRequests" value={reservation.specialRequests} onChange={handleChange} rows={2} className="w-full border rounded px-3 py-2" placeholder="Any requests?" />
                  </div>
                </div>
                {/* Summary */}
                {nightCount > 0 && (
                  <div className="bg-gray-100 rounded p-4 text-sm">
                    <div className="flex justify-between"><span>{selectedRoom.name} × {nightCount} night{nightCount !== 1 ? 's' : ''}</span><span>${roomCost.toFixed(2)}</span></div>
                    <div className="flex justify-between mt-2"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Taxes (12%)</span><span>${taxes.toFixed(2)}</span></div>
                    <div className="flex justify-between font-bold border-t pt-2 mt-2"><span>Total</span><span>${total.toFixed(2)}</span></div>
                  </div>
                )}
                <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded font-semibold hover:bg-white transition">Make Reservation</button>
              </form>
              {message && <div className="mt-4 text-center text-blue-700">{message}</div>}
            </>
          )}
          {sidebarView === 'reservations' && (
            <>
              <h2 className="text-3xl font-bold mb-6">My Reservations</h2>
              {(Array.isArray(recentReservations) && recentReservations.length === 0) ? (
                <div className="bg-white rounded p-4 shadow text-gray-500">No reservations found.</div>
              ) : (
                <div className="grid gap-6">
                  {Array.isArray(recentReservations) && recentReservations.map((r, idx) => {
                    const roomInfo = roomTypes.find(rt => rt.name === r.roomType) || roomTypes[0];
                    return (
                      <div key={idx} className="bg-white rounded-lg shadow p-6 flex flex-col md:flex-row gap-6 items-center">
                        <img src={roomInfo.image} alt={roomInfo.name} className="w-48 h-32 object-cover rounded-lg shadow-md mb-4 md:mb-0" />
                        <div className="flex-1">
                          <div className="font-bold text-xl mb-1">{roomInfo.name} Room</div>
                          <div className="text-gray-900 font-semibold mb-1">${roomInfo.price} / night</div>
                          <div className="mb-1 text-white italic">{roomInfo.description}</div>
                          <div className="mb-1 text-sm text-gray-600">Size: {roomInfo.size} | Capacity: {roomInfo.capacity} | Beds: {roomInfo.beds}</div>
                          <div className="mb-1"><span className="font-semibold">Amenities:</span> {roomInfo.amenities?.join(', ')}</div>
                          <div className="mb-1"><span className="font-semibold">Features:</span> {roomInfo.features?.join(', ')}</div>
                          <div className="mt-2 text-sm text-gray-800">Reservation Dates: <span className="font-semibold">{r.checkIn} to {r.checkOut}</span></div>
                          <div className="mt-1 text-sm">Guests: {r.adults} Adult{r.adults > 1 ? 's' : ''}{r.children > 0 ? `, ${r.children} Child${r.children > 1 ? 'ren' : ''}` : ''}</div>
                          <div className="mt-1 text-sm">Email: {r.email}</div>
                          <div className="mt-1 text-sm">Special Requests: {r.specialRequests || 'None'}</div>
                          <div className="text-xs text-gray-500 mt-2">Booked: {r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
          {sidebarView === 'profile' && (
            <>
              <h2 className="text-3xl font-bold mb-6">Profile</h2>
              <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
                <img src={profileImg} alt="Profile" className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-gray-900" />
                <div className="mb-4 text-xl font-bold">{userInfo.firstName} {userInfo.lastName}</div>
                <div className="mb-2 text-white"><span className="font-semibold">Email:</span> {userInfo.email}</div>
                <div className="mb-2 text-white"><span className="font-semibold">Phone:</span> {userInfo.phone}</div>
                <div className="w-full mt-6">
                  <h3 className="text-lg font-semibold mb-2 text-gray-900">Guest Details</h3>
                  <div className="bg-gray-100 rounded p-4">
                    <div className="mb-2"><span className="font-semibold">Name:</span> {userInfo.firstName} {userInfo.lastName}</div>
                    <div className="mb-2"><span className="font-semibold">Email:</span> {userInfo.email}</div>
                    <div className="mb-2"><span className="font-semibold">Phone:</span> {userInfo.phone}</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default RoomReservation;