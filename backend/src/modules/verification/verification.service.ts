import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError } from '../../shared/errors/AppError';
import { ApplicationStatus, Role } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { sendEmail } from '../../config/mailer';

export class VerificationService {
  // Member: Submit student verification
  async submitStudentApplication(
    userId: string,
    data: {
      studentIdNumber: string;
      institution: string;
      academicProgram: string;
      graduationYear: number;
      idDocumentUrl: string;
    }
  ) {
    const existing = await prisma.studentVerificationApplication.findUnique({
      where: { userId },
    });

    if (existing && existing.status === ApplicationStatus.APPROVED) {
      throw new BadRequestError('Student verification is already approved.');
    }

    const inst = (data as any).institution || (data as any).collegeName || 'Skyline Collegiate Campus';
    const prog = (data as any).academicProgram || (data as any).department || 'General Degree Program';
    const doc = (data as any).idDocumentUrl || (data as any).idCardDocumentUrl || '';

    const application = await prisma.studentVerificationApplication.upsert({
      where: { userId },
      create: {
        userId,
        studentIdNumber: data.studentIdNumber,
        institution: inst,
        academicProgram: prog,
        graduationYear: Number(data.graduationYear),
        idDocumentUrl: doc,
        status: ApplicationStatus.PENDING,
      },
      update: {
        studentIdNumber: data.studentIdNumber,
        institution: inst,
        academicProgram: prog,
        graduationYear: Number(data.graduationYear),
        idDocumentUrl: doc,
        status: ApplicationStatus.PENDING,
        rejectionReason: null,
      },
    });

    await logAudit({
      actorId: userId,
      action: 'SUBMIT_STUDENT_VERIFICATION',
      entityType: 'STUDENT_APPLICATION',
      entityId: application.id,
    });

    return application;
  }

  // Volunteer: Submit volunteer application
  async submitVolunteerApplication(
    userId: string,
    data: {
      studentIdNumber?: string;
      institution?: string;
      skills?: string;
      interests?: string;
      availability?: string;
      supportingDocUrl?: string;
    }
  ) {
    const existing = await prisma.volunteerApplication.findUnique({
      where: { userId },
    });

    if (existing && existing.status === ApplicationStatus.APPROVED) {
      throw new BadRequestError('Volunteer application is already approved.');
    }

    const application = await prisma.volunteerApplication.upsert({
      where: { userId },
      create: {
        userId,
        studentIdNumber: data.studentIdNumber,
        institution: data.institution,
        skills: data.skills,
        interests: data.interests,
        availability: data.availability,
        supportingDocUrl: data.supportingDocUrl,
        status: ApplicationStatus.PENDING,
      },
      update: {
        studentIdNumber: data.studentIdNumber,
        institution: data.institution,
        skills: data.skills,
        interests: data.interests,
        availability: data.availability,
        supportingDocUrl: data.supportingDocUrl,
        status: ApplicationStatus.PENDING,
        rejectionReason: null,
      },
    });

    await logAudit({
      actorId: userId,
      action: 'SUBMIT_VOLUNTEER_APPLICATION',
      entityType: 'VOLUNTEER_APPLICATION',
      entityId: application.id,
    });

    return application;
  }

