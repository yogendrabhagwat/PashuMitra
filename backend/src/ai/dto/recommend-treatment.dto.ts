import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RecommendTreatmentDto {
  @ApiProperty({ example: 'Coughing, nasal discharge, high temperature', description: 'Observed clinical symptoms' })
  @IsString()
  @IsNotEmpty()
  symptoms: string;

  @ApiProperty({ example: 'goat', description: 'Livestock animal species' })
  @IsString()
  @IsNotEmpty()
  species: string;
}
