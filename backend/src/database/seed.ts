import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma';
import {
  Role,
  UserStatus,
  EventAccessType,
  EventStatus,
  SubscriptionStatus,
  ApplicationStatus,
  PaymentMode,
  FundraisingStatus,
  PaymentType,
  PaymentStatus,
} from '@prisma/client';

async function seed() {
  console.log('Seeding Skyline Student Organization System database...');

  const defaultPassword = 'Password@123';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // 1. Seed Roles with Verified Emails Provided by User
  const roleAccounts = [
    {
      name: 'Shrinidhi M (President)',
      email: 'shrinidhimfreefire@gmail.com',
      role: Role.PRESIDENT,
      phone: '+91 9876543210',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Anish Barke (Treasurer)',
      email: 'anishbarke9741@gmail.com',
      role: Role.TREASURER,
      phone: '+91 9876543211',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Shrinidhi Head (Event Head)',
      email: 'shrinidhim9168@gmail.com',
      role: Role.EVENT_HEAD,
      phone: '+91 9876543212',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Anish Member (Active Member)',
      email: 'anishsdmcbm@gmail.com',
      role: Role.MEMBER,
      phone: '+91 9876543213',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Arkatva Volunteer (Volunteer)',
      email: 'arkatva.in@gmail.com',
      role: Role.VOLUNTEER,
      phone: '+91 9876543214',
      avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Campus Visitor (Guest)',
      email: 'visitor@skyline.edu',
      role: Role.BUYER_VISITOR,
      phone: '+91 9876543215',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    },
  ];

  const createdUsers: Record<Role, any> = {} as any;

  for (const acc of roleAccounts) {
    const user = await prisma.user.upsert({
      where: { email: acc.email.toLowerCase() },
      create: {
        name: acc.name,
        email: acc.email.toLowerCase(),
        passwordHash,
        primaryRole: acc.role,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        phone: acc.phone,
        avatarUrl: acc.avatarUrl,
        roleAssignments: {
          create: {
            role: acc.role,
            scope: 'GLOBAL',
            reason: 'System Seed Initial Provisioning',
            isActive: true,
          },
        },
      },
      update: {
        name: acc.name,
        passwordHash,
        primaryRole: acc.role,
        isEmailVerified: true,
        avatarUrl: acc.avatarUrl,
        phone: acc.phone,
      },
    });

    createdUsers[acc.role] = user;
    console.log(`[USER SEEDED]: ${acc.role} -> ${acc.email}`);
  }

  // 2. Seed Membership Plans (Monthly: 200, Annually: 2000)
  const monthlyPlan = await prisma.membershipPlan.upsert({
    where: { id: 'plan-monthly-student' },
    create: {
      id: 'plan-monthly-student',
      name: 'Monthly Membership',
      description: '1-month flexible collegiate membership with 20% event discounts and official digital pass.',
      durationMonths: 1,
      price: 200.0,
      ticketDiscountPercent: 20.0,
      merchDiscountPercent: 15.0,
      benefits: '20% ticket discount, Digital membership pass, Workshop access, Seat Rescue waitlist priority',
      isActive: true,
    },
    update: {
      name: 'Monthly Membership',
      description: '1-month flexible collegiate membership with 20% event discounts and official digital pass.',
      durationMonths: 1,
      price: 200.0,
      ticketDiscountPercent: 20.0,
      merchDiscountPercent: 15.0,
      isActive: true,
    },
  });

  const annualPlan = await prisma.membershipPlan.upsert({
    where: { id: 'plan-annual-student' },
    create: {
      id: 'plan-annual-student',
      name: 'Annual Membership',
      description: 'Full 1-year comprehensive collegiate membership with exclusive 20% discounts, voting rights, and priority passes.',
      durationMonths: 12,
      price: 2000.0,
      ticketDiscountPercent: 20.0,
      merchDiscountPercent: 20.0,
      benefits: 'Priority ticket booking, 20% discount on all flagship events, Annual committee voting rights, Official member pass',
      isActive: true,
    },
    update: {
      name: 'Annual Membership',
      description: 'Full 1-year comprehensive collegiate membership with exclusive 20% discounts, voting rights, and priority passes.',
      durationMonths: 12,
      price: 2000.0,
      ticketDiscountPercent: 20.0,
      merchDiscountPercent: 20.0,
      isActive: true,
    },
  });

  // Deactivate any other legacy plans so only Monthly (200) and Annual (2000) remain
  await prisma.membershipPlan.updateMany({
    where: { id: { notIn: ['plan-monthly-student', 'plan-annual-student'] } },
    data: { isActive: false },
  });

  // 3. Seed Student Verification Application & Active Subscription for Member
  const memberUser = createdUsers[Role.MEMBER];
  if (memberUser) {
    await prisma.studentVerificationApplication.upsert({
      where: { userId: memberUser.id },
      create: {
        userId: memberUser.id,
        studentIdNumber: 'SKY-2024-8841',
        institution: 'Skyline Institute of Technology',
        academicProgram: 'Computer Science & Engineering',
        graduationYear: 2027,
        idDocumentUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136',
        status: ApplicationStatus.APPROVED,
        reviewedById: createdUsers[Role.PRESIDENT]?.id,
        reviewedAt: new Date(),
      },
      update: {
        status: ApplicationStatus.APPROVED,
      },
    });

    const oneYearLater = new Date();
    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

    await prisma.membershipSubscription.upsert({
      where: { id: `sub-${memberUser.id}` },
      create: {
        id: `sub-${memberUser.id}`,
        userId: memberUser.id,
        planId: annualPlan.id,
        startDate: new Date(),
        endDate: oneYearLater,
        status: SubscriptionStatus.ACTIVE,
      },
      update: {
        planId: annualPlan.id,
        status: SubscriptionStatus.ACTIVE,
        endDate: oneYearLater,
      },
    });

    // Seed corresponding verified payment transaction for the membership dues
    await prisma.paymentTransaction.upsert({
      where: { transactionReference: `TXN-MEM-${memberUser.id}` },
      create: {
        transactionReference: `TXN-MEM-${memberUser.id}`,
        razorpayOrderId: `order_sub_${memberUser.id.substring(0, 8)}`,
        razorpayPaymentId: `pay_sub_${memberUser.id.substring(0, 8)}`,
        amount: 2000.0,
        currency: 'INR',
        type: PaymentType.MEMBERSHIP,
        status: PaymentStatus.CAPTURED,
        userId: memberUser.id,
        metadata: { planId: annualPlan.id, planName: 'Annual Membership' },
      },
      update: {
        status: PaymentStatus.CAPTURED,
        amount: 2000.0,
      },
    });
  }

  // 4. Seed Volunteer Application for Volunteer
  const volunteerUser = createdUsers[Role.VOLUNTEER];
  if (volunteerUser) {
    await prisma.volunteerApplication.upsert({
      where: { userId: volunteerUser.id },
      create: {
        userId: volunteerUser.id,
        studentIdNumber: 'SKY-2025-1092',
        institution: 'Skyline Institute of Technology',
        skills: 'Event management, registration desk, sound check',
        interests: 'Logistics, crowd management, social media',
        availability: 'Weekends & Friday afternoons',
        status: ApplicationStatus.APPROVED,
        reviewedById: createdUsers[Role.PRESIDENT]?.id,
        reviewedAt: new Date(),
      },
      update: {
        status: ApplicationStatus.APPROVED,
      },
    });
  }

  // 5. Seed Events (Indian Collegiate Fests & Symposia)
  const galaDate = new Date();
  galaDate.setDate(galaDate.getDate() + 14); // 2 weeks ahead
  const galaEndDate = new Date(galaDate.getTime() + 6 * 3600 * 1000);

  const galaEvent = await prisma.event.upsert({
    where: { id: 'event-tarang-fest-2026' },
    create: {
      id: 'event-tarang-fest-2026',
      title: 'Tarang 2026: Annual Inter-Collegiate Cultural Festival',
      description:
        'Skyline flagship 3-day cultural fest! Battle of the Bands, Classical & Western Dance face-offs, Choreo Night, Street Play, and Celebrity Musical Pro-Night.',
      location: 'Central Campus Grounds & Main Auditorium, Bengaluru',
      startDate: galaDate,
      endDate: galaEndDate,
      accessType: EventAccessType.OPEN_TO_ALL,
      ticketPrice: 299.0,
      totalCapacity: 500,
      availableSeats: 485,
      maxVolunteers: 25,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200',
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {
      title: 'Tarang 2026: Annual Inter-Collegiate Cultural Festival',
      ticketPrice: 299.0,
      imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200',
    },
  });

  const hackathonDate = new Date();
  hackathonDate.setDate(hackathonDate.getDate() + 5);
  await prisma.event.upsert({
    where: { id: 'event-daksh-hackathon-2026' },
    create: {
      id: 'event-daksh-hackathon-2026',
      title: 'Daksh 2026: 36-Hour National Collegiate AI & Web3 Hackathon',
      description:
        'National dev sprint with ₹2,00,000 in bounties! Mentorship from top tech founders, cloud credits, midnight pizza, and rapid prototype demos.',
      location: 'Dr. APJ Abdul Kalam Innovation Concourse',
      startDate: hackathonDate,
      endDate: new Date(hackathonDate.getTime() + 36 * 3600 * 1000),
      accessType: EventAccessType.OPEN_TO_ALL,
      ticketPrice: 149.0,
      totalCapacity: 200,
      availableSeats: 178,
      maxVolunteers: 12,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200',
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {
      title: 'Daksh 2026: 36-Hour National Collegiate AI & Web3 Hackathon',
      imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200',
    },
  });

  const membersEventDate = new Date();
  membersEventDate.setDate(membersEventDate.getDate() + 9);

  await prisma.event.upsert({
    where: { id: 'event-milan-alumni-gala-2026' },
    create: {
      id: 'event-milan-alumni-gala-2026',
      title: 'Milan 2026: Heritage Alumni Banquet & Mentorship Honors',
      description:
        'Members-exclusive leadership evening featuring startup alumni panels, career sponsorships, and dinner banquet with senior faculty.',
      location: 'Royal Senate Banquet Hall, Skyline Towers',
      startDate: membersEventDate,
      endDate: new Date(membersEventDate.getTime() + 4 * 3600 * 1000),
      accessType: EventAccessType.MEMBERS_ONLY,
      ticketPrice: 199.0,
      totalCapacity: 80,
      availableSeats: 72,
      maxVolunteers: 8,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200',
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {
      accessType: EventAccessType.MEMBERS_ONLY,
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200',
    },
  });

  // Assign Event Head to Tarang Fest
  const eventHeadUser = createdUsers[Role.EVENT_HEAD];
  if (eventHeadUser) {
    await prisma.eventHeadAssignment.upsert({
      where: { eventId_userId: { eventId: galaEvent.id, userId: eventHeadUser.id } },
      create: {
        eventId: galaEvent.id,
        userId: eventHeadUser.id,
        assignedById: createdUsers[Role.PRESIDENT]?.id || eventHeadUser.id,
      },
      update: {},
    });

    // Sample Task for volunteers
    await prisma.eventTask.create({
      data: {
        eventId: galaEvent.id,
        title: 'Setup Central Registration Deck & Fast-Track QR Scanner Gates',
        description: 'Verify badge printing, charge scanners, and test entrance validation tablets.',
        priority: 'HIGH',
        deadline: galaDate,
        status: 'TODO',
        assignedToId: volunteerUser?.id,
        createdById: eventHeadUser.id,
      },
    });
  }

  // 6. Seed Indian Collegiate Merchandise
  const hoodie = await prisma.merchandiseProduct.upsert({
    where: { id: 'prod-skyline-varsity-hoodie' },
    create: {
      id: 'prod-skyline-varsity-hoodie',
      name: 'Skyline Heavyweight Varsity Hoodie',
      description:
        'Official 420 GSM Indian organic combed cotton fleece. Features high-density gold Skyline crest embroidery, brass eyelets, and kangaroo pocket.',
      basePrice: 1299.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800',
    },
    update: {
      name: 'Skyline Heavyweight Varsity Hoodie',
      basePrice: 1299.0,
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800',
    },
  });

  const hoodieVariants = [
    { size: 'S', color: 'Midnight Navy', stockQuantity: 25, sku: 'HOOD-NVY-S' },
    { size: 'M', color: 'Midnight Navy', stockQuantity: 35, sku: 'HOOD-NVY-M' },
    { size: 'L', color: 'Midnight Navy', stockQuantity: 30, sku: 'HOOD-NVY-L' },
    { size: 'XL', color: 'Midnight Navy', stockQuantity: 15, sku: 'HOOD-NVY-XL' },
  ];
  for (const v of hoodieVariants) {
    await prisma.merchandiseVariant.upsert({
      where: { sku: v.sku },
      create: { ...v, productId: hoodie.id },
      update: { size: v.size, color: v.color, stockQuantity: v.stockQuantity, productId: hoodie.id },
    });
  }

  const tee = await prisma.merchandiseProduct.upsert({
    where: { id: 'prod-skyline-heritage-tee' },
    create: {
      id: 'prod-skyline-heritage-tee',
      name: 'Skyline Heritage Oversized Collegiate Tee',
      description: '240 GSM bio-washed pure cotton. Minimalist collegiate typography on chest and bold crest artwork on back.',
      basePrice: 599.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
    },
    update: {
      name: 'Skyline Heritage Oversized Collegiate Tee',
      basePrice: 599.0,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
    },
  });

  const teeVariants = [
    { size: 'M', color: 'Carbon Black', stockQuantity: 45, sku: 'TSH-BLK-M' },
    { size: 'L', color: 'Carbon Black', stockQuantity: 40, sku: 'TSH-BLK-L' },
    { size: 'XL', color: 'Carbon Black', stockQuantity: 20, sku: 'TSH-BLK-XL' },
  ];
  for (const v of teeVariants) {
    await prisma.merchandiseVariant.upsert({
      where: { sku: v.sku },
      create: { ...v, productId: tee.id },
      update: { size: v.size, color: v.color, stockQuantity: v.stockQuantity, productId: tee.id },
    });
  }

  const tote = await prisma.merchandiseProduct.upsert({
    where: { id: 'prod-skyline-canvas-tote' },
    create: {
      id: 'prod-skyline-canvas-tote',
      name: 'Handloom Canvas Tote Bag with Inner Zip',
      description: 'Heavyweight unbleached Indian cotton canvas with screen-printed campus map art and reinforced webbing straps. Fits 15-inch laptop.',
      basePrice: 349.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
    },
    update: {
      name: 'Handloom Canvas Tote Bag with Inner Zip',
      basePrice: 349.0,
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
    },
  });

  await prisma.merchandiseVariant.upsert({
    where: { sku: 'TOTE-ECRU' },
    create: { size: 'Free Size', color: 'Natural Ecru', stockQuantity: 60, sku: 'TOTE-ECRU', productId: tote.id },
    update: { size: 'Free Size', color: 'Natural Ecru', stockQuantity: 60, productId: tote.id },
  });

  const flask = await prisma.merchandiseProduct.upsert({
    where: { id: 'prod-skyline-copper-flask' },
    create: {
      id: 'prod-skyline-copper-flask',
      name: 'Matte Thermal Hydro Flask (750ml)',
      description: 'Double-wall vacuum insulation keeps chai hot for 12 hours. Food-grade stainless steel with laser-etched insignia.',
      basePrice: 699.0,
      isMembersOnly: true, // Members-only item!
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=800',
    },
    update: {
      name: 'Matte Thermal Hydro Flask (750ml)',
      isMembersOnly: true,
      basePrice: 699.0,
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=800',
    },
  });

  await prisma.merchandiseVariant.upsert({
    where: { sku: 'FLASK-BLK' },
    create: { size: '750ml', color: 'Matte Black', stockQuantity: 50, sku: 'FLASK-BLK', productId: flask.id },
    update: { size: '750ml', color: 'Matte Black', stockQuantity: 50, productId: flask.id },
  });

  // 7. Seed Fundraising Craft Exhibition Program & Customer Invoices
  const craftExhibition = await prisma.fundraisingCampaign.upsert({
    where: { id: 'fund-craft-exhibition-2026' },
    create: {
      id: 'fund-craft-exhibition-2026',
      title: 'Pratibha 2026: Campus Artisan Craft Exhibition & Sale',
      description:
        'Organized by Skyline Activities Council. Student artisans and craft clubs conduct live sales of handmade pottery, Warli paintings, macrame accessories, and bookmarks. All customer purchases receive verified invoices that directly credit the student equipment fund.',
      targetAmount: 50000.0,
      collectedAmount: 22450.0,
      startDate: new Date(),
      status: FundraisingStatus.ACTIVE,
      headUserId: eventHeadUser?.id,
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {
      title: 'Pratibha 2026: Campus Artisan Craft Exhibition & Sale',
      targetAmount: 50000.0,
      headUserId: eventHeadUser?.id,
    },
  });

  // Seed Verified Customer Invoices generated by Event Head
  await prisma.fundraisingContribution.upsert({
    where: { receiptNumber: 'INV-CRAFT-2026-001' },
    create: {
      campaignId: craftExhibition.id,
      collectorId: eventHeadUser?.id || memberUser.id,
      donorName: 'Dr. Meenakshi Sundaram (HOD Physics)',
      donorContact: '+91 9845012345',
      amount: 2400.0,
      paymentMode: PaymentMode.CASH,
      receiptNumber: 'INV-CRAFT-2026-001',
      notes: '2x Handcrafted Terracotta Vases, 3x Warli Bookmarks',
      collectedAt: new Date(Date.now() - 2 * 3600 * 1000),
    },
    update: {},
  });

  await prisma.fundraisingContribution.upsert({
    where: { receiptNumber: 'INV-CRAFT-2026-002' },
    create: {
      campaignId: craftExhibition.id,
      collectorId: eventHeadUser?.id || memberUser.id,
      donorName: 'Rohan Varma (Mechanical Engineering)',
      donorContact: '+91 9886123456',
      amount: 1150.0,
      paymentMode: PaymentMode.CASH,
      receiptNumber: 'INV-CRAFT-2026-002',
      notes: '1x Macrame Laptop Sleeve, 1x Clay Desk Planter',
      collectedAt: new Date(Date.now() - 5 * 3600 * 1000),
    },
    update: {},
  });

  await prisma.fundraisingContribution.upsert({
    where: { receiptNumber: 'INV-CRAFT-2026-003' },
    create: {
      campaignId: craftExhibition.id,
      collectorId: eventHeadUser?.id || memberUser.id,
      donorName: 'Sneha Patil (Alumni, Batch 2023)',
      donorContact: '+91 9741234567',
      amount: 1800.0,
      paymentMode: PaymentMode.CASH,
      receiptNumber: 'INV-CRAFT-2026-003',
      notes: '4x Hand-painted Ceramic Tea Coasters, 2x Bamboo Bookmarks',
      collectedAt: new Date(Date.now() - 24 * 3600 * 1000),
    },
    update: {},
  });

  // 8. Seed Budget
  await prisma.budget.upsert({
    where: { id: 'budget-fy2026-spring' },
    create: {
      id: 'budget-fy2026-spring',
      title: 'Spring 2026 Semester Operations & Event Budget',
      fiscalYear: '2025-2026',
      allocatedAmount: 40000.0,
      spentAmount: 8500.0,
      createdById: createdUsers[Role.TREASURER]?.id || memberUser.id,
    },
    update: {},
  });

  // 9. Seed Announcements & Blogs
  await prisma.announcement.create({
    data: {
      title: 'Welcome to the Skyline Student Association Portal!',
      content:
        'We are thrilled to launch the new unified Skyline Student Organization platform. Access member dues, ticket bookings, merchandise, and volunteer signups all in one place!',
      targetAudience: 'ALL',
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
      isPublished: true,
    },
  });

  await prisma.blogPost.upsert({
    where: { slug: 'welcome-to-skyline-spring-semester-2026' },
    create: {
      slug: 'welcome-to-skyline-spring-semester-2026',
      title: 'Welcome to Skyline: What We Have Planned for Spring 2026',
      content:
        'A comprehensive overview of our upcoming hackathons, campus cultural nights, executive mentorship cohorts, and the much-awaited Annual Spring Gala.',
      category: 'Announcements',
      tags: 'Spring2026, Gala, Welcome, Community',
      accessType: EventAccessType.OPEN_TO_ALL,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      authorId: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {},
  });

  console.log('Database seeding successfully completed!');
}

seed()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  });
