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
  TaskPriority,
  TaskStatus,
  AssignmentStatus,
  ClaimStatus,
  ExpenseCategory,
  AdjustmentType,
  AudienceType,
  HandoverStatus,
  DeliveryType,
  OrderStatus,
  BookingStatus,
  WaitlistStatus,
} from '@prisma/client';
import { cacheService } from '../shared/services/cache.service';

async function cleanDatabase() {
  console.log('🧹 Purging existing database tables...');
  const tableNames = [
    'RefundRecord',
    'PaymentTransaction',
    'MerchandiseOrderItem',
    'MerchandiseOrder',
    'MerchandiseVariant',
    'MerchandiseProduct',
    'FundraisingContribution',
    'FundraisingCampaign',
    'Sponsor',
    'ExpenseReceipt',
    'ExpenseClaim',
    'Budget',
    'FinancialAdjustment',
    'Ticket',
    'TicketBooking',
    'WaitlistEntry',
    'EventTask',
    'EventVolunteerAssignment',
    'EventHeadAssignment',
    'EventArchive',
    'BlogVersion',
    'BlogPost',
    'Announcement',
    'HandoverChecklistItem',
    'LeadershipHandover',
    'AuditLog',
    'SystemNotification',
    'Event',
    'MembershipSubscription',
    'MembershipPlan',
    'StudentVerificationApplication',
    'VolunteerApplication',
    'RoleChangeHistory',
    'RoleAssignment',
    'User',
  ];

  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
  for (const table of tableNames) {
    try {
      await prisma.$executeRawUnsafe(`TRUNCATE TABLE \`${table}\`;`);
    } catch (err: any) {
      console.warn(`Could not truncate table ${table}:`, err.message);
    }
  }
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
  console.log('✅ All tables successfully purged and reset.');
}

