# PulseTunez - Complete Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Problem the Web App Solves](#problem-the-web-app-solves)
3. [Target Users](#target-users)
4. [Main Features](#main-features)
5. [Pages and Navigation](#pages-and-navigation)
6. [User Roles](#user-roles)
7. [User Flow](#user-flow)
8. [Database Requirements](#database-requirements)
9. [Technology Stack](#technology-stack)
10. [API and Integrations](#api-and-integrations)
11. [Payment System](#payment-system)
12. [Admin Dashboard Requirements](#admin-dashboard-requirements)
13. [Development Phases / Roadmap](#development-phases--roadmap)
14. [Business Logic](#business-logic)
15. [Security Considerations](#security-considerations)
16. [Performance Requirements](#performance-requirements)
17. [Scalability Considerations](#scalability-considerations)

---

## Project Overview

**Project Name:** PulseTunez

**Type:** E-Commerce Platform

**Industry:** Audio Equipment, Musical Instruments, and Studio Gear

**Description:** PulseTunez is a full-featured e-commerce platform designed for the Nigerian market, specializing in audio equipment, musical instruments, and studio gear. The platform provides a seamless shopping experience with product discovery, cart management, secure payments, order tracking, and comprehensive admin dashboard for store management.

**Platform:** Web-based (responsive design for desktop, tablet, and mobile)

**Target Market:** Nigeria (with potential for expansion to other African markets)

**Launch Date:** TBD

---

## Problem the Web App Solves

### Current Market Problems
1. **Limited Access to Quality Audio Equipment**: Nigerian musicians and audio enthusiasts struggle to find authentic, high-quality audio equipment and musical instruments from reliable sources
2. **Payment Challenges**: Many international e-commerce platforms don't support Nigerian payment methods (Verve cards, bank transfers, USSD)
3. **High Shipping Costs**: Importing audio equipment internationally is expensive and time-consuming
4. **Lack of Local Support**: Limited after-sales support and warranty services for audio equipment
5. **Price Transparency**: Difficulty comparing prices across different vendors
6. **Product Authenticity**: Risk of purchasing counterfeit or substandard products

### PulseTunez Solutions
1. **Curated Product Catalog**: Verified, authentic audio equipment from trusted suppliers
2. **Local Payment Integration**: Paystack integration supporting Visa, Mastercard, Verve, bank transfers, and USSD
3. **Local Shipping**: Affordable shipping within Nigeria with real-time tracking
4. **Customer Support**: Local customer service with product expertise
5. **Competitive Pricing**: Transparent pricing with regular promotions and discounts
6. **Quality Assurance**: All products verified for authenticity before listing

---

## Target Users

### Primary Users
1. **Musicians and Artists**
   - Professional musicians needing high-quality equipment
   - Recording artists seeking studio gear
   - Live performers needing reliable audio equipment

2. **Audio Enthusiasts**
   - Home studio owners
   - Podcast creators
   - Content creators (YouTubers, streamers)
   - Audiophiles seeking premium audio equipment

3. **Music Producers**
   - Beat makers
   - Sound engineers
   - Music producers needing studio equipment

4. **Educational Institutions**
   - Music schools
   - Universities with music programs
   - Training centers

5. **Event Organizers**
   - Event planners
   - Rental companies
   - Venue managers

### Secondary Users
1. **Gift Buyers**: People purchasing audio equipment as gifts
2. **Beginners**: New musicians starting their journey
3. **Resellers**: Small businesses purchasing for resale

---

## Main Features

### Customer-Facing Features

#### PulseDeal - Price Negotiation System

**Overview**: PulseDeal is a controlled price negotiation system that allows customers to negotiate prices with vendors for eligible products, inspired by ride-hailing platforms like inDrive.

**Product Negotiation Modes:**
- **Fixed Price**: Standard purchase at listed price
- **Negotiable Price**: Listed price displayed, customer can make offers
- **Offer Only**: No public price, customers submit offers for vendor consideration

**Negotiation Flow:**
1. Customer visits negotiable product page
2. Customer clicks "Negotiate Price" button
3. System creates private Deal Room between customer and vendor
4. Customer submits initial offer with quantity
5. Vendor receives real-time notification
6. Vendor can accept, reject, or submit counter-offer
7. Both parties can exchange chat messages during negotiation
8. When offer is accepted, price is locked and deal is created
9. Customer proceeds to special checkout with agreed price
10. Payment completes and normal order is created

**Deal Room Features:**
- Product image, name, and listed price
- Quantity being negotiated
- Current offer display
- Negotiation status
- Offer history
- Private chat messages
- Countdown/expiry timer
- Visual distinction between offers and chat messages

**Negotiation Status Workflow:**
```
OPEN → CUSTOMER_OFFERED → VENDOR_COUNTERED → CUSTOMER_COUNTERED → AGREED → PAYMENT_PENDING → PAID → ORDER_PROCESSING
```
Alternative states: REJECTED, EXPIRED, CANCELLED, PAYMENT_EXPIRED

**Negotiation Rules:**
- Minimum acceptable price (private, not shown to customer)
- Maximum discount allowed
- Negotiation expiry duration (1h, 6h, 12h, 24h)
- Maximum number of offers per negotiation
- Maximum quantity per negotiation
- Automatic rejection rules

**Price Lock Logic:**
- Once offer accepted, price is permanently locked
- Customer cannot edit agreed price
- Vendor cannot change agreed price after acceptance
- Original price stored for audit/analytics
- Agreed price unique to specific customer, product, quantity, and deal
- Deal price invalid if payment deadline expires

**Stock Reservation:**
- When negotiation reaches AGREED, quantity is temporarily reserved
- Stock reserved for configured payment period (default 30 minutes)
- If payment succeeds: reservation becomes confirmed sale, stock permanently reduced
- If payment expires/cancelled: reservation released, product available again
- System validates stock before finalizing deal to prevent overselling

**Payment Flow for Negotiated Deals:**
1. Offer accepted → Deal created with PAYMENT_PENDING status
2. Negotiated amount locked
3. Required quantity reserved
4. Customer redirected to special checkout page
5. Checkout displays agreed price
6. Shipping and taxes calculated separately
7. Final amount sent to Paystack
8. Payment verified → Deal status PAID
9. Normal order created using negotiated price
10. Order enters normal processing workflow

**Expiry Logic:**
- **Offer Expiry**: 1h, 6h, 12h, or 24h (configurable)
- **Payment Expiry**: 30 minutes after agreement (default)
- Expired negotiations can be restarted if product available
- Expired payments release reserved stock and invalidate negotiated price

**Chat Room Features:**
- Private chat per negotiation
- Message types: TEXT, OFFER, COUNTER-OFFER, SYSTEM
- System messages for offer actions (e.g., "Customer made an offer of ₦420,000")
- Normal chat messages do not change official negotiated price
- Only structured offer actions can change official price

**Real-Time Notifications:**
- Customer: Vendor responded, counter-offer submitted, offer accepted/rejected, negotiation expiring, deal agreed, payment reminder, payment successful, deal expired
- Vendor: New negotiation request, new offer submitted, offer accepted, negotiation cancelled/expired, payment completed
- Channels: In-app, WebSocket events, email for important events

**Frontend Pages:**
- **Product Detail**: Add "Negotiable" badge and "Negotiate Price" button for eligible products
- **Negotiations Page** (`/negotiations`): Active negotiations, awaiting response, agreed deals, expired negotiations, history
- **Deal Room** (`/negotiations/:id`): Product summary, status, current offer, offer history, chat interface, offer input, accept/reject/counter-offer controls, expiry countdown
- **Negotiated Checkout** (`/deals/:id/checkout`): Product details, quantity, original/agreed price, shipping, tax, total, payment method, payment countdown

**Admin/Vendor Management:**
- View active negotiations filtered by status
- View offer history
- Respond to pending offers
- Set negotiation rules per product
- View agreed deals and expired negotiations
- Cancel negotiations when necessary
- Analytics: total negotiations, success rate, average discount, average duration, revenue from negotiated deals, conversion rate

**Security & Abuse Prevention:**
- Authentication required before negotiation
- Role-based access control
- Rate limiting for offers and messages
- Maximum active negotiations per customer
- Maximum offer attempts per negotiation
- Input validation and message sanitization
- Audit logs for offer acceptance/rejection
- Server-side price and stock validation
- Transaction locking when accepting offer
- Idempotency protection to prevent double acceptance
- WebSocket authentication and room authorization
- Frontend never trusted for price calculations

**Technology Integration:**
- Socket.IO or WebSocket for real-time chat, offers, notifications
- Redis for real-time events, pub/sub, presence, caching, expiry handling
- PostgreSQL + Prisma for persistent negotiation records
- Background jobs for expiry handling, stock release, notification delivery
- Existing Paystack integration for payment processing

**Core Business Rules:**
- Only products with negotiation enabled can enter Deal Room
- Customer negotiates only with authorized vendor
- Each negotiation is private
- Only official structured offers can become agreed price
- Only one official offer pending at a time
- Offer can be accepted, rejected, withdrawn, expired, or superseded
- Once accepted, negotiated price is locked
- Agreed price belongs only to that customer and deal
- Agreed price expires if payment not completed before deadline
- Stock validated before agreement and before final payment
- Inventory temporarily reserved after agreement
- Backend controls all price calculations
- Payment processed using agreed amount
- Successful payment creates final order
- All major negotiation actions logged for audit

#### Authentication & User Management
- Email/password registration and login
- Social login (Google, Facebook)
- Password reset via email
- Email verification
- Profile management (avatar, name, bio, contact info)
- Account settings (theme, notifications, privacy)

#### Product Discovery
- Product catalog with categories (Audio Gadgets, Musical Instruments, Studio Equipment)
- Advanced search and filtering
- Product categories and subcategories
- Featured products (high-value items)
- Trending products (popular items)
- Hot sale promotions
- Product detail pages with images, features, specifications
- Recently viewed products
- Product comparison (future feature)

#### Shopping Experience
- Shopping cart management
- Add/remove items from cart
- Update quantities
- Wishlist functionality
- Move wishlist items to cart
- Guest checkout option
- Multiple shipping addresses
- Default address selection

#### Checkout & Payment
- Secure checkout process
- Multiple payment methods (Card, Bank Transfer, USSD)
- Paystack integration
- Gift order option
- Order summary with itemized costs
- Tax calculation
- Shipping cost calculation
- Order confirmation

#### Order Management
- Order history
- Order status tracking
- Order details view
- Cancel orders (pending/processing status)
- Order status notifications
- Shipping tracking
- Delivery confirmation

#### Customer Support
- Contact form
- FAQ section (future)
- Live chat support (future)
- Help center (future)

### Admin Features

#### Product Management
- Add/edit/delete products
- Product image upload
- Category management
- Inventory management
- Price and discount management
- Product status (active/inactive/out-of-stock)
- Mark products as hot sale or trending
- Bulk product operations

#### Order Management
- View all orders
- Filter orders by status, date, customer
- Update order status
- Add tracking information
- Cancel/delete orders
- Order analytics
- Export order data

#### Customer Management
- View all users
- User status management (active/inactive/banned)
- Role management (user/moderator/admin)
- User activity tracking
- Export user data

#### Analytics Dashboard
- Revenue metrics
- Order statistics
- Customer analytics
- Sales by category
- Revenue trends
- Website traffic
- Top-selling products
- Conversion rates

#### Marketing & Promotions
- Ad/banner management
- Create promotional campaigns
- Track ad views and clicks
- Discount code management (future)
- Email marketing (future)

#### Content Management
- Category descriptions
- Product features
- FAQ content (future)
- Blog content (future)

---

## Pages and Navigation

### Public Pages

#### Home / Shop (`/`)
- Hero banner with promotions
- Featured products carousel
- Trending products section
- Hot sale promotions
- Category navigation
- Search bar
- Ad banners

#### Product Detail (`/product/:slug`)
- Product images gallery
- Product title and price
- Discount and sale price
- Product description
- Features/specifications
- Stock availability
- Add to cart button
- Add to wishlist button
- Related products
- Recently viewed products

#### Category Page (`/category/:slug`)
- Category description
- Filter options (price, features)
- Sort options (price, popularity, newest)
- Product grid
- Pagination

#### Search Results (`/search`)
- Search query display
- Filter options
- Sort options
- Product grid
- Pagination

#### Login (`/login`)
- Email/password form
- Social login buttons (Google, Facebook)
- Remember me checkbox
- Forgot password link
- Register link

#### Register (`/register`)
- Registration form (email, password, name)
- Social registration buttons
- Password strength indicator
- Terms and conditions
- Login link

#### Forgot Password (`/forgot-password`)
- Email input
- Submit button
- Back to login link

#### Reset Password (`/reset-password/:token`)
- New password input
- Confirm password input
- Submit button

#### Order Tracking (`/track/:orderNumber`)
- Order number input
- Order status display
- Tracking information
- Estimated delivery date

### Authenticated Pages

#### Cart (`/cart`)
- Cart items list
- Quantity controls
- Remove item buttons
- Subtotal calculation
- Continue shopping button
- Proceed to checkout button

#### Checkout (`/checkout`)
- Order summary
- Shipping address selection
- Add new address form
- Contact information
- Payment method selection
- Gift option
- Order total
- Place order button

#### Wishlist (`/wishlist`)
- Wishlist items grid
- Add to cart buttons
- Remove from wishlist
- Move all to cart
- Clear wishlist
- Total price calculation

#### Orders (`/orders`)
- Order history list
- Filter by status
- Order status badges
- View order details
- Cancel order button

#### Order Details (`/orders/:id`)
- Order information
- Items list
- Shipping address
- Payment information
- Order status timeline
- Tracking information
- Cancel order button

#### Negotiations (`/negotiations`)
- Active negotiations list
- Awaiting your response section
- Agreed deals section
- Expired negotiations
- Negotiation history
- Filter by status
- Search functionality

#### Deal Room (`/negotiations/:id`)
- Product summary (image, name, listed price)
- Negotiation status badge
- Quantity being negotiated
- Current offer display
- Offer history timeline
- Private chat interface
- Offer input form
- Accept/Reject/Counter-offer buttons
- Expiry countdown timer
- System messages for offer actions

#### Negotiated Checkout (`/deals/:id/checkout`)
- Product details
- Negotiated quantity
- Original price vs agreed price
- Savings display
- Shipping cost calculation
- Tax calculation
- Final total
- Payment method selection
- Payment countdown timer
- Complete payment button

#### Profile (`/profile`)
- Profile image upload
- Name and username
- Email and phone
- Bio
- Save button

#### Settings (`/settings`)
- Theme toggle (light/dark)
- Display settings
- Notification preferences
- Privacy settings
- Account settings
- Delete account option

#### Shipping Addresses (`/addresses`)
- Address list
- Add new address form
- Edit address
- Delete address
- Set default address

#### Payment Methods (`/payment-methods`)
- Saved payment methods list
- Add new payment method
- Delete payment method
- Set default payment method

### Admin Pages

#### Admin Dashboard (`/admin`)
- Analytics overview
- Quick stats cards
- Revenue chart
- Recent orders
- Recent users
- Quick actions

#### Admin Negotiations (`/admin/negotiations`)
- Active negotiations list
- Filter by status, product, customer, vendor
- View negotiation details
- Respond to pending offers
- Cancel negotiations
- Negotiation analytics
- Export negotiation data

#### Admin Products (`/admin/products`)
- Product table with search and filters
- Add product button
- Edit product button
- Delete product button
- Bulk actions
- Product form modal

#### Admin Orders (`/admin/orders`)
- Order table with search and filters
- View order details
- Update status button
- Cancel order button
- Delete order button
- Export orders

#### Admin Users (`/admin/users`)
- User table with search and filters
- View user details
- Update status button
- Delete user button
- Export users

#### Admin Analytics (`/admin/analytics`)
- Revenue metrics
- Order statistics
- User analytics
- Sales by category
- Revenue trends
- Traffic analytics
- Top products

#### Admin Ads (`/admin/ads`)
- Ad list
- Add ad button
- Edit ad button
- Delete ad button
- Toggle active status

---

## User Roles

### User (Customer)
- Browse and search products
- Add items to cart and wishlist
- Place orders
- Track orders
- Manage profile and settings
- Manage shipping addresses
- Manage payment methods
- View order history

### Moderator
- All User permissions
- Manage orders (update status, cancel)
- View analytics
- Manage ads
- Moderate content (future)

### Admin
- All Moderator permissions
- Manage products (CRUD)
- Manage users (update status, ban, delete)
- Full access to analytics
- Manage categories
- System settings
- Access all admin features

---

## User Flow

### Registration Flow
1. User navigates to `/register`
2. User fills registration form (email, password, name) OR clicks social login
3. System validates input
4. System creates user account
5. System sends verification email
6. User verifies email via link
7. User is logged in and redirected to home
8. Welcome email sent

### Login Flow
1. User navigates to `/login`
2. User enters credentials OR clicks social login
3. System validates credentials
4. System generates JWT token
5. User is logged in and redirected to home
6. User profile loaded

### Product Discovery Flow
1. User browses home page or navigates to category
2. User searches or filters products
3. User views product details
4. Product added to recently viewed
5. User adds product to cart OR wishlist

### Checkout Flow
1. User navigates to cart
2. User reviews cart items
3. User proceeds to checkout
4. User selects shipping address or adds new one
5. User enters contact information
6. User selects payment method
7. User confirms order details
8. User places order
9. System creates order with "pending" status
10. System initializes Paystack transaction
11. User completes payment
12. System receives payment confirmation via webhook
13. Order status updated to "processing"
14. Order confirmation email sent
15. User redirected to order details

### Order Tracking Flow
1. User navigates to orders page
2. User clicks on order
3. User views order details and status
4. User can track shipment via tracking number
5. User receives status update notifications

### Admin Product Management Flow
1. Admin navigates to admin products page
2. Admin clicks "Add Product"
3. Admin fills product form (name, price, category, images, etc.)
4. Admin uploads product images
5. Admin saves product
6. Product is created and visible on storefront

### Admin Order Management Flow
1. Admin navigates to admin orders page
2. Admin views order list with filters
3. Admin clicks on order
4. Admin views order details
5. Admin updates order status
6. Admin adds tracking information if shipped
7. Order status updated
8. Customer receives notification

---

## Database Requirements

### Core Entities

#### PulseDeal Entities (New)
- **Negotiations** - Main negotiation records between customers and vendors
- **NegotiationOffers** - Individual offers and counter-offers
- **NegotiationMessages** - Chat messages within negotiations
- **Deals** - Finalized agreements ready for payment
- **NegotiationRules** - Per-product negotiation configuration

#### Users
- Authentication credentials
- Profile information
- Role and status
- Order history
- Shipping addresses
- Payment methods

#### Products
- Product information
- Pricing and discounts
- Inventory
- Categories
- Images and features
- Status flags

#### Categories
- Category hierarchy
- Product associations
- Descriptions and icons

#### Orders
- Order details
- Customer information
- Shipping address
- Payment information
- Status tracking
- Order items

#### Cart
- User cart items
- Product associations
- Quantities

#### Wishlist
- User wishlist items
- Product associations
- Added timestamps

#### Recently Viewed
- User viewing history
- Product associations
- View timestamps

#### Ads
- Ad content
- Active status
- View/click tracking
- Date ranges

### Data Relationships
- Users → Orders (one-to-many)
- Users → CartItems (one-to-many)
- Users → WishlistItems (one-to-many)
- Users → RecentlyViewed (one-to-many)
- Users → ShippingAddresses (one-to-many)
- Users → PaymentMethods (one-to-many)
- Users → Negotiations (one-to-many as customer)
- Users → Negotiations (one-to-many as vendor)
- Products → OrderItems (one-to-many)
- Products → CartItems (one-to-many)
- Products → WishlistItems (one-to-many)
- Products → RecentlyViewed (one-to-many)
- Products → Negotiations (one-to-many)
- Products → NegotiationRules (one-to-one)
- Categories → Products (one-to-many)
- Orders → OrderItems (one-to-many)
- Orders → OrderStatusHistory (one-to-many)
- Negotiations → NegotiationOffers (one-to-many)
- Negotiations → NegotiationMessages (one-to-many)
- Negotiations → Deals (one-to-one)
- Deals → Orders (one-to-one)

### Data Integrity
- Unique constraints on emails, usernames, SKUs, slugs
- Foreign key constraints for relationships
- Cascade delete for dependent records
- Default values for timestamps and statuses
- Check constraints for ratings and numeric ranges

### Data Persistence
- PostgreSQL as primary database
- Redis for caching and sessions
- LocalStorage for temporary frontend state (to be replaced with API)

---

## Technology Stack

### Frontend
- **Framework**: Nuxt.js (Vue 3)
- **State Management**: Pinia
- **Styling**: Tailwind CSS
- **Icons**: Heroicons
- **UI Components**: Custom components
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js
- **Framework**: Express (TypeScript)
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Cache**: Redis
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Version Control**: Git
- **Package Manager**: npm

### Integrations
- **Payment**: Paystack
- **File Storage**: Cloudinary
- **Email**: SendGrid or Mailgun
- **Social Auth**: Google OAuth, Facebook OAuth

### Development Tools
- **Code Editor**: VS Code
- **API Testing**: Postman
- **Database GUI**: Prisma Studio
- **Hot Reload**: Nodemon

---

## API and Integrations

### Paystack Integration
- **Purpose**: Payment processing
- **Features**:
  - Card payments (Visa, Mastercard, Verve)
  - Bank transfers
  - USSD payments
  - Transaction initialization
  - Webhook handling for payment confirmation
  - Transaction verification
  - Refund processing

### Cloudinary Integration
- **Purpose**: Image storage and delivery
- **Features**:
  - Product image upload
  - Avatar image upload
  - Image optimization
  - CDN delivery
  - Image transformations
  - Secure URLs

### SendGrid/Mailgun Integration
- **Purpose**: Email notifications
- **Email Types**:
  - Welcome emails
  - Email verification
  - Password reset
  - Order confirmation
  - Order status updates
  - Shipping notifications
  - Marketing emails (future)

### Google OAuth Integration
- **Purpose**: Social authentication
- **Features**:
  - User registration/login
  - Profile information retrieval
  - Token management

### Facebook OAuth Integration
- **Purpose**: Social authentication
- **Features**:
  - User registration/login
  - Profile information retrieval
  - Token management

---

## Payment System

### Payment Methods Supported
1. **Card Payments**
   - Visa
   - Mastercard
   - Verve (Nigerian debit cards)

2. **Bank Transfer**
   - Direct bank transfer
   - Account details provided
   - Manual verification

3. **USSD**
   - Bank-specific USSD codes
   - Instant payment confirmation

### Payment Flow
1. **Order Creation**
   - User completes checkout form
   - System creates order with "pending" status
   - System calculates order total

2. **Transaction Initialization**
   - Backend initializes Paystack transaction
   - Returns reference, accessCode, and authorizationUrl
   - Frontend redirects to Paystack checkout

3. **Payment Completion**
   - User completes payment on Paystack
   - Paystack redirects back to application
   - Payment status displayed to user

4. **Payment Confirmation**
   - Paystack sends webhook to backend
   - Backend verifies transaction
   - Order status updated to "processing"
   - Payment status updated to "paid"
   - Confirmation email sent

5. **Payment Failure**
   - User cancels or payment fails
   - Order status remains "pending"
   - User can retry payment
   - Failure notification sent

### Security Measures
- Paystack secret keys stored securely
- Webhook signature verification
- Transaction verification before status update
- No card details stored on server
- HTTPS for all payment-related requests

### Refund Process
- Admin initiates refund via Paystack
- Refund processed by Paystack
- Order status updated to "refunded"
- Refund notification sent to customer

---

## Admin Dashboard Requirements

### Dashboard Overview
- **Key Metrics Cards**
  - Total Revenue
  - Total Orders
  - Active Users
  - Conversion Rate
  - Average Order Value

- **Charts**
  - Revenue trend (line chart)
  - Sales by category (pie chart)
  - Orders by status (bar chart)
  - Traffic analytics

- **Recent Activity**
  - Recent orders (last 10)
  - Recent users (last 10)
  - Low stock alerts

### Product Management
- **Product List**
  - Searchable table
  - Filter by category, status, stock
  - Sort by name, price, date
  - Pagination

- **Product Form**
  - Basic info (name, SKU, slug)
  - Category selection
  - Pricing (price, discount, sale price)
  - Description
  - Image upload (main + additional)
  - Features list
  - Stock quantity
  - Status (active/inactive/out-of-stock)
  - Flags (hot sale, trending)

- **Bulk Operations**
  - Bulk delete
  - Bulk status update
  - Bulk category update

### Order Management
- **Order List**
  - Searchable table
  - Filter by status, date, customer
  - Sort by date, total
  - Pagination

- **Order Details**
  - Customer information
  - Order items
  - Shipping address
  - Payment information
  - Status timeline
  - Tracking information

- **Order Actions**
  - Update status
  - Add tracking number
  - Cancel order
  - Delete order
  - Send email notification

- **Order Analytics**
  - Orders by status
  - Revenue by period
  - Top customers
  - Average order value

### User Management
- **User List**
  - Searchable table
  - Filter by status, role
  - Sort by name, date
  - Pagination

- **User Details**
  - Profile information
  - Order history
  - Total spent
  - Account status

- **User Actions**
  - Update status (active/inactive/banned)
  - Update role
  - Delete user
  - Send email

### Analytics
- **Revenue Analytics**
  - Total revenue
  - Revenue by period
  - Revenue trend
  - Revenue by category

- **Order Analytics**
  - Total orders
  - Orders by status
  - Orders by period
  - Average order value

- **Customer Analytics**
  - Total users
  - Active users
  - New users by period
  - Customer retention

- **Product Analytics**
  - Top-selling products
  - Products by category
  - Low stock alerts
  - Product views

- **Traffic Analytics**
  - Page views
  - Unique visitors
  - Bounce rate
  - Session duration

### Marketing
- **Ad Management**
  - Ad list with view/click stats
  - Create/edit/delete ads
  - Toggle active status
  - Schedule campaigns

- **Promotions** (future)
  - Discount codes
  - Flash sales
  - Bundle deals

---

## Development Phases / Roadmap

### Phase 1: Foundation (Weeks 1-4)
**Objective**: Set up project infrastructure and core features

**Frontend**
- [x] Project setup with Nuxt.js
- [x] Basic UI components
- [x] Home page with product display
- [x] Product detail page
- [x] Category pages
- [x] Search functionality
- [x] Cart page
- [x] Wishlist page
- [x] Authentication pages (login, register)
- [x] User profile page
- [x] Settings page
- [x] Admin layout
- [x] Admin products page
- [x] Admin orders page
- [x] Admin users page
- [x] Admin analytics page

**Backend**
- [ ] Project setup with Express + TypeScript
- [ ] Prisma schema setup
- [ ] Database configuration (PostgreSQL)
- [ ] Redis configuration
- [ ] Docker setup
- [ ] Authentication middleware (JWT)
- [ ] User registration endpoint
- [ ] User login endpoint
- [ ] User profile endpoints
- [ ] Product endpoints (CRUD)
- [ ] Category endpoints
- [ ] Cart endpoints
- [ ] Wishlist endpoints
- [ ] Order endpoints
- [ ] Admin endpoints

### Phase 2: Payment Integration (Weeks 5-6)
**Objective**: Implement payment processing

**Tasks**
- [ ] Paystack account setup
- [ ] Paystack SDK integration
- [ ] Transaction initialization endpoint
- [ ] Webhook setup
- [ ] Payment verification
- [ ] Checkout page integration
- [ ] Payment method management
- [ ] Order status updates
- [ ] Payment confirmation emails

### Phase 3: File Upload & Email (Weeks 7-8)
**Objective**: Implement file storage and email notifications

**Tasks**
- [ ] Cloudinary account setup
- [ ] Cloudinary SDK integration
- [ ] Image upload endpoint
- [ ] Product image upload
- [ ] Avatar upload
- [ ] SendGrid/Mailgun setup
- [ ] Email templates
- [ ] Welcome email
- [ ] Email verification
- [ ] Password reset email
- [ ] Order confirmation email
- [ ] Order status emails
- [ ] Shipping notification email

### Phase 4: Advanced Features (Weeks 9-10)
**Objective**: Implement advanced features

**Tasks**
- [ ] Social auth (Google, Facebook)
- [ ] Recently viewed products
- [ ] Advanced search
- [ ] Product filtering
- [ ] Sorting options
- [ ] Pagination
- [ ] Order tracking
- [ ] Guest checkout
- [ ] Multiple shipping addresses
- [ ] Rate limiting
- [ ] Caching with Redis

### Phase 5: Admin Enhancements (Weeks 11-12)
**Objective**: Enhance admin dashboard

**Tasks**
- [ ] Advanced analytics
- [ ] Export functionality
- [ ] Bulk operations
- [ ] Ad management
- [ ] Order status workflow
- [ ] User management enhancements
- [ ] Inventory management
- [ ] Low stock alerts

### Phase 6: Testing & Optimization (Weeks 13-14)
**Objective**: Test and optimize the application

**Tasks**
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests
- [ ] Performance testing
- [ ] Security audit
- [ ] Code review
- [ ] Bug fixes
- [ ] Optimization

### Phase 7: Deployment (Weeks 15-16)
**Objective**: Deploy to production

**Tasks**
- [ ] Production server setup
- [ ] Domain configuration
- [ ] SSL certificate
- [ ] Database backup strategy
- [ ] Monitoring setup
- [ ] Error tracking
- [ ] Logging
- [ ] Deployment pipeline
- [ ] Production deployment
- [ ] Post-deployment testing

### Phase 8: Post-Launch (Ongoing)
**Objective**: Maintain and improve the platform

**Tasks**
- [ ] Bug fixes
- [ ] Performance monitoring
- [ ] User feedback collection
- [ ] Feature enhancements
- [ ] Security updates
- [ ] Scaling improvements

### Phase 9: PulseDeal Negotiation System (Weeks 17-20)
**Objective**: Implement price negotiation system

**Backend Tasks**
- [ ] Create negotiation database schema (Negotiations, NegotiationOffers, NegotiationMessages, Deals, NegotiationRules)
- [ ] Implement negotiation APIs (create, get, cancel)
- [ ] Implement offer and counter-offer logic
- [ ] Implement accept/reject/withdraw actions
- [ ] Implement agreed-price locking mechanism
- [ ] Implement stock reservation logic
- [ ] Implement negotiation expiry background jobs
- [ ] Implement payment expiry background jobs
- [ ] Integrate negotiated deals with checkout flow
- [ ] Integrate negotiated deals with Paystack
- [ ] Implement audit logging for all negotiation actions
- [ ] Add negotiation rules per product configuration

**Real-Time Features**
- [ ] Configure Socket.IO or WebSocket server
- [ ] Implement WebSocket authentication
- [ ] Create private negotiation rooms
- [ ] Implement real-time message delivery
- [ ] Implement real-time offer updates
- [ ] Implement notification events
- [ ] Add Redis adapter for WebSocket scaling
- [ ] Implement presence tracking

**Frontend Tasks**
- [ ] Add "Negotiable" badge to eligible products
- [ ] Add "Negotiate Price" button to product detail pages
- [ ] Create negotiation offer modal
- [ ] Create Negotiations page (`/negotiations`)
- [ ] Create Deal Room interface (`/negotiations/:id`)
- [ ] Create offer cards with visual distinction
- [ ] Create accept/reject/counter-offer controls
- [ ] Add real-time notification system
- [ ] Add negotiation countdown timers
- [ ] Create negotiated checkout page (`/deals/:id/checkout`)
- [ ] Display agreed price and savings
- [ ] Add admin negotiations page (`/admin/negotiations`)
- [ ] Add negotiation rules configuration in product form

**Testing Tasks**
- [ ] Test simultaneous offer submissions
- [ ] Test double acceptance prevention
- [ ] Test stock reservation and release
- [ ] Test payment expiry and stock release
- [ ] Test negotiation expiry
- [ ] Test unauthorized room access prevention
- [ ] Test price tampering attempts
- [ ] Test duplicate payment events
- [ ] Test real-time reconnection behavior
- [ ] Test negotiation rule enforcement
- [ ] Load testing for WebSocket connections

### Phase 8: Post-Launch (Ongoing)
**Objective**: Maintain and improve the platform

**Tasks**
- [ ] Bug fixes
- [ ] Performance monitoring
- [ ] User feedback collection
- [ ] Feature enhancements
- [ ] Security updates
- [ ] Scaling improvements

### Future Features (Not in Initial Scope)
- Product reviews and ratings
- Product comparison
- Live chat support
- Abandoned cart recovery
- Loyalty program
- Gift cards
- Multi-currency support
- Multi-language support
- Subscription products
- Digital downloads
- Mobile app
- Vendor marketplace
- Affiliate program

---

## Business Logic

### Product Logic
- **Sale Price Calculation**: If discount > 0 and salePrice not provided, calculate salePrice as price - (price * discount / 100)
- **Featured Products**: Products with price > 200 are considered featured
- **Stock Management**: When stock reaches 0, product status automatically changes to "out-of-stock"
- **View Tracking**: Each product view increments the view counter
- **Slug Generation**: Product slugs are auto-generated from name and must be unique

### Cart Logic
- **Quantity Limits**: Maximum 10 units per product in cart
- **Stock Validation**: Cannot add more items to cart than available stock
- **Duplicate Prevention**: Adding same product again updates quantity instead of creating new entry
- **Price Updates**: Cart totals are recalculated when prices change

### Order Logic
- **Order Number Format**: PT-{YEAR}-{RANDOM_STRING} (e.g., PT-2024-ABC123)
- **Status Workflow**: pending → processing → shipped → delivered
- **Cancellation**: Orders can only be cancelled from "pending" or "processing" status
- **Status History**: Every status change is logged with timestamp and admin who made the change
- **Gift Orders**: Gift orders allow specifying recipient name and hide prices

### Pricing Logic
- **Subtotal**: Sum of all item prices * quantities
- **Shipping**: Flat rate or calculated based on location
- **Tax**: Percentage of subtotal (Nigeria VAT is 7.5%)
- **Total**: Subtotal + shipping + tax

### Wishlist Logic
- **Duplicate Prevention**: Same product cannot be added twice
- **Move to Cart**: Moving item to cart removes it from wishlist
- **Price Calculation**: Wishlist shows total price of all items

### Recently Viewed Logic
- **Limit**: Maximum 8 items in recently viewed
- **Deduplication**: Same product appears only once (latest view)
- **Order**: Most recently viewed items first

### Address Logic
- **Default Address**: Only one address can be default at a time
- **Validation**: All address fields are required except label and localGovernment
- **Country**: Default is Nigeria but can be changed

### Payment Method Logic
- **Default Method**: Only one payment method can be default at a time
- **Card Storage**: Only last 4 digits and expiry are stored (not full card number)
- **Authorization**: Paystack authorization code is stored for future use

### User Logic
- **Email Verification**: Users must verify email before certain actions (optional)
- **Role Assignment**: Default role is "user", can be upgraded to "moderator" or "admin"
- **Status Management**: Users can be "active", "inactive", or "banned"
- **Total Spent**: Calculated from all completed orders
- **Total Orders**: Count of all orders by user

### Ad Logic
- **Active Status**: Only active ads are displayed to users
- **View Tracking**: Each ad view increments the view counter
- **Date Range**: Ads can be scheduled for specific date ranges
- **Priority**: Ads can be ordered by priority (future feature)

---

## Security Considerations

### Authentication Security
- Passwords hashed with bcrypt (cost factor 12)
- JWT tokens with expiration (7 days default)
- Token refresh mechanism (future)
- Secure cookie storage for tokens
- CSRF protection

### Data Security
- Input validation on all endpoints
- SQL injection prevention via Prisma ORM
- XSS protection via input sanitization
- No sensitive data in logs
- Encrypted database connections

### Payment Security
- Paystack webhook signature verification
- No card details stored on server
- HTTPS for all payment requests
- Transaction verification before status update
- Refund only via Paystack API

### API Security
- Rate limiting on all endpoints
- API versioning (/api/v1/)
- Role-based access control
- Request size limits
- IP-based blocking for abuse

### File Upload Security
- File type validation (images only)
- File size limits (5MB max)
- Virus scanning (future)
- Secure file storage (Cloudinary)
- Random filename generation

### Environment Security
- Environment variables for sensitive data
- No hardcoded secrets
- .env files in .gitignore
- Separate dev/staging/prod configs
- Secret rotation policy

### Compliance
- GDPR compliance (data privacy)
- Nigerian data protection laws
- PCI DSS compliance for payments
- Cookie consent (future)

---

## Performance Requirements

### Response Time Targets
- API endpoints: < 200ms (p95)
- Page load time: < 2 seconds
- Image load time: < 1 second
- Database queries: < 100ms

### Scalability Targets
- Support 10,000 concurrent users
- Handle 1,000 orders per day
- 99.9% uptime
- < 1% error rate

### Caching Strategy
- Product lists: 5 minutes
- Single products: 10 minutes
- Categories: 1 hour
- User cart: 1 minute
- Analytics: 5 minutes

### Database Optimization
- Indexed fields: email, username, SKU, slug, orderNumber
- Query optimization
- Connection pooling
- Read replicas (future)

### Frontend Optimization
- Lazy loading for images
- Code splitting
- Minification
- Gzip compression
- CDN for static assets

---

## Scalability Considerations

### Horizontal Scaling
- Load balancer for multiple app instances
- Stateless application design
- Session storage in Redis
- Database read replicas

### Vertical Scaling
- Server resource monitoring
- Auto-scaling based on load
- Database connection pooling
- Memory optimization

### Database Scaling
- Partitioning by user region (future)
- Sharding for large datasets (future)
- Archive old orders (future)
- Database indexing strategy

### CDN Strategy
- Cloudinary CDN for images
- Static assets CDN
- Geographic distribution
- Cache hit optimization

### Monitoring
- Application performance monitoring
- Error tracking
- Log aggregation
- Alert system
- Capacity planning

---

## Design System & Protocols

### Color Palette

#### Primary Colors
- **Blue-600** (`#2563EB`)
  - Usage: Primary buttons, active states, links, highlights
  - Hover: Blue-700 (`#1D4ED8`)
  - Dark mode: Blue-400 (`#60A5FA`)
  - Examples: "Shop Now" button, active navigation, product badges

- **Blue-700** (`#1D4ED8`)
  - Usage: Hover states for primary buttons
  - Examples: Button hover states

- **Blue-800** (`#1E40AF`)
  - Usage: Darker hover states
  - Examples: Button hover states

- **Blue-900** (`#1E3A8A`)
  - Usage: Very dark hover states
  - Examples: Button hover states

#### Secondary Colors
- **Purple-400** (`#C084FC`)
  - Usage: Secondary accents, gradients, highlights
  - Dark mode: Purple-300 (`#D8B4FE`)
  - Examples: Logo text, gradient accents, floating icons

- **Purple-500** (`#A855F7`)
  - Usage: Secondary elements, backgrounds
  - Examples: Floating icon backgrounds

- **Purple-600** (`#9333EA`)
  - Usage: Secondary buttons, accents
  - Examples: Gradient text, secondary CTAs

#### Accent Colors
- **Indigo-400** (`#818CF8`)
  - Usage: Tertiary accents, highlights
  - Dark mode: Indigo-300 (`#A5B4FC`)
  - Examples: Logo text, gradient accents

- **Indigo-500** (`#6366F1`)
  - Usage: Accent elements
  - Examples: Floating icon backgrounds

- **Indigo-600** (`#4F46E5`)
  - Usage: Accent buttons, highlights
  - Examples: Logo text, navigation highlights

#### Neutral Colors (Light Mode)
- **White** (`#FFFFFF`)
  - Usage: Primary backgrounds, cards, text
  - Examples: Page backgrounds, product cards, text

- **Gray-100** (`#F3F4F6`)
  - Usage: Light backgrounds, section backgrounds
  - Examples: Product image backgrounds, subtle backgrounds

- **Gray-200** (`#E5E7EB`)
  - Usage: Borders, light backgrounds
  - Examples: Borders, light gray backgrounds

- **Gray-300** (`#D1D5DB`)
  - Usage: Borders, dividers
  - Examples: Input borders, section dividers

- **Gray-500** (`#6B7280`)
  - Usage: Secondary text, icons
  - Examples: Secondary text, muted icons

- **Gray-600** (`#4B5563`)
  - Usage: Body text, descriptions
  - Examples: Product descriptions, body text

- **Gray-700** (`#374151`)
  - Usage: Primary text, headings
  - Examples: Headings, primary text

- **Gray-900** (`#111827`)
  - Usage: Dark text, headings
  - Examples: Main headings, dark text

#### Neutral Colors (Dark Mode)
- **Gray-800** (`#1F2937`)
  - Usage: Card backgrounds, secondary backgrounds
  - Examples: Product cards, sidebar backgrounds

- **Gray-900** (`#111827`)
  - Usage: Primary background
  - Examples: Page background, main background

- **White/Opacity** (`white/10`, `white/20`, `white/30`, `white/60`, `white/80`, `white/90`)
  - Usage: Transparent backgrounds, overlays
  - Examples: Glass effects, overlays, semi-transparent backgrounds

#### Dark Mode Specific Colors
- **Dark Blue Gradient** (`#1a233a` to `#0b1120`)
  - Usage: Hero background gradient
  - Examples: Hero section background

- **Blue-50** (`#EFF6FF`)
  - Usage: Active state backgrounds
  - Examples: Active navigation items

- **Blue-900/30** (`rgba(30, 58, 138, 0.3)`)
  - Usage: Active state backgrounds (dark mode)
  - Examples: Active navigation items

#### Status Colors
- **Yellow-400** (`#FBBF24`)
  - Usage: Star ratings, warnings
  - Examples: Product ratings, warning indicators

- **Green** (for success states - future)
  - Usage: Success messages, confirmed orders

- **Red** (for error states - future)
  - Usage: Error messages, cancelled orders

#### Gradient Colors
- **Blue to Purple Gradient**
  - Light: `from-blue-600 to-purple-600`
  - Dark: `from-blue-400 to-purple-400`
  - Usage: Gradient text, button backgrounds
  - Examples: "Audio Equipment" gradient text, CTA buttons

- **Slate to Blue to Indigo Gradient**
  - Light: `from-slate-200 via-blue-100 to-indigo-100`
  - Dark: `from-[#1a233a] to-[#0b1120]`
  - Usage: Hero section backgrounds
  - Examples: Hero section background

### Typography

#### Font Families
- **Primary**: System font stack (Tailwind default)
  - Usage: All text elements
  - Fallback: `font-sans`

#### Font Sizes
- **Text-xs** (`0.75rem` / 12px)
  - Usage: Small labels, badges, metadata
  - Examples: Category badges, small text

- **Text-sm** (`0.875rem` / 14px)
  - Usage: Small body text, descriptions
  - Examples: Product descriptions, secondary text

- **Text-base** (`1rem` / 16px)
  - Usage: Default body text
  - Examples: Standard body text

- **Text-lg** (`1.125rem` / 18px)
  - Usage: Large body text
  - Examples: Emphasized body text

- **Text-xl** (`1.25rem` / 20px)
  - Usage: Large text, subtitles
  - Examples: Subtitles, large descriptions

- **Text-2xl** (`1.5rem` / 24px)
  - Usage: Section headings, large text
  - Examples: Section headings, large text

- **Text-3xl** (`1.875rem` / 30px)
  - Usage: Large headings
  - Examples: Page headings

- **Text-4xl** (`2.25rem` / 36px)
  - Usage: Large section headings
  - Examples: Section headings

- **Text-5xl** (`3rem` / 48px)
  - Usage: Hero headings
  - Examples: Hero section headings

- **Text-6xl** (`3.75rem` / 60px)
  - Usage: Main headings, logo
  - Examples: Logo text, main headings

- **Text-7xl** (`4.5rem` / 72px)
  - Usage: Extra large headings
  - Examples: Hero main heading

#### Font Weights
- **Font-light** (`300`)
  - Usage: Light text, subtitles
  - Examples: "Your Audio Universe" subtitle

- **Font-normal** (`400`)
  - Usage: Default body text
  - Examples: Standard body text

- **Font-medium** (`500`)
  - Usage: Medium text, emphasis
  - Examples: Emphasized text, buttons

- **Font-semibold** (`600`)
  - Usage: Semi-bold text, buttons
  - Examples: Button text, emphasized text

- **Font-bold** (`700`)
  - Usage: Bold text, headings
  - Examples: Headings, product names

- **Font-black** (`900`)
  - Usage: Extra bold headings
  - Examples: Main headings, logo

#### Text Colors
- **Text-gray-900** - Primary text (light mode)
- **Text-gray-700** - Body text (light mode)
- **Text-gray-600** - Secondary text (light mode)
- **Text-gray-500** - Muted text (light mode)
- **Text-gray-400** - Disabled text (light mode)
- **Text-white** - Primary text (dark mode)
- **Text-white/90** - Body text (dark mode, 90% opacity)
- **Text-white/80** - Secondary text (dark mode, 80% opacity)
- **Text-blue-600** - Primary links, highlights (light mode)
- **Text-blue-400** - Primary links, highlights (dark mode)
- **Text-purple-400** - Secondary highlights (dark mode)
- **Text-indigo-600** - Accent highlights (light mode)
- **Text-indigo-400** - Accent highlights (dark mode)

### Spacing System

#### Padding
- **p-2** (`0.5rem` / 8px) - Small padding
- **p-3** (`0.75rem` / 12px) - Medium-small padding
- **p-4** (`1rem` / 16px) - Standard padding
- **p-6** (`1.5rem` / 24px) - Medium padding
- **p-8** (`2rem` / 32px) - Large padding
- **py-2** (`0.5rem` vertical) - Small vertical padding
- **py-3** (`0.75rem` vertical) - Medium-small vertical padding
- **py-4** (`1rem` vertical) - Standard vertical padding
- **py-24** (`6rem` vertical) - Section vertical padding
- **px-4** (`1rem` horizontal) - Standard horizontal padding
- **px-8** (`2rem` horizontal) - Large horizontal padding

#### Margins
- **m-2** (`0.5rem` / 8px) - Small margin
- **m-4** (`1rem` / 16px) - Standard margin
- **mb-2** (`0.5rem` bottom) - Small bottom margin
- **mb-4** (`1rem` bottom) - Standard bottom margin
- **mb-6** (`1.5rem` bottom) - Medium bottom margin
- **mb-8** (`2rem` bottom) - Large bottom margin
- **mb-12** (`3rem` bottom) - Extra large bottom margin
- **mb-16** (`4rem` bottom) - Section bottom margin
- **mt-8** (`2rem` top) - Large top margin
- **mt-12** (`3rem` top) - Extra large top margin

#### Gaps
- **gap-2** (`0.5rem` / 8px) - Small gap
- **gap-4** (`1rem` / 16px) - Standard gap
- **gap-8** (`2rem` / 32px) - Large gap

### Border Radius
- **rounded-sm** (`0.125rem` / 2px) - Small radius
- **rounded** (`0.25rem` / 4px) - Standard radius
- **rounded-md** (`0.375rem` / 6px) - Medium radius
- **rounded-lg** (`0.5rem` / 8px) - Large radius
- **rounded-xl** (`0.75rem` / 12px) - Extra large radius
- **rounded-2xl** (`1rem` / 16px) - Very large radius
- **rounded-3xl** (`1.5rem` / 24px) - Extra extra large radius
- **rounded-full** (`9999px`) - Full circle

**Usage Examples:**
- **rounded-xl**: Buttons, cards
- **rounded-2xl**: Product cards, sections
- **rounded-3xl**: Logo container, hero elements
- **rounded-full**: Circular buttons, badges, icons

### Shadows
- **shadow-sm** - Small shadow
- **shadow** - Standard shadow
- **shadow-md** - Medium shadow
  - Usage: Sidebar, navigation
- **shadow-lg** - Large shadow
  - Usage: Cards, buttons
- **shadow-xl** - Extra large shadow
  - Usage: Product cards, buttons
- **shadow-2xl** - Very large shadow
  - Usage: Hero elements, floating elements
- **shadow-3xl** - Extra extra large shadow
  - Usage: Hero logo container

### Transitions & Animations

#### Transition Durations
- **duration-300** (`300ms`) - Standard transition
  - Usage: Button hovers, color changes
- **duration-500** (`500ms`) - Slow transition
  - Usage: Card hovers, complex animations
- **duration-700** (`700ms`) - Very slow transition
  - Usage: Image zoom effects

#### Transition Properties
- **transition-all** - All properties transition
  - Usage: Button hovers, card effects
- **transition-colors** - Color transitions only
  - Usage: Text color changes, background changes
- **transition-transform** - Transform transitions only
  - Usage: Scale effects, translate effects

#### Animation Types
- **animate-float** - Floating animation
  - Usage: Hero background icons
  - Delays: animation-delay-1000, animation-delay-2000, etc.

- **animate-fade-in-down** - Fade in from top
  - Usage: Logo and hero content
  - Duration: 500ms

- **animate-pulse** - Pulsing animation
  - Usage: Sound wave visualizations, loading states

- **animate-bounce** - Bouncing animation
  - Usage: Scroll indicator, loading states

#### Hover Effects
- **hover:scale-105** - Scale up on hover
  - Usage: Buttons, cards
- **hover:scale-110** - Scale up more on hover
  - Usage: Product images
- **hover:-translate-y-2** - Move up on hover
  - Usage: Product cards
- **hover:translate-x-1** - Move right on hover
  - Usage: Arrow icons
- **hover:animate-bounce** - Bounce on hover
  - Usage: Icon animations

### Layout & Grid

#### Container Widths
- **max-w-7xl** (`80rem` / 1280px) - Maximum container width
  - Usage: Main content containers

#### Grid Systems
- **grid-cols-1** - Single column
  - Usage: Mobile layouts
- **grid-cols-2** - Two columns
  - Usage: Tablet layouts
- **grid-cols-3** - Three columns
  - Usage: Desktop product grids

#### Flexbox
- **flex** - Flex container
- **flex-col** - Column direction
- **flex-row** - Row direction
- **items-center** - Center items vertically
- **justify-center** - Center items horizontally
- **justify-between** - Space between items
- **space-x-2** - Horizontal spacing
- **space-y-2** - Vertical spacing

### Component Design Patterns

#### Buttons
**Primary Button:**
```html
class="bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-900 transform hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl"
```
- Usage: Main CTAs, "Shop Now", "View All"
- States: Normal, hover (scale + shadow), active

**Secondary Button:**
```html
class="bg-white/90 dark:bg-white/10 backdrop-blur-xl text-gray-900 dark:text-white font-semibold rounded-xl border border-gray-300 dark:border-white/20 hover:bg-white dark:hover:bg-white/20 transform hover:scale-105 transition-all duration-300"
```
- Usage: Secondary CTAs, "Explore More"
- States: Normal, hover (scale + background change)

**Icon Button:**
```html
class="bg-white dark:bg-gray-800 p-2 rounded-full shadow-lg hover:bg-blue-600 dark:hover:bg-blue-600 transition-colors duration-300"
```
- Usage: Cart button, wishlist button
- States: Normal, hover (color change)

#### Cards
**Product Card:**
```html
class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500 overflow-hidden border border-gray-100 dark:border-gray-700"
```
- Usage: Product cards
- States: Normal, hover (lift + shadow increase)

**Hero Card:**
```html
class="bg-white/80 dark:bg-white/10 backdrop-blur-xl rounded-3xl border border-gray-200 dark:border-white/20 shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-500"
```
- Usage: Logo container, hero elements
- States: Normal, hover (scale + shadow increase)

#### Navigation
**Active Nav Item:**
```html
class="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
```
- Usage: Active navigation items

**Inactive Nav Item:**
```html
class="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
```
- Usage: Inactive navigation items
- States: Normal, hover (background change)

#### Badges
**Category Badge:**
```html
class="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium"
```
- Usage: Product category labels
- Style: Pill-shaped, primary color

#### Inputs (Future)
**Standard Input:**
```html
class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
```
- Usage: Form inputs
- States: Normal, focus (ring + border change)

### Dark Mode Implementation

#### Dark Mode Strategy
- **Method**: Class-based dark mode (`darkMode: 'class'`)
- **Toggle**: Controlled by `dark` class on HTML/body element
- **Persistence**: Stored in localStorage via settings store

#### Dark Mode Color Mapping
- **Backgrounds**: White → Gray-900, Gray-100 → Gray-800
- **Text**: Gray-900 → White, Gray-700 → White/90
- **Borders**: Gray-200 → Gray-700, Gray-300 → Gray-600
- **Primary**: Blue-600 → Blue-400
- **Secondary**: Purple-600 → Purple-400
- **Accent**: Indigo-600 → Indigo-400

#### Dark Mode Specific Classes
- **dark:bg-gray-900** - Primary background
- **dark:bg-gray-800** - Card background
- **dark:text-white** - Primary text
- **dark:text-white/90** - Body text (90% opacity)
- **dark:text-white/80** - Secondary text (80% opacity)
- **dark:border-gray-700** - Borders
- **dark:border-white/20** - Light borders (20% opacity)
- **dark:hover:bg-gray-700** - Hover backgrounds
- **dark:hover:bg-white/20** - Light hover backgrounds (20% opacity)

### Responsive Design

#### Breakpoints
- **sm** (`640px`) - Small devices (landscape phones)
- **md** (`768px`) - Medium devices (tablets)
- **lg** (`1024px`) - Large devices (desktops)
- **xl** (`1280px`) - Extra large devices

#### Responsive Patterns
- **Text Sizes**: `text-4xl md:text-6xl` - Larger text on desktop
- **Layouts**: `flex-col sm:flex-row` - Column on mobile, row on desktop
- **Grids**: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` - Responsive grid
- **Padding**: `px-4 sm:px-6 lg:px-8` - Increased padding on larger screens
- **Spacing**: `gap-4 md:gap-8` - Increased gap on larger screens

### Accessibility

#### Color Contrast
- All text colors meet WCAG AA standards
- Primary buttons have sufficient contrast
- Dark mode colors maintain accessibility

#### Focus States
- **focus:ring-2** - Focus ring on interactive elements
- **focus:ring-blue-500** - Blue focus ring
- **focus:border-transparent** - Remove border on focus

#### Screen Reader Support
- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support

### Icon System

#### Icon Library
- **Library**: Heroicons
- **Usage**: Via Nuxt Icon module
- **Syntax**: `<Icon name="heroicons:icon-name" />`

#### Common Icons
- **heroicons:shopping-bag** - Shopping/cart
- **heroicons:shopping-cart** - Cart
- **heroicons:arrow-right** - Right arrow
- **heroicons:arrow-left** - Left arrow
- **heroicons:play-circle** - Play button
- **heroicons:truck** - Shipping
- **heroicons:shield-check** - Warranty/protection
- **heroicons:star** - Star/rating
- **heroicons:speaker-wave** - Speaker
- **heroicons:musical-note** - Musical note
- **heroicons:headphones** - Headphones
- **heroicons:microphone** - Microphone
- **heroicons:chart-bar** - Chart/dashboard
- **heroicons:cube** - Products
- **heroicons:users** - Users
- **heroicons:chart-pie** - Analytics
- **heroicons:cog-6-tooth** - Settings
- **heroicons:exclamation-triangle** - Warning/alert

### Custom CSS Properties

#### Custom Animations
```css
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

@keyframes fade-in-down {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

#### Custom Gradients
- **Hero Gradient**: `radial-gradient(circle_at_center, var(--tw-gradient-stops))`
- **Sound Wave Pattern**: Radial gradient dots pattern

### Design Principles

#### Visual Hierarchy
1. **Primary**: Blue-600 for main actions and highlights
2. **Secondary**: Purple-400 for accents and gradients
3. **Tertiary**: Indigo-400 for additional highlights
4. **Neutral**: Gray scale for text and backgrounds

#### Spacing Consistency
- Base unit: 0.25rem (4px)
- Standard spacing: 1rem (16px)
- Section spacing: 2rem (32px)
- Large spacing: 4rem (64px)

#### Consistent Patterns
- Buttons: Rounded-xl with shadow and hover scale
- Cards: Rounded-2xl with shadow and hover lift
- Inputs: Rounded-lg with focus ring
- Navigation: Rounded-md with active background

#### Animation Guidelines
- Subtle animations for better UX
- Duration: 300-500ms for smooth transitions
- Hover effects: Scale, translate, color changes
- Loading: Pulse or bounce animations
- Avoid excessive animations that distract

### Brand Identity

#### Logo
- **Color**: Indigo-600 (light mode), Purple-400 (dark mode)
- **Style**: Rounded-3xl container with glass effect
- **Size**: 6xl (96px) container, 16 (64px) logo
- **Shadow**: 2xl with 3xl on hover

#### Brand Colors
- **Primary**: Blue-600
- **Secondary**: Purple-400
- **Accent**: Indigo-600
- **Support**: Gray scale for balance

#### Typography
- **Logo**: Font-black, 6xl-7xl
- **Headings**: Font-bold, 4xl-6xl
- **Body**: Font-normal/medium, base-xl
- **Small**: Font-normal, sm-xs

---

## Conclusion

PulseTunez is a comprehensive e-commerce platform designed for the Nigerian audio equipment market. The platform provides a complete shopping experience with robust features for both customers and administrators. The modular architecture, modern tech stack, and scalable design ensure the platform can grow with the business.

### Key Success Factors
1. **User Experience**: Intuitive interface with seamless navigation
2. **Payment Integration**: Local payment methods for Nigerian users
3. **Performance**: Fast load times and responsive design
4. **Security**: Robust security measures for data and payments
5. **Scalability**: Architecture designed for growth
6. **Support**: Local customer support and after-sales service

### Next Steps
1. Begin backend development following the specification
2. Implement payment integration with Paystack
3. Set up development environment with Docker
4. Conduct thorough testing
5. Deploy to production
6. Monitor and iterate based on user feedback

---

## Document Version
- **Version**: 1.0
- **Last Updated**: August 2026
- **Author**: PulseTunez Development Team
- **Status**: Complete

## Related Documents
- [BACKEND_SPECIFICATION.md](./BACKEND_SPECIFICATION.md) - Detailed backend API specification
- [BACKEND_PROMPT.md](./BACKEND_PROMPT.md) - AI prompt for backend development
