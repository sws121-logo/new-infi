import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, doc, setDoc, deleteDoc, query, getDocs } from 'firebase/firestore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Star, Eye, Edit, Trash2, LogOut, Moon, Sun, Menu, X, PlusCircle, DollarSign, BedDouble, Calendar, Users, CheckCircle } from 'lucide-react';

// --- IMPORTANT: Firebase Configuration ---
// This configuration is a placeholder. You need to replace it with your own
// Firebase project's configuration. You can get this from the Firebase console.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Mock Data for Charts (in case of no bookings) ---
const initialSalesData = [
  { name: 'Jan', rooms: 0, halls: 0 },
  { name: 'Feb', rooms: 0, halls: 0 },
  { name: 'Mar', rooms: 0, halls: 0 },
  { name: 'Apr', rooms: 0, halls: 0 },
  { name: 'May', rooms: 0, halls: 0 },
  { name: 'Jun', rooms: 0, halls: 0 },
];
const initialRatingsData = [ { name: '1 Star', count: 0 }, { name: '2 Stars', count: 0 }, { name: '3 Stars', count: 0 }, { name: '4 Stars', count: 0 }, { name: '5 Stars', count: 0 }];

// --- Main App Component ---
export default function App() {
    const [page, setPage] = useState('home');
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if(currentUser) setPage('admin');
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const navigate = (path) => {
        setPage(path);
    }
    
    if (loading) {
        return <div className="h-screen w-full flex items-center justify-center bg-gray-900 text-white">Loading Hotel Infinity...</div>
    }

    if (user) {
        return <AdminPanel navigate={navigate} />
    }
    
    return (
        <div className="bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 min-h-screen font-sans">
            <Website navigate={navigate} page={page} />
        </div>
    );
}


// --- Website Components ---

