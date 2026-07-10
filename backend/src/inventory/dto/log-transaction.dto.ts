import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, IsDateString, Min } from 'class-validator';
import { InventoryTransactionType } from '@prisma/client';

export class LogTransactionDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'Inventory Item UUID' })
  @IsUUID()
  @IsNotEmpty()
  inventoryItemId: string;

  @ApiProperty({ enum: InventoryTransactionType, example: 'STOCK_IN', description: 'Transaction type' })
  @IsEnum(InventoryTransactionType)
  @IsNotEmpty()
  type: InventoryTransactionType;

  @ApiProperty({ example: 20.5, description: 'Quantity change amount (in specified item unit)' })
  @IsNumber()
  @Min(0.01, { message: 'Quantity must be greater than 0' })
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({ example: 120.0, description: 'Total purchase cost if stock-in (optional)', required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  cost?: number;

  @ApiProperty({ example: '2026-07-02T00:00:00Z', description: 'Transaction date' })
  @IsDateString()
  @IsNotEmpty()
  transactionDate: string;

  @ApiProperty({ example: 'Purchase invoice INV-9881', description: 'Reference details', required: false })
  @IsString()
  @IsOptional()
  reference?: string;
}
