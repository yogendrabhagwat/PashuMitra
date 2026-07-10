import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, IsDateString } from 'class-validator';

export class CreateVaccinationDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'Animal UUID' })
  @IsUUID()
  @IsNotEmpty()
  animalId: string;

  @ApiProperty({ example: 'FMD Vaccine', description: 'Name of the vaccine administered' })
  @IsString()
  @IsNotEmpty()
  vaccineName: string;

  @ApiProperty({ example: '2026-07-02T00:00:00Z', description: 'Administration date' })
  @IsDateString()
  @IsNotEmpty()
  administeredAt: string;

  @ApiProperty({ example: '2027-07-02T00:00:00Z', description: 'Next booster due date', required: false })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({ example: 'Batch-9882', description: 'Vaccine production batch/serial number', required: false })
  @IsString()
  @IsOptional()
  batchNumber?: string;
}
