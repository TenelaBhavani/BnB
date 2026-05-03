# 🚀 Quick Start Guide - Testing the New Features

## ⚡ 5-Minute Setup

### Prerequisites
- Node.js 16+ installed
- MongoDB running locally or cloud connection configured
- Stripe test account (optional, for payment testing)

---

## Step 1: Install Dependencies (if needed)
```bash
cd heritage-stay-bookings
npm install

cd backend
npm install
```

---

## Step 2: Configure Environment Variables

### Backend (.env)
```bash
cd backend
# Create .env file
MONGODB_URI=mongodb://localhost:27017/heritage-stay
STRIPE_SECRET_KEY=sk_test_YOUR_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
FRONTEND_URL=http://localhost:5173
EMAIL_FROM=noreply@heritagestay.com
```

### Frontend (.env)
```bash
cd ..
# Create .env file (if not exists)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
VITE_API_URL=http://localhost:3001
```

---

## Step 3: Seed the Database

```bash
cd backend
npm run seed
```

**Expected Output:**
```
✓ Connected to MongoDB
✓ Cleared existing properties, rooms, and demo user
✓ Created demo user (owner)
✓ Created 3 properties
✓ Created 10 room types
✅ Database seeding completed successfully!
```

**Seeded Data:**
- 1 Admin User: `heritage_admin` (password: `Demo@123456`)
- 3 Properties with 12 images each
- 10 Room Types with Unsplash images:
  - Budget Comfort: ₹8,500/night
  - Deluxe Single: ₹11,500/night
  - Deluxe Double: ₹14,500/night
  - Deluxe Twin: ₹13,500/night
  - Deluxe Half Board: ₹16,500/night
  - Premium Suite: ₹28,000/night
  - Royal Palace: ₹35,000/night
  - Family Room: ₹19,500/night
  - Adjoining Rooms: ₹24,500/night
  - Garden Villa: ₹32,000/night

---

## Step 4: Start Backend Server

```bash
cd backend
npm run dev
```

**Expected Output:**
```
Server running on port 3001
Connected to MongoDB
```

---

## Step 5: Start Frontend (in new terminal)

```bash
# From root directory
npm run dev
```

**Expected Output:**
```
VITE v5.x.x
➜  Local:   http://localhost:5173/
➜  Press h to show help
```

---

## Step 6: Access the Application

```
http://localhost:5173
```

---

## 🧪 Testing the Booking Flow

### Test Scenario 1: Browse Rooms

1. Go to home page
2. Click on "Book Now" button on hero section
3. Select a property from the BookingWidget
4. Select check-in date (any future date)
5. Select check-out date (2-3 days later)
6. Select number of guests (1-8)
7. Click "Search Availability" or "Book Now"

**Expected Result:**
- You should see 10 rooms displayed with:
  - Room image with price badge
  - Room name and meal plan
  - Availability status (green = available)
  - "More Info" button to expand details
  - Room features and amenities
  - Price breakdown (base + tax)
  - Add/remove room buttons

### Test Scenario 2: Select Room and Calculate Price

1. From the Booking page, click on a room
2. Expand the room details to see:
   - **Room Description**: Detailed information about the room
   - **Features**: Key features listed (e.g., "King-Size Bed", "Free Wi-Fi")
   - **Amenities**: Color-coded tags with room amenities
3. Click the "+" button to add room to booking
4. Price breakdown should show:
   - Base Price: ₹X,XXX per night
   - Nights: X nights
   - Subtotal: ₹X,XXX
   - Tax (18%): ₹X,XXX
   - **Total: ₹X,XXX**

**Expected Result:**
- Price calculation is correct
- Tax is calculated as 18% of base price
- Multiple rooms can be selected
- Total updates when rooms are added/removed

### Test Scenario 3: Complete Booking Without Payment

1. Select 1-2 rooms using the "+" button
2. Scroll to bottom and review your selected rooms
3. Click "Review & Pay" button
4. Enter guest information:
   - Full Name
   - Email
   - Phone Number
5. Click "Proceed to Payment" (or similar)

**Expected Result:**
- Form validates inputs
- Navigation to payment step
- Stripe Payment Element loads

### Test Scenario 4: Test Payment (Optional - with Stripe)

**Requires**: Stripe test API keys configured

#### Successful Payment Test

1. Use test card: `4242 4242 4242 4242`
2. Expiry: Any future date (e.g., 12/25)
3. CVC: Any 3 digits (e.g., 123)
4. Name: John Doe
5. Click "Pay Now"

**Expected Result:**
- Payment processes successfully
- Booking status changes to "confirmed"
- Confirmation page displays with booking reference
- Check email for payment confirmation (if configured)

#### Failed Payment Test

1. Use test card: `4000 0000 0000 0002`
2. Other details same as above
3. Click "Pay Now"

**Expected Result:**
- Error message: "Your payment was declined"
- "Try Again" button appears
- Booking remains in "pending" status
- Can retry payment

#### 3D Secure Test

1. Use test card: `4000 0025 0000 3010`
2. Other details same as above
3. Click "Pay Now"

