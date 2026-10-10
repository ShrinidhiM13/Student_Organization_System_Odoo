import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateMemberInput,
  UpdateMemberInput,
  QueryMemberInput,
} from "./members.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { ConflictError } from "../../shared/errors/conflict-error";
import { Prisma } from "@prisma/client";

export class MembersService {
  public async createMember(data: CreateMemberInput) {
    // Check if email already exists
    const existingEmail = await prisma.member.findUnique({
      where: { email: data.email },
    });
    if (existingEmail) {
      throw new ConflictError("A member with this email already exists");
    }

    if (data.studentId) {
      const existingStudent = await prisma.member.findUnique({
        where: { studentId: data.studentId },
      });
      if (existingStudent) {
        throw new ConflictError("A member with this student ID already exists");
      }
    }

    if (data.userId) {
      const existingUserMember = await prisma.member.findUnique({
        where: { userId: data.userId },
      });
      if (existingUserMember) {
        throw new ConflictError("A member profile is already linked to this user account");
      }
    }

    const membershipNumber = `MEM-${Date.now().toString().slice(-6)}${Math.floor(
      100 + Math.random() * 900
    )}`;

    return prisma.member.create({
      data: {
        membershipNumber,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        studentId: data.studentId,
        department: data.department,
        yearOfStudy: data.yearOfStudy,
        emergencyContact: data.emergencyContact,
        notes: data.notes,
        userId: data.userId,
      },
    });
  }

  public async getMembers(query: QueryMemberInput) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.MemberWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.department) {
      where.department = { contains: query.department };
    }

    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search } },
        { email: { contains: query.search } },
        { membershipNumber: { contains: query.search } },
        { studentId: { contains: query.search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.member.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          memberships: {
            take: 1,
            orderBy: { createdAt: "desc" },
            include: { plan: true },
          },
        },
      }),
      prisma.member.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public async getMemberById(id: string) {
    const member = await prisma.member.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true } },
        memberships: {
          include: { plan: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!member) {
      throw new NotFoundError("Member not found");
    }

    return member;
  }

  public async getMemberByUserId(userId: string) {
    const member = await prisma.member.findUnique({
      where: { userId },
      include: {
        memberships: {
          include: { plan: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!member) {
      throw new NotFoundError("Member profile not found for this user");
    }

    return member;
  }

  public async updateMember(id: string, data: UpdateMemberInput) {
    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Member not found");
    }

    if (data.email && data.email !== existing.email) {
      const emailConflict = await prisma.member.findUnique({
        where: { email: data.email },
      });
      if (emailConflict) {
        throw new ConflictError("Email already in use by another member");
      }
    }

    if (data.studentId && data.studentId !== existing.studentId) {
      const studentConflict = await prisma.member.findUnique({
        where: { studentId: data.studentId },
      });
      if (studentConflict) {
        throw new ConflictError("Student ID already in use by another member");
      }
    }

    return prisma.member.update({
      where: { id },
      data,
    });
  }

  public async deleteMember(id: string) {
    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Member not found");
    }

    await prisma.member.delete({ where: { id } });
    return { success: true };
  }
}

export const membersService = new MembersService();
