import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, IsDateString } from 'class-validator';
import { HealthStatus } from '@prisma/client';

export class CreateHealthRecordDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'Animal UUID' })
  @IsUUID()
  @IsNotEmpty()
  animalId: string;

  @ApiProperty({ example: '2026-07-02T00:00:00Z', description: 'Date of diagnosis' })
  @IsDateString()
  @IsNotEmpty()
  diagnosedAt: string;

  @ApiProperty({ example: 'High fever, loss of appetite, coughing', description: 'Observed symptoms' })
  @IsString()
  @IsNotEmpty()
  symptoms: string;

  @ApiProperty({ example: 'Pneumonia (PPR)', description: 'Veterinary diagnosis' })
  @IsString()
  @IsNotEmpty()
  diagnosis: string;

  @ApiProperty({ example: 'Administer Oxytetracycline 10ml once daily for 5 days', description: 'Treatment protocol / drugs administered' })
  @IsString()
  @IsNotEmpty()
  treatment: string;

  @ApiProperty({ enum: HealthStatus, example: 'UNDER_TREATMENT', description: 'Current health state', required: false })
  @IsEnum(HealthStatus)
  @IsOptional()
  status?: HealthStatus;
}
