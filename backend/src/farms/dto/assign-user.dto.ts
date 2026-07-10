import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class AssignUserDto {
  @ApiProperty({ example: 'vet@pashumitra.com', description: 'Email address of the staff member' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'VETERINARIAN', description: 'Role to assign (FARM_OWNER, FARM_MANAGER, VETERINARIAN, WORKER)' })
  @IsString()
  @IsNotEmpty()
  roleName: string;
}
