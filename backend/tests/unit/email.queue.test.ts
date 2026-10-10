import { describe, it, expect, beforeEach } from "vitest";
import { EmailQueueService } from "../../src/infrastructure/queue/email.queue";

describe("EmailQueueService Unit Tests", () => {
  let queue: EmailQueueService;

  beforeEach(() => {
    queue = new EmailQueueService();
  });

  it("should be available in test environment", () => {
    expect(queue.isAvailable()).toBe(true);
  });

  it("should enqueue a verification OTP job and return a job id", async () => {
    const jobId = await queue.enqueueVerificationOtp(
      "student@campushub.edu",
      "123456",
      15
    );
    expect(jobId).toMatch(/^email-/);
  });

  it("should enqueue a login OTP job and return a job id", async () => {
    const jobId = await queue.enqueueLoginOtp(
      "student@campushub.edu",
      "654321",
      15
    );
    expect(jobId).toMatch(/^email-/);
  });

  it("should enqueue a password reset OTP job and return a job id", async () => {
    const jobId = await queue.enqueuePasswordResetOtp(
      "student@campushub.edu",
      "111222",
      15
    );
    expect(jobId).toMatch(/^email-/);
  });
});
