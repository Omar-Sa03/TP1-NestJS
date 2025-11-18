import { Injectable } from '@nestjs/common';
import { CreateCvDto } from './dto/create-cv.dto';
import { UpdateCvDto } from './dto/update-cv.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Cv } from './entities/cv.entity';
import { Repository } from 'typeorm';
import { Skill } from 'src/skill/entities/skill.entity';
import { User } from 'src/user/user.entity';

@Injectable()
export class CvService {
  constructor(
    @InjectRepository(Cv)
    private cvRepository: Repository<Cv>,
    @InjectRepository(Skill)
    private skillRepository: Repository<Skill>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  /**
   * Create a new CV and associate it with an existing user. Optionally
   * associate skills if their identifiers are provided. This method
   * expects a CreateCvDto which carries a userId and optionally an
   * array of skillIds. It will load the associated user entity,
   * create the CV, persist it and then attach any provided skills.
   *
   * @param cvData Data describing the new CV to create
   * @returns Promise resolving to the created CV
   */
  async create(cvData: any): Promise<Cv> {
    // Extract the userId and skills from the input. Remaining properties
    // correspond to the CV fields.
    const { userId, skillIds, ...cvFields } = cvData;
    // Look up the user that will own this CV
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }
    // Create the CV entity with its associated user
    const cv = this.cvRepository.create({ ...(cvFields as Partial<Cv>), user });
    const createdCv = await this.cvRepository.save(cv);
    // Attach skills if any were provided
    if (Array.isArray(skillIds) && skillIds.length > 0) {
      await this.addSkillsToCv(createdCv.id, skillIds);
      // Reload the CV with skills to return a complete entity
      return this.cvRepository.findOne({ where: { id: createdCv.id }, relations: ['user', 'skills'] });
    }
    return createdCv;
  }
  findAll() {
    // When retrieving all CVs we also want to load the related user and skills
    return this.cvRepository.find({ relations: ['user', 'skills'] });
  }

  /**
   * Retrieve a single CV by its identifier. This method will also load
   * associated user and skills relations. If the CV does not exist an
   * exception is thrown.
   *
   * @param id The identifier of the CV to retrieve
   * @returns Promise resolving to the found CV
   */
  async findOne(id: number): Promise<Cv> {
    const cv = await this.cvRepository.findOne({ where: { id }, relations: ['user', 'skills'] });
    if (!cv) {
      throw new Error(`CV with ID ${id} not found`);
    }
    return cv;
  }

  /**
   * Update an existing CV. Only provided fields will be updated. Relations
   * (user and skills) can also be updated by passing their identifiers.
   *
   * @param id The identifier of the CV to update
   * @param updateCvDto Data Transfer Object containing the fields to update
   * @returns Promise resolving to the updated CV
   */
  async update(id: number, updateCvDto: UpdateCvDto): Promise<Cv> {
    // If the DTO contains a userId, fetch the corresponding user entity
    let user: User | undefined;
    if (Object.prototype.hasOwnProperty.call(updateCvDto, 'userId')) {
      const userId: any = (updateCvDto as any).userId;
      user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }
      // Remove userId from the DTO before merging into entity
      delete (updateCvDto as any).userId;
    }
    // Extract potential skillIds from the DTO and remove them from the DTO object
    let skillIds: number[] | undefined;
    if (Object.prototype.hasOwnProperty.call(updateCvDto as any, 'skillIds')) {
      skillIds = (updateCvDto as any).skillIds;
      delete (updateCvDto as any).skillIds;
    }
    // Preload the existing CV with updated fields
    const cvToUpdate = await this.cvRepository.preload({ id, ...(updateCvDto as any) });
    if (!cvToUpdate) {
      throw new Error(`CV with ID ${id} not found`);
    }
    // If a new user was provided, assign it
    if (user) {
      cvToUpdate.user = user;
    }
    const updatedCv = await this.cvRepository.save(cvToUpdate);
    // Attach new skills if provided
    if (skillIds && skillIds.length > 0) {
      await this.addSkillsToCv(updatedCv.id, skillIds);
      return this.cvRepository.findOne({ where: { id: updatedCv.id }, relations: ['user', 'skills'] });
    }
    return updatedCv;
  }

  /**
   * Remove a CV from the database. Also ensures the entity exists before
   * attempting deletion.
   *
   * @param id The identifier of the CV to remove
   */
  async remove(id: number): Promise<void> {
    const cv = await this.cvRepository.findOne({ where: { id } });
    if (!cv) {
      throw new Error(`CV with ID ${id} not found`);
    }
    await this.cvRepository.remove(cv);
  }

  // Add skills to an existing CV
  async addSkillsToCv(cvId: number, skillIds: number[]): Promise<Cv> {
    const cv = await this.cvRepository.findOne({ where: { id: cvId }, relations: ['skills'] });
    if (!cv) throw new Error('CV not found');
  
    const skills = await this.skillRepository.findByIds(skillIds);
    
    // Check that skills have a valid Designation
    skills.forEach(skill => {
      if (!skill.Designation) {
        throw new Error(`Skill with ID ${skill.id} is missing a designation.`);
      }
    });
  
    cv.skills = [...cv.skills, ...skills];
    return this.cvRepository.save(cv);
  }
}
