# ABC Spa

Build a comprehensive, modern full-stack web application for "Abc Spa", a luxury wellness center.

### 🎨 Visual Theme & Aesthetics

- Aesthetic: Modern, serene luxury spa vibe (warm beige, soft sage green, muted gold accents, clean whitespace, elegant typography).

- Include responsive navigation, smooth transitions, and intuitive role-based navigation.

---

### 👥 User Roles & Access Control

Implement role-based access control (RBAC) with 3 main portals, plus a public landing page:

1. Public / Customer

2. Freelance Therapist

3. Spa Manager / Admin

---

### 📜 Core Features & Views

#### 1. Public Landing Page (/)

- Hero section with high-res imagery, tagline, and quick "Book Treatment" CTA.

- Treatment Catalog: Cards displaying available treatments (e.g., Deep Tissue, Facial, Aromatherapy) with duration, price, and description.

- About Us & Testimonials section.

- Header with links: Home, Treatments, Customer Login, Therapist Portal, Admin Portal.

#### 2. Customer View & Booking Flow (/customer)

- Customer Auth: Sign up, login, and profile management.

- Booking Wizard:

  1. Select Treatment (duration, price).

  2. Select Date (Calendar picker).

  3. Select Time Slot: Hard constrained strictly to hourly slots from 9:00 AM to 5:00 PM (9:00, 10:00, 11:00, 12:00, 1:00, 2:00, 3:00, 4:00, 5:00 PM).

  4. Matching Algorithm: Time slots should ONLY be selectable if at least ONE freelancer therapist has submitted availability for that specific date/time and isn't already booked.

  5. Select Preferred Therapist (optional, or auto-assign available therapist).

  6. Checkout / Confirmation screen.

- Customer Dashboard: View upcoming appointments, booking history, and cancelation options.

#### 3. Freelance Therapist View (/therapist)

- Therapist Auth & Profile: Manage bio, specialties/treatments offered, and contact info.

- Availability Manager:

  - Weekly/Monthly grid selector.

  - Interface to toggle availability ON/OFF specifically for hourly slots (9 AM to 5 PM).

  - Ability to set recurring weekly shifts or bulk-submit availability for upcoming weeks.

- Schedule View: Calendar/List view showing assigned bookings, customer name, treatment type, and room/slot details.

- Earnings & Summary: Overview of completed sessions and total hours worked.

#### 4. Management / Admin Dashboard (/admin)

- Overview KPI Cards: Total bookings today/this week, revenue, active therapists, fill-rate percentage.

- Master Booking Calendar: Daily/weekly grid showing all 9 AM - 5 PM slots, assigned therapists, room status, and client bookings.

- Manual Override: Ability for managers to manually assign/reassign therapists, cancel bookings, or block off specific slots.

- Freelance Management: Approve new therapists, view therapist submission status (who submitted availability and who hasn't), and view payout reports.

- Treatment Management: CRUD operations to add, edit, or disable spa treatments and set prices.

---

### ⚙️ Business Rules & Database Architecture

- Time Constraints: Appointments strictly start on the hour between 9:00 AM and 5:00 PM.

- Overlap Prevention: A therapist cannot be booked for two concurrent appointments.

- Availability Logic: Available Slot = (Therapist Availability Exists for Date/Hour) AND (Therapist Has No Existing Booking at Date/Hour).

- Database Entities to scaffold (airtable):

  - users (id, email, role: customer/therapist/admin, full_name, phone)

  - treatments (id, title, description, duration_minutes, price)

  - therapist_availability (id, therapist_id, date, hour_slot [9..17], is_available)

  - bookings (id, customer_id, therapist_id, treatment_id, date, hour_slot, status: confirmed/cancelled/completed, created_at)

Please build the frontend UI using React, Tailwind CSS, Lucide icons, and Shadcn UI components, mock the database state cleanly with mock data first, and set up clear modular routes for all 3 portals.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ca7df217-2a79-4279-a0ff-598df376c4a2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
