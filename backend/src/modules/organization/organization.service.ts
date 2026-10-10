import {
  organizationRepository,
  OrganizationRepository,
} from "./organization.repository";
import { UpdateOrganizationProfileInput } from "./organization.schema";
import { OrganizationProfileDTO } from "./organization.types";
import { cacheService } from "../../infrastructure/cache/redis.cache";
import { logger } from "../../config/logger";

const CACHE_KEY = "organization:profile";
const CACHE_TTL_SECONDS = 3600; // 1 hour

export class OrganizationService {
  private repo: OrganizationRepository;

  constructor(repo = organizationRepository) {
    this.repo = repo;
  }

  public async getProfile(): Promise<OrganizationProfileDTO> {
    // Attempt cache read
    const cached = await cacheService.get<OrganizationProfileDTO>(CACHE_KEY);
    if (cached) {
      return cached;
    }

    const profile = await this.repo.getProfile();
    await cacheService.set(CACHE_KEY, profile, CACHE_TTL_SECONDS);
    return profile;
  }

  public async updateProfile(
    input: UpdateOrganizationProfileInput,
    updatedByUserId?: string
  ): Promise<OrganizationProfileDTO> {
    const updated = await this.repo.updateProfile(input);

    // Invalidate profile cache
    await cacheService.del(CACHE_KEY);

    logger.info("Organization profile updated", {
      name: updated.name,
      updatedBy: updatedByUserId,
    });

    return updated;
  }
}

export const organizationService = new OrganizationService();