async function seed() {
  console.log('🚀 Seeding Skyline Student Organization System with comprehensive Indian collegiate data...\n');

  // 1. Purge existing data
  await cleanDatabase();

  const defaultPassword = 'Password@123';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // 2. Core Leadership and Real Accounts (Anish & Shrinidhi)
  const coreAccounts = [
    {
      name: 'Shrinidhi M (President)',
      email: 'shrinidhimfreefire@gmail.com',
      role: Role.PRESIDENT,
      phone: '+91 9845123401',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Anish Barke (Treasurer)',
      email: 'anishbarke9741@gmail.com',
      role: Role.TREASURER,
      phone: '+91 9845123402',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Shrinidhi M (Cultural Event Head)',
      email: 'shrinidhim9168@gmail.com',
      role: Role.EVENT_HEAD,
      phone: '+91 9845123403',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Shrinidhi M (Technical Head)',
      email: 'shrinidhimbrazil@gmail.com',
      role: Role.EVENT_HEAD,
      phone: '+91 9845123404',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Anish Barke (Senior Active Member)',
      email: 'anishsdmcbm@gmail.com',
      role: Role.MEMBER,
      phone: '+91 9845123405',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Arkatva Volunteer (Lead Organizing Crew)',
      email: 'arkatva.in@gmail.com',
      role: Role.VOLUNTEER,
      phone: '+91 9845123406',
      avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Campus Visitor (Guest)',
      email: 'visitor@skyline.edu',
      role: Role.BUYER_VISITOR,
      phone: '+91 9845123407',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    },
  ];

  const userMap: Record<string, any> = {};

  for (const acc of coreAccounts) {
    const user = await prisma.user.create({
      data: {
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
    });
    userMap[acc.email.toLowerCase()] = user;
    console.log(`👤 Seeded core user: [${acc.role}] ${acc.name} (${acc.email})`);
  }

  // 3. Seed Additional Indian Event Heads & Volunteers
  const additionalOfficers = [
    {
      name: 'Priya Sharma (Sports Head)',
      email: 'priya.sharma@skyline.org',
      role: Role.EVENT_HEAD,
      phone: '+91 9845211001',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Karthik Nair (Hackathon Lead)',
      email: 'karthik.nair@skyline.org',
      role: Role.EVENT_HEAD,
      phone: '+91 9845211002',
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Rohan Varma (Audio & Stage Volunteer)',
      email: 'rohan.varma@skyline.org',
      role: Role.VOLUNTEER,
      phone: '+91 9845211003',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Aditi Rao (Hospitality Volunteer)',
      email: 'aditi.rao@skyline.org',
      role: Role.VOLUNTEER,
      phone: '+91 9845211004',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Rajesh Kumar (Security & Gates Volunteer)',
      email: 'rajesh.kumar@skyline.org',
      role: Role.VOLUNTEER,
      phone: '+91 9845211005',
      avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Pooja Hegde (Media & Photography Volunteer)',
      email: 'pooja.hegde@skyline.org',
      role: Role.VOLUNTEER,
      phone: '+91 9845211006',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Vikram Joshi (First Aid & Medical Volunteer)',
      email: 'vikram.joshi@skyline.org',
      role: Role.VOLUNTEER,
      phone: '+91 9845211007',
      avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Divya Bhat (Helpdesk Volunteer)',
      email: 'divya.bhat@skyline.org',
      role: Role.VOLUNTEER,
      phone: '+91 9845211008',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Varun Kamath (Merch Store Volunteer)',
      email: 'varun.kamath@skyline.org',
      role: Role.VOLUNTEER,
      phone: '+91 9845211009',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    },
  ];

  for (const off of additionalOfficers) {
    const user = await prisma.user.create({
      data: {
        name: off.name,
        email: off.email.toLowerCase(),
        passwordHash,
        primaryRole: off.role,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        phone: off.phone,
        avatarUrl: off.avatarUrl,
        roleAssignments: {
          create: {
            role: off.role,
            scope: 'GLOBAL',
            reason: 'Council Appointed Officer',
            isActive: true,
          },
        },
      },
    });
    userMap[off.email.toLowerCase()] = user;
  }

  // 4. Seed 15 Active Members
  const activeMembersData = [
    { name: 'Rahul Deshmukh', email: 'rahul.deshmukh@skyline.org', phone: '+91 9845311011', institution: 'SDM College of Business Management, Mangalore', program: 'BBA Finance', year: 2026 },
    { name: 'Kavya Iyer', email: 'kavya.iyer@skyline.org', phone: '+91 9845311012', institution: 'NITK Surathkal', program: 'B.Tech Computer Science', year: 2027 },
    { name: 'Nihal Shetty', email: 'nihal.shetty@skyline.org', phone: '+91 9845311013', institution: 'St. Aloysius College (Autonomous)', program: 'B.Com Professional', year: 2026 },
    { name: 'Ananya Sen', email: 'ananya.sen@skyline.org', phone: '+91 9845311014', institution: 'Manipal Institute of Technology', program: 'B.Tech AI & Data Science', year: 2027 },
    { name: 'Tanmay Kulkarni', email: 'tanmay.kulkarni@skyline.org', phone: '+91 9845311015', institution: 'RV College of Engineering, Bengaluru', program: 'B.E Information Science', year: 2026 },
    { name: 'Swathi Nayak', email: 'swathi.nayak@skyline.org', phone: '+91 9845311016', institution: 'Canara College, Mangalore', program: 'BCA Cloud Computing', year: 2027 },
    { name: 'Pranav Menon', email: 'pranav.menon@skyline.org', phone: '+91 9845311017', institution: 'St. Joseph Engineering College', program: 'B.E Mechanical', year: 2026 },
    { name: 'Harish Gowda', email: 'harish.gowda@skyline.org', phone: '+91 9845311018', institution: 'SDM College of Business Management', program: 'BCA Cyber Security', year: 2028 },
    { name: 'Shreya Prabhu', email: 'shreya.prabhu@skyline.org', phone: '+91 9845311019', institution: 'NITK Surathkal', program: 'B.Tech Electronics & Comm', year: 2027 },
    { name: 'Sachin Hegde', email: 'sachin.hegde@skyline.org', phone: '+91 9845311020', institution: 'St. Aloysius College', program: 'B.Sc Statistics & AI', year: 2026 },
    { name: 'Megha Rao', email: 'megha.rao@skyline.org', phone: '+91 9845311021', institution: 'Manipal University', program: 'B.Des Product Design', year: 2027 },
    { name: 'Akash Poojary', email: 'akash.poojary@skyline.org', phone: '+91 9845311022', institution: 'Mangalore University Campus', program: 'MBA Marketing', year: 2026 },
    { name: 'Sneha Patil', email: 'sneha.patil@skyline.org', phone: '+91 9845311023', institution: 'SDM College of Business Management', program: 'BBA Aviation & Travel', year: 2027 },
    { name: 'Chetan Acharya', email: 'chetan.acharya@skyline.org', phone: '+91 9845311024', institution: 'NMAM Institute of Technology, Nitte', program: 'B.Tech Robotics & AI', year: 2026 },
    { name: 'Rashmi Shenoy', email: 'rashmi.shenoy@skyline.org', phone: '+91 9845311025', institution: 'St. Agnes College, Mangalore', program: 'B.Com Corporate Secretaryship', year: 2027 },
  ];

  for (const mem of activeMembersData) {
    const user = await prisma.user.create({
      data: {
        name: mem.name,
        email: mem.email.toLowerCase(),
        passwordHash,
        primaryRole: Role.MEMBER,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        phone: mem.phone,
        roleAssignments: {
          create: {
            role: Role.MEMBER,
            scope: 'GLOBAL',
            reason: 'Collegiate Member Registration',
            isActive: true,
          },
        },
        studentApplication: {
          create: {
            studentIdNumber: `SKY-${mem.year}-${Math.floor(1000 + Math.random() * 9000)}`,
            institution: mem.institution,
            academicProgram: mem.program,
            graduationYear: mem.year,
            idDocumentUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=800',
            status: ApplicationStatus.APPROVED,
            reviewedById: userMap['shrinidhimfreefire@gmail.com'].id,
            reviewedAt: new Date(),
          },
        },
      },
    });
    userMap[mem.email.toLowerCase()] = user;
  }

  // 5. Seed 21 Prospective Students with PENDING Verifications (fills the verification queue accurately)
  const pendingApplicantsData = [
    { name: 'Gautam Singhania', email: 'gautam.singhania@gmail.com', phone: '+91 9741001001', institution: 'SDM College of Business Management', program: 'BCA', year: 2027 },
    { name: 'Deepika Pillai', email: 'deepika.pillai@gmail.com', phone: '+91 9741001002', institution: 'NITK Surathkal', program: 'B.Tech Mechanical', year: 2028 },
    { name: 'Abhishek Banerjee', email: 'abhishek.banerjee@gmail.com', phone: '+91 9741001003', institution: 'St. Aloysius College', program: 'B.Sc Data Science', year: 2027 },
    { name: 'Meera Nambiar', email: 'meera.nambiar@gmail.com', phone: '+91 9741001004', institution: 'Manipal Institute of Technology', program: 'B.Tech CSE', year: 2028 },
    { name: 'Arjun Reddy', email: 'arjun.reddy@gmail.com', phone: '+91 9741001005', institution: 'Canara Engineering College', program: 'B.E ISE', year: 2026 },
    { name: 'Ritika Gupta', email: 'ritika.gupta@gmail.com', phone: '+91 9741001006', institution: 'RV College of Engineering', program: 'B.E Electronics', year: 2027 },
    { name: 'Naveen Prasad', email: 'naveen.prasad@gmail.com', phone: '+91 9741001007', institution: 'SDM College of Business Management', program: 'B.Com ACCA', year: 2028 },
    { name: 'Ishita Roy', email: 'ishita.roy@gmail.com', phone: '+91 9741001008', institution: 'St. Aloysius College', program: 'BA Journalism', year: 2026 },
    { name: 'Siddharth Jain', email: 'siddharth.jain@gmail.com', phone: '+91 9741001009', institution: 'NITK Surathkal', program: 'B.Tech Civil', year: 2027 },
    { name: 'Preeti Choudhary', email: 'preeti.choudhary@gmail.com', phone: '+91 9741001010', institution: 'Yenepoya Institute of Technology', program: 'B.E AI', year: 2028 },
    { name: 'Kishore Acharya', email: 'kishore.acharya@gmail.com', phone: '+91 9741001011', institution: 'SDM College of Business Management', program: 'BBA Logistics', year: 2027 },
    { name: 'Sandhya Murthy', email: 'sandhya.murthy@gmail.com', phone: '+91 9741001012', institution: 'Canara College', program: 'B.Com Tax Procedure', year: 2026 },
    { name: 'Ganesh Pai', email: 'ganesh.pai@gmail.com', phone: '+91 9741001013', institution: 'St. Joseph Engineering College', program: 'B.E CSE', year: 2027 },
    { name: 'Bhavana Karkera', email: 'bhavana.karkera@gmail.com', phone: '+91 9741001014', institution: 'SDM Law College, Mangalore', program: 'BA LLB', year: 2028 },
    { name: 'Manoj Suvarna', email: 'manoj.suvarna@gmail.com', phone: '+91 9741001015', institution: 'Mangalore University Campus', program: 'M.Sc Computer Science', year: 2026 },
    { name: 'Pavitra Bhat', email: 'pavitra.bhat@gmail.com', phone: '+91 9741001016', institution: 'Govt First Grade College, Carstreet', program: 'B.Sc Physics', year: 2027 },
    { name: 'Keerthi Kumar', email: 'keerthi.kumar@gmail.com', phone: '+91 9741001017', institution: 'Alvas College, Moodbidri', program: 'B.Com Human Resource', year: 2028 },
    { name: 'Vandana Rao', email: 'vandana.rao@gmail.com', phone: '+91 9741001018', institution: 'Bhandarkars Arts & Science College', program: 'BCA Web Technologies', year: 2026 },
    { name: 'Darshan Kotian', email: 'darshan.kotian@gmail.com', phone: '+91 9741001019', institution: 'Srinivas University Institute of Tech', program: 'B.Tech Cloud & Cyber', year: 2027 },
    { name: 'Sahana Hegde', email: 'sahana.hegde@gmail.com', phone: '+91 9741001020', institution: 'SDM College of Business Management', program: 'BBA Entrepreneurship', year: 2028 },
    { name: 'Chirag Ullal', email: 'chirag.ullal@gmail.com', phone: '+91 9741001021', institution: 'Sahyadri College of Eng & Management', program: 'B.E Data Science', year: 2027 },
  ];

  for (const app of pendingApplicantsData) {
    const user = await prisma.user.create({
      data: {
        name: app.name,
        email: app.email.toLowerCase(),
        passwordHash,
        primaryRole: Role.BUYER_VISITOR,
        status: UserStatus.PENDING_VERIFICATION,
        isEmailVerified: true,
        phone: app.phone,
        studentApplication: {
          create: {
            studentIdNumber: `PEND-${app.year}-${Math.floor(1000 + Math.random() * 9000)}`,
            institution: app.institution,
            academicProgram: app.program,
            graduationYear: app.year,
            idDocumentUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=800',
            status: ApplicationStatus.PENDING,
          },
        },
      },
    });
    userMap[app.email.toLowerCase()] = user;
  }

  // 6. Seed Volunteer Applications (Arkatva + 3 applicants)
  await prisma.volunteerApplication.create({
    data: {
      userId: userMap['arkatva.in@gmail.com'].id,
      studentIdNumber: 'SKY-2025-1092',
      institution: 'SDM College of Business Management',
      skills: 'Sound engineering, Stage logistics, Fast-track check-in',
      interests: 'Audio console, Crowd management, VIP protocol',
      availability: 'All collegiate event days & weekends',
      status: ApplicationStatus.APPROVED,
      reviewedById: userMap['shrinidhimfreefire@gmail.com'].id,
      reviewedAt: new Date(),
    },
  });

  const pendingVolunteerApplicants = [
    'gautam.singhania@gmail.com',
    'meera.nambiar@gmail.com',
    'ritika.gupta@gmail.com',
  ];
  for (const email of pendingVolunteerApplicants) {
    await prisma.volunteerApplication.create({
      data: {
        userId: userMap[email].id,
        studentIdNumber: `VOL-${Math.floor(1000 + Math.random() * 9000)}`,
        institution: 'Campus Collegiate Network',
        skills: 'Social media reel creation, anchoring, banner design',
        interests: 'Fest coordination, registration desk',
        availability: 'Evenings & Saturdays',
        status: ApplicationStatus.PENDING,
      },
    });
  }

  // 7. Seed Membership Plans (Monthly: ₹200, Annual: ₹2,000)
  const monthlyPlan = await prisma.membershipPlan.create({
    data: {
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
  });

  const annualPlan = await prisma.membershipPlan.create({
    data: {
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
  });

  // Assign Active Annual Subscription to Anish Member
  const oneYearLater = new Date();
  oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

  await prisma.membershipSubscription.create({
    data: {
      id: `sub-${userMap['anishsdmcbm@gmail.com'].id}`,
      userId: userMap['anishsdmcbm@gmail.com'].id,
      planId: annualPlan.id,
      startDate: new Date(),
      endDate: oneYearLater,
      status: SubscriptionStatus.ACTIVE,
    },
  });

  // Payment for Anish Member
  await prisma.paymentTransaction.create({
    data: {
      transactionReference: `TXN-MEM-${userMap['anishsdmcbm@gmail.com'].id.slice(0, 8)}`,
      razorpayOrderId: `order_mem_${Math.floor(100000 + Math.random() * 900000)}`,
      razorpayPaymentId: `pay_mem_${Math.floor(100000 + Math.random() * 900000)}`,
      amount: 2000.0,
      currency: 'INR',
      type: PaymentType.MEMBERSHIP,
      status: PaymentStatus.CAPTURED,
      userId: userMap['anishsdmcbm@gmail.com'].id,
      metadata: { planId: annualPlan.id, planName: 'Annual Membership' },
    },
  });

  // Assign Subscriptions to 5 other members
  const subscribedEmails = [
    'rahul.deshmukh@skyline.org',
    'kavya.iyer@skyline.org',
    'nihal.shetty@skyline.org',
    'ananya.sen@skyline.org',
    'tanmay.kulkarni@skyline.org',
  ];
  for (const email of subscribedEmails) {
    const user = userMap[email];
    await prisma.membershipSubscription.create({
      data: {
        userId: user.id,
        planId: annualPlan.id,
        startDate: new Date(),
        endDate: oneYearLater,
        status: SubscriptionStatus.ACTIVE,
      },
    });
    await prisma.paymentTransaction.create({
      data: {
        transactionReference: `TXN-MEM-${user.id.slice(0, 8)}`,
        razorpayOrderId: `order_mem_${Math.floor(100000 + Math.random() * 900000)}`,
        razorpayPaymentId: `pay_mem_${Math.floor(100000 + Math.random() * 900000)}`,
        amount: 2000.0,
        currency: 'INR',
        type: PaymentType.MEMBERSHIP,
        status: PaymentStatus.CAPTURED,
        userId: user.id,
        metadata: { planId: annualPlan.id, planName: 'Annual Membership' },
      },
    });
  }

  // 8. Seed Events with Heads, Volunteers & Tasks Connected
  const tarangStartDate = new Date(Date.now() + 14 * 24 * 3600 * 1000); // 2 weeks ahead
  const tarangEndDate = new Date(tarangStartDate.getTime() + 8 * 3600 * 1000);

  const tarangEvent = await prisma.event.create({
    data: {
      id: 'event-tarang-fest-2026',
      title: 'Tarang 2026: Annual Inter-Collegiate Cultural Festival',
      description:
        'Skyline flagship 3-day cultural fest! Battle of the Bands, Classical & Western Dance face-offs, Choreo Night, Street Play, and Celebrity Musical Pro-Night.',
      location: 'Central Campus Grounds & Main Auditorium, Mangalore',
      startDate: tarangStartDate,
      endDate: tarangEndDate,
      accessType: EventAccessType.OPEN_TO_ALL,
      ticketPrice: 299.0,
      totalCapacity: 500,
      availableSeats: 462,
      maxVolunteers: 25,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  // Assign Event Head to Tarang
  const culturalHead = userMap['shrinidhim9168@gmail.com'];
  await prisma.eventHeadAssignment.create({
    data: {
      eventId: tarangEvent.id,
      userId: culturalHead.id,
      assignedById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });
  await prisma.roleAssignment.create({
    data: {
      id: `role-head-${culturalHead.id}-${tarangEvent.id}`,
      userId: culturalHead.id,
      role: Role.EVENT_HEAD,
      scope: `EVENT:${tarangEvent.id}`,
      reason: 'Appointed as Cultural Fest Lead for Tarang 2026',
      isActive: true,
      assignedById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  // Assign Volunteers to Tarang
  const tarangVolunteers = [
    { email: 'arkatva.in@gmail.com', role: 'Lead Stage & Sound Coordinator' },
    { email: 'rohan.varma@skyline.org', role: 'Audio PA System & Acoustic Console' },
    { email: 'aditi.rao@skyline.org', role: 'Guest Protocol & Green Room Liaison' },
    { email: 'rajesh.kumar@skyline.org', role: 'Campus Security & Gate Validator' },
    { email: 'pooja.hegde@skyline.org', role: 'Photography & Live Reel Producer' },
  ];

  for (const vol of tarangVolunteers) {
    const volUser = userMap[vol.email];
    await prisma.eventVolunteerAssignment.create({
      data: {
        eventId: tarangEvent.id,
        userId: volUser.id,
        roleTitle: vol.role,
        status: AssignmentStatus.ASSIGNED,
        assignedById: culturalHead.id,
      },
    });
  }

  // Assign Specific Real Tasks for Tarang Volunteers
  await prisma.eventTask.createMany({
    data: [
      {
        eventId: tarangEvent.id,
        title: 'Setup Central Registration Deck & Fast-Track QR Scanner Gates',
        description: 'Position 4 fast barcode scanner tables at North Gate, verify lanyard badge stock, and test offline tablet cache.',
        priority: TaskPriority.HIGH,
        deadline: tarangStartDate,
        status: TaskStatus.IN_PROGRESS,
        assignedToId: userMap['arkatva.in@gmail.com'].id,
        createdById: culturalHead.id,
      },
      {
        eventId: tarangEvent.id,
        title: 'Sound Check & Main Stage Audio Console Calibration',
        description: 'Perform 48-channel sound balance for rock bands, test 8 cordless Shure microphones, and verify feedback suppressor.',
        priority: TaskPriority.URGENT,
        deadline: tarangStartDate,
        status: TaskStatus.TODO,
        assignedToId: userMap['rohan.varma@skyline.org'].id,
        createdById: culturalHead.id,
      },
      {
        eventId: tarangEvent.id,
        title: 'Guest of Honor Protocol & Green Room Hospitality',
        description: 'Receive Chief Guest Dr. Meenakshi Sundaram at Main Portico, prepare welcome shawls, bouquets, and bottled water.',
        priority: TaskPriority.HIGH,
        deadline: tarangStartDate,
        status: TaskStatus.TODO,
        assignedToId: userMap['aditi.rao@skyline.org'].id,
        createdById: culturalHead.id,
      },
      {
        eventId: tarangEvent.id,
        title: 'Crowd Management & Emergency Fire Exit Barricade Inspection',
        description: 'Inspect all 6 fire exit doorways, ensure zero chair blockages, test public address megaphone, and brief NCC volunteers.',
        priority: TaskPriority.MEDIUM,
        deadline: tarangStartDate,
        status: TaskStatus.COMPLETED,
        assignedToId: userMap['rajesh.kumar@skyline.org'].id,
        createdById: culturalHead.id,
      },
      {
        eventId: tarangEvent.id,
        title: 'Live Stage Reels & Photo Editing for Social Media',
        description: 'Capture 4K highlight reels of Pro-Night musical band and publish hourly Instagram updates with #SkylineTarang2026.',
        priority: TaskPriority.MEDIUM,
        deadline: tarangStartDate,
        status: TaskStatus.IN_PROGRESS,
        assignedToId: userMap['pooja.hegde@skyline.org'].id,
        createdById: culturalHead.id,
      },
    ],
  });

  // Event 2: Daksh 2026 National Hackathon
  const hackStartDate = new Date(Date.now() + 6 * 24 * 3600 * 1000);
  const hackEndDate = new Date(hackStartDate.getTime() + 36 * 3600 * 1000);

  const hackEvent = await prisma.event.create({
    data: {
      id: 'event-daksh-hackathon-2026',
      title: 'Daksh 2026: 36-Hour National Collegiate AI & Web3 Hackathon',
      description:
        'National dev sprint with ₹2,00,000 in cash bounties! Mentorship from top tech founders, cloud credits, midnight pizza, and rapid prototype demos.',
      location: 'Dr. APJ Abdul Kalam Innovation Concourse, Skyline Campus',
      startDate: hackStartDate,
      endDate: hackEndDate,
      accessType: EventAccessType.OPEN_TO_ALL,
      ticketPrice: 149.0,
      totalCapacity: 200,
      availableSeats: 182,
      maxVolunteers: 15,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  // Assign Tech Head to Hackathon
  const techHead = userMap['shrinidhimbrazil@gmail.com'];
  await prisma.eventHeadAssignment.create({
    data: {
      eventId: hackEvent.id,
      userId: techHead.id,
      assignedById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });
  await prisma.roleAssignment.create({
    data: {
      id: `role-head-${techHead.id}-${hackEvent.id}`,
      userId: techHead.id,
      role: Role.EVENT_HEAD,
      scope: `EVENT:${hackEvent.id}`,
      reason: 'Appointed as Technical Lead for Daksh Hackathon 2026',
      isActive: true,
      assignedById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  // Assign Hackathon Volunteers & Tasks
  await prisma.eventVolunteerAssignment.create({
    data: {
      eventId: hackEvent.id,
      userId: userMap['arkatva.in@gmail.com'].id,
      roleTitle: 'Network Wi-Fi & Power Distribution Engineer',
      assignedById: techHead.id,
    },
  });
  await prisma.eventVolunteerAssignment.create({
    data: {
      eventId: hackEvent.id,
      userId: userMap['varun.kamath@skyline.org'].id,
      roleTitle: 'Midnight Refreshments & Logistics Lead',
      assignedById: techHead.id,
    },
  });
  await prisma.eventVolunteerAssignment.create({
    data: {
      eventId: hackEvent.id,
      userId: userMap['divya.bhat@skyline.org'].id,
      roleTitle: 'Hacker Mentorship & Slack Helpdesk Desk',
      assignedById: techHead.id,
    },
  });

  await prisma.eventTask.createMany({
    data: [
      {
        eventId: hackEvent.id,
        title: 'Deploy Gigabit Multi-SSID Wi-Fi & 300W Surge Power Extension Boards',
        description: 'Verify 500 Mbps dedicated lease line, setup captive portal bypass for GitHub/NPM, and ensure zero circuit breaker trips.',
        priority: TaskPriority.URGENT,
        deadline: hackStartDate,
        status: TaskStatus.COMPLETED,
        assignedToId: userMap['arkatva.in@gmail.com'].id,
        createdById: techHead.id,
      },
      {
        eventId: hackEvent.id,
        title: 'Midnight Biryani, Pizza & Red Bull Logistics Coordination',
        description: 'Coordinate midnight delivery of 200 veg/non-veg meals, hot filter coffee urns, and midnight snacks with campus canteen vendor.',
        priority: TaskPriority.HIGH,
        deadline: hackStartDate,
        status: TaskStatus.IN_PROGRESS,
        assignedToId: userMap['varun.kamath@skyline.org'].id,
        createdById: techHead.id,
      },
      {
        eventId: hackEvent.id,
        title: 'Mentor Queue Allocation & Devfolio Judge Rubric Distribution',
        description: 'Manage hourly rounds of code mentoring across 40 teams, record judge evaluations, and verify demo video links.',
        priority: TaskPriority.MEDIUM,
        deadline: hackStartDate,
        status: TaskStatus.TODO,
        assignedToId: userMap['divya.bhat@skyline.org'].id,
        createdById: techHead.id,
      },
    ],
  });

  // Event 3: Spardha 2026 Sports Meet
  const sportsStartDate = new Date(Date.now() + 21 * 24 * 3600 * 1000);
  const sportsEvent = await prisma.event.create({
    data: {
      id: 'event-spardha-sports-2026',
      title: 'Spardha 2026: Inter-Departmental Athletics & Football Tournament',
      description: 'Annual track & field games, 7-a-side football championship, badminton singles, and inter-college tug-of-war trophy.',
      location: 'University Sports Pavilion & Football Ground',
      startDate: sportsStartDate,
      endDate: new Date(sportsStartDate.getTime() + 10 * 3600 * 1000),
      accessType: EventAccessType.OPEN_TO_ALL,
      ticketPrice: 99.0,
      totalCapacity: 300,
      availableSeats: 290,
      maxVolunteers: 20,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=1200',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  const sportsHead = userMap['priya.sharma@skyline.org'];
  await prisma.eventHeadAssignment.create({
    data: {
      eventId: sportsEvent.id,
      userId: sportsHead.id,
      assignedById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });
  await prisma.roleAssignment.create({
    data: {
      id: `role-head-${sportsHead.id}-${sportsEvent.id}`,
      userId: sportsHead.id,
      role: Role.EVENT_HEAD,
      scope: `EVENT:${sportsEvent.id}`,
      reason: 'Appointed as Sports Head for Spardha 2026',
      isActive: true,
      assignedById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  await prisma.eventVolunteerAssignment.create({
    data: {
      eventId: sportsEvent.id,
      userId: userMap['vikram.joshi@skyline.org'].id,
      roleTitle: 'Emergency Medical & Hydration Station Incharge',
      assignedById: sportsHead.id,
    },
  });
  await prisma.eventTask.create({
    data: {
      eventId: sportsEvent.id,
      title: 'Setup Emergency First-Aid Tent & Glucose Hydration Dispensers',
      description: 'Stock 10 ice packs, crepe bandages, pain relief sprays, and coordinate standby campus ambulance driver.',
      priority: TaskPriority.URGENT,
      deadline: sportsStartDate,
      status: TaskStatus.COMPLETED,
      assignedToId: userMap['vikram.joshi@skyline.org'].id,
      createdById: sportsHead.id,
    },
  });

  // Event 4: Milan 2026 Alumni Banquet (Members-Only)
  const milanStartDate = new Date(Date.now() + 10 * 24 * 3600 * 1000);
  const milanEvent = await prisma.event.create({
    data: {
      id: 'event-milan-alumni-gala-2026',
      title: 'Milan 2026: Heritage Alumni Banquet & Mentorship Honors',
      description:
        'Members-exclusive leadership evening featuring startup alumni panels, career sponsorships, and dinner banquet with senior faculty.',
      location: 'Royal Senate Banquet Hall, Skyline Towers, Mangalore',
      startDate: milanStartDate,
      endDate: new Date(milanStartDate.getTime() + 5 * 3600 * 1000),
      accessType: EventAccessType.MEMBERS_ONLY,
      ticketPrice: 199.0,
      totalCapacity: 80,
      availableSeats: 74,
      maxVolunteers: 6,
      status: EventStatus.PUBLISHED,
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  await prisma.eventHeadAssignment.create({
    data: {
      eventId: milanEvent.id,
      userId: culturalHead.id,
      assignedById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  // 9. Seed Tickets & Bookings with real attendee phone numbers & QR data
  const ticketBuyers = [
    { email: 'anishsdmcbm@gmail.com', name: 'Anish Barke', phone: '+91 9845123405' },
    { email: 'rahul.deshmukh@skyline.org', name: 'Rahul Deshmukh', phone: '+91 9845311011' },
    { email: 'kavya.iyer@skyline.org', name: 'Kavya Iyer', phone: '+91 9845311012' },
    { email: 'nihal.shetty@skyline.org', name: 'Nihal Shetty', phone: '+91 9845311013' },
    { email: 'ananya.sen@skyline.org', name: 'Ananya Sen', phone: '+91 9845311014' },
    { email: 'tanmay.kulkarni@skyline.org', name: 'Tanmay Kulkarni', phone: '+91 9845311015' },
  ];

  for (let i = 0; i < ticketBuyers.length; i++) {
    const buyer = ticketBuyers[i];
    const user = userMap[buyer.email];
    const bookingRef = `BKG-TRG-${1000 + i}`;

    const booking = await prisma.ticketBooking.create({
      data: {
        bookingReference: bookingRef,
        eventId: tarangEvent.id,
        userId: user.id,
        quantity: 1,
        unitPrice: 299.0,
        discountApplied: 59.8, // 20% member discount
        totalAmount: 239.2,
        status: BookingStatus.CONFIRMED,
      },
    });

    await prisma.ticket.create({
      data: {
        ticketCode: `TKT-TRG-${202600 + i}`,
        bookingId: booking.id,
        eventId: tarangEvent.id,
        attendeeName: buyer.name,
        attendeeEmail: buyer.email,
        qrCodeData: `SKYLINE-TKT-${tarangEvent.id}-${booking.id}-${user.id}`,
        isCheckedIn: i < 2, // first 2 already checked in
        checkedInAt: i < 2 ? new Date(Date.now() - 3600 * 1000) : null,
        checkedInById: i < 2 ? userMap['arkatva.in@gmail.com'].id : null,
      },
    });

    await prisma.paymentTransaction.create({
      data: {
        transactionReference: `TXN-TKT-${booking.id.slice(0, 8)}`,
        razorpayOrderId: `order_tkt_${Math.floor(100000 + Math.random() * 900000)}`,
        razorpayPaymentId: `pay_tkt_${Math.floor(100000 + Math.random() * 900000)}`,
        amount: 239.2,
        currency: 'INR',
        type: PaymentType.EVENT_TICKET,
        status: PaymentStatus.CAPTURED,
        userId: user.id,
        metadata: { eventId: tarangEvent.id, bookingReference: bookingRef },
      },
    });
  }

  // 10. Seed Indian Collegiate Merchandise Products, Variants & Images
  const hoodie = await prisma.merchandiseProduct.create({
    data: {
      id: 'prod-skyline-varsity-hoodie',
      name: 'Skyline Heavyweight Varsity Hoodie',
      description:
        'Official 420 GSM Indian organic combed cotton fleece. Features high-density gold Skyline crest embroidery, brass eyelets, ribbed cuffs, and deep kangaroo pocket.',
      basePrice: 1299.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: 'S', color: 'Midnight Navy', stockQuantity: 20, sku: 'HOOD-NVY-S' },
          { size: 'M', color: 'Midnight Navy', stockQuantity: 35, sku: 'HOOD-NVY-M' },
          { size: 'L', color: 'Midnight Navy', stockQuantity: 30, sku: 'HOOD-NVY-L' },
          { size: 'XL', color: 'Midnight Navy', stockQuantity: 15, sku: 'HOOD-NVY-XL' },
          { size: 'M', color: 'Charcoal Grey', stockQuantity: 25, sku: 'HOOD-GRY-M' },
          { size: 'L', color: 'Charcoal Grey', stockQuantity: 20, sku: 'HOOD-GRY-L' },
        ],
      },
    },
  });

  const tee = await prisma.merchandiseProduct.create({
    data: {
      id: 'prod-skyline-heritage-tee',
      name: 'Skyline Heritage Oversized Collegiate Tee',
      description:
        '240 GSM bio-washed pure Indian cotton. Minimalist collegiate typography on chest and bold vintage crest artwork printed on the back.',
      basePrice: 599.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: 'S', color: 'Carbon Black', stockQuantity: 25, sku: 'TSH-BLK-S' },
          { size: 'M', color: 'Carbon Black', stockQuantity: 50, sku: 'TSH-BLK-M' },
          { size: 'L', color: 'Carbon Black', stockQuantity: 45, sku: 'TSH-BLK-L' },
          { size: 'XL', color: 'Carbon Black', stockQuantity: 20, sku: 'TSH-BLK-XL' },
          { size: 'M', color: 'Vintage Cream', stockQuantity: 30, sku: 'TSH-CRM-M' },
        ],
      },
    },
  });

  const flask = await prisma.merchandiseProduct.create({
    data: {
      id: 'prod-skyline-copper-flask',
      name: 'Matte Thermal Hydro Flask (750ml)',
      description:
        'Double-wall vacuum insulation keeps filter coffee/chai hot for 12 hours or cold water chilled for 24 hours. Food-grade 18/8 stainless steel with laser-etched insignia.',
      basePrice: 699.0,
      isMembersOnly: true, // Members-only exclusive item
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: '750ml', color: 'Matte Stealth Black', stockQuantity: 40, sku: 'FLASK-BLK' },
          { size: '750ml', color: 'Forest Green', stockQuantity: 30, sku: 'FLASK-GRN' },
        ],
      },
    },
  });

  const tote = await prisma.merchandiseProduct.create({
    data: {
      id: 'prod-skyline-canvas-tote',
      name: 'Handloom Canvas Tote Bag with Inner Zip',
      description:
        'Heavyweight unbleached Indian cotton canvas with screen-printed campus map art, zippered main compartment, and reinforced shoulder straps. Easily accommodates 15-inch laptop.',
      basePrice: 349.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: 'Free Size', color: 'Natural Ecru', stockQuantity: 60, sku: 'TOTE-ECRU' },
          { size: 'Free Size', color: 'Deep Indigo', stockQuantity: 40, sku: 'TOTE-IND' },
        ],
      },
    },
  });

  const cap = await prisma.merchandiseProduct.create({
    data: {
      id: 'prod-skyline-snapback-cap',
      name: 'Skyline Classic Embroidered Snapback Cap',
      description: 'Structured 6-panel cotton twill athletic cap with 3D gold Skyline embroidery, moisture-wicking sweatband, and adjustable snapback closure.',
      basePrice: 449.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: 'Free Size', color: 'Maroon & Gold', stockQuantity: 45, sku: 'CAP-MRN' },
          { size: 'Free Size', color: 'Navy & White', stockQuantity: 50, sku: 'CAP-NVY' },
        ],
      },
    },
  });

  const journal = await prisma.merchandiseProduct.create({
    data: {
      id: 'prod-skyline-campus-journal',
      name: 'Skyline Hardbound Executive Journal & Pen Set',
      description: '192 ruled pages of 100 GSM recycled woodfree ivory paper with gold foil stamped hardbound cover, ribbon bookmark, elastic band, and matching metal rollerball pen.',
      basePrice: 299.0,
      isMembersOnly: false,
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800',
      variants: {
        create: [
          { size: 'A5 Standard', color: 'Kraft Tan', stockQuantity: 55, sku: 'JRN-TAN' },
          { size: 'A5 Standard', color: 'Midnight Black', stockQuantity: 45, sku: 'JRN-BLK' },
        ],
      },
    },
  });

  // Seed Merchandise Orders placed by students
  const sampleVariant = await prisma.merchandiseVariant.findUniqueOrThrow({ where: { sku: 'HOOD-NVY-M' } });
  const teeVariant = await prisma.merchandiseVariant.findUniqueOrThrow({ where: { sku: 'TSH-BLK-L' } });
  const flaskVariant = await prisma.merchandiseVariant.findUniqueOrThrow({ where: { sku: 'FLASK-BLK' } });

  const order1 = await prisma.merchandiseOrder.create({
    data: {
      orderNumber: 'ORD-SKY-2026-001',
      userId: userMap['anishsdmcbm@gmail.com'].id,
      subtotal: 1299.0,
      discountAmount: 259.8, // 20% member discount
      totalAmount: 1039.2,
      deliveryType: DeliveryType.CAMPUS_COLLECTION,
      status: OrderStatus.READY_FOR_PICKUP,
      items: {
        create: [
          {
            variantId: sampleVariant.id,
            quantity: 1,
            unitPrice: 1299.0,
            totalPrice: 1039.2,
          },
        ],
      },
    },
  });

  await prisma.paymentTransaction.create({
    data: {
      transactionReference: `TXN-ORD-${order1.id.slice(0, 8)}`,
      razorpayOrderId: `order_mch_${Math.floor(100000 + Math.random() * 900000)}`,
      razorpayPaymentId: `pay_mch_${Math.floor(100000 + Math.random() * 900000)}`,
      amount: 1039.2,
      currency: 'INR',
      type: PaymentType.MERCHANDISE,
      status: PaymentStatus.CAPTURED,
      userId: userMap['anishsdmcbm@gmail.com'].id,
    },
  });

  const order2 = await prisma.merchandiseOrder.create({
    data: {
      orderNumber: 'ORD-SKY-2026-002',
      userId: userMap['kavya.iyer@skyline.org'].id,
      subtotal: 1298.0,
      discountAmount: 259.6,
      totalAmount: 1038.4,
      deliveryType: DeliveryType.CAMPUS_COLLECTION,
      status: OrderStatus.COLLECTED,
      collectedAt: new Date(Date.now() - 24 * 3600 * 1000),
      verifiedById: userMap['anishbarke9741@gmail.com'].id, // verified by Treasurer Anish Barke
      items: {
        create: [
          { variantId: teeVariant.id, quantity: 1, unitPrice: 599.0, totalPrice: 479.2 },
          { variantId: flaskVariant.id, quantity: 1, unitPrice: 699.0, totalPrice: 559.2 },
        ],
      },
    },
  });

  await prisma.paymentTransaction.create({
    data: {
      transactionReference: `TXN-ORD-${order2.id.slice(0, 8)}`,
      razorpayOrderId: `order_mch_${Math.floor(100000 + Math.random() * 900000)}`,
      razorpayPaymentId: `pay_mch_${Math.floor(100000 + Math.random() * 900000)}`,
      amount: 1038.4,
      currency: 'INR',
      type: PaymentType.MERCHANDISE,
      status: PaymentStatus.CAPTURED,
      userId: userMap['kavya.iyer@skyline.org'].id,
    },
  });

  // 11. Seed Real Fundraising Campaigns & Invoices
  const craftCampaign = await prisma.fundraisingCampaign.create({
    data: {
      id: 'fund-craft-exhibition-2026',
      title: 'Pratibha 2026: Campus Artisan Craft Exhibition & Sale',
      description:
        'Organized by Skyline Activities Council. Student artisans and craft clubs conduct live sales of handmade pottery, Warli paintings, macrame accessories, and bookmarks. All customer purchases receive verified invoices that directly credit the student equipment fund.',
      targetAmount: 50000.0,
      collectedAmount: 14700.0,
      startDate: new Date(Date.now() - 7 * 24 * 3600 * 1000),
      status: FundraisingStatus.ACTIVE,
      headUserId: culturalHead.id,
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  const craftInvoices = [
    { donor: 'Dr. Meenakshi Sundaram (HOD Physics)', contact: '+91 9845012345', amount: 2400.0, notes: '2x Handcrafted Terracotta Vases, 3x Warli Bookmarks' },
    { donor: 'Prof. Anand Rao (Dean of Student Affairs)', contact: '+91 9845012346', amount: 3500.0, notes: '1x Large Warli Canvas Acrylic Wall Painting' },
    { donor: 'Rohan Varma (Mechanical Engineering)', contact: '+91 9886123456', amount: 1150.0, notes: '1x Macrame Laptop Sleeve, 1x Clay Desk Planter' },
    { donor: 'Sneha Patil (Alumni, Batch 2023)', contact: '+91 9741234567', amount: 1800.0, notes: '4x Hand-painted Ceramic Tea Coasters, 2x Bamboo Bookmarks' },
    { donor: 'Dr. Radhika Shenoy (Principal)', contact: '+91 9845012348', amount: 5000.0, notes: '1x Brass Peepal Leaf Idol & Decorative Wall Plaque' },
    { donor: 'Priya Hegde (BCA Final Year)', contact: '+91 9886012349', amount: 850.0, notes: '2x Macrame Keychains & 1x Beaded Phone Strap' },
  ];

  for (let i = 0; i < craftInvoices.length; i++) {
    const inv = craftInvoices[i];
    await prisma.fundraisingContribution.create({
      data: {
        campaignId: craftCampaign.id,
        collectorId: culturalHead.id,
        donorName: inv.donor,
        donorContact: inv.contact,
        amount: inv.amount,
        paymentMode: PaymentMode.CASH,
        receiptNumber: `INV-CRAFT-2026-${String(i + 1).padStart(3, '0')}`,
        notes: inv.notes,
        collectedAt: new Date(Date.now() - (i + 1) * 6 * 3600 * 1000),
      },
    });
  }

  const ruralEduCampaign = await prisma.fundraisingCampaign.create({
    data: {
      id: 'fund-sankalp-rural-edu-2026',
      title: 'Sankalp 2026: Rural School Digital Classroom & Library Drive',
      description:
        'Community outreach initiative to equip 3 rural zilla panchayat schools with refurbished desktop PCs, Kannada and English STEM library books, and solar study lamps.',
      targetAmount: 150000.0,
      collectedAmount: 85000.0,
      startDate: new Date(Date.now() - 14 * 24 * 3600 * 1000),
      status: FundraisingStatus.ACTIVE,
      headUserId: userMap['shrinidhimfreefire@gmail.com'].id,
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  const corporateDonations = [
    { donor: 'Rotary Club of Mangalore Midtown Trust', contact: '+91 824 2441001', amount: 35000.0, receipt: 'REC-ROTARY-2026-01' },
    { donor: 'Canara Bank CSR Foundation', contact: '+91 824 2441002', amount: 30000.0, receipt: 'REC-CANARA-CSR-02' },
    { donor: 'Skyline Alumni Association Global Chapter', contact: '+91 9845012399', amount: 20000.0, receipt: 'REC-ALUM-CSR-03' },
  ];

  for (const corp of corporateDonations) {
    await prisma.fundraisingContribution.create({
      data: {
        campaignId: ruralEduCampaign.id,
        collectorId: userMap['shrinidhimfreefire@gmail.com'].id,
        donorName: corp.donor,
        donorContact: corp.contact,
        amount: corp.amount,
        paymentMode: PaymentMode.OFFLINE,
        receiptNumber: corp.receipt,
        notes: 'Corporate CSR Direct Grant Cheque to Student Welfare Account',
        collectedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
      },
    });
  }

  // 12. Seed Corporate Sponsors for Tarang & Daksh
  await prisma.sponsor.create({
    data: {
      eventId: tarangEvent.id,
      name: 'Canara Bank (Lead Banking Partner)',
      contributionAmount: 150000.0,
      receiptNumber: 'SPON-CANARA-2026-01',
      notes: 'Main Stage Naming Rights, 2x Campus Canopy Stalls, Logo on all entry wristbands.',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  await prisma.sponsor.create({
    data: {
      eventId: tarangEvent.id,
      name: 'Nandini Dairy (KMF Karnataka)',
      contributionAmount: 35000.0,
      receiptNumber: 'SPON-NANDINI-2026-02',
      notes: 'Exclusive Milkshake, Ice Cream & Beverage Sampling Pavilion.',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  await prisma.sponsor.create({
    data: {
      eventId: hackEvent.id,
      name: 'Infosys Springboard India',
      contributionAmount: 75000.0,
      receiptNumber: 'SPON-INFY-2026-01',
      notes: 'AI Track Bounties, Cloud Credits, Tech Mentors & Merit Certificates.',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  await prisma.sponsor.create({
    data: {
      eventId: hackEvent.id,
      name: 'Devfolio & Polygon Guild Bangalore',
      contributionAmount: 40000.0,
      receiptNumber: 'SPON-POLY-2026-02',
      notes: 'Web3 & dApp Category Prize Pool, Swag Bags & Sticker Packs.',
      createdById: userMap['shrinidhimfreefire@gmail.com'].id,
    },
  });

  // 13. Seed Treasury Budgets, Expense Claims, Receipts & Manual Incomes
  const culturalBudget = await prisma.budget.create({
    data: {
      id: 'budget-cultural-2026',
      title: 'Tarang 2026 Cultural Fest Production & Stage Budget',
      eventId: tarangEvent.id,
      fiscalYear: '2025-2026',
      allocatedAmount: 60000.0,
      spentAmount: 8400.0,
      createdById: userMap['anishbarke9741@gmail.com'].id,
    },
  });

  const hackBudget = await prisma.budget.create({
    data: {
      id: 'budget-hack-2026',
      title: 'Daksh 2026 Hackathon Network, Cloud & Hospitality Budget',
      eventId: hackEvent.id,
      fiscalYear: '2025-2026',
      allocatedAmount: 45000.0,
      spentAmount: 6300.0,
      createdById: userMap['anishbarke9741@gmail.com'].id,
    },
  });

  const sportsBudget = await prisma.budget.create({
    data: {
      id: 'budget-sports-2026',
      title: 'Spardha 2026 Sports Equipment & Refreshments Budget',
      eventId: sportsEvent.id,
      fiscalYear: '2025-2026',
      allocatedAmount: 30000.0,
      spentAmount: 1400.0,
      createdById: userMap['anishbarke9741@gmail.com'].id,
    },
  });

  // Reimbursed Claim 1: Stage Audio Mixer & Mic Battery Rentals
  const claim1 = await prisma.expenseClaim.create({
    data: {
      claimNumber: 'CLM-2026-001',
      userId: userMap['rohan.varma@skyline.org'].id,
      eventId: tarangEvent.id,
      budgetId: culturalBudget.id,
      category: ExpenseCategory.SUPPLIES,
      amount: 4800.0,
      description: 'Stage audio cables, 16x Duracell 9V battery packs for wireless handheld mics, and 2 DI audio boxes from Sri Ganesh Sound Mangalore.',
      status: ClaimStatus.REIMBURSED,
      reimbursementRef: 'UPI-REF-9845123402-001',
      reimbursedAt: new Date(Date.now() - 48 * 3600 * 1000),
      approvedById: userMap['anishbarke9741@gmail.com'].id,
      approvedAt: new Date(Date.now() - 50 * 3600 * 1000),
      receipts: {
        create: [
          {
            fileUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
            merchantName: 'Sri Ganesh Sound & Stage Works, Hampankatta',
            receiptDate: new Date(Date.now() - 52 * 3600 * 1000),
            extractedAmount: 4800.0,
            ocrRawText: 'SRI GANESH SOUNDS - INVOICE 410 - 16x 9V BATTERIES + CABLES - TOTAL: INR 4,800 PAID CASH',
          },
        ],
      },
    },
  });

  // Reimbursed Claim 2: Waterproof Stage Banner Flex
  await prisma.expenseClaim.create({
    data: {
      claimNumber: 'CLM-2026-002',
      userId: userMap['arkatva.in@gmail.com'].id,
      eventId: tarangEvent.id,
      budgetId: culturalBudget.id,
      category: ExpenseCategory.MARKETING,
      amount: 3600.0,
      description: '30ft x 12ft high-res vinyl stage backdrop and 4 entrance standees printed at PrintCity Bejai.',
      status: ClaimStatus.REIMBURSED,
      reimbursementRef: 'UPI-REF-9845123402-002',
      reimbursedAt: new Date(Date.now() - 24 * 3600 * 1000),
      approvedById: userMap['anishbarke9741@gmail.com'].id,
      approvedAt: new Date(Date.now() - 26 * 3600 * 1000),
      receipts: {
        create: [
          {
            fileUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
            merchantName: 'PrintCity Digital Flex Printers, Bejai',
            receiptDate: new Date(Date.now() - 28 * 3600 * 1000),
            extractedAmount: 3600.0,
            ocrRawText: 'PRINTCITY DIGITAL - BILL #8812 - 360 SQ FT STAR FLEX BACKDROP - TOTAL: RS. 3600 PAID',
          },
        ],
      },
    },
  });

  // Reimbursed Claim 3: Sports Medical Supplies
  await prisma.expenseClaim.create({
    data: {
      claimNumber: 'CLM-2026-003',
      userId: userMap['vikram.joshi@skyline.org'].id,
      eventId: sportsEvent.id,
      budgetId: sportsBudget.id,
      category: ExpenseCategory.SUPPLIES,
      amount: 1400.0,
      description: 'Crepe bandages, Volini spray cans, cotton swabs, and antiseptic Dettol from Apollo Pharmacy Lalbagh.',
      status: ClaimStatus.REIMBURSED,
      reimbursementRef: 'UPI-REF-9845123402-003',
      reimbursedAt: new Date(Date.now() - 12 * 3600 * 1000),
      approvedById: userMap['anishbarke9741@gmail.com'].id,
      approvedAt: new Date(Date.now() - 14 * 3600 * 1000),
      receipts: {
        create: [
          {
            fileUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
            merchantName: 'Apollo Pharmacy, Lalbagh Mangalore',
            receiptDate: new Date(Date.now() - 16 * 3600 * 1000),
            extractedAmount: 1400.0,
            ocrRawText: 'APOLLO PHARMACY TAX INVOICE - VOLINI + BANDAGES - RS 1400.00 PAID UPI',
          },
        ],
      },
    },
  });

  // Pending Claims awaiting Treasurer review
  const pendingClaimsData = [
    {
      claimNumber: 'CLM-2026-004',
      user: 'varun.kamath@skyline.org',
      event: hackEvent.id,
      budget: hackBudget.id,
      cat: ExpenseCategory.FOOD_BEVERAGE,
      amount: 2500.0,
      desc: 'Midnight snacks, filter coffee thermos refills, and Marie biscuits for 36-hour hackathon volunteer crew.',
      merchant: 'Ideal Ice Cream & Campus Canteen',
    },
    {
      claimNumber: 'CLM-2026-005',
      user: 'shrinidhim9168@gmail.com',
      event: tarangEvent.id,
      budget: culturalBudget.id,
      cat: ExpenseCategory.SUPPLIES,
      amount: 5200.0,
      desc: 'Custom engraved brass trophies and 18 gold/silver/bronze medallions for Tarang Inter-collegiate winners.',
      merchant: 'Mangalore Trophy Centre, K.S. Rao Road',
    },
    {
      claimNumber: 'CLM-2026-006',
      user: 'arkatva.in@gmail.com',
      event: tarangEvent.id,
      budget: culturalBudget.id,
      cat: ExpenseCategory.SUPPLIES,
      amount: 3800.0,
      desc: 'Rental of 8 two-way UHF walkie-talkie sets with earpieces for crowd security coordination across campus.',
      merchant: 'Coastal Communications, Balmatta',
    },
    {
      claimNumber: 'CLM-2026-007',
      user: 'karthik.nair@skyline.org',
      event: hackEvent.id,
      budget: hackBudget.id,
      cat: ExpenseCategory.SUPPLIES,
      amount: 3500.0,
      desc: 'High-speed Cat6 Ethernet patch cables, 2x 16-port TP-Link gigabit switches, and RJ45 crimping pins.',
      merchant: 'National Computer World, Kadri',
    },
    {
      claimNumber: 'CLM-2026-008',
      user: 'priya.sharma@skyline.org',
      event: sportsEvent.id,
      budget: sportsBudget.id,
      cat: ExpenseCategory.SUPPLIES,
      amount: 3400.0,
      desc: 'Referees honorarium conveyance, whistle cords, football match ball pumps, and corner boundary flags.',
      merchant: 'Champion Sports Goods, Hampankatta',
    },
  ];

  for (const pc of pendingClaimsData) {
    await prisma.expenseClaim.create({
      data: {
        claimNumber: pc.claimNumber,
        userId: userMap[pc.user].id,
        eventId: pc.event,
        budgetId: pc.budget,
        category: pc.cat,
        amount: pc.amount,
        description: pc.desc,
        status: ClaimStatus.PENDING,
        receipts: {
          create: [
            {
              fileUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
              merchantName: pc.merchant,
              receiptDate: new Date(),
              extractedAmount: pc.amount,
              ocrRawText: `RECEIPT SLIP - ${pc.merchant} - AMOUNT: RS. ${pc.amount} - VERIFIED FOR CLAIM ${pc.claimNumber}`,
            },
          ],
        },
      },
    });
  }

  // 14. Seed Manual Incomes / Offline Adjustments recorded by Treasurer Anish Barke
  await prisma.financialAdjustment.create({
    data: {
      type: AdjustmentType.INTERNAL_SALES,
      amount: 28000.0,
      description: 'Campus Food Stalls & Bakery Stall Revenue Collection from Spring Fest Carnival',
      referenceType: 'INTERNAL_SALE',
      referenceId: 'REF-STALL-SPRING-2026',
      createdById: userMap['anishbarke9741@gmail.com'].id,
    },
  });

  await prisma.financialAdjustment.create({
    data: {
      type: AdjustmentType.INCOME_DONATION,
      amount: 20000.0,
      description: 'Alumni Endowment Seed Contribution credited to Skyline Student Activity Fund',
      referenceType: 'DONATION',
      referenceId: 'REF-ALUMNI-ENDOW-01',
      createdById: userMap['anishbarke9741@gmail.com'].id,
    },
  });

  // 15. Seed Official Announcements Published by President Shrinidhi M
  const announcementsData = [
    {
      title: 'Tarang 2026: Flagship Cultural Fest Delegate Passes Now Available!',
      content:
        'Skyline Student Association is thrilled to officially unveil the event line-up for Tarang 2026! Over 35 inter-collegiate battle categories across dance, band wars, and street drama. Active members enjoy a 20% ticket discount and priority seating for the pro-night music concert.',
      audience: AudienceType.ALL,
    },
    {
      title: 'Call for Volunteer Crews: Join the Organizing Committee for Tarang 2026',
      content:
        'Applications are now open for student volunteers to join stage logistics, hospitality, audio engineering, and media teams. Volunteers will receive official university certificates, festival merchandise tees, and direct mentorship from executive leads.',
      audience: AudienceType.MEMBERS_ONLY,
    },
    {
      title: 'Daksh 2026 Hackathon: Mentorship Tracks & Cloud Bounties Announced',
      content:
        'Participants in Daksh 2026 will gain access to cloud credits from Infosys Springboard and Web3 grant mentorship from Polygon Guild. Free high-speed campus Wi-Fi and midnight meals are fully sponsored for all shortlisted teams.',
      audience: AudienceType.ALL,
    },
    {
      title: 'Treasury Transparency Note: Spring Semester Audit Statement Certified',
      content:
        'Club Treasurer Anish Barke has reconciled all student subscription dues, merchandise receipts, and sponsorship contracts for the term. The complete audited financial ledger is available for member review under the Governance Portal.',
      audience: AudienceType.INTERNAL_LEADERSHIP,
    },
  ];

  for (const ann of announcementsData) {
    await prisma.announcement.create({
      data: {
        title: ann.title,
        content: ann.content,
        targetAudience: ann.audience,
        createdById: userMap['shrinidhimfreefire@gmail.com'].id,
        isPublished: true,
      },
    });
  }

  // 16. Seed Leadership Handover Records
  const treasurerHandover = await prisma.leadershipHandover.create({
    data: {
      role: Role.TREASURER,
      outgoingLeaderId: userMap['anishbarke9741@gmail.com'].id,
      incomingLeaderId: userMap['rahul.deshmukh@skyline.org'].id,
      academicYear: '2025-2026',
      semester: 'Spring',
      status: HandoverStatus.SUBMITTED,
      notes:
        'Complete handover of bank signatory authorizations, Razorpay merchant API credentials, offline cash ledger records, and approved sponsor contracts. Reserve balances are sound and all volunteer reimbursements are current.',
      checklistItems: {
        create: [
          { category: 'Banking', title: 'Bank Account Mandate & Signatory Transfer Form', isCompleted: true },
          { category: 'Audit', title: 'Semester Financial Ledger & Expense Receipts Certification', isCompleted: true },
          { category: 'Vendors', title: 'Verified Contacts: Stage Sound, Trophies & Merchandise Mills', isCompleted: true },
          { category: 'Compliance', title: 'College Administration Audit Submission Copies', isCompleted: false },
        ],
      },
    },
  });

  const presidentHandover = await prisma.leadershipHandover.create({
    data: {
      role: Role.PRESIDENT,
      outgoingLeaderId: userMap['shrinidhimfreefire@gmail.com'].id,
      incomingLeaderId: userMap['priya.sharma@skyline.org'].id,
      academicYear: '2025-2026',
      semester: 'Spring',
      status: HandoverStatus.DRAFT,
      notes:
        'Official charter transfer of Skyline Student Association, including inter-college fest MoUs, social media handles, alumni council contacts, and active committee rosters.',
      checklistItems: {
        create: [
          { category: 'Governance', title: 'Official Association Letterhead, Stamp & Physical Seal', isCompleted: true },
          { category: 'Digital', title: 'Domain DNS, Google Workspace Admin & Official Instagram Handle', isCompleted: false },
          { category: 'MoU', title: 'Annual Fest Sponsorship Memorandums of Understanding', isCompleted: true },
        ],
      },
    },
  });

  // 17. Invalidate and refresh cache
  await cacheService.del('cache:*');

  console.log('\n======================================================');
  console.log('🎉 DATABASE SEEDING COMPLETED WITH RICH INDIAN DATA!');
  console.log('======================================================');
  console.log('🔑 Logins Available (Password for all: Password@123):');
  console.log('   👑 President:     shrinidhimfreefire@gmail.com');
  console.log('   💰 Treasurer:     anishbarke9741@gmail.com');
  console.log('   🎭 Event Head:    shrinidhim9168@gmail.com');
  console.log('   💻 Tech Head:     shrinidhimbrazil@gmail.com');
  console.log('   🎓 Member:        anishsdmcbm@gmail.com');
  console.log('   🤝 Volunteer:     arkatva.in@gmail.com');
  console.log('======================================================\n');
}

seed()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  });
