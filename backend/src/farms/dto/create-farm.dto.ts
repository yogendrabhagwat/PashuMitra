import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreateFarmDto {
  @ApiProperty({ example: 'Golden Acres Farm', description: 'Name of the farm' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'GAF01', description: 'Unique farm code identifier (alphanumeric)' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z0-9_-]+$/i, { message: 'Farm code must be alphanumeric with no spaces' })
  code: string;

  @ApiProperty({ example: 'Hadapsar, Pune', description: 'Farm location address', required: false })
  @IsString()
  @IsOptional()
  address?: string;
}
