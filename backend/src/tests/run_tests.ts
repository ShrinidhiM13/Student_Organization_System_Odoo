import { AuthService } from '../modules/auth/auth.service';
import { RolesService } from '../modules/roles/roles.service';
import { TicketingService } from '../modules/ticketing/ticketing.service';
import { FinanceService } from '../modules/finance/finance.service';
import { MerchandiseService } from '../modules/merchandise/merchandise.service';
import { prisma } from '../config/prisma';
import { Role, DeliveryType } from '@prisma/client';

async function runTests() {
  console.log('====================================================');
  console.log('   STARTING SKYLINE BACKEND AUTOMATED TEST SUITE    ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName} ${detail ? `- ${detail}` : ''}`);
      failed++;
    }
  }

  const authService = new AuthService();
  const rolesService = new RolesService();
  const ticketingService = new TicketingService();
  const financeService = new FinanceService();
  const merchandiseService = new MerchandiseService();

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Auth & OTP Lifecycle
    // -------------------------------------------------------------------------
    console.log('\n--- 1. Testing Auth & OTP Verification ---');
    const testEmail = `test.student.${Date.now()}@skyline.org`;
    const signupRes = await authService.signup({
      name: 'Test Student',
      email: testEmail,
      password: 'SecurePassword@123',
      userType: 'MEMBER',
    });
    assert(signupRes.email === testEmail, 'Signup generates pending user and dispatches OTP');

    const otpRecord = await prisma.otpCode.findFirst({
      where: { email: testEmail, consumed: false },
      orderBy: { createdAt: 'desc' },
    });
    assert(!!otpRecord && otpRecord.code.length === 6, 'Generated 6-digit OTP in database');

    const verifyRes = await authService.verifyOtp({
      email: testEmail,
      code: otpRecord!.code,
      type: 'SIGNUP',
    });
    assert(verifyRes.user.isEmailVerified === true, 'OTP verification marks user account active & verified');
    assert(!!verifyRes.token, 'JWT access token issued upon OTP verification');

    // -------------------------------------------------------------------------
    // TEST 2: Role Preservation & Upgrades/Downgrades
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Testing Role Management & History Preservation ---');
    const presidentUser = await prisma.user.findFirst({
      where: { primaryRole: Role.PRESIDENT },
    });
    assert(!!presidentUser, 'President account exists in system');

    const originalUserId = verifyRes.user.id;

    // Promote Member to Event Head
    const promotionRes = await rolesService.changeUserRole({
      targetUserId: originalUserId,
      newRole: Role.EVENT_HEAD,
      reason: 'Promoted for Gala coordination',
      assignedById: presidentUser!.id,
    });
    assert(promotionRes.userId === originalUserId, 'User ID is strictly preserved during role change');
    assert(promotionRes.newRole === Role.EVENT_HEAD, 'Primary role successfully upgraded to EVENT_HEAD');

    // Downgrade back to Member
    const downgradeRes = await rolesService.changeUserRole({
      targetUserId: originalUserId,
      newRole: Role.MEMBER,
      reason: 'Handover completed, back to member',
      assignedById: presidentUser!.id,
    });
    assert(downgradeRes.newRole === Role.MEMBER, 'Role successfully downgraded to MEMBER');

    // Check history was recorded
    const history = await rolesService.getRoleHistory(originalUserId);
    assert(history.length >= 2, 'Complete role change history preserved in database', `Count: ${history.length}`);

    // -------------------------------------------------------------------------
    // TEST 3: Financial Self-Approval Safeguard
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Testing Financial Integrity & Self-Approval Prevention ---');
    const treasurerUser = await prisma.user.findFirst({
      where: { primaryRole: Role.TREASURER },
    });
    assert(!!treasurerUser, 'Treasurer account exists');

    // Treasurer submits a personal claim
    const treasurerClaim = await financeService.submitExpenseClaim({
      userId: treasurerUser!.id,
      amount: 450.0,
      description: 'Treasurer stationery supplies',
      receipts: [
        {
          fileUrl: 'https://example.com/receipts/treasurer-stationery.jpg',
          merchantName: 'Campus Bookstore',
          extractedAmount: 450.0,
        },
      ],
    });
    assert(!!treasurerClaim.claimNumber, 'Personal claim submitted by Treasurer');

    // Attempt self-approval (MUST FAIL)
    let selfApprovalBlocked = false;
    try {
      await financeService.reviewExpenseClaim({
        claimId: treasurerClaim.id,
        decision: 'APPROVED',
        treasurerId: treasurerUser!.id, // Trying to approve own claim
      });
    } catch (err: any) {
      if (err.message.includes('Treasurer cannot approve their own expense claims')) {
        selfApprovalBlocked = true;
      }
    }
    assert(selfApprovalBlocked, 'Treasurer is strictly prohibited from approving their own expense claim');

    // -------------------------------------------------------------------------
    // TEST 4: Concurrency & Race Condition on Tickets
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Testing Concurrency Protection on Ticket Capacity ---');
    // Create an event with exactly 2 seats
    const microEvent = await prisma.event.create({
      data: {
        title: `Concurrency Test Event ${Date.now()}`,
        description: 'Micro capacity event for race condition verification',
        location: 'Room 101',
        startDate: new Date(),
        endDate: new Date(Date.now() + 3600 * 1000),
        accessType: 'OPEN_TO_ALL',
        ticketPrice: 0,
        totalCapacity: 2,
        availableSeats: 2,
        status: 'PUBLISHED',
        createdById: presidentUser!.id,
      },
    });

    // Spawn 5 simultaneous booking attempts for 1 ticket each
    const bookingAttempts = await Promise.allSettled(
      [1, 2, 3, 4, 5].map((i) =>
        ticketingService.bookTicket({
          eventId: microEvent.id,
          userId: originalUserId,
          quantity: 1,
          attendeeName: `Attendee ${i}`,
          attendeeEmail: `attendee${i}@example.com`,
        })
      )
    );

    const successfulBookings = bookingAttempts.filter((r) => r.status === 'fulfilled');
    const rejectedBookings = bookingAttempts.filter((r) => r.status === 'rejected');

    assert(
      successfulBookings.length === 2,
      'Exactly 2 tickets allocated out of 5 concurrent requests (no overselling)',
      `Success: ${successfulBookings.length}, Rejected: ${rejectedBookings.length}`
    );

    const recheckedEvent = await prisma.event.findUnique({ where: { id: microEvent.id } });
    assert(recheckedEvent!.availableSeats === 0, 'Event availableSeats decremented exactly to 0');

    // -------------------------------------------------------------------------
    // TEST 5: Seat Rescue (Waitlist & Automatic Reallocation on Cancellation)
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Testing Seat Rescue & Waitlist Auto-Reallocation ---');
    // Waitlist user 1
    const waitlistUser1 = await prisma.user.create({
      data: {
        name: 'Waitlist Student 1',
        email: `waitlist1.${Date.now()}@skyline.org`,
        isEmailVerified: true,
      },
    });

    const waitlistRes = await ticketingService.joinWaitlist(microEvent.id, waitlistUser1.id);
    assert(waitlistRes.position === 1, 'Waitlist user assigned position #1 (FCFS)');

    // Now cancel one of the confirmed bookings
    const confirmedBooking = await prisma.ticketBooking.findFirst({
      where: { eventId: microEvent.id, status: 'CONFIRMED' },
    });
    assert(!!confirmedBooking, 'Found confirmed booking to cancel');

    const cancellationRes = await ticketingService.cancelBookingAndRescueSeat(
      confirmedBooking!.id,
      presidentUser!.id
    );
    assert(
      cancellationRes.rescuedUserId === waitlistUser1.id,
      'Seat Rescue automatically offered released seat to waitlist position #1'
    );

    const waitlistEntryRecheck = await prisma.waitlistEntry.findUnique({
      where: { eventId_userId: { eventId: microEvent.id, userId: waitlistUser1.id } },
    });
    assert(waitlistEntryRecheck!.status === 'OFFERED', 'Waitlist status updated to OFFERED');
    assert(!!waitlistEntryRecheck!.offerExpiresAt, '15-minute reservation timer attached to rescued seat');

    // -------------------------------------------------------------------------
    // TEST 6: Concurrency Protection on Merchandise Stock
    // -------------------------------------------------------------------------
    console.log('\n--- 6. Testing Concurrency Protection on Merchandise Stock ---');
    const microProduct = await merchandiseService.createProduct({
      name: `Limited Edition Cap ${Date.now()}`,
      description: 'Exclusive cap with only 2 items in stock',
      basePrice: 100.0,
      variants: [{ size: 'Free Size', stockQuantity: 2 }],
    });
    const variantId = microProduct.variants[0].id;

    // 4 concurrent purchases of 1 item each
    const orderAttempts = await Promise.allSettled(
      [1, 2, 3, 4].map(() =>
        merchandiseService.createOrder({
          userId: originalUserId,
          items: [{ variantId, quantity: 1 }],
          deliveryType: DeliveryType.CAMPUS_COLLECTION,
        })
      )
    );

    const successfulOrders = orderAttempts.filter((r) => r.status === 'fulfilled');
    const failedOrders = orderAttempts.filter((r) => r.status === 'rejected');
    assert(
      successfulOrders.length === 2,
      'Exactly 2 merchandise orders succeeded out of 4 concurrent attempts (no stock oversell)',
      `Success: ${successfulOrders.length}, Failed: ${failedOrders.length}`
    );

    // -------------------------------------------------------------------------
    // TEST 7: Receipt-to-Books Duplicate Warning
    // -------------------------------------------------------------------------
    console.log('\n--- 7. Testing Receipt-to-Books Duplicate Warning ---');
    const ocr1 = await financeService.parseReceiptOcr(
      'https://cloudinary.com/skyline/receipt_identical_hash_123.jpg'
    );

    await financeService.submitExpenseClaim({
      userId: originalUserId,
      amount: 250.0,
      description: 'Printing Posters',
      receipts: [ocr1],
    });

    // Second parse of identical receipt image and amount
    const ocr2 = await financeService.parseReceiptOcr(
      'https://cloudinary.com/skyline/receipt_identical_hash_123.jpg'
    );
    assert(
      ocr2.isPotentialDuplicate === true,
      'Duplicate receipt hash detected and flagged warning for Treasurer review'
    );

    // -------------------------------------------------------------------------
    // TEST 8: Google OAuth Account Resolution & Conflict Protection
    // -------------------------------------------------------------------------
    console.log('\n--- 8. Testing Google OAuth Resolution & Account Linking ---');
    const testGoogleSub = `google_sub_${Date.now()}`;
    const googleLoginRes = await authService.googleAuth({
      googleId: testGoogleSub,
      email: testEmail,
      name: 'Test Student Google',
    });

    assert(
      googleLoginRes.user.id === originalUserId,
      'Google login with matching verified email authenticates into existing account (no duplicate)'
    );

    const reloadedUser = await prisma.user.findUnique({ where: { id: originalUserId } });
    assert(
      reloadedUser?.googleId === testGoogleSub,
      'googleId associated safely with existing account without resetting password'
    );
    assert(
      reloadedUser?.primaryRole === Role.MEMBER,
      'User existing role (MEMBER) retained, never promoted or altered by OAuth'
    );

    // Attempt login with conflicting googleId for the same email
    let conflictBlocked = false;
    try {
      await authService.googleAuth({
        googleId: 'google_sub_CONFLICTING_456',
        email: testEmail,
        name: 'Impostor Google',
      });
    } catch (err: any) {
      if (err.message.includes('already linked to a different Google account identity')) {
        conflictBlocked = true;
      }
    }
    assert(
      conflictBlocked,
      'Conflicting Google identity for same email is rejected with ConflictError'
    );

    // Cleanup test event & test product
    await prisma.ticket.deleteMany({ where: { eventId: microEvent.id } });
    await prisma.ticketBooking.deleteMany({ where: { eventId: microEvent.id } });
    await prisma.waitlistEntry.deleteMany({ where: { eventId: microEvent.id } });
    await prisma.event.delete({ where: { id: microEvent.id } });

    console.log('\n====================================================');
    console.log(`TEST RESULTS SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================\n');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err: any) {
    console.error('[UNEXPECTED TEST EXCEPTION]:', err);
    process.exit(1);
  }
}

runTests();
