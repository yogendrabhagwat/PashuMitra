import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, IsDateString, IsNumber, Min } from 'class-validator';

export class CreateDewormingDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'Animal UUID' })
  @IsUUID()
  @IsNotEmpty()
  animalId: string;

  @ApiProperty({ example: 'Albendazole', description: 'Dewormer medicine name' })
  @IsString()
  @IsNotEmpty()
  medicineName: string;

  @ApiProperty({ example: '2026-07-02T00:00:00Z', description: 'Administration date' })
  @IsDateString()
  @IsNotEmpty()
  administeredAt: string;

  @ApiProperty({ example: 5.5, description: 'Dosage volume (ml / mg / g)', required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  dosage?: number;

  @ApiProperty({ example: '2026-10-02T00:00:00Z', description: 'Next scheduled deworming due date', required: false })
  @IsDateString()
  @IsOptional()
  dueDate?: string;
}
