import { Injectable } from '@nestjs/common';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Skill } from './entities/skill.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SkillService {
  constructor(
    @InjectRepository(Skill) private readonly skillRepository: Repository<Skill>
){}
  async create(data: any) :Promise<Skill>{
    return this.skillRepository.save(data);
  }
  /**
   * Retrieve all skills from the database.
   *
   * @returns Promise resolving to an array of Skill entities
   */
  async findAll(): Promise<Skill[]> {
    return this.skillRepository.find();
  }

  /**
   * Retrieve a single skill by its identifier.
   *
   * @param id The identifier of the skill to find
   * @returns Promise resolving to the found Skill or throws if not found
   */
  async findOne(id: number): Promise<Skill> {
    const skill = await this.skillRepository.findOne({ where: { id } });
    if (!skill) {
      throw new Error(`Skill with ID ${id} not found`);
    }
    return skill;
  }

  /**
   * Update an existing skill. Only provided fields will be updated.
   *
   * @param id The identifier of the skill to update
   * @param updateSkillDto Data Transfer Object containing the fields to update
   * @returns Promise resolving to the updated Skill entity
   */
  async update(id: number, updateSkillDto: UpdateSkillDto): Promise<Skill> {
    const skill = await this.skillRepository.preload({ id, ...updateSkillDto });
    if (!skill) {
      throw new Error(`Skill with ID ${id} not found`);
    }
    return this.skillRepository.save(skill);
  }

  /**
   * Remove a skill from the database.
   *
   * @param id The identifier of the skill to remove
   */
  async remove(id: number): Promise<void> {
    const skill = await this.skillRepository.findOne({ where: { id } });
    if (!skill) {
      throw new Error(`Skill with ID ${id} not found`);
    }
    await this.skillRepository.remove(skill);
  }
}
