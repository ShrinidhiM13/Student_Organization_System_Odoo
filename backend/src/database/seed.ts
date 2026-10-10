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

  // 2. Seed Membership Plans
  const annualPlan = await prisma.membershipPlan.upsert({
    where: { id: 'plan-annual-student' },
    create: {
      id: 'plan-annual-student',
      name: 'Annual Club Membership',
      description: 'Full 1-year club membership with exclusive discounts and voting rights.',
      durationMonths: 12,
      price: 500.0,
      ticketDiscountPercent: 20.0,
      merchDiscountPercent: 15.0,
      benefits: 'Priority ticket booking, 20% discount on all gala tickets, 15% off hoodies, voting in annual committee elections.',
      isActive: true,
    },
    update: {
      price: 500.0,
      ticketDiscountPercent: 20.0,
      merchDiscountPercent: 15.0,
    },
  });

  const semesterPlan = await prisma.membershipPlan.upsert({
    where: { id: 'plan-semester-student' },
    create: {
      id: 'plan-semester-student',
      name: 'Semester Club Membership',
      description: '6-month club membership covering all semester events.',
      durationMonths: 6,
      price: 300.0,
      ticketDiscountPercent: 10.0,
      merchDiscountPercent: 10.0,
      benefits: '10% discount on event tickets and merchandise, access to member meetings.',
      isActive: true,
    },
    update: {
      price: 300.0,
      ticketDiscountPercent: 10.0,
      merchDiscountPercent: 10.0,
    },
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
        status: SubscriptionStatus.ACTIVE,
        endDate: oneYearLater,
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

  // 5. Seed Events
  const galaDate = new Date();
  galaDate.setDate(galaDate.getDate() + 14); // 2 weeks ahead
  const galaEndDate = new Date(galaDate.getTime() + 5 * 3600 * 1000);

  const galaEvent = await prisma.event.upsert({
    where: { id: 'event-spring-gala-2026' },
    create: {
      id: 'event-spring-gala-2026',
      title: 'Skyline Annual Spring Gala & Awards Night',
      description:
        'The biggest and most prestigious gathering of the year! Enjoy live performances, club achievements awards, dinner buffet, and networking.',
      location: 'Grand Ballroom, Campus Activity Center',
      startDate: galaDate,
      endDate: galaEndDate,
      accessType: EventAccessType.OPEN_TO_ALL,
      ticketPrice: 250.0,
      totalCapacity: 100,
      availableSeats: 98,
      maxVolunteers: 15,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622',
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {
      title: 'Skyline Annual Spring Gala & Awards Night',
      ticketPrice: 250.0,
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200',
    },
  });

  const membersEventDate = new Date();
  membersEventDate.setDate(membersEventDate.getDate() + 7);

  await prisma.event.upsert({
    where: { id: 'event-leadership-summit-2026' },
    create: {
      id: 'event-leadership-summit-2026',
      title: 'Exclusive Members Leadership & Mentorship Roundtables',
      description:
        'Members-only strategic session with alumni founders, resume reviews, and closed-door leadership workshop.',
      location: 'Seminar Hall 3B, Innovation Wing',
      startDate: membersEventDate,
      endDate: new Date(membersEventDate.getTime() + 3 * 3600 * 1000),
      accessType: EventAccessType.MEMBERS_ONLY,
      ticketPrice: 50.0,
      totalCapacity: 40,
      availableSeats: 40,
      maxVolunteers: 5,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=1200',
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {
      accessType: EventAccessType.MEMBERS_ONLY,
      imageUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=1200',
    },
  });

  // Assign Event Head to Gala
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
        title: 'Setup Entrance Registration Desk & QR Check-in Tablets',
        description: 'Verify badge printing, charge tablets, and test scanner connection with attendees.',
        priority: 'HIGH',
        deadline: galaDate,
        status: 'TODO',
        assignedToId: volunteerUser?.id,
        createdById: eventHeadUser.id,
      },
    });
  }

  // 6. Seed Merchandise
  const hoodie = await prisma.merchandiseProduct.upsert({
    where: { id: 'prod-skyline-hoodie' },
    create: {
      id: 'prod-skyline-hoodie',
      name: 'Skyline Heavyweight Collegiate Hoodie',
      description:
        'Premium 380 GSM combed cotton fleece hoodie with embroidered Skyline crest and double-layered warm hood.',
      basePrice: 899.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: 'S', color: 'Midnight Navy', stockQuantity: 25, sku: 'HOOD-NVY-S' },
          { size: 'M', color: 'Midnight Navy', stockQuantity: 30, sku: 'HOOD-NVY-M' },
          { size: 'L', color: 'Midnight Navy', stockQuantity: 20, sku: 'HOOD-NVY-L' },
          { size: 'XL', color: 'Midnight Navy', stockQuantity: 15, sku: 'HOOD-NVY-XL' },
        ],
      },
    },
    update: {
      basePrice: 899.0,
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800',
    },
  });

  await prisma.merchandiseProduct.upsert({
    where: { id: 'prod-skyline-tshirt' },
    create: {
      id: 'prod-skyline-tshirt',
      name: 'Skyline Minimalist Club T-Shirt',
      description: '100% organic breathable cotton t-shirt with screen-printed chest logo.',
      basePrice: 449.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: 'M', color: 'Jet Black', stockQuantity: 40, sku: 'TSH-BLK-M' },
          { size: 'L', color: 'Jet Black', stockQuantity: 35, sku: 'TSH-BLK-L' },
        ],
      },
    },
    update: {
      basePrice: 449.0,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
    },
  });

  await prisma.merchandiseProduct.upsert({
    where: { id: 'prod-skyline-exec-kit' },
    create: {
      id: 'prod-skyline-exec-kit',
      name: 'Members-Exclusive Executive Leather Journal & Pen',
      description: 'Handcrafted vegan leather journal with embossed monogram, gold gilt pages, and metal ballpoint pen.',
      basePrice: 299.0,
      isMembersOnly: true, // Members-only item!
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [{ size: 'Free Size', color: 'Cognac Brown', stockQuantity: 50, sku: 'EXEC-KIT-BRN' }],
      },
    },
    update: {
      isMembersOnly: true,
      basePrice: 299.0,
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
    },
  });

  // 7. Seed Fundraising Campaign
  const fundraiser = await prisma.fundraisingCampaign.upsert({
    where: { id: 'fund-spring-bake-sale' },
    create: {
      id: 'fund-spring-bake-sale',
      title: 'Spring Campus Charity Bake Sale & Club Fund',
      description:
        'Raising funds to sponsor student travel grants for national hackathon finalists and purchase new AV gear for the club.',
      targetAmount: 20000.0,
      collectedAmount: 8500.0,
      startDate: new Date(),
      status: FundraisingStatus.ACTIVE,
      headUserId: eventHeadUser?.id,
      createdById: createdUsers[Role.PRESIDENT]?.id || memberUser.id,
    },
    update: {
      targetAmount: 20000.0,
    },
  });

  // Sample Cash Contribution
  await prisma.fundraisingContribution.upsert({
    where: { receiptNumber: 'FND-INIT-001' },
    create: {
      campaignId: fundraiser.id,
      collectorId: volunteerUser?.id || memberUser.id,
      donorName: 'Prof. Ramesh K. (Faculty Advisor)',
      donorContact: '+91 9900112233',
      amount: 2500.0,
      paymentMode: PaymentMode.CASH,
      receiptNumber: 'FND-INIT-001',
      notes: 'Generous faculty donation at lunch table',
      collectedAt: new Date(),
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