**Expected Result:**
- Redirected to authentication page
- Complete 3D Secure verification
- Payment succeeds or fails based on verification

---

## 📊 Database Verification

To verify the database has been seeded correctly:

### Using MongoDB Compass

1. Connect to `mongodb://localhost:27017/heritage-stay`
2. Check collections:
   - **users**: Should have 1 document (heritage_admin)
   - **properties**: Should have 3 documents (Heritage Manor, Mountain Retreat, Lakeside Palace)
   - **roomtypes**: Should have 10 documents with new fields

### Using MongoDB CLI

```bash
mongosh

# In mongosh shell:
use heritage-stay

# Check seeded data:
db.users.find().pretty()
db.properties.find().pretty()
db.roomtypes.find().pretty()

# Count documents:
db.roomtypes.countDocuments()  # Should show: 10
db.properties.countDocuments() # Should show: 3
```

---

## 🔍 API Endpoints to Test

### Using Postman or cURL

#### Get All Room Types
```
GET http://localhost:3001/api/roomtypes
```

**Response**: Array of 10 rooms with all fields including images, features, roomDescription

#### Check Room Availability
```
GET http://localhost:3001/api/bookings/availability/PROPERTY_ID?checkIn=2024-05-01&checkOut=2024-05-03
```

**Response**: Array of available rooms with availability status and pricing

#### Create Booking
```
POST http://localhost:3001/api/bookings
Headers: Content-Type: application/json

{
  "propertyId": "PROPERTY_ID",
  "roomTypeId": "ROOM_ID",
  "roomCount": 1,
  "checkIn": "2024-05-01",
  "checkOut": "2024-05-03",
  "guests": 2,
  "guestName": "John Doe",
  "guestEmail": "john@example.com",
  "guestPhone": "+1234567890",
  "totalPrice": 29700,
  "paymentMethod": "card"
}
```

#### Create Payment Intent
```
POST http://localhost:3001/api/payments/create-intent
Headers: 
  - Content-Type: application/json
  - Authorization: Bearer YOUR_TOKEN

{
  "bookingId": "BOOKING_ID",
  "totalPrice": 29700,
  "guestEmail": "john@example.com",
  "currency": "usd"
}
```

---

## 🐛 Troubleshooting

### Problem: "Connected to MongoDB" error
**Solution**: Ensure MongoDB is running
```bash
# Start MongoDB
mongod

# Or if using Docker:
docker run -d -p 27017:27017 mongo
```

### Problem: Port 3001 already in use
**Solution**: Kill the process or use a different port
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID PORT_ID /F

# Mac/Linux
lsof -ti:3001 | xargs kill -9
```

### Problem: Rooms not showing on Booking page
**Solution**: Check browser console for errors
1. Open DevTools (F12)
2. Check Console tab for error messages
3. Check Network tab for API call failures
4. Verify MONGODB_URI in backend .env

### Problem: Stripe payment not working
**Solution**: Verify Stripe keys
1. Check `.env` file has correct STRIPE_PUBLISHABLE_KEY
2. Check backend has correct STRIPE_SECRET_KEY
3. Ensure keys are for test mode (prefix: `sk_test_` and `pk_test_`)
4. Check browser console for Stripe errors

### Problem: Rooms have no images
**Solution**: Check Unsplash URLs
1. Verify image URLs are accessible
2. Check browser console for 404 errors
3. Unsplash URL format: `https://images.unsplash.com/photo-XXXXX?w=800&h=600&fit=crop`
4. If blocked, update to different Unsplash URLs

---

## 📈 Performance Monitoring

### Check Load Times

**Room List Load**:
1. Open DevTools (F12)
2. Go to Network tab
3. Reload page
4. Check `/api/roomtypes` request time

**Image Load**:
1. Check Network tab for image requests
2. Should be < 2 seconds per image

---

## ✅ Verification Checklist

- [ ] Backend server starts without errors
- [ ] Frontend app loads at http://localhost:5173
- [ ] Booking page shows 10 rooms
- [ ] Room images display correctly
- [ ] Room descriptions and features visible
- [ ] Price breakdown shows base + tax correctly
- [ ] Payment form loads with Stripe
- [ ] Test payment with card 4242 4242 4242 4242 succeeds
- [ ] Booking confirmation page displays
- [ ] Database has 10 rooms seeded

---

## 🎯 Next Steps

1. **Customize Room Data**: Update descriptions and images in `src/data/rooms.ts`
2. **Configure Stripe**: Get test keys from stripe.com/dashboard
3. **Setup Email**: Configure email service in backend `.env`
4. **Deploy**: Push to production server when ready
5. **Monitor**: Set up error tracking and analytics

---

## 📞 Support

For issues or questions:
1. Check IMPLEMENTATION_SUMMARY.md for detailed documentation
2. Review error messages in browser console
3. Check backend logs for server errors
4. Verify environment variables are set correctly
5. Ensure MongoDB is running and accessible

---

**Ready to test? Start with Step 1 above!**
