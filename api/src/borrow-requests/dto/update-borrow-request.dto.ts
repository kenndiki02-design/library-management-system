import { BorrowStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsDateString } from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  returnedAt?: string;
}
