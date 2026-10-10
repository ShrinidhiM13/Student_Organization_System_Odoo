import { prisma } from "../../infrastructure/database/prisma.client";
import { UpdateOrganizationProfileInput } from "./organization.schema";

const DEFAULT_PROFILE_ID = "default";

export class OrganizationRepository {
  public async getProfile() {
    let profile = await prisma.organizationProfile.findUnique({
      where: { id: DEFAULT_PROFILE_ID },
    });

    if (!profile) {
      profile = await prisma.organizationProfile.create({
        data: {
          id: DEFAULT_PROFILE_ID,
          name: "Skyline Student Organization",
          description: "Official student organization platform",
        },
      });
    }

    return profile;
  }

  public async updateProfile(data: UpdateOrganizationProfileInput) {
    const sanitizedData = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined)
    );

    return prisma.organizationProfile.upsert({
      where: { id: DEFAULT_PROFILE_ID },
      update: sanitizedData,
      create: {
        id: DEFAULT_PROFILE_ID,
        name: data.name || "Skyline Student Organization",
        ...sanitizedData,
      },
    });
  }
}

export const organizationRepository = new OrganizationRepository();