  // Admin (President): List all student applications
  async listStudentApplications(status?: ApplicationStatus) {
    return prisma.studentVerificationApplication.findMany({
      where: status ? { status } : undefined,
      include: {
        user: { select: { id: true, name: true, email: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Admin (President): List all volunteer applications
  async listVolunteerApplications(status?: ApplicationStatus) {
    return prisma.volunteerApplication.findMany({
      where: status ? { status } : undefined,
      include: {
        user: { select: { id: true, name: true, email: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Admin (President): Review student application
  async reviewStudentApplication({
    applicationId,
    decision,
    rejectionReason,
    adminId,
  }: {
    applicationId: string;
    decision: 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
    adminId: string;
  }) {
    const app = await prisma.studentVerificationApplication.findUnique({
      where: { id: applicationId },
      include: { user: true },
    });

    if (!app) {
      throw new NotFoundError('Application not found');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedApp = await tx.studentVerificationApplication.update({
        where: { id: applicationId },
        data: {
          status: decision as ApplicationStatus,
          reviewedById: adminId,
          reviewedAt: new Date(),
          rejectionReason: decision === 'REJECTED' ? rejectionReason : null,
        },
        include: { user: true },
      });

      if (decision === 'APPROVED') {
        // Ensure active member role assignment upon verification approval
        await tx.roleAssignment.upsert({
          where: { id: `mem-${app.userId}` },
          create: {
            id: `mem-${app.userId}`,
            userId: app.userId,
            role: Role.MEMBER,
            scope: 'GLOBAL',
            assignedById: adminId,
            reason: 'Student verification approved by President',
            isActive: true,
          },
          update: {
            isActive: true,
            expiresAt: null,
          },
        });
      }

      return updatedApp;
    });

    await logAudit({
      actorId: adminId,
      action: `STUDENT_VERIFICATION_${decision}`,
      entityType: 'STUDENT_APPLICATION',
      entityId: applicationId,
      newState: { status: decision, rejectionReason },
    });

    // Notify user via email
    await sendEmail({
      to: app.user.email,
      subject: `Your Skyline Student Verification was ${decision}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Application Update</h2>
          <p>Hello ${app.user.name},</p>
          <p>Your student verification application has been <strong>${decision}</strong> by the administration.</p>
          ${
            decision === 'APPROVED'
              ? '<p style="color: #16a34a;">You can now proceed to your dashboard to choose a membership plan and pay your dues to activate your full Member benefits!</p>'
              : `<p style="color: #dc2626;">Reason: ${rejectionReason || 'Documents did not meet requirements.'}</p>`
          }
        </div>
      `,
    });

    return updated;
  }

  // Admin (President): Review volunteer application
  async reviewVolunteerApplication({
    applicationId,
    decision,
    rejectionReason,
    adminId,
  }: {
    applicationId: string;
    decision: 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
    adminId: string;
  }) {
    const app = await prisma.volunteerApplication.findUnique({
      where: { id: applicationId },
      include: { user: true },
    });

    if (!app) {
      throw new NotFoundError('Volunteer application not found');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedApp = await tx.volunteerApplication.update({
        where: { id: applicationId },
        data: {
          status: decision as ApplicationStatus,
          reviewedById: adminId,
          reviewedAt: new Date(),
          rejectionReason: decision === 'REJECTED' ? rejectionReason : null,
        },
      });

      if (decision === 'APPROVED') {
        // Ensure user has VOLUNTEER active role assignment
        await tx.roleAssignment.upsert({
          where: { id: `vol-${app.userId}` },
          create: {
            id: `vol-${app.userId}`,
            userId: app.userId,
            role: Role.VOLUNTEER,
            scope: 'GLOBAL',
            assignedById: adminId,
            reason: 'Volunteer application approved',
            isActive: true,
          },
          update: {
            isActive: true,
            expiresAt: null,
          },
        });
      }

      return updatedApp;
    });

    await logAudit({
      actorId: adminId,
      action: `VOLUNTEER_APPLICATION_${decision}`,
      entityType: 'VOLUNTEER_APPLICATION',
      entityId: applicationId,
      newState: { status: decision },
    });

    await sendEmail({
      to: app.user.email,
      subject: `Your Skyline Volunteer Application was ${decision}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Volunteer Application Status</h2>
          <p>Hello ${app.user.name},</p>
          <p>Your volunteer application has been <strong>${decision}</strong>.</p>
          ${
            decision === 'APPROVED'
              ? '<p style="color: #16a34a;">Congratulations! You can now browse volunteer opportunities, receive task assignments, and scan attendee tickets at events.</p>'
              : `<p style="color: #dc2626;">Reason: ${rejectionReason || 'Application not accepted at this time.'}</p>`
          }
        </div>
      `,
    });

    return updated;
  }

  // Get current user's verification & membership status
  async getMyStatus(userId: string) {
    const studentApp = await prisma.studentVerificationApplication.findUnique({
      where: { userId },
    });
    const volunteerApp = await prisma.volunteerApplication.findUnique({
      where: { userId },
    });
    const subscriptions = await prisma.membershipSubscription.findMany({
      where: { userId, status: 'ACTIVE', endDate: { gte: new Date() } },
      include: { plan: true },
      take: 1,
    });

    let membershipStatus: 'ACTIVE' | 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE' = 'NONE';
    if (subscriptions.length > 0) {
      membershipStatus = 'ACTIVE';
    } else if (studentApp) {
      membershipStatus = studentApp.status as 'PENDING' | 'APPROVED' | 'REJECTED';
    }

    return {
      membershipStatus,
      studentApplication: studentApp,
      volunteerApplication: volunteerApp,
      activeSubscription: subscriptions[0] || null,
      hasActiveMembership: subscriptions.length > 0,
    };
  }
}

