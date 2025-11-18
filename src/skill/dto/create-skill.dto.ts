/**
 * DTO used when creating a new Skill. A skill requires only a
 * designation which is a brief description or name of the skill.
 */
export class CreateSkillDto {
  /**
   * The human-readable name of the skill.
   */
  Designation: string;
}
