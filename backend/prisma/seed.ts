import { prisma } from "../src/infrastructure/database/prisma.client";
import bcrypt from "bcryptjs";
import { INITIAL_ROLES, INITIAL_PERMISSIONS } from "../src/infrastructure/database/seed";

export async function seedDatabase() {
  console.log("🌱 Starting Database Seed for Skyline Student Association (Indian Context & INR)...");

  // 1. Ensure Organization Profile
  await prisma.organizationProfile.upsert({
    where: { id: "default" },
    update: {
      name: "Skyline Student Association",
      code: "SSA-2026",
      description: "Official campus student association platform at National Institute of Technology.",
      email: "contact@skyline.org",
      phone: "+91 98765 00000",
      university: "National Institute of Technology",
      website: "https://skyline.org",
      address: "Student Activities Center, Campus South, Sector 4",
    },
    create: {
      id: "default",
      name: "Skyline Student Association",
      code: "SSA-2026",
      description: "Official campus student association platform at National Institute of Technology.",
      email: "contact@skyline.org",
      phone: "+91 98765 00000",
      university: "National Institute of Technology",
      website: "https://skyline.org",
      address: "Student Activities Center, Campus South, Sector 4",
    },
  });

  // 2. Ensure Roles & Permissions
  for (const r of INITIAL_ROLES) {
    await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: { name: r.name, description: r.description },
    });
  }

  for (const p of INITIAL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: p.key },
      update: { description: p.description },
      create: { key: p.key, description: p.description },
    });
  }

  const allRoles = await prisma.role.findMany();
  const allPermissions = await prisma.permission.findMany();
  const roleMap = new Map(allRoles.map((r) => [r.name, r.id]));
  const permMap = new Map(allPermissions.map((p) => [p.key, p.id]));

  // Connect permissions to roles
  const mapRolePermissions = async (roleName: string, permKeys: string[]) => {
    const roleId = roleMap.get(roleName);
    if (!roleId) return;
    for (const key of permKeys) {
      const permId = permMap.get(key);
      if (permId) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId, permissionId: permId } },
          update: {},
          create: { roleId, permissionId: permId },
        });
      }
    }
  };

  const adminRoleId = roleMap.get("ADMIN");
  if (adminRoleId) {
    for (const p of allPermissions) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: adminRoleId, permissionId: p.id } },
        update: {},
        create: { roleId: adminRoleId, permissionId: p.id },
      });
    }
  }

  await mapRolePermissions("PRESIDENT", [
    "organization.view", "organization.update", "users.view", "users.manage",
    "roles.manage", "members.read", "members.write", "events.create",
    "events.update", "announcements.create", "notifications.send", "finance.read"
  ]);

  await mapRolePermissions("TREASURER", [
    "organization.view", "finance.read", "finance.manage", "expenses.approve",
    "memberships.view", "memberships.manage"
  ]);

  await mapRolePermissions("EVENT_MANAGER", [
    "organization.view", "events.view", "events.create", "events.update",
    "tickets.manage", "tickets.checkin", "tasks.manage"
  ]);

  await mapRolePermissions("VOLUNTEER", [
    "organization.view", "tasks.manage", "tickets.checkin", "events.view"
  ]);

  await mapRolePermissions("MEMBER", [
    "organization.view", "events.view", "memberships.view"
  ]);

  // 3. Indian Demo Users
  const defaultPassword = "Skyline@2026";
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  const demoUsers = [
    {
      email: "president@skyline.org",
      name: "Aarav Sharma",
      role: "PRESIDENT",
      studentId: "STU-2026-001",
      department: "Computer Science & Engineering",
      membershipNumber: "SSA-2026-PRES-01",
      phone: "+91 98765 43210",
      yearOfStudy: 4,
    },
    {
      email: "treasurer@skyline.org",
      name: "Priya Patel",
      role: "TREASURER",
      studentId: "STU-2026-002",
      department: "Finance & Industrial Economics",
      membershipNumber: "SSA-2026-TRSR-02",
      phone: "+91 98765 43211",
      yearOfStudy: 3,
    },
    {
      email: "events@skyline.org",
      name: "Rohan Verma",
      role: "EVENT_MANAGER",
      studentId: "STU-2026-003",
      department: "Information Technology",
      membershipNumber: "SSA-2026-EVNT-03",
      phone: "+91 98765 43212",
      yearOfStudy: 3,
    },
    {
      email: "volunteer@skyline.org",
      name: "Ananya Iyer",
      role: "VOLUNTEER",
      studentId: "STU-2026-004",
      department: "Electronics & Communication",
      membershipNumber: "SSA-2026-VOLN-04",
      phone: "+91 98765 43213",
      yearOfStudy: 2,
    },
    {
      email: "member@skyline.org",
      name: "Rahul Deshmukh",
      role: "MEMBER",
      studentId: "STU-2026-005",
      department: "Mechanical Engineering",
      membershipNumber: "SSA-2026-MEMB-05",
      phone: "+91 98765 43214",
      yearOfStudy: 2,
    },
    {
      email: "admin@skyline.org",
      name: "Vikram Malhotra",
      role: "ADMIN",
      studentId: "STU-2026-006",
      department: "Computer Science & Engineering",
      membershipNumber: "SSA-2026-ADMN-06",
      phone: "+91 98765 43215",
      yearOfStudy: 4,
    },
    {
      email: "secretary@skyline.org",
      name: "Sneha Kulkarni",
      role: "SECRETARY",
      studentId: "STU-2026-007",
      department: "Electrical Engineering",
      membershipNumber: "SSA-2026-SECR-07",
      phone: "+91 98765 43216",
      yearOfStudy: 3,
    },
  ];

  const createdUserMap = new Map<string, any>();

  for (const u of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        passwordHash,
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
      create: {
        email: u.email,
        name: u.name,
        passwordHash,
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
    });

    createdUserMap.set(u.email, user);

    // Assign Role
    const rId = roleMap.get(u.role);
    if (rId) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: rId } },
        update: {},
        create: {
          userId: user.id,
          roleId: rId,
          assignedBy: "SYSTEM_SEED",
        },
      });
    }

    // Always ensure MEMBER role is also assigned for student privileges
    const memberRoleId = roleMap.get("MEMBER");
    if (memberRoleId && memberRoleId !== rId) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: memberRoleId } },
        update: {},
        create: {
          userId: user.id,
          roleId: memberRoleId,
          assignedBy: "SYSTEM_SEED",
        },
      });
    }

    // Member profile
    await prisma.member.upsert({
      where: { email: u.email },
      update: {
        userId: user.id,
        fullName: u.name,
        studentId: u.studentId,
        department: u.department,
        yearOfStudy: u.yearOfStudy,
        phone: u.phone,
        status: "ACTIVE",
      },
      create: {
        userId: user.id,
        email: u.email,
        fullName: u.name,
        membershipNumber: u.membershipNumber,
        studentId: u.studentId,
        department: u.department,
        yearOfStudy: u.yearOfStudy,
        phone: u.phone,
        status: "ACTIVE",
        emergencyContact: "+91 98765 99999",
      },
    });
  }

  console.log("✅ Seeded Indian Users and Assigned RBAC Roles");

  // 4. Membership Plans (INR)
  const annualPlan = await prisma.membershipPlan.upsert({
    where: { name: "Annual Student Membership" },
    update: {
      price: 499.00,
      currency: "INR",
      durationMonths: 12,
      description: "Full access to all clubs, workshop discounts, voting rights, and exclusive merchandise store pricing.",
      perks: "Discounted Hackathon Passes, Free Workshop Access, Voting in General Body Meetings",
    },
    create: {
      name: "Annual Student Membership",
      price: 499.00,
      currency: "INR",
      durationMonths: 12,
      description: "Full access to all clubs, workshop discounts, voting rights, and exclusive merchandise store pricing.",
      perks: "Discounted Hackathon Passes, Free Workshop Access, Voting in General Body Meetings",
    },
  });

  const semesterPlan = await prisma.membershipPlan.upsert({
    where: { name: "Semester Starter Pass" },
    update: {
      price: 249.00,
      currency: "INR",
      durationMonths: 6,
      description: "Entry-level single semester pass for participating in campus student activities.",
      perks: "Standard Club Event Access, Digital Certificate of Participation",
    },
    create: {
      name: "Semester Starter Pass",
      price: 249.00,
      currency: "INR",
      durationMonths: 6,
      description: "Entry-level single semester pass for participating in campus student activities.",
      perks: "Standard Club Event Access, Digital Certificate of Participation",
    },
  });

  const alumniPlan = await prisma.membershipPlan.upsert({
    where: { name: "Lifetime Alumni Fellow" },
    update: {
      price: 1999.00,
      currency: "INR",
      durationMonths: 120,
      description: "Lifetime recognition for alumni leaders and mentors supporting the association.",
      perks: "Annual Dinner Invitation, Mentor Badge, Lifelong Alumni Access",
    },
    create: {
      name: "Lifetime Alumni Fellow",
      price: 1999.00,
      currency: "INR",
      durationMonths: 120,
      description: "Lifetime recognition for alumni leaders and mentors supporting the association.",
      perks: "Annual Dinner Invitation, Mentor Badge, Lifelong Alumni Access",
    },
  });

  // Assign Active Memberships
  const rahulUser = createdUserMap.get("member@skyline.org");
  const rahulMember = await prisma.member.findUnique({ where: { email: "member@skyline.org" } });
  if (rahulMember) {
    const existingMembership = await prisma.membership.findFirst({ where: { memberId: rahulMember.id } });
    if (!existingMembership) {
      await prisma.membership.create({
        data: {
          memberId: rahulMember.id,
          planId: annualPlan.id,
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          status: "ACTIVE",
          autoRenew: true,
        },
      });
    }
  }

  console.log("✅ Seeded Membership Plans (₹499, ₹249, ₹1999)");

  // 5. Events & Ticket Tiers (INR)
  const now = new Date();
  const hackathonStart = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const hackathonEnd = new Date(hackathonStart.getTime() + 36 * 60 * 60 * 1000);

  const hackathon = await prisma.event.create({
    data: {
      title: "HackNIT 5.0 — Flagship 36hr Hackathon",
      description: "36 hours of non-stop innovation, software engineering, and hardware prototyping with mentorship from alumni tech leads. ₹50,000 cash prizes + internship opportunities.",
      category: "COMPETITION",
      venue: "Campus Innovation Hub & South Auditorium",
      address: "Academic Complex B, National Institute of Technology",
      startTime: hackathonStart,
      endTime: hackathonEnd,
      capacity: 350,
      status: "PUBLISHED",
      coverImageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    },
  });

  const tierHacker = await prisma.ticketTier.create({
    data: {
      eventId: hackathon.id,
      name: "Student Hacker Pass",
      description: "Entry for 1 student hacker, includes midnight meals, Red Bull, Wi-Fi access, and swag kit.",
      price: 0.00,
      memberPrice: 0.00,
      capacity: 250,
      availableCount: 210,
      maxPerUser: 1,
      isActive: true,
    },
  });

  const tierVip = await prisma.ticketTier.create({
    data: {
      eventId: hackathon.id,
      name: "VIP All-Access + Official Hoodie",
      description: "Priority mentor queue, exclusive hoodie, and access to the recruiters lounge.",
      price: 499.00,
      memberPrice: 349.00,
      capacity: 100,
      availableCount: 78,
      maxPerUser: 2,
      isActive: true,
    },
  });

  // Event 2: Tech Symposium
  const symposiumStart = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const symposiumEnd = new Date(symposiumStart.getTime() + 8 * 60 * 60 * 1000);

  const symposium = await prisma.event.create({
    data: {
      title: "Annual Tech Symposium & AI Conclave",
      description: "Keynotes on Generative AI, Distributed Systems, and Semiconductor Design with industry keynote speakers.",
      category: "SEMINAR",
      venue: "Main Convocation Hall",
      address: "Administrative Block, NIT Campus",
      startTime: symposiumStart,
      endTime: symposiumEnd,
      capacity: 300,
      status: "PUBLISHED",
      coverImageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    },
  });

  await prisma.ticketTier.create({
    data: {
      eventId: symposium.id,
      name: "General Student Admission",
      description: "Access to all conference keynotes and networking high tea.",
      price: 199.00,
      memberPrice: 99.00,
      capacity: 250,
      availableCount: 230,
      maxPerUser: 4,
      isActive: true,
    },
  });

  // Event 3: Robotics Workshop
  const workshopStart = new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000);
  const workshopEnd = new Date(workshopStart.getTime() + 6 * 60 * 60 * 1000);

  const workshop = await prisma.event.create({
    data: {
      title: "Robotics & Embedded Systems Bootcamp",
      description: "Hands-on robotics session building autonomous maze-solving rovers using ESP32 and ROS2.",
      category: "WORKSHOP",
      venue: "Robotics Research Lab 304",
      address: "Department of ECE, NIT Campus",
      startTime: workshopStart,
      endTime: workshopEnd,
      capacity: 60,
      status: "PUBLISHED",
      coverImageUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
    },
  });

  await prisma.ticketTier.create({
    data: {
      eventId: workshop.id,
      name: "Bootcamp Pass + Hardware Kit",
      description: "Includes take-home ESP32 rover kit and sensor bundle.",
      price: 499.00,
      memberPrice: 399.00,
      capacity: 60,
      availableCount: 42,
      maxPerUser: 1,
      isActive: true,
    },
  });

  // Issue real ticket for Rahul Deshmukh
  if (rahulUser && rahulMember) {
    const order = await prisma.ticketOrder.create({
      data: {
        orderNumber: `ORD-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        eventId: hackathon.id,
        userId: rahulUser.id,
        memberId: rahulMember.id,
        totalAmount: 0.00,
        status: "PAID",
      },
    });

    await prisma.ticket.create({
      data: {
        orderId: order.id,
        tierId: tierHacker.id,
        ticketCode: "SKY-HACK-8921",
        attendeeName: "Rahul Deshmukh",
        attendeeEmail: "member@skyline.org",
        unitPrice: 0.00,
        status: "ISSUED",
      },
    });
  }

  console.log("✅ Seeded Events & Ticket Tiers in INR (₹0, ₹199, ₹499)");

  // 6. Merchandise Catalog & Inventory (INR)
  const hoodie = await prisma.product.create({
    data: {
      name: "Skyline Embroidered Campus Hoodie",
      description: "Heavyweight 380 GSM cotton-fleece hoodie with high-density Skyline chest embroidery and kangaroo pocket.",
      category: "APPAREL",
      basePrice: 899.00,
      imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80",
      isActive: true,
    },
  });

  await prisma.productVariant.createMany({
    data: [
      {
        productId: hoodie.id,
        name: "Midnight Navy / Size M",
        sku: "SSA-HOOD-NVY-M",
        price: 899.00,
        memberPrice: 749.00,
        stockQuantity: 60,
        reservedQuantity: 5,
      },
      {
        productId: hoodie.id,
        name: "Midnight Navy / Size L",
        sku: "SSA-HOOD-NVY-L",
        price: 899.00,
        memberPrice: 749.00,
        stockQuantity: 45,
        reservedQuantity: 2,
      },
      {
        productId: hoodie.id,
        name: "Jet Black / Size L",
        sku: "SSA-HOOD-BLK-L",
        price: 899.00,
        memberPrice: 749.00,
        stockQuantity: 50,
        reservedQuantity: 0,
      },
    ],
  });

  const tShirt = await prisma.product.create({
    data: {
      name: "Skyline Tech Club 2026 Edition Tee",
      description: "100% bio-washed combed cotton t-shirt featuring subtle tech insignia on the sleeve and back print.",
      category: "APPAREL",
      basePrice: 399.00,
      imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
      isActive: true,
    },
  });

  await prisma.productVariant.createMany({
    data: [
      {
        productId: tShirt.id,
        name: "Off-White / Size M",
        sku: "SSA-TEE-WHT-M",
        price: 399.00,
        memberPrice: 299.00,
        stockQuantity: 100,
        reservedQuantity: 4,
      },
      {
        productId: tShirt.id,
        name: "Charcoal Heather / Size L",
        sku: "SSA-TEE-CHR-L",
        price: 399.00,
        memberPrice: 299.00,
        stockQuantity: 80,
        reservedQuantity: 3,
      },
    ],
  });

  const bottle = await prisma.product.create({
    data: {
      name: "Skyline Insulated Stainless Flask (750ml)",
      description: "Double-walled vacuum insulated flask keeping water chilled for 24 hours. Matte black finish.",
      category: "ACCESSORIES",
      basePrice: 449.00,
      imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
      isActive: true,
    },
  });

  await prisma.productVariant.create({
    data: {
      productId: bottle.id,
      name: "Matte Black (750ml)",
      sku: "SSA-FLSK-BLK-750",
      price: 449.00,
      memberPrice: 349.00,
      stockQuantity: 80,
      reservedQuantity: 0,
    },
  });

  console.log("✅ Seeded Merchandise Catalog (Hoodie ₹899, Tee ₹399, Flask ₹449)");

  // 7. Expenses & Financial Transactions (INR)
  const aaravUser = createdUserMap.get("president@skyline.org");
  const priyaUser = createdUserMap.get("treasurer@skyline.org");
  const rohanUser = createdUserMap.get("events@skyline.org");
  const ananyaUser = createdUserMap.get("volunteer@skyline.org");

  if (rohanUser && priyaUser) {
    const exp1 = await prisma.expense.create({
      data: {
        title: "Midnight Refreshments for HackNIT Participants",
        description: "Catering order of 350 midnight snacks, energy drinks, and tea/coffee from Campus Food Court.",
        category: "FOOD",
        amount: 4500.00,
        requestedByUserId: rohanUser.id,
        status: "APPROVED",
        approvedByUserId: priyaUser.id,
        approvedAt: new Date(),
        receiptUrl: "/receipts/sample-catering-receipt.pdf",
      },
    });

    await prisma.expenseReceipt.create({
      data: {
        expenseId: exp1.id,
        fileUrl: "/receipts/sample-catering-receipt.pdf",
        fileName: "Campus_FoodCourt_Bill_4500.pdf",
        fileSize: 420100,
        mimeType: "application/pdf",
      },
    });
  }

  if (aaravUser && priyaUser) {
    const exp2 = await prisma.expense.create({
      data: {
        title: "Audio-Visual Lighting & Sound Console Rental",
        description: "Professional line array sound system and stage spotlight rental for South Auditorium.",
        category: "EVENT",
        amount: 8200.00,
        requestedByUserId: aaravUser.id,
        status: "PAID",
        approvedByUserId: priyaUser.id,
        approvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        paidByUserId: priyaUser.id,
        paidAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.expenseReceipt.create({
      data: {
        expenseId: exp2.id,
        fileUrl: "/receipts/av_rental_invoice.pdf",
        fileName: "SoundWave_Rentals_8200.pdf",
        fileSize: 580400,
        mimeType: "application/pdf",
      },
    });
  }

  if (ananyaUser) {
    await prisma.expense.create({
      data: {
        title: "Banner Printing & Stage Decoration Flex",
        description: "Printing two 20x10ft backdrop vinyl banners and 50 standees for HackNIT registration arena.",
        category: "MARKETING",
        amount: 2400.00,
        requestedByUserId: ananyaUser.id,
        status: "PENDING",
      },
    });
  }

  // Financial Ledger Transactions
  await prisma.financialTransaction.createMany({
    data: [
      {
        transactionNumber: `TXN-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        type: "INCOME",
        category: "MEMBERSHIP",
        amount: 49900.00,
        currency: "INR",
        description: "100x Annual Student Membership dues collection (Semester Batch 2026)",
        referenceType: "MEMBERSHIP",
        recordedByUserId: priyaUser?.id,
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
      {
        transactionNumber: `TXN-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        type: "INCOME",
        category: "TICKET",
        amount: 38400.00,
        currency: "INR",
        description: "HackNIT VIP Passes and Tech Symposium ticket pre-sales",
        referenceType: "TICKET_ORDER",
        recordedByUserId: priyaUser?.id,
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        transactionNumber: `TXN-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        type: "EXPENSE",
        category: "EVENT_EXPENSE",
        amount: 8200.00,
        currency: "INR",
        description: "Audio-Visual Lighting & Sound Console Rental (Auditorium)",
        referenceType: "EXPENSE",
        recordedByUserId: priyaUser?.id,
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        transactionNumber: `TXN-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        type: "EXPENSE",
        category: "EVENT_EXPENSE",
        amount: 4500.00,
        currency: "INR",
        description: "Advance Catering for HackNIT Participants (Campus Food Court)",
        referenceType: "EXPENSE",
        recordedByUserId: priyaUser?.id,
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log("✅ Seeded Expenses and Financial Transactions in INR (₹4,500, ₹8,200, ₹49,900)");

  // 8. Fundraisers & Volunteer Tasks
  const literacyFund = await prisma.fundraiser.create({
    data: {
      title: "Rural Tech Literacy Initiative 2026",
      description: "Empowering 500+ government school students across nearby villages with computer programming fundamentals, refurbished laptops, and STEM kits.",
      targetAmount: 50000.00,
      currentAmount: 28500.00,
      status: "ACTIVE",
      startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      coverImageUrl: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
    },
  });

  if (ananyaUser) {
    const task1 = await prisma.volunteerTask.create({
      data: {
        title: "Registration Desk Verification & Swag Bag Handout",
        description: "Verify participant QR codes, distribute badges, RFID wristbands, and swag kits at Entry Gate 1.",
        eventId: hackathon.id,
        assignedToUserId: ananyaUser.id,
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: hackathonStart,
      },
    });

    await prisma.taskAssignment.create({
      data: {
        taskId: task1.id,
        userId: ananyaUser.id,
        notes: "Shift: 08:00 AM - 02:00 PM on Day 1",
      },
    });

    const task2 = await prisma.volunteerTask.create({
      data: {
        title: "Rural School Laptop Donation Drive Logistics",
        description: "Catalog serial numbers of donated refurbished laptops and package them safely.",
        fundraiserId: literacyFund.id,
        assignedToUserId: ananyaUser.id,
        status: "TODO",
        priority: "MEDIUM",
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.taskAssignment.create({
      data: {
        taskId: task2.id,
        userId: ananyaUser.id,
        notes: "Coordination with Dean's Office vehicle team",
      },
    });
  }

  // 9. Announcements
  if (aaravUser) {
    await prisma.announcement.create({
      data: {
        title: "Welcome to Skyline Student Association Academic Year 2026-27!",
        content: "We are thrilled to inaugurate the 2026-27 executive term. Explore all 50+ campus student clubs, join our technical teams, and register your membership pass.",
        isPinned: true,
        authorId: aaravUser.id,
        status: "PUBLISHED",
      },
    });
  }

  if (rohanUser) {
    await prisma.announcement.create({
      data: {
        title: "Registrations Live: HackNIT 5.0 Flagship 36hr Hackathon",
        content: "Registrations are officially open for HackNIT 5.0! Grab your student hacker pass before tier caps are reached. Cash prizes worth ₹50,000.",
        isPinned: true,
        authorId: rohanUser.id,
        status: "PUBLISHED",
      },
    });
  }

  console.log("==================================================================");
  console.log("🎉 DATABASE SEED COMPLETED SUCCESSFULLY WITH INDIAN CREDENTIALS!");
  console.log("==================================================================");
  console.log("Temporary Password for All Test Accounts: Skyline@2026");
  console.log("Test Accounts Seeded:");
  for (const u of demoUsers) {
    console.log(`- ${u.role.padEnd(16)}: ${u.name.padEnd(18)} (${u.email})`);
  }
  console.log("==================================================================");
}

seedDatabase()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
