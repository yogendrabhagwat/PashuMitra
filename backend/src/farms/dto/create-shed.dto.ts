import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateShedDto {
  @ApiProperty({ example: 'Shed A - Dairy Enclosure', description: 'Name of the shed' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'SHEDA', description: 'Unique code for this shed on the farm' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z0-9_-]+$/i, { message: 'Shed code must be alphanumeric with no spaces' })
  code: string;
}