function Website({ navigate, page }) {
    const [rooms, setRooms] = useState([]);
    const [halls, setHalls] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
    useEffect(() => {
        const unsubRooms = onSnapshot(collection(db, 'rooms'), (snapshot) => {
            setRooms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        const unsubHalls = onSnapshot(collection(db, 'halls'), (snapshot) => {
            setHalls(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        const unsubReviews = onSnapshot(collection(db, 'reviews'), (snapshot) => {
            setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        return () => {
            unsubRooms();
            unsubHalls();
            unsubReviews();
        };
    }, []);

    const renderPage = () => {
        switch (page) {
            case 'home':
                return <HomePage rooms={rooms} halls={halls} reviews={reviews} navigate={navigate} />;
            case 'rooms':
                return <RoomsPage rooms={rooms} />;
            case 'halls':
                return <HallsPage halls={halls} />;
            case 'reviews':
                 return <ReviewsPage reviews={reviews} />;
            case 'login':
                return <LoginPage navigate={navigate} />;
            default:
                return <HomePage rooms={rooms} halls={halls} reviews={reviews} navigate={navigate} />;
        }
    };

    return (
        <>
            <Navbar navigate={navigate} isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
            <main className={`transition-transform duration-300 ease-in-out ${isMenuOpen ? 'pt-40' : 'pt-20'}`}>
                {renderPage()}
            </main>
            <Footer navigate={navigate} />
        </>
    );
}

function Navbar({ navigate, isMenuOpen, setIsMenuOpen }) {
     const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);

    const toggleTheme = () => setIsDarkMode(!isDarkMode);

    const navLinks = [
        { name: 'Home', path: 'home' },
        { name: 'Rooms', path: 'rooms' },
        { name: 'Party Halls', path: 'halls' },
        { name: 'Reviews', path: 'reviews' },
    ];

    return (
        <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg fixed top-0 left-0 right-0 z-50 shadow-md">
            <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 cursor-pointer" onClick={() => navigate('home')}>
                    Hotel Infinity
                </div>
                <nav className="hidden md:flex items-center space-x-8">
                    {navLinks.map(link => (
                         <a key={link.path} onClick={() => navigate(link.path)} className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-pink-500 transition duration-300 font-medium text-lg cursor-pointer">{link.name}</a>
                    ))}
                </nav>
                <div className="flex items-center space-x-4">
                     <button onClick={toggleTheme} className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700">
                        {isDarkMode ? <Sun/> : <Moon/>}
                    </button>
                    <button onClick={() => navigate('login')} className="hidden md:block bg-purple-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-purple-700 transition duration-300">
                        Admin Login
                    </button>
                    <button className="md:hidden text-gray-600 dark:text-gray-300" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        {isMenuOpen ? <X size={28}/> : <Menu size={28}/>}
                    </button>
                </div>
            </div>
            {isMenuOpen && (
                 <div className="md:hidden bg-white dark:bg-gray-900">
                    <nav className="flex flex-col items-center space-y-4 py-4">
                         {navLinks.map(link => (
                             <a key={link.path} onClick={() => { navigate(link.path); setIsMenuOpen(false); }} className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-pink-500 transition duration-300 font-medium text-lg cursor-pointer">{link.name}</a>
                        ))}
                        <button onClick={() => {navigate('login'); setIsMenuOpen(false);}} className="bg-purple-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-purple-700 transition duration-300 w-3/4">
                            Admin Login
                        </button>
                    </nav>
                </div>
            )}
        </header>
    );
}

function HomePage({ rooms, halls, reviews, navigate }) {
    const heroRef = useRef(null);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!heroRef.current) return;
            const { clientX, clientY, currentTarget } = e;
            const { clientWidth, clientHeight } = currentTarget;
            const x = (clientX / clientWidth) * 20 - 10;
            const y = (clientY / clientHeight) * 20 - 10;
            heroRef.current.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${-y}deg) scale3d(1.05, 1.05, 1.05)`;
        };
        const handleMouseLeave = () => {
            if(heroRef.current) {
                heroRef.current.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)';
            }
        };

        const heroElement = heroRef.current;
        heroElement.addEventListener('mousemove', handleMouseMove);
        heroElement.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            heroElement.removeEventListener('mousemove', handleMouseMove);
            heroElement.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, []);

    return (
        <div className="space-y-24 pb-24">
            {/* Hero Section */}
            <section ref={heroRef} className="container mx-auto px-6 h-[70vh] flex items-center justify-center bg-gradient-to-br from-purple-200 via-pink-200 to-red-200 dark:from-purple-900 dark:via-pink-900 dark:to-red-900 rounded-3xl shadow-2xl transition-transform duration-300 ease-out" style={{ transformStyle: "preserve-3d" }}>
                <div className="text-center" style={{ transform: "translateZ(50px)" }}>
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-4 text-gray-900 dark:text-white">Welcome to Hotel Infinity</h1>
                    <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 mb-8">Experience luxury and comfort beyond imagination.</p>
                    <button onClick={() => navigate('rooms')} className="bg-white dark:bg-gray-800 text-purple-600 dark:text-pink-400 px-10 py-4 rounded-full font-bold text-lg shadow-lg hover:scale-105 transform transition duration-300">
                        Explore Rooms
                    </button>
                </div>
            </section>
            
            {/* Featured Rooms */}
            <section className="container mx-auto px-6">
                <h2 className="text-4xl font-bold text-center mb-12">Featured Rooms</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {rooms.slice(0, 3).map(room => <ItemCard key={room.id} item={room} type="room" />)}
                </div>
            </section>
            
            {/* Featured Halls */}
            <section className="container mx-auto px-6">
                 <h2 className="text-4xl font-bold text-center mb-12">Our Grand Halls</h2>
                <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
                    {halls.slice(0, 2).map(hall => <ItemCard key={hall.id} item={hall} type="hall" />)}
                </div>
            </section>
            
            {/* Testimonials */}
            <section className="container mx-auto px-6">
                 <h2 className="text-4xl font-bold text-center mb-12">What Our Guests Say</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {reviews.slice(0, 3).map(review => <ReviewCard key={review.id} review={review} />)}
                </div>
            </section>
        </div>
    );
}

function RoomsPage({ rooms }) {
    return (
        <div className="container mx-auto px-6 py-12">
            <h1 className="text-4xl font-bold text-center mb-12">Our Exquisite Rooms</h1>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                {rooms.map(room => <ItemCard key={room.id} item={room} type="room" />)}
            </div>
        </div>
    );
}

function HallsPage({ halls }) {
    return (
        <div className="container mx-auto px-6 py-12">
            <h1 className="text-4xl font-bold text-center mb-12">Versatile Party Halls</h1>
            <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-10">
                {halls.map(hall => <ItemCard key={hall.id} item={hall} type="hall" />)}
            </div>
        </div>
    );
}

function ReviewsPage({ reviews }) {
    return (
        <div className="container mx-auto px-6 py-12">
            <h1 className="text-4xl font-bold text-center mb-12">Guest Reviews</h1>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                {reviews.map(review => <ReviewCard key={review.id} review={review} />)}
            </div>
        </div>
    );
}

function ItemCard({ item, type }) {
    const [showBooking, setShowBooking] = useState(false);
    
    return (
         <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 group">
             <img src={item.imageUrl || `https://placehold.co/600x400/8B5CF6/FFFFFF?text=${item.name.replace(' ','+')}`} alt={item.name} className="w-full h-56 object-cover"/>
            <div className="p-6">
                <h3 className="text-2xl font-bold mb-2">{item.name}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{item.description}</p>
                 <div className="flex justify-between items-center mb-4">
                    <span className="text-xl font-bold text-purple-600 dark:text-pink-500">${item.price} / night</span>
                    <span className={`px-3 py-1 text-sm rounded-full ${item.ac ? 'bg-blue-200 text-blue-800' : 'bg-orange-200 text-orange-800'}`}>
                        {type === 'room' ? (item.ac ? 'AC' : 'Non-AC') : `Capacity: ${item.capacity}`}
                    </span>
                </div>
                <button onClick={() => setShowBooking(true)} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity duration-300">
                    Book Now
                </button>
            </div>
            {showBooking && <BookingModal item={item} onClose={() => setShowBooking(false)} />}
        </div>
    );
}

function ReviewCard({ review }) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col items-center text-center">
            <img src={review.imageUrl || `https://i.pravatar.cc/150?u=${review.name}`} alt={review.name} className="w-24 h-24 rounded-full mb-4 border-4 border-purple-400"/>
            <h4 className="text-xl font-bold mb-2">{review.name}</h4>
            <div className="flex mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className={i < review.rating ? "text-yellow-400 fill-current" : "text-gray-300"} />)}
            </div>
            <p className="text-gray-600 dark:text-gray-400">"{review.comment}"</p>
        </div>
    );
}

function BookingModal({ item, onClose }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [date, setDate] = useState('');
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    
    // This function simulates the Razorpay payment flow
    const handlePayment = async () => {
        if(!name || !email || !date) {
            alert("Please fill all fields.");
            return;
        }

        setPaymentProcessing(true);
        // In a real app, you would integrate Razorpay SDK here
        // For now, we simulate a successful payment after 2 seconds
        console.log("Initiating payment for", item.name, "amount", item.price);
        console.log("Customer Details:", { name, email, date });

        setTimeout(async () => {
            try {
                // Add booking to Firestore
                 await addDoc(collection(db, "bookings"), {
                    itemName: item.name,
                    price: item.price,
                    customerName: name,
                    customerEmail: email,
                    bookingDate: date,
                    bookedAt: new Date(),
                });
                setPaymentProcessing(false);
                setPaymentSuccess(true);
            } catch (e) {
                console.error("Error adding document: ", e);
                alert("Booking failed. Please try again.");
                setPaymentProcessing(false);
            }
        }, 2000);
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                    <X />
                </button>
                 {!paymentSuccess ? (
                    <>
                        <h2 className="text-2xl font-bold mb-4">Book: {item.name}</h2>
                         <div className="space-y-4">
                            <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700 border-2 border-transparent focus:border-purple-500 focus:outline-none"/>
                            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700 border-2 border-transparent focus:border-purple-500 focus:outline-none"/>
                            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700 border-2 border-transparent focus:border-purple-500 focus:outline-none"/>
                        </div>
                        <div className="text-center mt-6 text-2xl font-bold">
                            Total: ${item.price}
                        </div>
                         <button onClick={handlePayment} disabled={paymentProcessing} className="w-full mt-4 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition duration-300 disabled:bg-gray-400">
                             {paymentProcessing ? 'Processing...' : 'Proceed to Pay with Razorpay'}
                        </button>
                    </>
                ) : (
                    <div className="text-center">
                        <CheckCircle className="mx-auto text-green-500 w-20 h-20 mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
                        <p>Thank you, {name}. A confirmation email has been sent to {email}.</p>
                        <button onClick={onClose} className="w-full mt-6 bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition duration-300">
                            Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

function Footer({ navigate }) {
    return (
        <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
            <div className="container mx-auto px-6 py-8 text-center text-gray-600 dark:text-gray-400">
                <p>&copy; {new Date().getFullYear()} Hotel Infinity. All Rights Reserved.</p>
                <div className="mt-4 flex justify-center space-x-6">
                    <a onClick={() => navigate('home')} className="cursor-pointer hover:text-purple-600">Home</a>
                    <a onClick={() => navigate('rooms')} className="cursor-pointer hover:text-purple-600">Rooms</a>
                    <a onClick={() => navigate('halls')} className="cursor-pointer hover:text-purple-600">Halls</a>
                    <a onClick={() => navigate('reviews')} className="cursor-pointer hover:text-purple-600">Reviews</a>
                </div>
            </div>
        </footer>
    );
}


// --- Admin Panel Components ---

function AdminPanel({ navigate }) {
    const [adminPage, setAdminPage] = useState('dashboard');

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('home');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };
    
    const navItems = {
        'dashboard': { icon: <BarChart/>, label: 'Dashboard' },
        'rooms': { icon: <BedDouble/>, label: 'Manage Rooms' },
        'halls': { icon: <Users/>, label: 'Manage Halls' },
        'bookings': { icon: <Calendar/>, label: 'View Bookings' },
        'reviews': { icon: <Star/>, label: 'Manage Reviews' }
    };

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
            <aside className="w-64 bg-white dark:bg-gray-800 shadow-md flex flex-col">
                <div className="p-6 text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                    Admin Panel
                </div>
                <nav className="flex-1 px-4">
                    {Object.entries(navItems).map(([key, {icon, label}]) => (
                        <button key={key} onClick={() => setAdminPage(key)} 
                            className={`w-full flex items-center space-x-3 p-3 my-1 rounded-lg text-left font-medium transition-colors duration-200 ${adminPage === key ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-pink-400' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                            {icon}
                            <span>{label}</span>
                        </button>
                    ))}
                </nav>
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <button onClick={handleLogout} className="w-full flex items-center space-x-3 p-3 rounded-lg text-left font-medium transition-colors duration-200 hover:bg-red-100 dark:hover:bg-red-900 text-red-600">
                        <LogOut />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto">
                <AdminPageRenderer page={adminPage} />
            </main>
        </div>
    );
}

function AdminPageRenderer({ page }) {
    switch (page) {
        case 'dashboard':
            return <AdminDashboard />;
        case 'rooms':
            return <ManageItems type="room" />;
        case 'halls':
            return <ManageItems type="hall" />;
        case 'bookings':
            return <ViewBookings />;
        case 'reviews':
            return <ManageReviews />;
        default:
            return <AdminDashboard />;
    }
}

function AdminDashboard() {
    const [bookings, setBookings] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [salesData, setSalesData] = useState(initialSalesData);
    const [ratingsData, setRatingsData] = useState(initialRatingsData);

    useEffect(() => {
        const fetchBookings = async () => {
            const bookingSnapshot = await getDocs(collection(db, "bookings"));
            const bookingList = bookingSnapshot.docs.map(doc => doc.data());
            setBookings(bookingList);
            processChartData(bookingList);
        };
        
        const fetchReviews = async () => {
            const reviewSnapshot = await getDocs(collection(db, "reviews"));
            const reviewList = reviewSnapshot.docs.map(doc => doc.data());
            setReviews(reviewList);
            processRatingsData(reviewList);
        };
        
        fetchBookings();
        fetchReviews();
    }, []);

    const processChartData = (bookingList) => {
        const monthlySales = initialSalesData.map(month => ({...month}));
        bookingList.forEach(booking => {
            const monthIndex = new Date(booking.bookedAt.seconds * 1000).getMonth();
             const type = booking.itemName.toLowerCase().includes('hall') ? 'halls' : 'rooms';
             if (monthIndex < monthlySales.length) {
                monthlySales[monthIndex][type] += booking.price;
            }
        });
        setSalesData(monthlySales);
    };
    
     const processRatingsData = (reviewList) => {
        const ratingsCount = [0,0,0,0,0]; // 1 to 5 stars
        reviewList.forEach(review => {
            if(review.rating >= 1 && review.rating <= 5) {
                ratingsCount[review.rating - 1]++;
            }
        });
        setRatingsData([
            { name: '1 Star', count: ratingsCount[0] },
            { name: '2 Stars', count: ratingsCount[1] },
            { name: '3 Stars', count: ratingsCount[2] },
            { name: '4 Stars', count: ratingsCount[3] },
            { name: '5 Stars', count: ratingsCount[4] },
        ]);
    };

    const totalRevenue = bookings.reduce((sum, b) => sum + b.price, 0);
    const totalBookings = bookings.length;
    const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 'N/A';

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <DashboardCard title="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} icon={<DollarSign />} />
                <DashboardCard title="Total Bookings" value={totalBookings} icon={<Calendar />} />
                <DashboardCard title="Total Reviews" value={reviews.length} icon={<Star />} />
                <DashboardCard title="Average Rating" value={avgRating} icon={<CheckCircle />} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4">Monthly Sales</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={salesData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="rooms" stroke="#8884d8" activeDot={{ r: 8 }} />
                            <Line type="monotone" dataKey="halls" stroke="#82ca9d" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4">Customer Ratings</h2>
                    <ResponsiveContainer width="100%" height={300}>
                         <BarChart data={ratingsData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#8884d8" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}

function DashboardCard({title, value, icon}) {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex items-center space-x-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-pink-400 rounded-full">
                {icon}
            </div>
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                <p className="text-2xl font-bold">{value}</p>
            </div>
        </div>
    );
}

function ManageItems({ type }) {
    const [items, setItems] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const collectionName = type === 'room' ? 'rooms' : 'halls';

    useEffect(() => {
        const unsub = onSnapshot(collection(db, collectionName), (snapshot) => {
            setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsub();
    }, [collectionName]);

    const handleEdit = (item) => {
        setCurrentItem(item);
        setIsModalOpen(true);
    };

    const handleAddNew = () => {
        setCurrentItem(null);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            await deleteDoc(doc(db, collectionName, id));
        }
    };
    
    const handleSave = async (itemData) => {
        if (currentItem) {
            await setDoc(doc(db, collectionName, currentItem.id), itemData);
        } else {
            await addDoc(collection(db, collectionName), itemData);
        }
        setIsModalOpen(false);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold capitalize">Manage {type}s</h1>
                <button onClick={handleAddNew} className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-purple-700">
                    <PlusCircle />
                    <span>Add New {type}</span>
                </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="p-4 font-semibold">Name</th>
                            <th className="p-4 font-semibold">Price</th>
                            {type === 'room' ? <th className="p-4 font-semibold">AC</th> : <th className="p-4 font-semibold">Capacity</th>}
                            <th className="p-4 font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id} className="border-b dark:border-gray-700">
                                <td className="p-4">{item.name}</td>
                                <td className="p-4">${item.price}</td>
                                {type === 'room' ? <td className="p-4">{item.ac ? 'Yes' : 'No'}</td> : <td className="p-4">{item.capacity}</td>}
                                <td className="p-4 flex space-x-2">
                                    <button onClick={() => handleEdit(item)} className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-gray-700 rounded-full"><Edit /></button>
                                    <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-gray-700 rounded-full"><Trash2 /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && <ItemFormModal type={type} item={currentItem} onSave={handleSave} onClose={() => setIsModalOpen(false)} />}
        </div>
    );
}

function ItemFormModal({ type, item, onSave, onClose }) {
    const [formData, setFormData] = useState(
        item || {
            name: '',
            description: '',
            price: 0,
            imageUrl: '',
            ...(type === 'room' ? { ac: false } : { capacity: 0 }),
        }
    );

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : (name === 'price' || name === 'capacity' ? Number(value) : value),
        }));
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-lg w-full">
                <h2 className="text-2xl font-bold mb-6 capitalize">{item ? 'Edit' : 'Add'} {type}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700"/>
                     <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700 h-24"/>
                     <input name="price" type="number" value={formData.price} onChange={handleChange} placeholder="Price" className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700"/>
                    <input name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="Image URL" className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700"/>
                     {type === 'room' ? (
                        <div className="flex items-center space-x-2"><input name="ac" type="checkbox" checked={formData.ac} onChange={handleChange} /><label>AC</label></div>
                    ) : (
                         <input name="capacity" type="number" value={formData.capacity} onChange={handleChange} placeholder="Capacity" className="w-full p-3 rounded-lg bg-gray-100 dark:bg-gray-700"/>
                    )}
                    <div className="flex justify-end space-x-4 pt-4">
                        <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-6 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function ViewBookings() {
    const [bookings, setBookings] = useState([]);

    useEffect(() => {
        const unsub = onSnapshot(query(collection(db, 'bookings')), (snapshot) => {
            setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsub();
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">All Bookings</h1>
             <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="p-4 font-semibold">Item Name</th>
                            <th className="p-4 font-semibold">Customer</th>
                            <th className="p-4 font-semibold">Email</th>
                            <th className="p-4 font-semibold">Booking Date</th>
                            <th className="p-4 font-semibold">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.id} className="border-b dark:border-gray-700">
                                <td className="p-4">{booking.itemName}</td>
                                <td className="p-4">{booking.customerName}</td>
                                <td className="p-4">{booking.customerEmail}</td>
                                <td className="p-4">{booking.bookingDate}</td>
                                <td className="p-4">${booking.price}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function ManageReviews() {
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        const unsub = onSnapshot(collection(db, 'reviews'), (snapshot) => {
            setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsub();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this review?')) {
            await deleteDoc(doc(db, 'reviews', id));
        }
    };
    
    // In a real app, you would add functionality to approve/hide reviews
    // and maybe an add review form for testing purposes.
    // For now, we only allow deletion.
    
    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Manage Reviews</h1>
             <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                    {reviews.map(review => (
                        <div key={review.id} className="border dark:border-gray-700 rounded-lg p-4 relative">
                            <h4 className="font-bold">{review.name}</h4>
                             <div className="flex my-1">
                                {[...Array(5)].map((_, i) => <Star key={i} size={16} className={i < review.rating ? "text-yellow-400 fill-current" : "text-gray-300"} />)}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{review.comment}"</p>
                            <button onClick={() => handleDelete(review.id)} className="absolute top-2 right-2 p-1 text-red-500 hover:bg-red-100 rounded-full">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function LoginPage({ navigate }) {
    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isRegistering) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
            navigate('admin'); // Will be handled by onAuthStateChanged
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[80vh] bg-gray-100 dark:bg-gray-900">
            <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
                <h1 className="text-3xl font-bold text-center">{isRegistering ? 'Admin Register' : 'Admin Login'}</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="w-full px-4 py-2 text-lg border-2 rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="w-full px-4 py-2 text-lg border-2 rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button type="submit" className="w-full px-4 py-3 font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500">
                        {isRegistering ? 'Register' : 'Login'}
                    </button>
                </form>
                <p className="text-center">
                    {isRegistering ? 'Already have an account? ' : "Don't have an account? "}
                    <button onClick={() => setIsRegistering(!isRegistering)} className="font-medium text-purple-600 hover:underline dark:text-pink-500">
                        {isRegistering ? 'Login' : 'Register'}
                    </button>
                </p>
            </div>
        </div>
    );
}

