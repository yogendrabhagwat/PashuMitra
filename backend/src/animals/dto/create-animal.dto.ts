import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsNumber, IsDateString, IsUUID, Min } from 'class-validator';
import { Gender, AnimalStatus } from '@prisma/client';

export class CreateAnimalDto {
  @ApiProperty({ example: 'PM-1024', description: 'Unique visible ear tag code of the animal' })
  @IsString()
  @IsNotEmpty()
  earTag: string;

  @ApiProperty({ example: 'Siri', description: 'Nick name of the animal', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'RFID987211', description: 'RFID microchip code if injected', required: false })
  @IsString()
  @IsOptional()
  rfid?: string;

  @ApiProperty({ example: 'cow', description: 'Species of livestock (cow, goat, buffalo, sheep, pig, poultry)' })
  @IsString()
  @IsNotEmpty()
  species: string;

  @ApiProperty({ example: 'Holstein Friesian', description: 'Breed name', required: false })
  @IsString()
  @IsOptional()
  breed?: string;

  @ApiProperty({ enum: Gender, example: 'FEMALE', description: 'Biological gender' })
  @IsEnum(Gender)
  @IsNotEmpty()
  gender: Gender;

  @ApiProperty({ example: 'Black and White', description: 'Color markings description', required: false })
  @IsString()
  @IsOptional()
  color?: string;

  @ApiProperty({ example: '2025-06-15T00:00:00Z', description: 'Date of birth / hatching' })
  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: string;

  @ApiProperty({ example: 35.5, description: 'Weight at birth (kg)', required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  birthWeight?: number;

  @ApiProperty({ example: 120.0, description: 'Latest recorded weight (kg)', required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  currentWeight?: number;

  @ApiProperty({ example: 'ACTIVE', enum: AnimalStatus, description: 'Current status of the animal', required: false })
  @IsEnum(AnimalStatus)
  @IsOptional()
  status?: AnimalStatus;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'UUID of the shed it resides in', required: false })
  @IsUUID()
  @IsOptional()
  shedId?: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'UUID of the pen it resides in', required: false })
  @IsUUID()
  @IsOptional()
  penId?: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'Father UUID (Sire) for lineage tracking', required: false })
  @IsUUID()
  @IsOptional()
  fatherId?: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'Mother UUID (Dam) for lineage tracking', required: false })
  @IsUUID()
  @IsOptional()
  motherId?: string;

  @ApiProperty({ example: 'http://farm-bucket.com/photos/siri.jpg', description: 'Livestock photo URL', required: false })
  @IsString()
  @IsOptional()
  photoUrl?: string;
}
