import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';
import { InventoryCategory } from '@prisma/client';

export class CreateInventoryItemDto {
  @ApiProperty({ example: 'De-worming Albendazole Oral Suspension', description: 'Name of the item' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: InventoryCategory, example: 'MEDICINE', description: 'Category classification' })
  @IsEnum(InventoryCategory)
  @IsNotEmpty()
  category: InventoryCategory;

  @ApiProperty({ example: 'liters', description: 'Measurement unit (kg, bags, bottles, liters, doses)' })
  @IsString()
  @IsNotEmpty()
  unit: string;

  @ApiProperty({ example: 5.0, description: 'Minimum stock count threshold to trigger warning alerts' })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  reorderLevel: number;
}
