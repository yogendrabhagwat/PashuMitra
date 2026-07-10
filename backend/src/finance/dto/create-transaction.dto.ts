import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsDateString, Min } from 'class-validator';
import { FinancialType, FinancialCategory } from '@prisma/client';

export class CreateTransactionDto {
  @ApiProperty({ enum: FinancialType, example: 'INCOME', description: 'Transaction cashflow type' })
  @IsEnum(FinancialType)
  @IsNotEmpty()
  type: FinancialType;

  @ApiProperty({ enum: FinancialCategory, example: 'ANIMAL_SALE', description: 'Category ledger code' })
  @IsEnum(FinancialCategory)
  @IsNotEmpty()
  category: FinancialCategory;

  @ApiProperty({ example: 450.00, description: 'Transaction monetary value' })
  @IsNumber()
  @Min(0.01, { message: 'Amount must be greater than 0' })
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ example: '2026-07-02T00:00:00Z', description: 'Transaction record date' })
  @IsDateString()
  @IsNotEmpty()
  transactionDate: string;

  @ApiProperty({ example: 'Sold Beetal buck to local breeding program', description: 'General description / notes', required: false })
  @IsString()
  @IsOptional()
  description?: string;
}
