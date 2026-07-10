import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, IsUUID, Min } from 'class-validator';

export class CreatePenDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'Parent Shed UUID' })
  @IsUUID()
  @IsNotEmpty()
  shedId: string;

  @ApiProperty({ example: 'Pen 1 - Calves Enclosure', description: 'Name/Label of the pen' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 15, description: 'Maximum animal capacity for this pen' })
  @IsInt()
  @Min(1, { message: 'Capacity must be at least 1' })
  capacity: number;
}
