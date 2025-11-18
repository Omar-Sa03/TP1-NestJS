/**
 * DTO used when creating a new CV. A CV encapsulates personal
 * information about a candidate and is linked to a specific user and
 * optionally a set of skills. Relations are represented by
 * identifiers to decouple this DTO from the underlying entity
 * implementations.
 */
export class CreateCvDto {
  /**
   * Name of the candidate.
   */
  name: string;

  /**
   * First name of the candidate.
   */
  firstname: string;

  /**
   * Age of the candidate.
   */
  age: number;

  /**
   * National identification number of the candidate.
   */
  Cin: string;

  /**
   * Job title or current position of the candidate.
   */
  Job: string;

  /**
   * Path or URL to the CV document or file.
   */
  path: string;

  /**
   * Identifier of the user who owns this CV.
   */
  userId: number;

  /**
   * Optional list of skill identifiers to associate with this CV upon
   * creation.
   */
  skillIds?: number[];
}